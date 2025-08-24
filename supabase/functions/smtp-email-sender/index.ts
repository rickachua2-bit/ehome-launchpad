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

function decrypt(encryptedText: string): string {
  try {
    return atob(encryptedText).split('').map((char, i) => 
      String.fromCharCode(char.charCodeAt(0) ^ SMTP_ENCRYPTION_KEY.charCodeAt(i % SMTP_ENCRYPTION_KEY.length))
    ).join('');
  } catch (error) {
    console.error('Decryption failed:', error);
    throw new Error('Failed to decrypt SMTP password');
  }
}

interface EmailRequest {
  to: string | string[];
  subject: string;
  html?: string;
  text?: string;
  template_type?: string;
  template_variables?: Record<string, any>;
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

async function sendSMTPEmail(
  smtpConfig: any, 
  emailRequest: EmailRequest
): Promise<{ success: boolean; message: string }> {
  let conn: Deno.Conn | null = null;
  
  try {
    const recipients = Array.isArray(emailRequest.to) ? emailRequest.to : [emailRequest.to];
    
    // Validate email addresses
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    for (const email of recipients) {
      if (!emailRegex.test(email)) {
        throw new Error(`Invalid email address: ${email}`);
      }
    }

    console.log(`Connecting to SMTP server: ${smtpConfig.smtp_host}:${smtpConfig.smtp_port}`);
    
    const port = smtpConfig.smtp_port;
    const useTLS = smtpConfig.encryption_type === 'TLS' || port === 587;
    const useSSL = smtpConfig.encryption_type === 'SSL' || port === 465;
    
    // Establish connection
    if (useSSL) {
      conn = await Deno.connectTls({
        hostname: smtpConfig.smtp_host,
        port: port,
      });
    } else {
      conn = await Deno.connect({
        hostname: smtpConfig.smtp_host,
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
    await writeCommand(conn, `EHLO ${smtpConfig.smtp_host}`);
    response = await readResponse(conn);
    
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
        hostname: smtpConfig.smtp_host,
        port: port,
      });
      
      // Re-send EHLO after TLS
      await writeCommand(conn, `EHLO ${smtpConfig.smtp_host}`);
      response = await readResponse(conn);
    }

    // Authenticate
    await writeCommand(conn, 'AUTH LOGIN');
    response = await readResponse(conn);
    if (!response.startsWith('334')) {
      throw new Error(`AUTH LOGIN not supported: ${response}`);
    }

    // Send username (base64 encoded)
    await writeCommand(conn, btoa(smtpConfig.smtp_username));
    response = await readResponse(conn);
    if (!response.startsWith('334')) {
      throw new Error(`Username authentication failed: ${response}`);
    }

    // Send password (base64 encoded)
    const decryptedPassword = decrypt(smtpConfig.smtp_password_encrypted);
    await writeCommand(conn, btoa(decryptedPassword));
    response = await readResponse(conn);
    if (!response.startsWith('235')) {
      throw new Error(`Password authentication failed: ${response}`);
    }

    console.log('SMTP authentication successful');

    // Prepare email content
    const boundary = `boundary_${Date.now()}_${Math.random().toString(36)}`;
    const emailContent = emailRequest.html || emailRequest.text || '';
    
    const rawMessage = [
      `From: ${smtpConfig.from_name} <${smtpConfig.from_email}>`,
      `To: ${recipients.join(', ')}`,
      `Subject: ${emailRequest.subject}`,
      `MIME-Version: 1.0`,
      `Content-Type: multipart/alternative; boundary="${boundary}"`,
      ``,
      `--${boundary}`,
      `Content-Type: text/plain; charset=UTF-8`,
      `Content-Transfer-Encoding: 7bit`,
      ``,
      emailRequest.text || (emailRequest.html ? emailRequest.html.replace(/<[^>]*>/g, '') : ''),
      ``,
      `--${boundary}`,
      `Content-Type: text/html; charset=UTF-8`, 
      `Content-Transfer-Encoding: 7bit`,
      ``,
      emailRequest.html || emailRequest.text || '',
      ``,
      `--${boundary}--`
    ].join('\r\n');

    // Send email for each recipient
    for (const recipient of recipients) {
      // Send MAIL FROM
      await writeCommand(conn, `MAIL FROM:<${smtpConfig.from_email}>`);
      response = await readResponse(conn);
      if (!response.startsWith('250')) {
        throw new Error(`MAIL FROM failed: ${response}`);
      }

      // Send RCPT TO
      await writeCommand(conn, `RCPT TO:<${recipient}>`);
      response = await readResponse(conn);
      if (!response.startsWith('250')) {
        throw new Error(`RCPT TO failed for ${recipient}: ${response}`);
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
        throw new Error(`Message sending failed for ${recipient}: ${response}`);
      }
      
      console.log(`Email sent successfully to: ${recipient}`);
    }

    // Send QUIT
    await writeCommand(conn, 'QUIT');
    conn.close();

    return {
      success: true,
      message: `Email sent successfully to ${recipients.length} recipient(s)`
    };

  } catch (error) {
    console.error('SMTP email sending error:', error);
    if (conn) {
      try { conn.close(); } catch {}
    }
    
    let errorMessage = error.message;
    
    // Provide helpful error messages
    if (errorMessage.includes('connection refused') || errorMessage.includes('ECONNREFUSED')) {
      errorMessage = `Connection refused. SMTP server may be down or configuration incorrect.`;
    } else if (errorMessage.toLowerCase().includes('authentication failed') || errorMessage.toLowerCase().includes('auth')) {
      errorMessage = `Authentication failed. Check SMTP username and password.`;
    } else if (errorMessage.includes('STARTTLS')) {
      errorMessage = `TLS connection failed. Try using SSL instead.`;
    } else if (errorMessage.toLowerCase().includes('timed out') || errorMessage.includes('ETIMEDOUT')) {
      errorMessage = `Connection timeout. Check network and SMTP server availability.`;
    }
    
    return {
      success: false,
      message: errorMessage
    };
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const emailRequest: EmailRequest = await req.json();
    
    console.log('Processing email request:', {
      to: emailRequest.to,
      subject: emailRequest.subject,
      template_type: emailRequest.template_type
    });
    
    // Validate request
    if (!emailRequest.to || !emailRequest.subject) {
      return new Response(
        JSON.stringify({ 
          success: false,
          message: 'Missing required fields: to, subject'
        }),
        { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    if (!emailRequest.html && !emailRequest.text) {
      return new Response(
        JSON.stringify({ 
          success: false,
          message: 'Either html or text content is required'
        }),
        { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // Get SMTP configuration
    const { data: smtpConfig, error: configError } = await supabase
      .from('smtp_settings')
      .select('*')
      .eq('is_enabled', true)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (configError || !smtpConfig) {
      console.error('SMTP configuration not found or disabled:', configError);
      return new Response(
        JSON.stringify({ 
          success: false,
          message: 'SMTP not configured or disabled'
        }),
        { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    const startTime = Date.now();
    const result = await sendSMTPEmail(smtpConfig, emailRequest);
    const responseTime = Date.now() - startTime;

    // Log the email attempt
    const recipients = Array.isArray(emailRequest.to) ? emailRequest.to : [emailRequest.to];
    for (const recipient of recipients) {
      await supabase.from('email_delivery_logs').insert({
        recipient_email: recipient,
        sender_email: smtpConfig.from_email,
        subject: emailRequest.subject,
        template_type: emailRequest.template_type || 'generic',
        delivery_status: result.success ? 'sent' : 'failed',
        provider_used: 'smtp',
        sent_via: 'smtp',
        fallback_used: false,
        sent_at: result.success ? new Date().toISOString() : null,
        failed_at: result.success ? null : new Date().toISOString(),
        error_message: result.success ? null : result.message,
        smtp_response: result.message,
        attempt_details: {
          response_time_ms: responseTime,
          smtp_host: smtpConfig.smtp_host,
          smtp_port: smtpConfig.smtp_port,
          encryption: smtpConfig.encryption_type
        },
        metadata: {
          template_variables: emailRequest.template_variables || {},
          content_length: (emailRequest.html || emailRequest.text || '').length
        }
      });
    }

    // Update provider status
    await supabase.rpc('update_email_provider_status', {
      p_provider_name: 'smtp',
      p_success: result.success,
      p_error_message: result.success ? null : result.message,
      p_response_time_ms: responseTime
    });

    return new Response(
      JSON.stringify(result),
      { 
        status: result.success ? 200 : 500,
        headers: { 'Content-Type': 'application/json', ...corsHeaders } 
      }
    );

  } catch (error: any) {
    console.error('Email service error:', error);
    return new Response(
      JSON.stringify({ 
        success: false,
        message: error.message || 'Internal server error'
      }),
      { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
    );
  }
});