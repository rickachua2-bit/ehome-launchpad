import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.56.0";
import { Resend } from "https://esm.sh/resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") as string;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string;
const SMTP_ENCRYPTION_KEY = Deno.env.get("SMTP_ENCRYPTION_KEY") as string;
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") as string;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

// Simple encryption for passwords
function encrypt(text: string): string {
  return btoa(text.split('').map((char, i) => 
    String.fromCharCode(char.charCodeAt(0) ^ SMTP_ENCRYPTION_KEY.charCodeAt(i % SMTP_ENCRYPTION_KEY.length))
  ).join(''));
}

function decrypt(encryptedText: string): string {
  try {
    const decoded = atob(encryptedText);
    return decoded.split('').map((char, i) => 
      String.fromCharCode(char.charCodeAt(0) ^ SMTP_ENCRYPTION_KEY.charCodeAt(i % SMTP_ENCRYPTION_KEY.length))
    ).join('');
  } catch (error) {
    throw new Error('Failed to decrypt password');
  }
}

interface EmailSettings {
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

async function testSMTPConnection(settings: EmailSettings): Promise<{ success: boolean; message: string }> {
  try {
    console.log(`Testing SMTP connection to ${settings.smtp_host}:${settings.smtp_port}`);
    
    let conn;
    const useTLS = settings.encryption_type === 'TLS' || settings.smtp_port === 587;
    const useSSL = settings.encryption_type === 'SSL' || settings.smtp_port === 465;
    
    if (useSSL) {
      conn = await Deno.connectTls({
        hostname: settings.smtp_host,
        port: settings.smtp_port,
      });
    } else {
      conn = await Deno.connect({
        hostname: settings.smtp_host,
        port: settings.smtp_port,
      });
    }

    // Read server greeting
    let response = await readResponse(conn);
    console.log('Server greeting:', response);
    
    if (!response.startsWith('220')) {
      throw new Error(`Server not ready: ${response}`);
    }

    // Send EHLO
    await writeCommand(conn, `EHLO ${settings.smtp_host}`);
    response = await readResponse(conn);
    console.log('EHLO response:', response);

    // Start TLS if needed
    if (useTLS && !useSSL) {
      await writeCommand(conn, 'STARTTLS');
      response = await readResponse(conn);
      if (!response.startsWith('220')) {
        throw new Error(`STARTTLS failed: ${response}`);
      }
      
      conn.close();
      conn = await Deno.connectTls({
        hostname: settings.smtp_host,
        port: settings.smtp_port,
      });
      
      await writeCommand(conn, `EHLO ${settings.smtp_host}`);
      response = await readResponse(conn);
    }

    // Test authentication
    await writeCommand(conn, 'AUTH LOGIN');
    response = await readResponse(conn);
    if (!response.startsWith('334')) {
      throw new Error(`AUTH LOGIN failed: ${response}`);
    }

    await writeCommand(conn, btoa(settings.smtp_username));
    response = await readResponse(conn);
    if (!response.startsWith('334')) {
      throw new Error(`Username authentication failed: ${response}`);
    }

    await writeCommand(conn, btoa(settings.smtp_password));
    response = await readResponse(conn);
    if (!response.startsWith('235')) {
      throw new Error(`Password authentication failed: ${response}`);
    }

    await writeCommand(conn, 'QUIT');
    conn.close();

    // Update provider status
    await supabase.rpc('update_email_provider_status', {
      p_provider_name: 'smtp',
      p_success: true,
      p_error_message: null
    });

    return {
      success: true,
      message: "SMTP connection test successful"
    };
    
  } catch (error: any) {
    console.error('SMTP test error:', error);
    
    // Update provider status
    await supabase.rpc('update_email_provider_status', {
      p_provider_name: 'smtp',
      p_success: false,
      p_error_message: error.message
    });

    return {
      success: false,
      message: `SMTP test failed: ${error.message}`
    };
  }
}

async function testResendConnection(apiKey: string, testEmail: string): Promise<{ success: boolean; message: string }> {
  try {
    const resend = new Resend(apiKey || RESEND_API_KEY);
    
    const { data, error } = await resend.emails.send({
      from: 'eHomes <onboarding@resend.dev>',
      to: [testEmail],
      subject: 'eHomes Resend Test Email',
      html: `
        <h2>Resend Connection Test</h2>
        <p>This is a test email sent via Resend.com to verify your API key configuration.</p>
        <p>If you received this email, your Resend integration is working correctly!</p>
        <p>Sent at: ${new Date().toLocaleString()}</p>
      `,
    });

    if (error) {
      throw error;
    }

    console.log('Resend test email sent successfully:', data);

    // Update provider status
    await supabase.rpc('update_email_provider_status', {
      p_provider_name: 'resend',
      p_success: true,
      p_error_message: null
    });

    return {
      success: true,
      message: `Resend test email sent successfully to ${testEmail}`
    };
    
  } catch (error: any) {
    console.error('Resend test error:', error);
    
    // Update provider status
    await supabase.rpc('update_email_provider_status', {
      p_provider_name: 'resend',
      p_success: false,
      p_error_message: error.message
    });

    return {
      success: false,
      message: `Resend test failed: ${error.message}`
    };
  }
}

async function saveEmailSettings(settings: EmailSettings): Promise<{ success: boolean; message: string }> {
  try {
    const updateData: any = {
      primary_provider: settings.primary_provider,
      smtp_host: settings.smtp_host,
      smtp_port: settings.smtp_port,
      encryption_type: settings.encryption_type,
      smtp_username: settings.smtp_username,
      from_email: settings.from_email,
      from_name: settings.from_name,
      is_enabled: settings.is_enabled,
      smtp_status: 'active',
      resend_status: settings.resend_api_key ? 'active' : 'inactive',
      updated_at: new Date().toISOString()
    };

    // Encrypt passwords if provided
    if (settings.smtp_password && settings.smtp_password.trim().length > 0) {
      updateData.smtp_password_encrypted = encrypt(settings.smtp_password);
    }

    if (settings.resend_api_key && settings.resend_api_key.trim().length > 0) {
      updateData.resend_api_key_encrypted = encrypt(settings.resend_api_key);
    }

    // Check if record exists
    const { data: existing } = await supabase
      .from('smtp_settings')
      .select('id')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (existing) {
      // Update existing record
      const { error } = await supabase
        .from('smtp_settings')
        .update(updateData)
        .eq('id', existing.id);

      if (error) throw error;
    } else {
      // Create new record
      const { error } = await supabase
        .from('smtp_settings')
        .insert(updateData);

      if (error) throw error;
    }

    return {
      success: true,
      message: "Email provider settings saved successfully"
    };

  } catch (error: any) {
    console.error('Error saving settings:', error);
    return {
      success: false,
      message: `Failed to save settings: ${error.message}`
    };
  }
}

async function writeCommand(conn: Deno.Conn, command: string) {
  const encoder = new TextEncoder();
  await conn.write(encoder.encode(command + '\r\n'));
}

async function readResponse(conn: Deno.Conn): Promise<string> {
  const decoder = new TextDecoder();
  const buffer = new Uint8Array(1024);
  const bytesRead = await conn.read(buffer);
  if (bytesRead === null) {
    throw new Error('Connection closed');
  }
  return decoder.decode(buffer.subarray(0, bytesRead)).trim();
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { action, settings, provider, test_email } = await req.json();
    
    console.log(`Processing action: ${action}`);

    switch (action) {
      case 'save_settings':
        if (!settings) {
          return new Response(
            JSON.stringify({ success: false, message: 'Settings are required' }),
            { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
          );
        }
        
        const saveResult = await saveEmailSettings(settings);
        return new Response(
          JSON.stringify(saveResult),
          { 
            status: saveResult.success ? 200 : 400, 
            headers: { 'Content-Type': 'application/json', ...corsHeaders } 
          }
        );

      case 'test_provider':
        if (!provider || !test_email) {
          return new Response(
            JSON.stringify({ success: false, message: 'Provider and test email are required' }),
            { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
          );
        }

        let testResult;
        if (provider === 'smtp') {
          if (!settings?.smtp_host || !settings?.smtp_username || !settings?.smtp_password) {
            return new Response(
              JSON.stringify({ success: false, message: 'SMTP configuration is incomplete' }),
              { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
            );
          }
          testResult = await testSMTPConnection(settings);
        } else if (provider === 'resend') {
          const apiKey = settings?.resend_api_key || RESEND_API_KEY;
          if (!apiKey) {
            return new Response(
              JSON.stringify({ success: false, message: 'Resend API key is required' }),
              { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
            );
          }
          testResult = await testResendConnection(apiKey, test_email);
        } else {
          return new Response(
            JSON.stringify({ success: false, message: 'Invalid provider specified' }),
            { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
          );
        }

        return new Response(
          JSON.stringify(testResult),
          { 
            status: testResult.success ? 200 : 400, 
            headers: { 'Content-Type': 'application/json', ...corsHeaders } 
          }
        );

      default:
        return new Response(
          JSON.stringify({ success: false, message: 'Invalid action specified' }),
          { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
        );
    }

  } catch (error: any) {
    console.error('Dual-mode email config error:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        message: `Configuration error: ${error.message}` 
      }),
      { 
        status: 500, 
        headers: { 'Content-Type': 'application/json', ...corsHeaders } 
      }
    );
  }
});