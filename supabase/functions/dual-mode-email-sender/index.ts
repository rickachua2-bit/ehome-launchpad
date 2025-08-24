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

interface EmailRequest {
  template_type: string;
  recipient_email: string;
  variables: Record<string, string>;
  sender_email?: string;
  sender_name?: string;
}

interface EmailProviderConfig {
  primary_provider: 'smtp' | 'resend';
  enable_fallback: boolean;
  smtp_config?: SMTPConfig;
  resend_config?: ResendConfig;
}

interface SMTPConfig {
  smtp_host: string;
  smtp_port: number;
  encryption_type: string;
  smtp_username: string;
  smtp_password_encrypted: string;
  from_email: string;
  from_name: string;
  is_enabled: boolean;
}

interface ResendConfig {
  api_key: string;
  from_email: string;
  from_name: string;
}

interface EmailTemplate {
  template_name: string;
  template_type: string;
  subject_template: string;
  html_template: string;
  text_template?: string;
  variables: string[];
  is_active: boolean;
}

async function getEmailTemplate(templateType: string): Promise<EmailTemplate | null> {
  try {
    const { data, error } = await supabase
      .from('email_templates')
      .select('*')
      .eq('template_type', templateType)
      .eq('is_active', true)
      .maybeSingle();

    if (error || !data) {
      console.log(`No active template found for type: ${templateType}`);
      return null;
    }

    let variables: string[] = [];
    if (Array.isArray(data.variables)) {
      variables = data.variables;
    } else if (typeof data.variables === 'string') {
      try {
        variables = JSON.parse(data.variables);
      } catch {
        variables = [];
      }
    }

    return { ...data, variables };
  } catch (error) {
    console.error('Error fetching email template:', error);
    return null;
  }
}

async function getEmailProviderConfig(): Promise<EmailProviderConfig | null> {
  try {
    // Get SMTP settings
    const { data: smtpData } = await supabase
      .from('smtp_settings')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!smtpData) {
      console.log('No email provider configuration found');
      return null;
    }

    const config: EmailProviderConfig = {
      primary_provider: smtpData.primary_provider || 'smtp',
      enable_fallback: true
    };

    // SMTP configuration
    if (smtpData.is_enabled && smtpData.smtp_password_encrypted) {
      config.smtp_config = {
        smtp_host: smtpData.smtp_host,
        smtp_port: smtpData.smtp_port,
        encryption_type: smtpData.encryption_type,
        smtp_username: smtpData.smtp_username,
        smtp_password_encrypted: smtpData.smtp_password_encrypted,
        from_email: smtpData.from_email,
        from_name: smtpData.from_name,
        is_enabled: smtpData.is_enabled
      };
    }

    // Resend configuration
    const resendApiKey = smtpData.resend_api_key_encrypted 
      ? decrypt(smtpData.resend_api_key_encrypted)
      : RESEND_API_KEY;

    if (resendApiKey) {
      config.resend_config = {
        api_key: resendApiKey,
        from_email: smtpData.from_email || 'eHomes <onboarding@resend.dev>',
        from_name: smtpData.from_name || 'eHomes'
      };
    }

    return config;
  } catch (error) {
    console.error('Error fetching email provider config:', error);
    return null;
  }
}

function processTemplate(template: string, variables: Record<string, string>): string {
  let processed = template;
  
  Object.entries(variables).forEach(([key, value]) => {
    const regex = new RegExp(`{{${key}}}`, 'g');
    processed = processed.replace(regex, value || '');
  });
  
  processed = processed.replace(/{{[^}]+}}/g, '');
  return processed;
}

async function logEmailDelivery(
  recipientEmail: string, 
  senderEmail: string,
  subject: string,
  templateType: string,
  status: string,
  providerUsed: string,
  fallbackUsed: boolean = false,
  errorMessage?: string,
  attemptDetails?: any
) {
  try {
    await supabase
      .from('email_delivery_logs')
      .insert({
        recipient_email: recipientEmail,
        sender_email: senderEmail,
        subject: subject,
        template_type: templateType,
        delivery_status: status,
        provider_used: providerUsed,
        fallback_used: fallbackUsed,
        sent_at: status === 'sent' ? new Date().toISOString() : null,
        failed_at: status === 'failed' ? new Date().toISOString() : null,
        error_message: errorMessage,
        sent_via: providerUsed,
        attempt_details: attemptDetails || {}
      });
  } catch (logError) {
    console.error('Failed to log email delivery:', logError);
  }
}

