import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.56.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") as string;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

interface UnifiedEmailRequest {
  type: 'otp' | 'notification' | 'password_reset' | 'transaction_receipt' | 'custom';
  to: string;
  subject?: string;
  data?: any;
  user_id?: string;
  template_variables?: Record<string, string>;
}

function generateEmailContent(type: string, data: any): { subject: string; html: string; text: string } {
  switch (type) {
    case 'otp':
      return {
        subject: `Your eHomes Verification Code: ${data.otp_code}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #10b981, #059669); padding: 20px; text-align: center; border-radius: 8px;">
              <h1 style="color: white; margin: 0;">🔐 Verification Code</h1>
            </div>
            <div style="padding: 30px; background: #f8f9fa; border-radius: 0 0 8px 8px;">
              <h2 style="color: #10b981;">Your eHomes Verification Code</h2>
              <p>Use this code to complete your verification:</p>
              <div style="background: white; border: 2px dashed #10b981; padding: 20px; text-align: center; font-size: 24px; font-weight: bold; color: #10b981; margin: 20px 0;">
                ${data.otp_code}
              </div>
              <p><strong>Important:</strong> This code expires in 10 minutes for your security.</p>
              <p>If you didn't request this code, please ignore this email or contact support.</p>
            </div>
            <div style="text-align: center; padding: 15px; font-size: 12px; color: #888;">
              <p>© 2025 eHomes Super App. All rights reserved.</p>
            </div>
          </div>
        `,
        text: `Your eHomes verification code is: ${data.otp_code}. This code expires in 10 minutes.`
      };

    case 'password_reset':
      return {
        subject: 'Reset Your eHomes Password',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #3b82f6, #1d4ed8); padding: 20px; text-align: center; border-radius: 8px;">
              <h1 style="color: white; margin: 0;">🔑 Password Reset</h1>
            </div>
            <div style="padding: 30px; background: #f8f9fa; border-radius: 0 0 8px 8px;">
              <h2 style="color: #3b82f6;">Reset Your Password</h2>
              <p>We received a request to reset your eHomes account password.</p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="${data.reset_link}" style="background: #3b82f6; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">Reset Password</a>
              </div>
              <p><strong>This link expires in 1 hour</strong> for your security.</p>
              <p>If you didn't request a password reset, you can safely ignore this email.</p>
            </div>
            <div style="text-align: center; padding: 15px; font-size: 12px; color: #888;">
              <p>© 2025 eHomes Super App. All rights reserved.</p>
            </div>
          </div>
        `,
        text: `Reset your eHomes password by visiting: ${data.reset_link}. This link expires in 1 hour.`
      };

    case 'transaction_receipt':
      return {
        subject: `Transaction Receipt - ${data.transaction_id}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #059669, #047857); padding: 20px; text-align: center; border-radius: 8px;">
              <h1 style="color: white; margin: 0;">💰 Transaction Receipt</h1>
            </div>
            <div style="padding: 30px; background: #f8f9fa; border-radius: 0 0 8px 8px;">
              <h2 style="color: #059669;">Transaction Successful</h2>
              <div style="background: white; padding: 20px; border-radius: 5px; margin: 20px 0;">
                <p><strong>Transaction ID:</strong> ${data.transaction_id}</p>
                <p><strong>Amount:</strong> ₦${data.amount?.toLocaleString()}</p>
                <p><strong>Type:</strong> ${data.transaction_type}</p>
                <p><strong>Date:</strong> ${new Date().toLocaleString()}</p>
                <p><strong>Status:</strong> <span style="color: #059669; font-weight: bold;">Completed</span></p>
              </div>
              <p>Thank you for using eHomes! Keep this receipt for your records.</p>
            </div>
            <div style="text-align: center; padding: 15px; font-size: 12px; color: #888;">
              <p>© 2025 eHomes Super App. All rights reserved.</p>
            </div>
          </div>
        `,
        text: `Transaction Receipt - ID: ${data.transaction_id}, Amount: ₦${data.amount?.toLocaleString()}, Status: Completed`
      };

    case 'notification':
      return {
        subject: data.title || 'eHomes Notification',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #8b5cf6, #7c3aed); padding: 20px; text-align: center; border-radius: 8px;">
              <h1 style="color: white; margin: 0;">📧 ${data.title || 'Notification'}</h1>
            </div>
            <div style="padding: 30px; background: #f8f9fa; border-radius: 0 0 8px 8px;">
              <div style="color: #374151;">
                ${data.message || data.content || 'You have a new notification from eHomes.'}
              </div>
              ${data.action_url ? `
                <div style="text-align: center; margin: 30px 0;">
                  <a href="${data.action_url}" style="background: #8b5cf6; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">${data.action_text || 'View Details'}</a>
                </div>
              ` : ''}
            </div>
            <div style="text-align: center; padding: 15px; font-size: 12px; color: #888;">
              <p>© 2025 eHomes Super App. All rights reserved.</p>
            </div>
          </div>
        `,
        text: `${data.title || 'eHomes Notification'}: ${data.message || data.content}`
      };

    default:
      return {
        subject: data.subject || 'eHomes Message',
        html: data.html || `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #10b981, #059669); padding: 20px; text-align: center; border-radius: 8px;">
              <h1 style="color: white; margin: 0;">eHomes</h1>
            </div>
            <div style="padding: 30px; background: #f8f9fa; border-radius: 0 0 8px 8px;">
              ${data.content || data.message || 'Thank you for using eHomes!'}
            </div>
            <div style="text-align: center; padding: 15px; font-size: 12px; color: #888;">
              <p>© 2025 eHomes Super App. All rights reserved.</p>
            </div>
          </div>
        `,
        text: data.text || data.content || data.message || 'Thank you for using eHomes!'
      };
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const emailRequest: UnifiedEmailRequest = await req.json();
    console.log(`[Unified Email] Type: ${emailRequest.type}, To: ${emailRequest.to}`);

    if (!emailRequest.to || !emailRequest.type) {
      return new Response(
        JSON.stringify({ success: false, message: 'Missing required fields: to, type' }),
        { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // Generate email content based on type
    const emailContent = generateEmailContent(emailRequest.type, emailRequest.data || {});

    // Use custom subject if provided
    if (emailRequest.subject) {
      emailContent.subject = emailRequest.subject;
    }

    // Apply template variables if provided
    if (emailRequest.template_variables) {
      Object.entries(emailRequest.template_variables).forEach(([key, value]) => {
        const placeholder = `{{${key}}}`;
        emailContent.subject = emailContent.subject.replace(new RegExp(placeholder, 'g'), value);
        emailContent.html = emailContent.html.replace(new RegExp(placeholder, 'g'), value);
        emailContent.text = emailContent.text.replace(new RegExp(placeholder, 'g'), value);
      });
    }

    // Send via SMTP sender with fallback
    const { data: sendResult, error: sendError } = await supabase.functions.invoke('smtp-email-sender', {
      body: {
        to: emailRequest.to,
        subject: emailContent.subject,
        html: emailContent.html,
        text: emailContent.text,
        template_type: emailRequest.type,
        user_id: emailRequest.user_id,
        metadata: {
          unified_sender: true,
          email_type: emailRequest.type,
          template_data: emailRequest.data
        }
      }
    });

    if (sendError) {
      throw new Error(`Email sending failed: ${sendError.message}`);
    }

    console.log(`[Unified Email] ✅ ${emailRequest.type} email sent successfully`);

    return new Response(
      JSON.stringify({
        success: true,
        message: `${emailRequest.type} email sent successfully`,
        provider_used: sendResult?.provider_used,
        fallback_used: sendResult?.fallback_used
      }),
      { 
        status: 200, 
        headers: { 'Content-Type': 'application/json', ...corsHeaders } 
      }
    );

  } catch (error: any) {
    console.error('[Unified Email] Error:', error);
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        message: `Failed to send email: ${error.message}` 
      }),
      { 
        status: 500, 
        headers: { 'Content-Type': 'application/json', ...corsHeaders } 
      }
    );
  }
});