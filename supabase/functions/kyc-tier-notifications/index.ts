import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface NotificationRequest {
  user_id: string;
  notification_type: 'upgrade_approved' | 'upgrade_rejected' | 'upgrade_pending';
  previous_tier?: string;
  new_tier?: string;
  rejection_reason?: string;
}

const serve(async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { user_id, notification_type, previous_tier, new_tier, rejection_reason }: NotificationRequest = await req.json();

    console.log('Processing KYC tier notification:', { user_id, notification_type, previous_tier, new_tier });

    // Get user details
    const { data: user, error: userError } = await supabaseClient
      .from('users')
      .select('name, email')
      .eq('id', user_id)
      .single();

    if (userError || !user) {
      throw new Error(`User not found: ${userError?.message}`);
    }

    let emailTemplate = '';
    let subject = '';

    // Generate email content based on notification type
    switch (notification_type) {
      case 'upgrade_approved':
        subject = 'KYC Tier Upgrade Approved - eHomes';
        emailTemplate = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
              <h1 style="color: white; margin: 0; font-size: 24px;">🎉 Tier Upgrade Approved!</h1>
            </div>
            
            <div style="background: #f8fafc; padding: 30px; border-radius: 0 0 10px 10px;">
              <h2 style="color: #1e293b; margin-bottom: 20px;">Hello ${user.name},</h2>
              
              <p style="color: #475569; font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
                Great news! Your KYC tier upgrade request has been approved. You now have access to enhanced features and higher limits.
              </p>
              
              <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #10b981; margin: 20px 0;">
                <h3 style="color: #065f46; margin: 0 0 10px 0;">Your New Tier Benefits</h3>
                <p style="color: #047857; margin: 0; font-weight: 600;">
                  ${getTierDisplayName(new_tier || '')} - Enhanced limits and features activated
                </p>
              </div>
              
              <div style="background: #e0f2fe; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h4 style="color: #0277bd; margin: 0 0 10px 0;">What's New:</h4>
                <ul style="color: #0288d1; margin: 0; padding-left: 20px;">
                  ${getTierFeatures(new_tier || '')}
                </ul>
              </div>
              
              <div style="text-align: center; margin-top: 30px;">
                <a href="https://ehomes.com/dashboard" 
                   style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: 600; display: inline-block;">
                  Access Your Dashboard
                </a>
              </div>
              
              <p style="color: #64748b; font-size: 14px; margin-top: 30px; text-align: center;">
                Thank you for choosing eHomes. We're committed to providing you with the best real estate experience.
              </p>
            </div>
          </div>
        `;
        break;

      case 'upgrade_rejected':
        subject = 'KYC Tier Upgrade - Additional Information Needed';
        emailTemplate = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
              <h1 style="color: white; margin: 0; font-size: 24px;">📋 Tier Upgrade Update</h1>
            </div>
            
            <div style="background: #f8fafc; padding: 30px; border-radius: 0 0 10px 10px;">
              <h2 style="color: #1e293b; margin-bottom: 20px;">Hello ${user.name},</h2>
              
              <p style="color: #475569; font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
                Thank you for your interest in upgrading your KYC tier. We need additional information to complete your upgrade request.
              </p>
              
              <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #f59e0b; margin: 20px 0;">
                <h3 style="color: #92400e; margin: 0 0 10px 0;">Reason for Review:</h3>
                <p style="color: #b45309; margin: 0; font-style: italic;">
                  ${rejection_reason || 'Please review and resubmit your documents with the correct information.'}
                </p>
              </div>
              
              <div style="background: #fef3c7; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h4 style="color: #92400e; margin: 0 0 10px 0;">Next Steps:</h4>
                <ol style="color: #b45309; margin: 0; padding-left: 20px;">
                  <li>Review the feedback provided above</li>
                  <li>Update or resubmit your documents</li>
                  <li>Ensure all information is clear and legible</li>
                  <li>Submit your upgraded application</li>
                </ol>
              </div>
              
              <div style="text-align: center; margin-top: 30px;">
                <a href="https://ehomes.com/dashboard/kyc-upgrade" 
                   style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: 600; display: inline-block;">
                  Update Documents
                </a>
              </div>
              
              <p style="color: #64748b; font-size: 14px; margin-top: 30px; text-align: center;">
                Our support team is here to help if you have any questions about the requirements.
              </p>
            </div>
          </div>
        `;
        break;

      case 'upgrade_pending':
        subject = 'KYC Tier Upgrade Request Received - eHomes';
        emailTemplate = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
              <h1 style="color: white; margin: 0; font-size: 24px;">🔍 Upgrade Under Review</h1>
            </div>
            
            <div style="background: #f8fafc; padding: 30px; border-radius: 0 0 10px 10px;">
              <h2 style="color: #1e293b; margin-bottom: 20px;">Hello ${user.name},</h2>
              
              <p style="color: #475569; font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
                We've received your KYC tier upgrade request and our team is now reviewing your submission.
              </p>
              
              <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #3b82f6; margin: 20px 0;">
                <h3 style="color: #1e40af; margin: 0 0 10px 0;">What Happens Next:</h3>
                <ul style="color: #2563eb; margin: 0; padding-left: 20px;">
                  <li>Our team will verify your submitted documents</li>
                  <li>We may perform automated API verification checks</li>
                  <li>You'll receive an update within 2-3 business days</li>
                  <li>Once approved, your new features will be activated immediately</li>
                </ul>
              </div>
              
              <div style="background: #dbeafe; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h4 style="color: #1e40af; margin: 0 0 10px 0;">Requested Tier:</h4>
                <p style="color: #2563eb; margin: 0; font-weight: 600;">
                  ${getTierDisplayName(new_tier || '')}
                </p>
              </div>
              
              <div style="text-align: center; margin-top: 30px;">
                <a href="https://ehomes.com/dashboard" 
                   style="background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); color: white; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: 600; display: inline-block;">
                  Track Progress
                </a>
              </div>
              
              <p style="color: #64748b; font-size: 14px; margin-top: 30px; text-align: center;">
                Thank you for your patience. We'll notify you as soon as the review is complete.
              </p>
            </div>
          </div>
        `;
        break;
    }

    // Send email notification
    const { error: emailError } = await supabaseClient.functions.invoke('unified-email-sender', {
      body: {
        to: user.email,
        subject: subject,
        html: emailTemplate,
        template_type: 'kyc_tier_notification'
      }
    });

    if (emailError) {
      console.error('Error sending email:', emailError);
      throw new Error(`Failed to send email: ${emailError.message}`);
    }

    console.log('KYC tier notification sent successfully');

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error: any) {
    console.error('Error in kyc-tier-notifications function:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

function getTierDisplayName(tier: string): string {
  const tierNames = {
    'tier_1_basic': 'Tier 1 - Basic (₦100k wallet, ₦50k daily)',
    'tier_2_business_lite': 'Tier 2 - Business Lite (₦500k wallet, ₦200k daily)',
    'tier_3_verified_business': 'Tier 3 - Verified Business (₦5M wallet, ₦2M daily)',
    'tier_4_enterprise': 'Tier 4 - Enterprise (₦50M wallet, ₦10M daily)'
  };
  return tierNames[tier as keyof typeof tierNames] || tier;
}

function getTierFeatures(tier: string): string {
  const features = {
    'tier_1_basic': '<li>Browse and book properties</li><li>Basic wallet funding</li><li>Pay inspection fees and utilities</li>',
    'tier_2_business_lite': '<li>List up to 20 products/services</li><li>Accept wallet payments</li><li>Higher transaction limits</li>',
    'tier_3_verified_business': '<li>Unlimited property listings</li><li>Run featured/boosted ads</li><li>Access to rent-to-own programs</li><li>Higher escrow limits</li>',
    'tier_4_enterprise': '<li>Maximum wallet and transaction limits</li><li>Enterprise dashboard access</li><li>Priority support</li><li>Advanced analytics</li>'
  };
  return features[tier as keyof typeof features] || '<li>Enhanced features activated</li>';
}