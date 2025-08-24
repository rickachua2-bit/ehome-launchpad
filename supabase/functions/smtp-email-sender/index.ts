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

interface SMTPConfig {
  smtp_host: string;
  smtp_port: number;
  encryption_type: string;
  smtp_username: string;
  smtp_password_encrypted: string;
  from_email: string;
  from_name: string;
  is_enabled: boolean;
  use_default_supabase: boolean;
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

    // Process variables field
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

    return {
      ...data,
      variables
    };
  } catch (error) {
    console.error('Error fetching email template:', error);
    return null;
  }
}

async function getSMTPConfig(): Promise<SMTPConfig | null> {
  try {
    const { data, error } = await supabase
      .from('smtp_settings')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error || !data) {
      console.log('No SMTP configuration found');
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error fetching SMTP config:', error);
    return null;
  }
}

function processTemplate(template: string, variables: Record<string, string>): string {
  let processed = template;
  
  // Replace variables in the format {{variable_name}}
  Object.entries(variables).forEach(([key, value]) => {
    const regex = new RegExp(`{{${key}}}`, 'g');
    processed = processed.replace(regex, value || '');
  });
  
  // Remove any unreplaced variables
  processed = processed.replace(/{{[^}]+}}/g, '');
  
  return processed;
}

async function logEmailDelivery(
  recipientEmail: string, 
  senderEmail: string,
  subject: string,
  templateType: string,
  status: string,
  errorMessage?: string,
  sentVia: string = 'smtp',
  metadata?: any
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
        sent_at: status === 'sent' ? new Date().toISOString() : null,
        failed_at: status === 'failed' ? new Date().toISOString() : null,
        error_message: errorMessage,
        sent_via: sentVia,
        metadata: metadata || {}
      });
  } catch (logError) {
    console.error('Failed to log email delivery:', logError);
  }
}

async function sendEmailViaSMTP(
  smtpConfig: SMTPConfig, 
  template: EmailTemplate,
  recipientEmail: string, 
  variables: Record<string, string>
): Promise<{ success: boolean; message: string }> {
  
  try {
    // Process the subject and content templates
    const subject = processTemplate(template.subject_template, variables);
    const htmlContent = processTemplate(template.html_template, variables);
    const textContent = template.text_template ? processTemplate(template.text_template, variables) : '';

    console.log(`Sending ${template.template_type} email via SMTP to ${recipientEmail}`);
    console.log(`SMTP Host: ${smtpConfig.smtp_host}:${smtpConfig.smtp_port}`);
    console.log(`Subject: ${subject}`);
    
    // Decrypt the SMTP password
    const smtpPassword = decrypt(smtpConfig.smtp_password_encrypted);
    
    // Create the raw SMTP message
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

    // Connect to SMTP server
    let conn;
    try {
      const port = smtpConfig.smtp_port;
      const useTLS = smtpConfig.encryption_type === 'TLS' || port === 587;
      const useSSL = smtpConfig.encryption_type === 'SSL' || port === 465;
      
      console.log(`Connecting to ${smtpConfig.smtp_host}:${port} with ${smtpConfig.encryption_type}`);
      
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
      const decoder = new TextDecoder();
      const encoder = new TextEncoder();
      
      let response = await readResponse(conn);
      console.log('Server greeting:', response);
      
      if (!response.startsWith('220')) {
        throw new Error(`Server not ready: ${response}`);
      }

      // Send EHLO
      await writeCommand(conn, `EHLO ${smtpConfig.smtp_host}`);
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
        throw new Error(`AUTH LOGIN failed: ${response}`);
      }

      // Send username (base64 encoded)
      await writeCommand(conn, btoa(smtpConfig.smtp_username));
      response = await readResponse(conn);
      if (!response.startsWith('334')) {
        throw new Error(`Username authentication failed: ${response}`);
      }

      // Send password (base64 encoded)
      await writeCommand(conn, btoa(smtpPassword));
      response = await readResponse(conn);
      if (!response.startsWith('235')) {
        throw new Error(`Password authentication failed: ${response}`);
      }

      // Send MAIL FROM
      await writeCommand(conn, `MAIL FROM:<${smtpConfig.from_email}>`);
      response = await readResponse(conn);
      if (!response.startsWith('250')) {
        throw new Error(`MAIL FROM failed: ${response}`);
      }

      // Send RCPT TO
      await writeCommand(conn, `RCPT TO:<${recipientEmail}>`);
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

    } catch (smtpError) {
      console.error('SMTP connection error:', smtpError);
      if (conn) {
        try { conn.close(); } catch {}
      }
      throw smtpError;
    }

    await logEmailDelivery(
      recipientEmail, 
      smtpConfig.from_email, 
      subject, 
      template.template_type, 
      'sent',
      undefined,
      'smtp',
      { 
        template_name: template.template_name, 
        variables,
        smtp_host: smtpConfig.smtp_host,
        smtp_port: smtpConfig.smtp_port
      }
    );

    return {
      success: true,
      message: `Email sent successfully to ${recipientEmail} via SMTP`
    };
    
  } catch (error) {
    console.error('SMTP sending error:', error);
    
    await logEmailDelivery(
      recipientEmail, 
      smtpConfig.from_email, 
      processTemplate(template.subject_template, variables), 
      template.template_type, 
      'failed', 
      error.message,
      'smtp',
      {
        smtp_host: smtpConfig.smtp_host,
        smtp_port: smtpConfig.smtp_port,
        template_name: template.template_name,
        variables: variables,
        error_details: error.stack
      }
    );

    return {
      success: false,
      message: `SMTP error: ${error.message}`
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
    const payload: EmailRequest = await req.json();
    
    if (!payload.template_type || !payload.recipient_email) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: template_type, recipient_email' }),
        { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // Get the email template
    const template = await getEmailTemplate(payload.template_type);
    if (!template) {
      return new Response(
        JSON.stringify({ error: `No active template found for type: ${payload.template_type}` }),
        { status: 404, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // Get SMTP configuration
    const smtpConfig = await getSMTPConfig();
    
    if (!smtpConfig || !smtpConfig.is_enabled) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'SMTP is not configured or disabled. Please configure SMTP settings.' 
        }),
        { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // Send email via SMTP
    const result = await sendEmailViaSMTP(smtpConfig, template, payload.recipient_email, payload.variables);

    return new Response(
      JSON.stringify(result),
      { 
        status: result.success ? 200 : 500, 
        headers: { 'Content-Type': 'application/json', ...corsHeaders } 
      }
    );

  } catch (error: any) {
    console.error('Email sender error:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        message: `Email sending failed: ${error.message}` 
      }),
      { 
        status: 500, 
        headers: { 'Content-Type': 'application/json', ...corsHeaders } 
      }
    );
  }
});