async function sendViaSMTP(
  smtpConfig: SMTPConfig, 
  template: EmailTemplate,
  recipientEmail: string, 
  variables: Record<string, string>
): Promise<{ success: boolean; message: string; responseTime?: number }> {
  
  const startTime = Date.now();
  
  try {
    const subject = processTemplate(template.subject_template, variables);
    const htmlContent = processTemplate(template.html_template, variables);
    const textContent = template.text_template ? processTemplate(template.text_template, variables) : '';

    console.log(`Sending ${template.template_type} email via SMTP to ${recipientEmail}`);
    
    const smtpPassword = decrypt(smtpConfig.smtp_password_encrypted);
    
    const fromEmail = `${smtpConfig.from_name} <${smtpConfig.from_email}>`;
    const boundary = `boundary_${Date.now()}_${Math.random().toString(36)}`;
    
    const rawMessage = [
      `From: ${fromEmail}`,
      `To: ${recipientEmail}`,
      `Subject: ${subject}`,
      `MIME-Version: 1.0`,
      `Content-Type: multipart/alternative; boundary="${boundary}"`,
      ``,
      `--${boundary}`,
      `Content-Type: text/plain; charset=UTF-8`,
      `Content-Transfer-Encoding: 7bit`,
      ``,
      textContent || subject,
      ``,
      `--${boundary}`,
      `Content-Type: text/html; charset=UTF-8`,
      `Content-Transfer-Encoding: 7bit`,
      ``,
      htmlContent,
      ``,
      `--${boundary}--`
    ].join('\r\n');

    let conn;
    try {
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

      let response = await readResponse(conn);
      if (!response.startsWith('220')) {
        throw new Error(`Server not ready: ${response}`);
      }

      await writeCommand(conn, `EHLO ${smtpConfig.smtp_host}`);
      response = await readResponse(conn);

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
        await readResponse(conn);
      }

      // Authentication
      await writeCommand(conn, 'AUTH LOGIN');
      response = await readResponse(conn);
      if (!response.startsWith('334')) {
        throw new Error(`AUTH LOGIN failed: ${response}`);
      }

      await writeCommand(conn, btoa(smtpConfig.smtp_username));
      response = await readResponse(conn);
      if (!response.startsWith('334')) {
        throw new Error(`Username authentication failed: ${response}`);
      }

      await writeCommand(conn, btoa(smtpPassword));
      response = await readResponse(conn);
      if (!response.startsWith('235')) {
        throw new Error(`Password authentication failed: ${response}`);
      }

      // Send email
      await writeCommand(conn, `MAIL FROM:<${smtpConfig.from_email}>`);
      response = await readResponse(conn);
      if (!response.startsWith('250')) {
        throw new Error(`MAIL FROM failed: ${response}`);
      }

      await writeCommand(conn, `RCPT TO:<${recipientEmail}>`);
      response = await readResponse(conn);
      if (!response.startsWith('250')) {
        throw new Error(`RCPT TO failed: ${response}`);
      }

      await writeCommand(conn, 'DATA');
      response = await readResponse(conn);
      if (!response.startsWith('354')) {
        throw new Error(`DATA failed: ${response}`);
      }

      await writeCommand(conn, rawMessage + '\r\n.');
      response = await readResponse(conn);
      if (!response.startsWith('250')) {
        throw new Error(`Message sending failed: ${response}`);
      }

      await writeCommand(conn, 'QUIT');
      conn.close();

    } catch (smtpError) {
      if (conn) {
        try { conn.close(); } catch {}
      }
      throw smtpError;
    }

    const responseTime = Date.now() - startTime;

    // Update provider status on success
    await supabase.rpc('update_email_provider_status', {
      p_provider_name: 'smtp',
      p_success: true,
      p_response_time_ms: responseTime
    });

    return {
      success: true,
      message: `Email sent successfully via SMTP to ${recipientEmail}`,
      responseTime
    };
    
  } catch (error: any) {
    console.error('SMTP sending error:', error);
    
    const responseTime = Date.now() - startTime;
    
    // Update provider status on failure
    await supabase.rpc('update_email_provider_status', {
      p_provider_name: 'smtp',
      p_success: false,
      p_error_message: error.message,
      p_response_time_ms: responseTime
    });

    return {
      success: false,
      message: `SMTP error: ${error.message}`,
      responseTime
    };
  }
}

