import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.56.0";
import { Resend } from "npm:resend@4.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") as string;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string;
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") as string;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

function encrypt(text: string): string {
  const key = Deno.env.get("SMTP_ENCRYPTION_KEY") as string;
  return btoa(text.split('').map((char, i) => 
    String.fromCharCode(char.charCodeAt(0) ^ key.charCodeAt(i % key.length))
  ).join(''));
}

interface EmailSettings {
  id?: string;
  primary_provider: 'smtp' | 'resend';
  enable_fallback: boolean;
  smtp_host: string;
  smtp_port: number;
  encryption_type: string;
  smtp_username: string;
  smtp_password: string;
  from_email: string;
  from_name: string;
  is_enabled: boolean;
  resend_api_key: string;
}

async function testResendConnection(apiKey: string, testEmail: string, fromEmail: string, fromName: string): Promise<{ success: boolean; message: string }> {
  try {
    console.log(`Testing Resend connection for ${testEmail}`);
    
    if (!apiKey || !testEmail) {
      return {
        success: false,
        message: "API key and test email are required for Resend testing"
      };
    }

    const resend = new Resend(apiKey);

    const testEmailContent = `
      <!DOCTYPE html>
      <html>
      <head>
          <meta charset="utf-8">
          <title>Resend Test Email</title>
      </head>
      <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #10b981, #059669); padding: 20px; text-align: center; border-radius: 8px;">
              <h1 style="color: white; margin: 0;">✅ Resend Test Successful!</h1>
          </div>
          <div style="padding: 20px; background: #f8f9fa; border-radius: 0 0 8px 8px;">
              <h2 style="color: #10b981;">eHomes Resend.com Test</h2>
              <p>Congratulations! Your Resend.com API integration is working correctly.</p>
              <p><strong>API Key:</strong> ${apiKey.substring(0, 8)}...</p>
              <p><strong>From Email:</strong> ${fromEmail}</p>
              <p><strong>Test Time:</strong> ${new Date().toLocaleString()}</p>
              <hr style="margin: 20px 0; border: 0; border-top: 1px solid #eee;">
              <p style="color: #666;">This means your eHomes Super App can now send all emails through Resend.com as primary or fallback provider.</p>
              <p style="color: #666;"><strong>Next steps:</strong> Configure Resend as your primary provider or enable it as fallback in your admin settings.</p>
          </div>
          <div style="text-align: center; padding: 15px; font-size: 12px; color: #888;">
              <p>© 2024 eHomes Super App. All rights reserved.</p>
          </div>
      </body>
      </html>
    `;

    const { data, error } = await resend.emails.send({
      from: `${fromName} <${fromEmail}>`,
      to: [testEmail],
      subject: "eHomes Resend Test - Success",
      html: testEmailContent,
    });

    if (error) {
      console.error("Resend error:", error);
      return {
        success: false,
        message: `Resend test failed: ${error.message || error.name || 'Unknown error'}`
      };
    }

    console.log("Resend test successful:", data);
    return {
      success: true,
      message: `✅ Resend test successful! Email sent to ${testEmail}. Email ID: ${data.id}`
    };

  } catch (error: any) {
    console.error("Resend test error:", error);
    return {
      success: false,
      message: `Resend test failed: ${error.message || 'Connection error'}`
    };
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { action, settings, provider, test_email } = await req.json();

    if (action === 'test_provider') {
      if (provider === 'resend') {
        const apiKey = settings.resend_api_key || RESEND_API_KEY;
        
        if (!apiKey) {
          return new Response(
            JSON.stringify({ 
              success: false,
              message: 'Resend API key is required for testing'
            }),
            { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
          );
        }

        if (!test_email) {
          return new Response(
            JSON.stringify({ 
              success: false,
              message: 'Test email address is required'
            }),
            { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
          );
        }

        const fromEmail = settings.from_email || 'noreply@ehomes.com';
        const fromName = settings.from_name || 'eHomes';

        // Test the Resend connection
        const startedAt = Date.now();
        const testResult = await testResendConnection(apiKey, test_email, fromEmail, fromName);
        const responseTimeMs = Date.now() - startedAt;

        // Log the test attempt
        await supabase.from('email_delivery_logs').insert({
          recipient_email: test_email,
          sender_email: fromEmail,
          subject: 'Resend Validation Test',
          template_type: 'resend_validation',
          delivery_status: testResult.success ? 'sent' : 'failed',
          provider_used: 'resend',
          sent_via: 'resend',
          fallback_used: false,
          sent_at: testResult.success ? new Date().toISOString() : null,
          failed_at: testResult.success ? null : new Date().toISOString(),
          error_message: testResult.success ? null : testResult.message,
          smtp_response: testResult.message,
          attempt_details: {
            action: 'resend_validation_test',
            result: testResult.success ? 'success' : 'failed'
          },
          metadata: {
            api_key_prefix: apiKey.substring(0, 8) + '...',
            from_email: fromEmail,
            from_name: fromName
          }
        });

        // Update provider status
        await supabase.rpc('update_email_provider_status', {
          p_provider_name: 'resend',
          p_success: testResult.success,
          p_error_message: testResult.success ? null : testResult.message,
          p_response_time_ms: responseTimeMs
        });

        return new Response(
          JSON.stringify({
            success: testResult.success,
            message: testResult.message
          }),
          { 
            status: 200, 
            headers: { 'Content-Type': 'application/json', ...corsHeaders } 
          }
        );
      }
    }

    if (action === 'save_settings') {
      // Save email provider settings
      const configData = {
        primary_provider: settings.primary_provider,
        enable_fallback: settings.enable_fallback,
        smtp_host: settings.smtp_host,
        smtp_port: settings.smtp_port,
        encryption_type: settings.encryption_type,
        smtp_username: settings.smtp_username,
        from_email: settings.from_email,
        from_name: settings.from_name,
        is_enabled: settings.is_enabled,
        updated_at: new Date().toISOString()
      };

      // Add encrypted passwords if provided
      if (settings.smtp_password && settings.smtp_password.trim()) {
        configData.smtp_password_encrypted = encrypt(settings.smtp_password);
      }
      
      if (settings.resend_api_key && settings.resend_api_key.trim()) {
        configData.resend_api_key_encrypted = encrypt(settings.resend_api_key);
      }

      if (settings.id) {
        // Update existing configuration
        await supabase
          .from('smtp_settings')
          .update(configData)
          .eq('id', settings.id);
      } else {
        // Create new configuration
        await supabase
          .from('smtp_settings')
          .insert(configData);
      }

      return new Response(
        JSON.stringify({
          success: true,
          message: 'Email provider settings saved successfully'
        }),
        { 
          status: 200, 
          headers: { 'Content-Type': 'application/json', ...corsHeaders } 
        }
      );
    }

    return new Response(
      JSON.stringify({ 
        success: false,
        message: 'Invalid action specified'
      }),
      { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
    );

  } catch (error: any) {
    console.error('Email config error:', error);
    return new Response(
      JSON.stringify({ 
        success: false,
        message: `Email configuration error: ${error.message}`
      }),
      { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
    );
  }
});