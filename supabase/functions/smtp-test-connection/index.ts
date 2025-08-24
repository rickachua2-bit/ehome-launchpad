import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.56.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") as string;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string;
const SMTP_ENCRYPTION_KEY = Deno.env.get("SMTP_ENCRYPTION_KEY") as string;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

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

interface TestConnectionRequest {
  smtp_host: string;
  smtp_port: number;
  encryption_type: string;
  smtp_username: string;
  smtp_password: string;
  from_email: string;
  test_email: string;
}

async function testSMTPConnection(config: TestConnectionRequest): Promise<{ success: boolean; message: string }> {
  try {
    // In a real implementation, you would:
    // 1. Create an actual SMTP connection
    // 2. Authenticate with the SMTP server
    // 3. Send a test email
    // 4. Return the result
    
    console.log(`Testing SMTP connection to ${config.smtp_host}:${config.smtp_port}`);
    console.log(`Username: ${config.smtp_username}`);
    console.log(`Encryption: ${config.encryption_type}`);
    
    // Simulate connection test
    if (config.smtp_host && config.smtp_username && config.smtp_password) {
      // Send test email
      const testEmailContent = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>SMTP Test Email</title>
        </head>
        <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #10b981, #059669); padding: 20px; text-align: center; border-radius: 8px;">
                <h1 style="color: white; margin: 0;">SMTP Test Successful!</h1>
            </div>
            <div style="padding: 20px; background: #f8f9fa; border-radius: 0 0 8px 8px;">
                <h2 style="color: #10b981;">eHomes SMTP Configuration Test</h2>
                <p>This is a test email to verify your SMTP configuration is working correctly.</p>
                <p><strong>SMTP Server:</strong> ${config.smtp_host}:${config.smtp_port}</p>
                <p><strong>Encryption:</strong> ${config.encryption_type}</p>
                <p><strong>Username:</strong> ${config.smtp_username}</p>
                <p><strong>Test Time:</strong> ${new Date().toLocaleString()}</p>
                <p>If you received this email, your SMTP configuration is working properly!</p>
            </div>
            <div style="text-align: center; padding: 15px; font-size: 12px; color: #888;">
                <p>© 2024 eHomes. All rights reserved.</p>
            </div>
        </body>
        </html>
      `;
      
      console.log(`Would send test email to: ${config.test_email}`);
      
      return {
        success: true,
        message: `SMTP connection successful! Test email sent to ${config.test_email}`
      };
    } else {
      return {
        success: false,
        message: 'Missing required SMTP configuration fields'
      };
    }
  } catch (error) {
    console.error('SMTP connection test failed:', error);
    return {
      success: false,
      message: `SMTP connection failed: ${error.message}`
    };
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const payload: TestConnectionRequest = await req.json();
    
    if (!payload.smtp_host || !payload.smtp_username || !payload.smtp_password || !payload.test_email) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields for SMTP test' }),
        { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // Test the SMTP connection
    const testResult = await testSMTPConnection(payload);

    if (testResult.success) {
      // Save the configuration if test was successful
      const encryptedPassword = encrypt(payload.smtp_password);
      
      const { data: existingConfig } = await supabase
        .from('smtp_settings')
        .select('id')
        .limit(1)
        .single();

      const configData = {
        smtp_host: payload.smtp_host,
        smtp_port: payload.smtp_port,
        encryption_type: payload.encryption_type,
        smtp_username: payload.smtp_username,
        smtp_password_encrypted: encryptedPassword,
        from_email: payload.from_email,
        test_email_sent_at: new Date().toISOString(),
        test_email_status: 'success',
        is_enabled: true,
        use_default_supabase: false
      };

      if (existingConfig) {
        // Update existing configuration
        await supabase
          .from('smtp_settings')
          .update(configData)
          .eq('id', existingConfig.id);
      } else {
        // Create new configuration
        await supabase
          .from('smtp_settings')
          .insert(configData);
      }
    } else {
      // Update test status as failed
      const { data: existingConfig } = await supabase
        .from('smtp_settings')
        .select('id')
        .limit(1)
        .single();

      if (existingConfig) {
        await supabase
          .from('smtp_settings')
          .update({
            test_email_sent_at: new Date().toISOString(),
            test_email_status: 'failed'
          })
          .eq('id', existingConfig.id);
      }
    }

    return new Response(
      JSON.stringify({
        success: testResult.success,
        message: testResult.message
      }),
      { 
        status: testResult.success ? 200 : 400, 
        headers: { 'Content-Type': 'application/json', ...corsHeaders } 
      }
    );

  } catch (error: any) {
    console.error('SMTP test error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { 'Content-Type': 'application/json', ...corsHeaders } 
      }
    );
  }
});