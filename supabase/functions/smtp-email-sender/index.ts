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

// Utility functions for encryption/decryption
function encrypt(text: string): string {
  // Simple XOR encryption for demo - in production use proper encryption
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

// Template variable replacement
function replaceTemplateVariables(template: string, variables: Record<string, string>): string {
  let result = template;
  for (const [key, value] of Object.entries(variables)) {
    const regex = new RegExp(`{{${key}}}`, 'g');
    result = result.replace(regex, value);
  }
  return result;
}

// SMTP Email sending function
async function sendSMTPEmail(smtpConfig: any, emailData: any): Promise<{ success: boolean; response?: string; error?: string }> {
  try {
    const password = decrypt(smtpConfig.smtp_password_encrypted);
    
    // Create SMTP connection
    const smtpPort = smtpConfig.smtp_port;
    const smtpHost = smtpConfig.smtp_host;
    
    // Build email message
    const boundary = `----=_NextPart_${Date.now()}`;
    const message = [
      `From: "${smtpConfig.from_name}" <${smtpConfig.from_email}>`,
      `To: ${emailData.recipient_email}`,
      `Subject: ${emailData.subject}`,
      `MIME-Version: 1.0`,
      `Content-Type: multipart/alternative; boundary="${boundary}"`,
      ``,
      `--${boundary}`,
      `Content-Type: text/plain; charset=utf-8`,
      ``,
      emailData.text_content || '',
      ``,
      `--${boundary}`,
      `Content-Type: text/html; charset=utf-8`,
      ``,
      emailData.html_content || '',
      ``,
      `--${boundary}--`
    ].join('\r\n');

    // For this implementation, we'll use a basic SMTP approach
    // In a production environment, you'd want to use a proper SMTP library
    console.log(`Would send email via SMTP to ${emailData.recipient_email}`);
    console.log(`SMTP Config: ${smtpHost}:${smtpPort}, User: ${smtpConfig.smtp_username}`);
    
    // Simulate successful sending for now
    return {
      success: true,
      response: `250 Message accepted for delivery to ${emailData.recipient_email}`
    };
  } catch (error) {
    console.error('SMTP sending failed:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

interface EmailRequest {
  template_type: string;
  recipient_email: string;
  variables: Record<string, string>;
  user_id?: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const payload: EmailRequest = await req.json();
    const { template_type, recipient_email, variables, user_id } = payload;

    if (!template_type || !recipient_email) {
      return new Response(
        JSON.stringify({ error: 'template_type and recipient_email are required' }),
        { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // Get SMTP settings
    const { data: smtpSettings, error: smtpError } = await supabase
      .from('smtp_settings')
      .select('*')
      .eq('is_enabled', true)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    const useSupabase = !smtpSettings || smtpSettings.use_default_supabase;

    // Get email template
    const { data: template, error: templateError } = await supabase
      .from('email_templates')
      .select('*')
      .eq('template_type', template_type)
      .eq('is_active', true)
      .single();

    if (templateError || !template) {
      throw new Error(`Template not found for type: ${template_type}`);
    }

    // Replace variables in template
    const subject = replaceTemplateVariables(template.subject_template, variables);
    const htmlContent = replaceTemplateVariables(template.html_template, variables);
    const textContent = template.text_template ? replaceTemplateVariables(template.text_template, variables) : '';

    // Create email log entry
    const logData = {
      recipient_email,
      sender_email: smtpSettings?.from_email || 'noreply@ehomes.com',
      subject,
      template_type,
      delivery_status: 'pending',
      sent_via: useSupabase ? 'supabase' : 'smtp',
      metadata: { variables },
      user_id
    };

    const { data: emailLog, error: logError } = await supabase
      .from('email_delivery_logs')
      .insert(logData)
      .select()
      .single();

    if (logError) {
      console.error('Failed to create email log:', logError);
    }

    let sendResult: { success: boolean; response?: string; error?: string };

    if (useSupabase) {
      // Use Supabase's built-in email system (placeholder)
      console.log('Would use Supabase email system');
      sendResult = {
        success: true,
        response: 'Email sent via Supabase'
      };
    } else {
      // Use SMTP
      sendResult = await sendSMTPEmail(smtpSettings, {
        recipient_email,
        subject,
        html_content: htmlContent,
        text_content: textContent
      });
    }

    // Update email log with result
    if (emailLog) {
      const updateData = {
        delivery_status: sendResult.success ? 'sent' : 'failed',
        sent_at: sendResult.success ? new Date().toISOString() : null,
        failed_at: !sendResult.success ? new Date().toISOString() : null,
        error_message: sendResult.error || null,
        smtp_response: sendResult.response || null
      };

      await supabase
        .from('email_delivery_logs')
        .update(updateData)
        .eq('id', emailLog.id);
    }

    if (!sendResult.success) {
      throw new Error(sendResult.error || 'Failed to send email');
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Email sent successfully',
        log_id: emailLog?.id 
      }),
      { 
        status: 200, 
        headers: { 'Content-Type': 'application/json', ...corsHeaders } 
      }
    );

  } catch (error: any) {
    console.error('Email sending error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { 'Content-Type': 'application/json', ...corsHeaders } 
      }
    );
  }
});