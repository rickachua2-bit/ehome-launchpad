import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface EmailTemplateRequest {
  template_type: string;
  template_data: Record<string, any>;
}

const getVerificationEmailTemplate = (templateType: string, data: Record<string, any>) => {
  const baseStyle = `
    <style>
      body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
      .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
      .header { background: linear-gradient(135deg, #10b981, #059669); padding: 30px; text-align: center; color: white; }
      .content { padding: 30px; }
      .footer { background: #f9fafb; padding: 20px; text-align: center; font-size: 12px; color: #6b7280; }
      .button { display: inline-block; background: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500; margin: 20px 0; }
      .status-approved { color: #059669; background: #d1fae5; padding: 12px; border-radius: 6px; margin: 20px 0; }
      .status-pending { color: #d97706; background: #fef3c7; padding: 12px; border-radius: 6px; margin: 20px 0; }
      .status-rejected { color: #dc2626; background: #fee2e2; padding: 12px; border-radius: 6px; margin: 20px 0; }
    </style>
  `;

  switch (templateType) {
    case 'verification_approved':
      return {
        subject: `🎉 Welcome to eHomes - Account Verified!`,
        html: `
          ${baseStyle}
          <div class="container">
            <div class="header">
              <h1>🎉 Account Verified Successfully!</h1>
            </div>
            <div class="content">
              <h2>Congratulations, ${data.user_name}!</h2>
              <div class="status-approved">
                <strong>✅ Your account has been automatically verified and activated!</strong>
              </div>
              <p>Great news! Your submitted documents have been successfully verified through our automated verification system.</p>
              
              ${data.company_name ? `<p><strong>Company:</strong> ${data.company_name}</p>` : ''}
              
              <p><strong>What's Next?</strong></p>
              <ul>
                <li>Access your full dashboard and all features</li>
                <li>Start listing properties or services</li>
                <li>Connect with customers and partners</li>
                <li>Explore premium features and tools</li>
              </ul>
              
              <a href="${Deno.env.get('SUPABASE_URL')?.replace('//', '//').replace(/\/rest.*/, '')}/dashboard" class="button">
                Access Your Dashboard
              </a>
              
              <p>Thank you for choosing eHomes! We're excited to have you as a verified partner.</p>
              
              <p>Best regards,<br>The eHomes Team</p>
            </div>
            <div class="footer">
              <p>This is an automated message from eHomes. Please do not reply to this email.</p>
            </div>
          </div>
        `
      };

    case 'verification_pending':
      return {
        subject: `⏳ eHomes Account - Manual Verification Required`,
        html: `
          ${baseStyle}
          <div class="container">
            <div class="header">
              <h1>⏳ Manual Verification Required</h1>
            </div>
            <div class="content">
              <h2>Hello ${data.user_name},</h2>
              <div class="status-pending">
                <strong>🔍 Your account is pending manual verification</strong>
              </div>
              <p>Thank you for submitting your documents. While our automated verification system couldn't fully process your submission, our team is now reviewing your documents manually.</p>
              
              ${data.reason ? `<p><strong>Reason:</strong> ${data.reason}</p>` : ''}
              
              <p><strong>What happens next?</strong></p>
              <ul>
                <li>Our verification team will review your documents within 24-48 hours</li>
                <li>You'll receive an email notification once the review is complete</li>
                <li>If approved, you'll gain full access to your dashboard</li>
                <li>If additional information is needed, we'll contact you directly</li>
              </ul>
              
              <p><strong>During this time:</strong></p>
              <ul>
                <li>You can still access basic features of your account</li>
                <li>Your dashboard will show "Verification Pending" status</li>
                <li>Some features may be limited until verification is complete</li>
              </ul>
              
              <p>We appreciate your patience as we ensure all our partners meet our high standards of trust and compliance.</p>
              
              <p>Best regards,<br>The eHomes Team</p>
            </div>
            <div class="footer">
              <p>This is an automated message from eHomes. If you have questions, contact our support team.</p>
            </div>
          </div>
        `
      };

    case 'verification_rejected':
      return {
        subject: `❌ eHomes Account - Verification Issues Found`,
        html: `
          ${baseStyle}
          <div class="container">
            <div class="header">
              <h1>❌ Verification Issues Found</h1>
            </div>
            <div class="content">
              <h2>Hello ${data.user_name},</h2>
              <div class="status-rejected">
                <strong>⚠️ Your document verification could not be completed</strong>
              </div>
              <p>We've reviewed your submitted documents, but unfortunately we found some issues that prevent us from completing your verification.</p>
              
              ${data.rejection_reason ? `
                <p><strong>Issues Found:</strong></p>
                <p style="background: #fee2e2; padding: 12px; border-radius: 6px; border-left: 4px solid #dc2626;">
                  ${data.rejection_reason}
                </p>
              ` : ''}
              
              <p><strong>To resolve this:</strong></p>
              <ul>
                <li>Review the issues mentioned above</li>
                <li>Prepare updated or corrected documents</li>
                <li>Re-upload your documents through your dashboard</li>
                <li>Ensure all documents are clear, legible, and valid</li>
              </ul>
              
              <a href="${Deno.env.get('SUPABASE_URL')?.replace('//', '//').replace(/\/rest.*/, '')}/dashboard" class="button">
                Update Documents
              </a>
              
              <p><strong>Need Help?</strong></p>
              <p>If you need assistance with the verification process or have questions about the required documents, please contact our support team.</p>
              
              <p>We're here to help you complete the verification process successfully.</p>
              
              <p>Best regards,<br>The eHomes Team</p>
            </div>
            <div class="footer">
              <p>This is an automated message from eHomes. Contact our support team if you need assistance.</p>
            </div>
          </div>
        `
      };

    case 'verification_resubmission':
      return {
        subject: `🔄 eHomes Account - Please Resubmit Documents`,
        html: `
          ${baseStyle}
          <div class="container">
            <div class="header">
              <h1>🔄 Document Resubmission Required</h1>
            </div>
            <div class="content">
              <h2>Hello ${data.user_name},</h2>
              <div class="status-pending">
                <strong>📋 Please resubmit your verification documents</strong>
              </div>
              <p>After reviewing your submitted documents, our verification team needs you to resubmit some documents to complete your verification.</p>
              
              ${data.admin_notes ? `
                <p><strong>Administrator Notes:</strong></p>
                <p style="background: #fef3c7; padding: 12px; border-radius: 6px; border-left: 4px solid #d97706;">
                  ${data.admin_notes}
                </p>
              ` : ''}
              
              <p><strong>Required Actions:</strong></p>
              <ul>
                <li>Log in to your eHomes dashboard</li>
                <li>Go to the verification section</li>
                <li>Upload the requested documents</li>
                <li>Ensure documents are clear, complete, and current</li>
              </ul>
              
              <a href="${Deno.env.get('SUPABASE_URL')?.replace('//', '//').replace(/\/rest.*/, '')}/dashboard" class="button">
                Resubmit Documents
              </a>
              
              <p><strong>Document Requirements:</strong></p>
              <ul>
                <li>Documents must be clear and legible</li>
                <li>All information must be visible</li>
                <li>Documents should be current and valid</li>
                <li>File formats: PDF, JPG, PNG (max 10MB each)</li>
              </ul>
              
              <p>Once you've resubmitted the required documents, our team will review them promptly.</p>
              
              <p>Thank you for your cooperation in completing the verification process.</p>
              
              <p>Best regards,<br>The eHomes Team</p>
            </div>
            <div class="footer">
              <p>This is an automated message from eHomes. Contact our support team if you need assistance.</p>
            </div>
          </div>
        `
      };

    default:
      return {
        subject: 'eHomes Notification',
        html: `
          ${baseStyle}
          <div class="container">
            <div class="header">
              <h1>eHomes Notification</h1>
            </div>
            <div class="content">
              <p>Hello ${data.user_name || 'User'},</p>
              <p>You have received a notification from eHomes.</p>
              <p>Best regards,<br>The eHomes Team</p>
            </div>
          </div>
        `
      };
  }
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { template_type, template_data }: EmailTemplateRequest = await req.json();

    if (!template_type) {
      return new Response(
        JSON.stringify({ error: 'Template type is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const template = getVerificationEmailTemplate(template_type, template_data || {});

    return new Response(
      JSON.stringify(template),
      { 
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('Error in verification-email-templates function:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});