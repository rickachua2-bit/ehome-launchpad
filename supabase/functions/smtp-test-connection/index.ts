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

interface TestConnectionRequest {
  smtp_host: string;
  smtp_port: number;
  encryption_type: string;
  smtp_username: string;
  smtp_password: string;
  from_email: string;
  from_name: string;
  test_email: string;
  use_saved_credentials?: boolean;
}

function decrypt(encryptedText: string): string {
  try {
    const decoded = atob(encryptedText);
    return decoded.split('').map((char, i) => 
      String.fromCharCode(char.charCodeAt(0) ^ SMTP_ENCRYPTION_KEY.charCodeAt(i % SMTP_ENCRYPTION_KEY.length))
    ).join('');
  } catch {
    return '';
  }
}

async function testSMTPConnection(config: TestConnectionRequest): Promise<{ success: boolean; message: string }> {
  try {
    console.log(`Testing SMTP connection to ${config.smtp_host}:${config.smtp_port}`);
    console.log(`Username: ${config.smtp_username}`);
    console.log(`Encryption: ${config.encryption_type}`);
    
    // Enhanced validation with detailed error messages
    const requiredFields = {
      'SMTP Host': config.smtp_host,
      'Port': config.smtp_port,
      'Username': config.smtp_username,
      'Password': config.smtp_password,
      'From Email': config.from_email
    };

    const missingFields = [];
    const fieldErrors = [];
    
    for (const [fieldName, fieldValue] of Object.entries(requiredFields)) {
      if (!fieldValue || (typeof fieldValue === 'string' && fieldValue.trim() === '')) {
        missingFields.push(fieldName);
        fieldErrors.push(`${fieldName} cannot be empty`);
      }
    }

    // Additional validation
    if (config.smtp_port && (isNaN(config.smtp_port) || config.smtp_port < 1 || config.smtp_port > 65535)) {
      fieldErrors.push('Port must be a number between 1 and 65535');
    }

    if (config.from_email && config.from_email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(config.from_email.trim())) {
        fieldErrors.push('From Email must be a valid email address');
      }
    }

    if (fieldErrors.length > 0) {
      return {
        success: false,
        message: fieldErrors.join('. ')
      };
    }

    // Test actual SMTP connection
    let conn;
    try {
      const port = config.smtp_port;
      const useTLS = config.encryption_type === 'TLS' || port === 587;
      const useSSL = config.encryption_type === 'SSL' || port === 465;
      
      console.log(`Connecting to ${config.smtp_host}:${port} with ${config.encryption_type}`);
      
      if (useSSL) {
        conn = await Deno.connectTls({
          hostname: config.smtp_host,
          port: port,
        });
      } else {
        conn = await Deno.connect({
          hostname: config.smtp_host,
          port: port,
        });
      }

      // Read server greeting
      let response = await readResponse(conn);
      console.log('Server greeting:', response);
      
      if (!response.startsWith('220')) {
        throw new Error(`Server not ready: ${response}`);
      }

      // Send EHLO
      await writeCommand(conn, `EHLO ${config.smtp_host}`);
      response = await readResponse(conn);
      console.log('EHLO response:', response);

      // Start TLS if needed
      if (useTLS && !useSSL) {
        await writeCommand(conn, 'STARTTLS');
        response = await readResponse(conn);
        if (!response.startsWith('220')) {
          throw new Error(`STARTTLS failed: ${response}`);
        }
        
        // Upgrade connection to TLS
        conn.close();
        conn = await Deno.connectTls({
          hostname: config.smtp_host,
          port: port,
        });
        
        // Re-send EHLO after TLS
        await writeCommand(conn, `EHLO ${config.smtp_host}`);
        response = await readResponse(conn);
      }

      // Test authentication
      await writeCommand(conn, 'AUTH LOGIN');
      response = await readResponse(conn);
      if (!response.startsWith('334')) {
        throw new Error(`AUTH LOGIN not supported or failed: ${response}`);
      }

      // Send username (base64 encoded)
      await writeCommand(conn, btoa(config.smtp_username));
      response = await readResponse(conn);
      if (!response.startsWith('334')) {
        throw new Error(`Username authentication failed: ${response}`);
      }

      // Send password (base64 encoded)
      await writeCommand(conn, btoa(config.smtp_password));
      response = await readResponse(conn);
      if (!response.startsWith('235')) {
        throw new Error(`Password authentication failed: ${response}`);
      }

      console.log('SMTP authentication successful');

      // Send test email 
      const subject = "eHomes SMTP Test Successful";
      const testEmailContent = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>eHomes Test OTP</title>
        </head>
        <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f8fafc;">
            <div style="background: linear-gradient(135deg, #10b981, #059669); padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
                <h1 style="color: white; margin: 0; font-size: 28px;">eHomes SMTP Test Successful</h1>
                <p style="color: #e6fffa; margin: 10px 0 0 0;">SMTP Configuration Successfully Verified</p>
            </div>
            <div style="padding: 30px; background: white; border-radius: 0 0 12px 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                <h2 style="color: #10b981; margin-top: 0;">✅ Test Email Delivered Successfully</h2>
                <p>This is a test email from eHomes to confirm that your SMTP setup is working correctly.</p>
                
                <div style="background: #f0fff4; border: 2px solid #10b981; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0;">
                    <p style="margin: 0 0 10px 0; color: #065f46; font-weight: bold;">✅ SMTP Configuration Test Passed</p>
                    <div style="font-size: 18px; color: #065f46;">Your eHomes Super App can now send emails reliably!</div>
                </div>
                
                <div style="background: #f8f9fa; padding: 15px; border-radius: 6px; margin: 20px 0;">
                    <h3 style="margin: 0 0 10px 0; color: #374151;">SMTP Configuration Details:</h3>
                    <p style="margin: 5px 0; color: #6b7280;"><strong>Server:</strong> ${config.smtp_host}:${config.smtp_port}</p>
                    <p style="margin: 5px 0; color: #6b7280;"><strong>Encryption:</strong> ${config.encryption_type}</p>
                    <p style="margin: 5px 0; color: #6b7280;"><strong>Username:</strong> ${config.smtp_username}</p>
                    <p style="margin: 5px 0; color: #6b7280;"><strong>From Email:</strong> ${config.from_email}</p>
                    <p style="margin: 5px 0; color: #6b7280;"><strong>Test Time:</strong> ${new Date().toLocaleString()}</p>
                </div>
                
                <div style="border-top: 1px solid #e5e7eb; padding-top: 20px; margin-top: 20px;">
                    <p style="color: #10b981; font-weight: bold; margin-bottom: 10px;">✅ SMTP Test Successful!</p>
                    <p style="color: #6b7280; font-size: 14px; margin: 5px 0;">Your eHomes Super App is now ready to send all types of emails:</p>
                    <ul style="color: #6b7280; font-size: 14px; margin: 10px 0; padding-left: 20px;">
                        <li>✅ OTP codes for login and transactions</li>
                        <li>✅ Password reset emails</li>
                        <li>✅ Transaction notifications</li>
                        <li>✅ Appointment confirmations</li>
                        <li>✅ Payment receipts and statements</li>
                        <li>✅ Property alerts and updates</li>
                    </ul>
                    <div style="background: #e6fffa; border-left: 4px solid #10b981; padding: 15px; margin-top: 15px;">
                        <p style="color: #065f46; font-weight: bold; margin: 0;">Next Steps:</p>
                        <p style="color: #065f46; margin: 5px 0 0 0; font-size: 14px;">Save your SMTP settings to start using them for all app communications.</p>
                    </div>
                </div>
            </div>
            <div style="text-align: center; padding: 15px; font-size: 12px; color: #9ca3af;">
                <p>© 2024 eHomes Super App. All rights reserved.</p>
                <p>This is an automated test message to verify SMTP configuration.</p>
            </div>
        </body>
        </html>
      `;

      const boundary = `boundary_${Date.now()}_${Math.random().toString(36)}`;
      const rawMessage = [
        `From: ${config.from_name} <${config.from_email}>`,
        `To: ${config.test_email}`,
        `Subject: ${subject}`,
        `MIME-Version: 1.0`,
        `Content-Type: multipart/alternative; boundary="${boundary}"`,
        ``,
        `--${boundary}`,
        `Content-Type: text/plain; charset=UTF-8`,
        `Content-Transfer-Encoding: 7bit`,
        ``,
        `eHomes SMTP Test Successful - Your email configuration is working correctly! This is a test email confirming your SMTP setup is working.`,
        ``,
        `--${boundary}`,
        `Content-Type: text/html; charset=UTF-8`,
        `Content-Transfer-Encoding: 7bit`,
        ``,
        testEmailContent,
        ``,
        `--${boundary}--`
      ].join('\r\n');

      // Send MAIL FROM
      await writeCommand(conn, `MAIL FROM:<${config.from_email}>`);
      response = await readResponse(conn);
      if (!response.startsWith('250')) {
        throw new Error(`MAIL FROM failed: ${response}`);
      }

      // Send RCPT TO
      await writeCommand(conn, `RCPT TO:<${config.test_email}>`);
      response = await readResponse(conn);
      if (!response.startsWith('250')) {
        throw new Error(`RCPT TO failed: ${response}`);
      }

      // Send DATA
      await writeCommand(conn, 'DATA');
      response = await readResponse(conn);
      if (!response.startsWith('354')) {
        throw new Error(`DATA failed: ${response}`);
      }

      // Send message content
      await writeCommand(conn, rawMessage + '\r\n.');
      response = await readResponse(conn);
      if (!response.startsWith('250')) {
        throw new Error(`Message sending failed: ${response}`);
      }

      // Send QUIT
      await writeCommand(conn, 'QUIT');
      conn.close();

      return {
        success: true,
        message: `✅ SMTP Test Successful. Email delivered to ${config.test_email}. Check your inbox!`
      };

    } catch (smtpError) {
      console.error('SMTP connection error:', smtpError);
      if (conn) {
        try { conn.close(); } catch {}
      }
      
      let errorMessage = smtpError.message;
      
      // Provide helpful error messages
      if (errorMessage.includes('connection refused') || errorMessage.includes('ECONNREFUSED')) {
        errorMessage = `Connection refused. Check if SMTP host ${config.smtp_host} and port ${config.smtp_port} are correct.`;
      } else if (errorMessage.toLowerCase().includes('authentication failed') || errorMessage.toLowerCase().includes('auth')) {
        errorMessage = `Authentication failed. Check your SMTP username and password. For Gmail/Outlook, use App Passwords.`;
      } else if (errorMessage.includes('STARTTLS')) {
        errorMessage = `TLS connection failed. Try using SSL (port 465) instead of TLS (port 587).`;
      } else if (errorMessage.toLowerCase().includes('timed out') || errorMessage.includes('ETIMEDOUT') || errorMessage.toLowerCase().includes('timeout')) {
        errorMessage = `Connection timeout. Check network/firewall and confirm ${config.smtp_host}:${config.smtp_port} is reachable.`;
      }
      
      return {
        success: false,
        message: `SMTP test failed: ${errorMessage}`
      };
    }
    
  } catch (error) {
    console.error('SMTP connection test error:', error);
    return {
      success: false,
      message: `SMTP connection test failed: ${error.message}`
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
    const payload: TestConnectionRequest = await req.json();
    
    // Handle saved credentials if password is empty but use_saved_credentials is true
    let actualPassword = payload.smtp_password;
    
    if (payload.use_saved_credentials && (!payload.smtp_password || payload.smtp_password.trim() === '')) {
      console.log('Attempting to use saved SMTP credentials...');
      
      // Fetch saved encrypted password
      const { data: savedConfig } = await supabase
        .from('smtp_settings')
        .select('smtp_password_encrypted')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      
      if (savedConfig?.smtp_password_encrypted) {
        actualPassword = decrypt(savedConfig.smtp_password_encrypted);
        console.log('Using saved encrypted password');
      } else {
        console.log('No saved password found');
      }
    }
    
    // Log received fields for debugging (without password)
    console.log('Received payload fields:', {
      smtp_host: payload.smtp_host ? 'PROVIDED' : 'MISSING',
      smtp_port: payload.smtp_port ? 'PROVIDED' : 'MISSING', 
      encryption_type: payload.encryption_type ? 'PROVIDED' : 'MISSING',
      smtp_username: payload.smtp_username ? 'PROVIDED' : 'MISSING',
      smtp_password: actualPassword ? 'PROVIDED' : 'MISSING',
      from_email: payload.from_email ? 'PROVIDED' : 'MISSING',
      test_email: payload.test_email ? 'PROVIDED' : 'MISSING',
      use_saved_credentials: payload.use_saved_credentials ? 'TRUE' : 'FALSE'
    });

    // Enhanced field validation with specific messages
    const fieldErrors = [];
    
    if (!payload.smtp_host || payload.smtp_host.trim() === '') {
      fieldErrors.push('SMTP Host is required');
    }
    if (!payload.smtp_port || isNaN(payload.smtp_port)) {
      fieldErrors.push('SMTP Port is required and must be a number');
    }
    if (!payload.encryption_type || payload.encryption_type.trim() === '') {
      fieldErrors.push('Encryption Type is required');
    }
    if (!payload.smtp_username || payload.smtp_username.trim() === '') {
      fieldErrors.push('SMTP Username is required');
    }
    if (!actualPassword || actualPassword.trim() === '') {
      fieldErrors.push('SMTP Password is required');
    }
    if (!payload.from_email || payload.from_email.trim() === '') {
      fieldErrors.push('From Email is required');
    }

    // Validate email format
    if (payload.from_email && payload.from_email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(payload.from_email.trim())) {
        fieldErrors.push('From Email must be a valid email address');
      }
    }

    // Validate port is numeric and in valid range
    if (payload.smtp_port && (isNaN(payload.smtp_port) || payload.smtp_port < 1 || payload.smtp_port > 65535)) {
      fieldErrors.push('Port must be a valid number between 1 and 65535');
    }

    if (fieldErrors.length > 0) {
      console.error(`Validation errors: ${fieldErrors.join(', ')}`);
      return new Response(
        JSON.stringify({ 
          success: false,
          message: fieldErrors.join('. ')
        }),
        { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    if (!payload.test_email) {
      return new Response(
        JSON.stringify({ 
          success: false,
          message: 'Test email address is required to send validation email'
        }),
        { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    console.log(`Testing SMTP connection to ${payload.smtp_host}:${payload.smtp_port}`);
    console.log(`Encryption: ${payload.encryption_type}`);
    console.log(`Username: ${payload.smtp_username}`);

    // Test the SMTP connection (measure response time)
    const startedAt = Date.now();
    
    // Create test config with actual password
    const testConfig = {
      ...payload,
      smtp_password: actualPassword
    };
    
    const testResult = await testSMTPConnection(testConfig);
    const responseTimeMs = Date.now() - startedAt;

    if (testResult.success) {
      // Save the configuration if test was successful
      const encryptedPassword = encrypt(actualPassword);
      
      const { data: existingConfig } = await supabase
        .from('smtp_settings')
        .select('id')
        .limit(1)
        .maybeSingle();

      const configData = {
        smtp_host: payload.smtp_host,
        smtp_port: payload.smtp_port,
        encryption_type: payload.encryption_type,
        smtp_username: payload.smtp_username,
        smtp_password_encrypted: encryptedPassword,
        from_email: payload.from_email,
        from_name: payload.from_name || 'eHomes',
        test_email_sent_at: new Date().toISOString(),
        test_email_status: 'success',
        is_enabled: true,
        use_default_supabase: false,
        primary_provider: 'smtp',
        smtp_status: 'active'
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

      // Log success to email_delivery_logs  
      await supabase.from('email_delivery_logs').insert({
        recipient_email: payload.test_email,
        sender_email: payload.from_email,
        subject: 'eHomes SMTP Test Successful',
        template_type: 'smtp_test_confirmation',
        delivery_status: 'sent',
        provider_used: 'smtp',
        sent_via: 'smtp',
        fallback_used: false,
        sent_at: new Date().toISOString(),
        error_message: null,
        smtp_response: testResult.message,
        attempt_details: {
          action: 'smtp_test_confirmation',
          result: 'success',
          smtp_host: payload.smtp_host,
          smtp_port: payload.smtp_port,
          encryption_type: payload.encryption_type,
          response_time_ms: responseTimeMs,
          sample_otp: 'REDACTED'
        },
        metadata: {
          host: payload.smtp_host,
          port: payload.smtp_port,
          encryption: payload.encryption_type,
          username: payload.smtp_username,
          force_save: payload.force_save || false
        }
      });

      // Update provider status summary
      await supabase.rpc('update_email_provider_status', {
        p_provider_name: 'smtp',
        p_success: true,
        p_error_message: null,
        p_response_time_ms: responseTimeMs
      });
    } else {
      // Update test status as failed if config exists
      const { data: existingConfig } = await supabase
        .from('smtp_settings')
        .select('id')
        .limit(1)
        .maybeSingle();

      if (existingConfig) {
        await supabase
          .from('smtp_settings')
          .update({
            test_email_sent_at: new Date().toISOString(),
            test_email_status: 'failed'
          })
          .eq('id', existingConfig.id);
      }

      // Log failure to email_delivery_logs
      await supabase.from('email_delivery_logs').insert({
        recipient_email: payload.test_email,
        sender_email: payload.from_email,
        subject: 'eHomes Test OTP — SMTP Working',
        template_type: 'smtp_test_otp',
        delivery_status: 'failed',
        provider_used: 'smtp',
        sent_via: 'smtp',
        fallback_used: false,
        failed_at: new Date().toISOString(),
        error_message: testResult.message,
        smtp_response: testResult.message,
        attempt_details: {
          action: 'smtp_test_with_otp_sample',
          result: 'failed'
        },
        metadata: {
          host: payload.smtp_host,
          port: payload.smtp_port,
          encryption: payload.encryption_type,
          username: payload.smtp_username,
          force_save: payload.force_save || false
        }
      });

      // Update provider status summary
      await supabase.rpc('update_email_provider_status', {
        p_provider_name: 'smtp',
        p_success: false,
        p_error_message: testResult.message,
        p_response_time_ms: responseTimeMs
      });
    }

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

  } catch (error: any) {
    console.error('SMTP test error:', error);
    return new Response(
      JSON.stringify({ 
        success: false,
        message: `SMTP test error: ${error.message}` 
      }),
      { 
        status: 500, 
        headers: { 'Content-Type': 'application/json', ...corsHeaders } 
      }
    );
  }
});