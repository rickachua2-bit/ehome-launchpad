import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.56.0";
import { Resend } from "npm:resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") as string;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string;
const SMTP_ENCRYPTION_KEY = Deno.env.get("SMTP_ENCRYPTION_KEY") as string;
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") as string;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
const resend = new Resend(RESEND_API_KEY);

interface EmailRequest {
  to: string;
  subject: string;
  html?: string;
  text?: string;
  from_name?: string;
  template_type?: string;
  user_id?: string;
  metadata?: any;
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

async function validateSMTPConnection(smtpConfig: any): Promise<{ success: boolean; error?: string; responseTime?: number }> {
  const startTime = Date.now();
  
  try {
    let conn;
    const useTLS = smtpConfig.encryption_type === 'TLS' || smtpConfig.smtp_port === 587;
    const useSSL = smtpConfig.encryption_type === 'SSL' || smtpConfig.smtp_port === 465;
    
    console.log(`[SMTP Validation] Connecting to ${smtpConfig.smtp_host}:${smtpConfig.smtp_port} (${smtpConfig.encryption_type})`);
    
    if (useSSL) {
      conn = await Deno.connectTls({
        hostname: smtpConfig.smtp_host,
        port: smtpConfig.smtp_port,
      });
    } else {
      conn = await Deno.connect({
        hostname: smtpConfig.smtp_host,
        port: smtpConfig.smtp_port,
      });
    }

    // Read server greeting
    let response = await readResponse(conn);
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
      
      conn.close();
      conn = await Deno.connectTls({
        hostname: smtpConfig.smtp_host,
        port: smtpConfig.smtp_port,
      });
      
      await writeCommand(conn, `EHLO ${smtpConfig.smtp_host}`);
      response = await readResponse(conn);
    }

    // Test authentication
    await writeCommand(conn, 'AUTH LOGIN');
    response = await readResponse(conn);
    if (!response.startsWith('334')) {
      throw new Error(`AUTH LOGIN not supported: ${response}`);
    }

    await writeCommand(conn, btoa(smtpConfig.smtp_username));
    response = await readResponse(conn);
    if (!response.startsWith('334')) {
      throw new Error(`Username authentication failed`);
    }

    await writeCommand(conn, btoa(smtpConfig.smtp_password));
    response = await readResponse(conn);
    if (!response.startsWith('235')) {
      throw new Error(`Password authentication failed`);
    }

    // Send QUIT
    await writeCommand(conn, 'QUIT');
    conn.close();

    const responseTime = Date.now() - startTime;
    console.log(`[SMTP Validation] ✅ Success (${responseTime}ms)`);
    
    return { success: true, responseTime };
    
  } catch (error) {
    const responseTime = Date.now() - startTime;
    console.log(`[SMTP Validation] ❌ Failed (${responseTime}ms):`, error.message);
    
    return { 
      success: false, 
      error: error.message,
      responseTime 
    };
  }
}

