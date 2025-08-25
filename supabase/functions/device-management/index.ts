import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.56.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface DeviceManagementRequest {
  action: 'register' | 'check_trust' | 'trust_device' | 'remove_device' | 'get_devices';
  user_id?: string;
  device_id?: string;
  device_name?: string;
  user_agent?: string;
  ip_address?: string;
  location?: string;
  browser_info?: any;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { status: 405, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
    );
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const {
      action,
      user_id,
      device_id,
      device_name,
      user_agent,
      ip_address,
      location,
      browser_info
    }: DeviceManagementRequest = await req.json();

    console.log('Device management request:', { action, user_id, device_id });

    switch (action) {
      case 'register': {
        if (!user_id || !device_id || !device_name) {
          return new Response(
            JSON.stringify({ error: 'Missing required fields for device registration' }),
            { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
          );
        }

        // Call the register_device_login function
        const { data: deviceResult, error: deviceError } = await supabase
          .rpc('register_device_login', {
            user_id_param: user_id,
            device_id_param: device_id,
            device_name_param: device_name,
            user_agent_param: user_agent,
            ip_address_param: ip_address,
            location_param: location,
            browser_info_param: browser_info || {}
          });

        if (deviceError) {
          console.error('Device registration error:', deviceError);
          return new Response(
            JSON.stringify({ error: 'Failed to register device', details: deviceError.message }),
            { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
          );
        }

        console.log('Device registration result:', deviceResult);

        // Send email notification for new device if enabled
        if (deviceResult?.is_new_device) {
          try {
            const { error: emailError } = await supabase.functions.invoke('smtp-email-sender', {
              body: {
                to: await getUserEmail(supabase, user_id),
                subject: 'New Device Login Detected - eHomes',
                html: `
                  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #2563eb;">New Device Login Detected</h2>
                    <p>Hello,</p>
                    <p>You recently logged in from a new device:</p>
                    <div style="background: #f3f4f6; padding: 15px; border-radius: 8px; margin: 15px 0;">
                      <p><strong>Device:</strong> ${device_name}</p>
                      <p><strong>Location:</strong> ${location || 'Unknown'}</p>
                      <p><strong>IP Address:</strong> ${ip_address || 'Unknown'}</p>
                      <p><strong>Time:</strong> ${new Date().toLocaleString()}</p>
                    </div>
                    <p>If this was you, no action is needed. This device will be trusted for future logins.</p>
                    <p>If this wasn't you, please secure your account immediately by:</p>
                    <ul>
                      <li>Changing your password</li>
                      <li>Removing unknown devices from your account</li>
                      <li>Contacting our support team</li>
                    </ul>
                    <p>Best regards,<br>eHomes Security Team</p>
                  </div>
                `,
                text: `New Device Login Detected\n\nDevice: ${device_name}\nLocation: ${location || 'Unknown'}\nIP: ${ip_address || 'Unknown'}\nTime: ${new Date().toLocaleString()}\n\nIf this wasn't you, please secure your account immediately.`
              }
            });

            if (emailError) {
              console.error('Failed to send new device email:', emailError);
            }
          } catch (emailErr) {
            console.error('Email notification error:', emailErr);
          }
        }

        return new Response(
          JSON.stringify({
            success: true,
            ...deviceResult
          }),
          { status: 200, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
        );
      }

      case 'check_trust': {
        if (!user_id || !device_id) {
          return new Response(
            JSON.stringify({ error: 'Missing user_id or device_id' }),
            { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
          );
        }

        const { data: isTrusted, error: trustError } = await supabase
          .rpc('is_device_trusted', {
            user_id_param: user_id,
            device_id_param: device_id
          });

        if (trustError) {
          console.error('Trust check error:', trustError);
          return new Response(
            JSON.stringify({ error: 'Failed to check device trust', details: trustError.message }),
            { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
          );
        }

        return new Response(
          JSON.stringify({
            success: true,
            is_trusted: isTrusted,
            requires_otp: !isTrusted
          }),
          { status: 200, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
        );
      }

      case 'trust_device': {
        if (!user_id || !device_id) {
          return new Response(
            JSON.stringify({ error: 'Missing user_id or device_id' }),
            { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
          );
        }

        const { error: trustError } = await supabase
          .from('trusted_devices')
          .update({ 
            is_trusted: true,
            updated_at: new Date().toISOString()
          })
          .eq('user_id', user_id)
          .eq('device_id', device_id);

        if (trustError) {
          console.error('Device trust error:', trustError);
          return new Response(
            JSON.stringify({ error: 'Failed to trust device', details: trustError.message }),
            { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, message: 'Device trusted successfully' }),
          { status: 200, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
        );
      }

      case 'remove_device': {
        if (!user_id || !device_id) {
          return new Response(
            JSON.stringify({ error: 'Missing user_id or device_id' }),
            { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
          );
        }

        // Get device info before removal for notification
        const { data: deviceInfo } = await supabase
          .from('trusted_devices')
          .select('device_name, user_agent')
          .eq('user_id', user_id)
          .eq('device_id', device_id)
          .single();

        const { error: removeError } = await supabase
          .from('trusted_devices')
          .update({ 
            is_active: false,
            is_trusted: false,
            updated_at: new Date().toISOString()
          })
          .eq('user_id', user_id)
          .eq('device_id', device_id);

        if (removeError) {
          console.error('Device removal error:', removeError);
          return new Response(
            JSON.stringify({ error: 'Failed to remove device', details: removeError.message }),
            { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
          );
        }

        // Create device removal notification
        await supabase
          .from('device_notifications')
          .insert({
            user_id,
            device_id,
            notification_type: 'device_removed',
            title: 'Trusted Device Removed',
            message: `Device "${deviceInfo?.device_name || 'Unknown Device'}" has been removed from your trusted devices. OTP will be required for future logins from this device.`,
            device_info: deviceInfo || {}
          });

        // Send email notification
        try {
          const { error: emailError } = await supabase.functions.invoke('smtp-email-sender', {
            body: {
              to: await getUserEmail(supabase, user_id),
              subject: 'Trusted Device Removed - eHomes',
              html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                  <h2 style="color: #dc2626;">Trusted Device Removed</h2>
                  <p>Hello,</p>
                  <p>A trusted device has been removed from your eHomes account:</p>
                  <div style="background: #fef2f2; padding: 15px; border-radius: 8px; margin: 15px 0; border-left: 4px solid #dc2626;">
                    <p><strong>Device:</strong> ${deviceInfo?.device_name || 'Unknown Device'}</p>
                    <p><strong>Removed:</strong> ${new Date().toLocaleString()}</p>
                  </div>
                  <p><strong>Important:</strong> OTP verification will now be required when logging in from this device.</p>
                  <p>If you didn't remove this device, please contact our support team immediately.</p>
                  <p>Best regards,<br>eHomes Security Team</p>
                </div>
              `,
              text: `Trusted Device Removed\n\nDevice: ${deviceInfo?.device_name || 'Unknown Device'}\nRemoved: ${new Date().toLocaleString()}\n\nOTP verification will now be required when logging in from this device.`
            }
          });

          if (emailError) {
            console.error('Failed to send device removal email:', emailError);
          }
        } catch (emailErr) {
          console.error('Email notification error:', emailErr);
        }

        return new Response(
          JSON.stringify({ success: true, message: 'Device removed successfully' }),
          { status: 200, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
        );
      }

      case 'get_devices': {
        if (!user_id) {
          return new Response(
            JSON.stringify({ error: 'Missing user_id' }),
            { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
          );
        }

        const { data: devices, error: devicesError } = await supabase
          .from('trusted_devices')
          .select('*')
          .eq('user_id', user_id)
          .eq('is_active', true)
          .order('last_login_at', { ascending: false });

        if (devicesError) {
          console.error('Get devices error:', devicesError);
          return new Response(
            JSON.stringify({ error: 'Failed to get devices', details: devicesError.message }),
            { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, devices }),
          { status: 200, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
        );
      }

      default:
        return new Response(
          JSON.stringify({ error: 'Invalid action' }),
          { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
        );
    }
  } catch (error) {
    console.error('Device management error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error', details: error.message }),
      { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
    );
  }
});

async function getUserEmail(supabase: any, userId: string): Promise<string> {
  try {
    const { data: user } = await supabase
      .from('users')
      .select('email')
      .eq('id', userId)
      .single();
    
    return user?.email || '';
  } catch (error) {
    console.error('Failed to get user email:', error);
    return '';
  }
}