async function sendViaResend(
  resendConfig: ResendConfig,
  template: EmailTemplate,
  recipientEmail: string,
  variables: Record<string, string>
): Promise<{ success: boolean; message: string; responseTime?: number }> {
  
  const startTime = Date.now();
  
  try {
    const resend = new Resend(resendConfig.api_key);
    
    const subject = processTemplate(template.subject_template, variables);
    const htmlContent = processTemplate(template.html_template, variables);
    
    console.log(`Sending ${template.template_type} email via Resend to ${recipientEmail}`);

    const { data, error } = await resend.emails.send({
      from: `${resendConfig.from_name} <${resendConfig.from_email}>`,
      to: [recipientEmail],
      subject: subject,
      html: htmlContent,
    });

    if (error) {
      throw error;
    }

    const responseTime = Date.now() - startTime;

    // Update provider status on success
    await supabase.rpc('update_email_provider_status', {
      p_provider_name: 'resend',
      p_success: true,
      p_response_time_ms: responseTime
    });

    console.log('Resend email sent successfully:', data);

    return {
      success: true,
      message: `Email sent successfully via Resend to ${recipientEmail}`,
      responseTime
    };
    
  } catch (error: any) {
    console.error('Resend sending error:', error);
    
    const responseTime = Date.now() - startTime;
    
    // Update provider status on failure
    await supabase.rpc('update_email_provider_status', {
      p_provider_name: 'resend',
      p_success: false,
      p_error_message: error.message,
      p_response_time_ms: responseTime
    });

    return {
      success: false,
      message: `Resend error: ${error.message}`,
      responseTime
    };
  }
}