async function sendViaSMTP(emailData: EmailRequest, smtpConfig: any): Promise<{ success: boolean; message: string; responseTime?: number }> {
  const startTime = Date.now();
  
  try {
    let conn;
    const useTLS = smtpConfig.encryption_type === 'TLS' || smtpConfig.smtp_port === 587;
    const useSSL = smtpConfig.encryption_type === 'SSL' || smtpConfig.smtp_port === 465;
    
    if (useSSL) {
      conn = await Deno.connectTls({
        hostname: smtpConfig.smtp_host,
        port: smtpConfig.smtp_port,
      });
    } else {
      conn = await Deno.connect({
        hostname: smtpConfig.smtp_host,
        port: smtpConfig.smtp_port,
      });
    }

    // Server greeting
    let response = await readResponse(conn);
    if (!response.startsWith('220')) {
      throw new Error(`Server not ready: ${response}`);
    }

    // EHLO
    await writeCommand(conn, `EHLO ${smtpConfig.smtp_host}`);
    response = await readResponse(conn);

    // STARTTLS if needed
    if (useTLS && !useSSL) {
      await writeCommand(conn, 'STARTTLS');
      response = await readResponse(conn);
      if (!response.startsWith('220')) {
        throw new Error(`STARTTLS failed: ${response}`);
      }
      
      conn.close();
      conn = await Deno.connectTls({
        hostname: smtpConfig.smtp_host,
        port: smtpConfig.smtp_port,
      });
      
      await writeCommand(conn, `EHLO ${smtpConfig.smtp_host}`);
      response = await readResponse(conn);
    }

    // Authentication
    await writeCommand(conn, 'AUTH LOGIN');
    response = await readResponse(conn);
    if (!response.startsWith('334')) {
      throw new Error(`AUTH LOGIN not supported: ${response}`);
    }

    await writeCommand(conn, btoa(smtpConfig.smtp_username));
    response = await readResponse(conn);
    if (!response.startsWith('334')) {
      throw new Error(`Username authentication failed`);
    }

    await writeCommand(conn, btoa(smtpConfig.smtp_password));
    response = await readResponse(conn);
    if (!response.startsWith('235')) {
      throw new Error(`Password authentication failed`);
    }

    // Send email
    const boundary = `boundary_${Date.now()}_${Math.random().toString(36)}`;
    const rawMessage = [
      `From: ${emailData.from_name || smtpConfig.from_name} <${smtpConfig.from_email}>`,
      `To: ${emailData.to}`,
      `Subject: ${emailData.subject}`,
      `MIME-Version: 1.0`,
      `Content-Type: multipart/alternative; boundary="${boundary}"`,
      ``,
      `--${boundary}`,
      `Content-Type: text/plain; charset=UTF-8`,
      ``,
      emailData.text || 'Please view this email in HTML format.',
      ``,
      `--${boundary}`,
      `Content-Type: text/html; charset=UTF-8`,
      ``,
      emailData.html || emailData.text || '',
      ``,
      `--${boundary}--`
    ].join('\r\n');

    // MAIL FROM
    await writeCommand(conn, `MAIL FROM:<${smtpConfig.from_email}>`);
    response = await readResponse(conn);
    if (!response.startsWith('250')) {
      throw new Error(`MAIL FROM failed: ${response}`);
    }

    // RCPT TO
    await writeCommand(conn, `RCPT TO:<${emailData.to}>`);
    response = await readResponse(conn);
    if (!response.startsWith('250')) {
      throw new Error(`RCPT TO failed: ${response}`);
    }

    // DATA
    await writeCommand(conn, 'DATA');
    response = await readResponse(conn);
    if (!response.startsWith('354')) {
      throw new Error(`DATA failed: ${response}`);
    }

    // Send message
    await writeCommand(conn, rawMessage + '\r\n.');
    response = await readResponse(conn);
    if (!response.startsWith('250')) {
      throw new Error(`Message sending failed: ${response}`);
    }

    // QUIT
    await writeCommand(conn, 'QUIT');
    conn.close();

    const responseTime = Date.now() - startTime;
    return { 
      success: true, 
      message: `Email sent successfully via SMTP in ${responseTime}ms`,
      responseTime 
    };

  } catch (error) {
    const responseTime = Date.now() - startTime;
    return { 
      success: false, 
      message: `SMTP sending failed: ${error.message}`,
      responseTime 
    };
  }
}

