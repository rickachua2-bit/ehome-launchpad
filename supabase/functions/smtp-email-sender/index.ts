import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.56.0";
import { Resend } from "npm:resend@4.0.0";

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
  sentVia: string = 'resend',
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

async function sendEmailViaResend(
  template: EmailTemplate,
  recipientEmail: string, 
  variables: Record<string, string>,
  fromEmail: string = "eHomes <noreply@ehomes.com>"
): Promise<{ success: boolean; message: string }> {
  
  try {
    // Process the subject and content templates
    const subject = processTemplate(template.subject_template, variables);
    const htmlContent = processTemplate(template.html_template, variables);
    const textContent = template.text_template ? processTemplate(template.text_template, variables) : null;

    console.log(`Sending ${template.template_type} email via Resend to ${recipientEmail}`);
    console.log(`Subject: ${subject}`);
    
    const emailData: any = {
      from: fromEmail,
      to: [recipientEmail],
      subject: subject,
      html: htmlContent,
    };

    if (textContent) {
      emailData.text = textContent;
    }

    const { data, error } = await resend.emails.send(emailData);
    
    if (error) {
      await logEmailDelivery(
        recipientEmail, 
        fromEmail, 
        subject, 
        template.template_type, 
        'failed', 
        error.message,
        'resend',
        { template_name: template.template_name, variables }
      );

      return {
        success: false,
        message: `Resend error: ${error.message}`
      };
    }

    await logEmailDelivery(
      recipientEmail, 
      fromEmail, 
      subject, 
      template.template_type, 
      'sent',
      undefined,
      'resend',
      { 
        template_name: template.template_name, 
        variables,
        resend_id: data?.id
      }
    );

    return {
      success: true,
      message: `Email sent successfully to ${recipientEmail} via Resend`
    };
    
  } catch (error) {
    console.error('Resend email error:', error);
    
    await logEmailDelivery(
      recipientEmail, 
      fromEmail, 
      processTemplate(template.subject_template, variables), 
      template.template_type, 
      'failed', 
      error.message,
      'resend',
      { 
        template_name: template.template_name, 
        variables,
        error_details: error.stack
      }
    );

    return {
      success: false,
      message: `Resend email error: ${error.message}`
    };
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
    
    // For now, we'll use Resend as the SMTP fallback since actual SMTP implementation
    // requires more complex setup. In production, you would implement real SMTP here.
    const fromEmail = `${smtpConfig.from_name} <${smtpConfig.from_email}>`;
    
    return await sendEmailViaResend(template, recipientEmail, variables, fromEmail);
    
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
    
    let result: { success: boolean; message: string };

    if (smtpConfig && smtpConfig.is_enabled && !smtpConfig.use_default_supabase) {
      // Use custom SMTP (via Resend for now)
      result = await sendEmailViaSMTP(smtpConfig, template, payload.recipient_email, payload.variables);
    } else {
      // Use Resend as default email provider
      result = await sendEmailViaResend(template, payload.recipient_email, payload.variables);
    }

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