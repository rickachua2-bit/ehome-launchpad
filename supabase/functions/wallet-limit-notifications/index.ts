import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface NotificationRequest {
  user_id: string;
  notification_type: 'wallet_cap_exceeded' | 'transaction_limit_exceeded' | 'daily_limit_exceeded';
  current_tier: string;
  attempted_amount: number;
  current_limit: number;
  message: string;
}

serve(async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { 
      user_id, 
      notification_type, 
      current_tier, 
      attempted_amount, 
      current_limit, 
      message 
    }: NotificationRequest = await req.json();

    console.log('Processing wallet limit notification:', { user_id, notification_type, current_tier });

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
      case 'wallet_cap_exceeded':
        subject = 'Wallet Funding Blocked - Upgrade Your KYC Tier';
        emailTemplate = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
              <h1 style="color: white; margin: 0; font-size: 24px;">💰 Wallet Funding Blocked</h1>
            </div>
            
            <div style="background: #f8fafc; padding: 30px; border-radius: 0 0 10px 10px;">
              <h2 style="color: #1e293b; margin-bottom: 20px;">Hello ${user.name},</h2>
              
              <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #f59e0b; margin: 20px 0;">
                <h3 style="color: #92400e; margin: 0 0 10px 0;">Transaction Blocked</h3>
                <p style="color: #b45309; margin: 0;">
                  Your attempt to add ₦${attempted_amount.toLocaleString()} was blocked because it would exceed your current wallet limit of ₦${current_limit.toLocaleString()}.
                </p>
              </div>
              
              <div style="background: #fef3c7; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h4 style="color: #92400e; margin: 0 0 10px 0;">Upgrade Your KYC Tier</h4>
                <p style="color: #b45309; margin: 0 0 10px 0;">
                  Unlock higher wallet limits by upgrading your KYC verification:
                </p>
                <ul style="color: #b45309; margin: 0; padding-left: 20px;">
                  <li>Tier 2: ₦500,000 wallet limit</li>
                  <li>Tier 3: ₦5,000,000 wallet limit</li>
                  <li>Tier 4: ₦50,000,000 wallet limit</li>
                </ul>
              </div>
              
              <div style="text-align: center; margin-top: 30px;">
                <a href="https://ehomes.com/dashboard/kyc-upgrade" 
                   style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: 600; display: inline-block;">
                  Upgrade KYC Tier
                </a>
              </div>
            </div>
          </div>
        `;
        break;

      case 'transaction_limit_exceeded':
        subject = 'Transaction Blocked - Amount Exceeds Your Tier Limit';
        emailTemplate = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
              <h1 style="color: white; margin: 0; font-size: 24px;">🚫 Transaction Blocked</h1>
            </div>
            
            <div style="background: #f8fafc; padding: 30px; border-radius: 0 0 10px 10px;">
              <h2 style="color: #1e293b; margin-bottom: 20px;">Hello ${user.name},</h2>
              
              <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #dc2626; margin: 20px 0;">
                <h3 style="color: #991b1b; margin: 0 0 10px 0;">Transaction Amount Too High</h3>
                <p style="color: #dc2626; margin: 0;">
                  Your transaction of ₦${attempted_amount.toLocaleString()} exceeds your current tier limit of ₦${current_limit.toLocaleString()} per transaction.
                </p>
              </div>
              
              <div style="background: #fee2e2; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h4 style="color: #991b1b; margin: 0 0 10px 0;">Current Tier: ${getTierDisplayName(current_tier)}</h4>
                <p style="color: #dc2626; margin: 0;">
                  To process larger transactions, please upgrade your KYC tier for higher limits and enhanced features.
                </p>
              </div>
              
              <div style="text-align: center; margin-top: 30px;">
                <a href="https://ehomes.com/dashboard/kyc-upgrade" 
                   style="background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%); color: white; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: 600; display: inline-block;">
                  Upgrade KYC Tier
                </a>
              </div>
            </div>
          </div>
        `;
        break;

      case 'daily_limit_exceeded':
        subject = 'Daily Transaction Limit Reached';
        emailTemplate = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
              <h1 style="color: white; margin: 0; font-size: 24px;">⏰ Daily Limit Reached</h1>
            </div>
            
            <div style="background: #f8fafc; padding: 30px; border-radius: 0 0 10px 10px;">
              <h2 style="color: #1e293b; margin-bottom: 20px;">Hello ${user.name},</h2>
              
              <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #f59e0b; margin: 20px 0;">
                <h3 style="color: #92400e; margin: 0 0 10px 0;">Daily Transaction Limit Exceeded</h3>
                <p style="color: #b45309; margin: 0;">
                  You have reached your daily transaction limit of ₦${current_limit.toLocaleString()}. You can try again tomorrow or upgrade your KYC tier for higher daily limits.
                </p>
              </div>
              
              <div style="background: #fef3c7; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h4 style="color: #92400e; margin: 0 0 10px 0;">Options:</h4>
                <ol style="color: #b45309; margin: 0; padding-left: 20px;">
                  <li>Wait until tomorrow to continue transactions</li>
                  <li>Upgrade your KYC tier for higher daily limits</li>
                  <li>Split your transaction into smaller amounts</li>
                </ol>
              </div>
              
              <div style="text-align: center; margin-top: 30px;">
                <a href="https://ehomes.com/dashboard/kyc-upgrade" 
                   style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: 600; display: inline-block;">
                  Upgrade for Higher Limits
                </a>
              </div>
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
        template_type: 'wallet_limit_notification'
      }
    });

    if (emailError) {
      console.error('Error sending email:', emailError);
      throw new Error(`Failed to send email: ${emailError.message}`);
    }

    console.log('Wallet limit notification sent successfully');

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error: any) {
    console.error('Error in wallet-limit-notifications function:', error);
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