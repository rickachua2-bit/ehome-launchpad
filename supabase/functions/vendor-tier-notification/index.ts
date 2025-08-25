import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface NotificationRequest {
  vendorId: string;
  newTier: string;
}

serve(async (req: Request) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { vendorId, newTier }: NotificationRequest = await req.json();

    console.log('Processing tier notification for vendor:', vendorId, 'new tier:', newTier);

    // Get vendor details
    const { data: vendor, error: vendorError } = await supabase
      .from('vendors')
      .select('*')
      .eq('id', vendorId)
      .single();

    if (vendorError || !vendor) {
      throw new Error(`Vendor not found: ${vendorError?.message}`);
    }

    // Prepare tier-specific content
    let tierLabel = '';
    let tierBenefits = '';
    let tierColor = '';

    switch (newTier) {
      case 'tier_1_basic':
        tierLabel = 'Basic';
        tierBenefits = '• Upload up to 20 products\n• Basic marketplace visibility\n• Standard customer support';
        tierColor = '#6B7280';
        break;
      case 'tier_2_verified':
        tierLabel = 'Verified';
        tierBenefits = '• Upload up to 50 products\n• Promotional campaigns access\n• Bulk upload tools\n• Enhanced marketplace visibility';
        tierColor = '#059669';
        break;
      case 'tier_3_trusted':
        tierLabel = 'Trusted';
        tierBenefits = '• Unlimited product uploads\n• Featured ads and priority placement\n• Advanced analytics dashboard\n• Priority customer support\n• Premium vendor badge';
        tierColor = '#D97706';
        break;
    }

    // Create email content
    const emailSubject = `🎉 Your eHomes Vendor Tier Has Been Updated to ${tierLabel}!`;
    
    const emailContent = `
      <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 28px;">eHomes Vendor Marketplace</h1>
          <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Vendor Tier Update Notification</p>
        </div>
        
        <div style="background: white; padding: 40px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
          <div style="text-align: center; margin-bottom: 30px;">
            <div style="background: ${tierColor}; color: white; padding: 15px 30px; border-radius: 25px; display: inline-block; font-size: 18px; font-weight: bold;">
              ${tierLabel} Tier
            </div>
          </div>

          <h2 style="color: #2D3748; margin-bottom: 20px;">Hello ${vendor.contact_person || vendor.business_name},</h2>
          
          <p style="margin-bottom: 20px; font-size: 16px;">
            Great news! Your vendor account has been upgraded to <strong>${tierLabel} Tier</strong>. 
            This update unlocks new features and capabilities for your business on the eHomes marketplace.
          </p>

          <div style="background: #F7FAFC; padding: 25px; border-radius: 8px; margin: 25px 0; border-left: 4px solid ${tierColor};">
            <h3 style="color: #2D3748; margin-top: 0; margin-bottom: 15px;">Your New Benefits:</h3>
            <div style="white-space: pre-line; color: #4A5568; font-size: 15px;">${tierBenefits}</div>
          </div>

          <div style="background: #EDF2F7; padding: 20px; border-radius: 8px; margin: 25px 0;">
            <h4 style="color: #2D3748; margin-top: 0; margin-bottom: 10px;">Account Details:</h4>
            <p style="margin: 5px 0; color: #4A5568;"><strong>Business:</strong> ${vendor.business_name}</p>
            <p style="margin: 5px 0; color: #4A5568;"><strong>Email:</strong> ${vendor.email}</p>
            <p style="margin: 5px 0; color: #4A5568;"><strong>New Tier:</strong> ${tierLabel}</p>
            <p style="margin: 5px 0; color: #4A5568;"><strong>Updated:</strong> ${new Date().toLocaleDateString()}</p>
          </div>

          <div style="text-align: center; margin: 30px 0;">
            <a href="https://nkqqwzehyakeegrockyt.lovable.app/dashboard/vendor" 
               style="background: ${tierColor}; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
              Access Your Vendor Dashboard
            </a>
          </div>

          <hr style="border: none; border-top: 1px solid #E2E8F0; margin: 30px 0;">
          
          <p style="color: #718096; font-size: 14px; text-align: center; margin-bottom: 10px;">
            This is an automated notification from the eHomes Admin Team.
          </p>
          
          <p style="color: #718096; font-size: 14px; text-align: center;">
            If you have any questions about your new tier benefits, please contact our support team.
          </p>
        </div>
      </div>
    `;

    // Send via SMTP (using the existing SMTP edge function)
    const emailResponse = await supabase.functions.invoke('smtp-email-sender', {
      body: {
        to: vendor.email,
        subject: emailSubject,
        html: emailContent,
        metadata: {
          type: 'tier_update',
          vendor_id: vendorId,
          new_tier: newTier
        }
      }
    });

    if (emailResponse.error) {
      console.error('Email sending failed:', emailResponse.error);
    } else {
      console.log('Tier notification email sent successfully to:', vendor.email);
    }

    // Log the notification in vendor welcome emails table
    await supabase
      .from('vendor_welcome_emails')
      .insert({
        vendor_id: vendorId,
        email_type: 'tier_update',
        sent_to: vendor.email,
        email_subject: emailSubject,
        sent_at: new Date().toISOString(),
        metadata: {
          previous_tier: vendor.tier,
          new_tier: newTier,
          tier_label: tierLabel
        }
      });

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Tier notification sent successfully',
        vendor_email: vendor.email,
        new_tier: tierLabel
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error: any) {
    console.error('Error in vendor-tier-notification function:', error);
    
    return new Response(
      JSON.stringify({ 
        error: error.message,
        success: false 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});