async function sendViaResend(emailData: EmailRequest, fromEmail: string): Promise<{ success: boolean; message: string; responseTime?: number }> {
  const startTime = Date.now();
  
  try {
    const result = await resend.emails.send({
      from: `${emailData.from_name || 'eHomes'} <${fromEmail}>`,
      to: [emailData.to],
      subject: emailData.subject,
      html: emailData.html,
      text: emailData.text,
    });

    const responseTime = Date.now() - startTime;
    return { 
      success: true, 
      message: `Email sent successfully via Resend (${result.data?.id}) in ${responseTime}ms`,
      responseTime 
    };
  } catch (error) {
    const responseTime = Date.now() - startTime;
    return { 
      success: false, 
      message: `Resend sending failed: ${error.message}`,
      responseTime 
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

async function checkFailureThreshold(): Promise<boolean> {
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  
  const { data, error } = await supabase
    .from('email_delivery_logs')
    .select('id')
    .eq('provider_used', 'smtp')
    .eq('delivery_status', 'failed')
    .gte('failed_at', oneHourAgo);

  if (error) {
    console.error('Error checking failure threshold:', error);
    return false;
  }

  const failureCount = data?.length || 0;
  console.log(`[Failure Check] SMTP failures in last hour: ${failureCount}/5`);
  
  return failureCount >= 5;
}

async function notifyAdminOfFailures(smtpHost: string): Promise<void> {
  try {
    // Get super admin users
    const { data: adminUsers } = await supabase
      .from('profiles')
      .select('user_id')
      .eq('primary_role', 'super_admin');

    if (!adminUsers?.length) return;

    // Create admin notifications
    const notifications = adminUsers.map(admin => ({
      user_id: admin.user_id,
      title: 'SMTP Provider Failing',
      message: `Your configured SMTP (${smtpHost}) is experiencing connection failures. Resend.com is being used as fallback. Please check your SMTP settings.`,
      type: 'system_alert',
      priority: 'high',
      created_at: new Date().toISOString(),
      is_read: false,
      metadata: {
        smtp_host: smtpHost,
        action_required: 'check_smtp_settings',
        fallback_active: true
      }
    }));

    // Insert into system notifications (create table if needed)
    await supabase.from('system_notifications').insert(notifications);
    console.log(`[Admin Alert] Notified ${adminUsers.length} admin(s) about SMTP failures`);
  } catch (error) {
    console.error('Failed to notify admins:', error);
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const emailData: EmailRequest = await req.json();
    console.log(`[Email Request] To: ${emailData.to}, Subject: ${emailData.subject}`);

    if (!emailData.to || !emailData.subject) {
      return new Response(
        JSON.stringify({ success: false, message: 'Missing required email fields' }),
        { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // Get email provider settings
    const { data: smtpSettings } = await supabase
      .from('smtp_settings')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    let primaryProvider = 'resend';
    let fallbackEnabled = true;
    let smtpConfig = null;
    let resendFromEmail = 'noreply@ehomes.app';

    if (smtpSettings) {
      primaryProvider = smtpSettings.primary_provider || 'resend';
      fallbackEnabled = true; // Always enable fallback for reliability
      
      if (smtpSettings.smtp_host && smtpSettings.smtp_password_encrypted) {
        const decryptedPassword = decrypt(smtpSettings.smtp_password_encrypted);
        if (decryptedPassword) {
          smtpConfig = {
            smtp_host: smtpSettings.smtp_host,
            smtp_port: smtpSettings.smtp_port,
            encryption_type: smtpSettings.encryption_type,
            smtp_username: smtpSettings.smtp_username,
            smtp_password: decryptedPassword,
            from_email: smtpSettings.from_email,
            from_name: smtpSettings.from_name,
          };
        }
      }

      if (smtpSettings.resend_api_key_encrypted) {
        const decryptedApiKey = decrypt(smtpSettings.resend_api_key_encrypted);
        if (decryptedApiKey && smtpSettings.from_email) {
          resendFromEmail = smtpSettings.from_email;
        }
      }
    }

    let usedProvider = primaryProvider;
    let fallbackUsed = false;
    let result = { success: false, message: 'No email provider configured', responseTime: 0 };

    // Try primary provider (SMTP)
    if (primaryProvider === 'smtp' && smtpConfig) {
      console.log(`[Primary] Attempting SMTP via ${smtpConfig.smtp_host}`);
      
      // Real-time SMTP validation
      const validation = await validateSMTPConnection(smtpConfig);
      
      if (validation.success) {
        console.log('[Primary] ✅ SMTP validation passed, sending email');
        result = await sendViaSMTP(emailData, smtpConfig);
        
        // Update provider status on success
        if (result.success) {
          await supabase.rpc('update_email_provider_status', {
            p_provider_name: 'smtp',
            p_success: true,
            p_error_message: null,
            p_response_time_ms: result.responseTime || 0
          });
        }
      } else {
        console.log('[Primary] ❌ SMTP validation failed:', validation.error);
        result = { 
          success: false, 
          message: `SMTP validation failed: ${validation.error}`,
          responseTime: validation.responseTime || 0
        };

        // Update provider status on failure
        await supabase.rpc('update_email_provider_status', {
          p_provider_name: 'smtp',
          p_success: false,
          p_error_message: validation.error || 'Connection failed',
          p_response_time_ms: validation.responseTime || 0
        });
      }

      // Try fallback if SMTP failed and fallback is enabled
      if (!result.success && fallbackEnabled && RESEND_API_KEY) {
        console.log('[Fallback] SMTP failed, switching to Resend');
        fallbackUsed = true;
        usedProvider = 'resend';
        result = await sendViaResend(emailData, resendFromEmail);

        // Check failure threshold and notify admins
        const shouldNotifyAdmin = await checkFailureThreshold();
        if (shouldNotifyAdmin) {
          await notifyAdminOfFailures(smtpConfig.smtp_host);
        }
      }
    } else if (primaryProvider === 'resend' && RESEND_API_KEY) {
      // Primary provider is Resend
      console.log('[Primary] Attempting Resend');
      result = await sendViaResend(emailData, resendFromEmail);
      usedProvider = 'resend';
    }

    // Log the email delivery attempt
    const logEntry = {
      recipient_email: emailData.to,
      sender_email: smtpConfig?.from_email || resendFromEmail,
      subject: emailData.subject,
      template_type: emailData.template_type || 'custom',
      delivery_status: result.success ? 'sent' : 'failed',
      provider_used: usedProvider,
      sent_via: usedProvider,
      fallback_used: fallbackUsed,
      user_id: emailData.user_id,
      error_message: result.success ? null : result.message,
      smtp_response: result.message,
      metadata: {
        ...emailData.metadata,
        primary_provider: primaryProvider,
        response_time_ms: result.responseTime,
        validation_performed: primaryProvider === 'smtp'
      }
    };

    if (result.success) {
      logEntry.sent_at = new Date().toISOString();
    } else {
      logEntry.failed_at = new Date().toISOString();
    }

    await supabase.from('email_delivery_logs').insert(logEntry);

    const statusMessage = fallbackUsed 
      ? `SMTP Connection Failed (${result.message.split(':')[1] || 'timeout'}). Email sent via Resend.`
      : `Email sent via ${usedProvider}`;

    console.log(`[Final Result] ${result.success ? '✅' : '❌'} ${statusMessage}`);

    return new Response(
      JSON.stringify({
        success: result.success,
        message: statusMessage,
        provider_used: usedProvider,
        fallback_used: fallbackUsed,
        response_time_ms: result.responseTime
      }),
      { 
        status: result.success ? 200 : 500,
        headers: { 'Content-Type': 'application/json', ...corsHeaders } 
      }
    );

  } catch (error: any) {
    console.error('[Email Sender] Critical error:', error);
    
    // Log critical failure
    await supabase.from('email_delivery_logs').insert({
      recipient_email: 'unknown',
      sender_email: 'system',
      subject: 'Email System Error',
      template_type: 'system_error',
      delivery_status: 'failed',
      provider_used: 'none',
      sent_via: 'none',
      fallback_used: false,
      failed_at: new Date().toISOString(),
      error_message: `Critical email system error: ${error.message}`,
      metadata: {
        error_type: 'system_critical',
        error_stack: error.stack
      }
    });

    return new Response(
      JSON.stringify({ 
        success: false, 
        message: `Email system error: ${error.message}` 
      }),
      { 
        status: 500, 
        headers: { 'Content-Type': 'application/json', ...corsHeaders } 
      }
    );
  }
});