async function sendEmailDualMode(
  config: EmailProviderConfig,
  template: EmailTemplate,
  recipientEmail: string,
  variables: Record<string, string>
): Promise<{ success: boolean; message: string; provider_used: string; fallback_used: boolean }> {
  
  const subject = processTemplate(template.subject_template, variables);
  let primaryResult: { success: boolean; message: string; responseTime?: number } | null = null;
  let fallbackResult: { success: boolean; message: string; responseTime?: number } | null = null;
  let attemptDetails: any = {};

  // Try primary provider first
  try {
    if (config.primary_provider === 'smtp' && config.smtp_config) {
      console.log('Attempting primary delivery via SMTP...');
      primaryResult = await sendViaSMTP(config.smtp_config, template, recipientEmail, variables);
      attemptDetails.smtp_attempt = primaryResult;
      
      if (primaryResult.success) {
        await logEmailDelivery(
          recipientEmail,
          config.smtp_config.from_email,
          subject,
          template.template_type,
          'sent',
          'smtp',
          false,
          undefined,
          attemptDetails
        );
        
        return {
          success: true,
          message: primaryResult.message,
          provider_used: 'smtp',
          fallback_used: false
        };
      }
    } else if (config.primary_provider === 'resend' && config.resend_config) {
      console.log('Attempting primary delivery via Resend...');
      primaryResult = await sendViaResend(config.resend_config, template, recipientEmail, variables);
      attemptDetails.resend_attempt = primaryResult;
      
      if (primaryResult.success) {
        await logEmailDelivery(
          recipientEmail,
          config.resend_config.from_email,
          subject,
          template.template_type,
          'sent',
          'resend',
          false,
          undefined,
          attemptDetails
        );
        
        return {
          success: true,
          message: primaryResult.message,
          provider_used: 'resend',
          fallback_used: false
        };
      }
    }
  } catch (error: any) {
    console.error(`Primary provider (${config.primary_provider}) failed:`, error);
    attemptDetails.primary_error = error.message;
  }

  // Try fallback if enabled and primary failed
  if (config.enable_fallback && primaryResult && !primaryResult.success) {
    console.log(`Primary provider failed, attempting fallback...`);
    
    try {
      if (config.primary_provider === 'smtp' && config.resend_config) {
        console.log('Attempting fallback delivery via Resend...');
        fallbackResult = await sendViaResend(config.resend_config, template, recipientEmail, variables);
        attemptDetails.resend_fallback_attempt = fallbackResult;
        
        if (fallbackResult.success) {
          await logEmailDelivery(
            recipientEmail,
            config.resend_config.from_email,
            subject,
            template.template_type,
            'sent',
            'resend',
            true, // fallback used
            undefined,
            attemptDetails
          );
          
          return {
            success: true,
            message: `Primary SMTP failed, email sent via Resend fallback: ${fallbackResult.message}`,
            provider_used: 'resend',
            fallback_used: true
          };
        }
      } else if (config.primary_provider === 'resend' && config.smtp_config) {
        console.log('Attempting fallback delivery via SMTP...');
        fallbackResult = await sendViaSMTP(config.smtp_config, template, recipientEmail, variables);
        attemptDetails.smtp_fallback_attempt = fallbackResult;
        
        if (fallbackResult.success) {
          await logEmailDelivery(
            recipientEmail,
            config.smtp_config.from_email,
            subject,
            template.template_type,
            'sent',
            'smtp',
            true, // fallback used
            undefined,
            attemptDetails
          );
          
          return {
            success: true,
            message: `Primary Resend failed, email sent via SMTP fallback: ${fallbackResult.message}`,
            provider_used: 'smtp',
            fallback_used: true
          };
        }
      }
    } catch (error: any) {
      console.error('Fallback provider also failed:', error);
      attemptDetails.fallback_error = error.message;
    }
  }

  // Both providers failed
  const errorMessage = `All email providers failed. Primary (${config.primary_provider}): ${primaryResult?.message || 'Not attempted'}. Fallback: ${fallbackResult?.message || 'Not attempted or not configured'}.`;
  
  await logEmailDelivery(
    recipientEmail,
    config.smtp_config?.from_email || config.resend_config?.from_email || 'unknown',
    subject,
    template.template_type,
    'failed',
    config.primary_provider,
    !!fallbackResult,
    errorMessage,
    attemptDetails
  );

  return {
    success: false,
    message: errorMessage,
    provider_used: config.primary_provider,
    fallback_used: !!fallbackResult
  };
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
    const payload: EmailRequest = await req.json();
    
    if (!payload.template_type || !payload.recipient_email) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: template_type, recipient_email' }),
        { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    console.log(`Processing dual-mode email request for template: ${payload.template_type}`);

    // Get the email template
    const template = await getEmailTemplate(payload.template_type);
    if (!template) {
      return new Response(
        JSON.stringify({ error: `No active template found for type: ${payload.template_type}` }),
        { status: 404, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // Get email provider configuration
    const config = await getEmailProviderConfig();
    if (!config) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'No email provider configuration found. Please configure email providers.' 
        }),
        { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // Send email using dual-mode delivery
    const result = await sendEmailDualMode(config, template, payload.recipient_email, payload.variables);

    return new Response(
      JSON.stringify(result),
      { 
        status: result.success ? 200 : 500, 
        headers: { 'Content-Type': 'application/json', ...corsHeaders } 
      }
    );

  } catch (error: any) {
    console.error('Dual-mode email sender error:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        message: `Email sending failed: ${error.message}`,
        provider_used: 'unknown',
        fallback_used: false
      }),
      { 
        status: 500, 
        headers: { 'Content-Type': 'application/json', ...corsHeaders } 
      }
    );
  }
});