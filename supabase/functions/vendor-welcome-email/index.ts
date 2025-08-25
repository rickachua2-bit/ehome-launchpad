import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface VendorWelcomeRequest {
  vendor_id: string;
  email: string;
  business_name: string;
  full_name: string;
  tier?: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { vendor_id, email, business_name, full_name, tier = 'tier_1_basic' }: VendorWelcomeRequest = await req.json();

    if (!vendor_id || !email || !business_name || !full_name) {
      return new Response(JSON.stringify({ 
        success: false, 
        error: 'Missing required fields: vendor_id, email, business_name, full_name' 
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Check if welcome email was already sent
    const { data: existingEmail } = await supabase
      .from('vendor_welcome_emails')
      .select('id')
      .eq('vendor_id', vendor_id)
      .single();

    if (existingEmail) {
      return new Response(JSON.stringify({ 
        success: true, 
        message: 'Welcome email already sent' 
      }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Get tier information
    const tierInfo = {
      'tier_1_basic': { label: 'Basic', maxProducts: 20, features: 'Upload up to 20 products' },
      'tier_2_verified': { label: 'Verified', maxProducts: 50, features: 'Upload up to 50 products, create promotions, bulk upload' },
      'tier_3_trusted': { label: 'Trusted', maxProducts: 'Unlimited', features: 'Unlimited products, featured ads, priority support, advanced analytics' }
    }[tier as keyof typeof tierInfo] || { label: 'Basic', maxProducts: 20, features: 'Upload up to 20 products' };

    // Prepare welcome email content
    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to eHomes Vendor Marketplace</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f8fafc; }
          .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); }
          .header { background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 40px 30px; text-align: center; }
          .header h1 { margin: 0; font-size: 28px; font-weight: 700; }
          .header p { margin: 10px 0 0; font-size: 16px; opacity: 0.9; }
          .content { padding: 40px 30px; }
          .welcome-message { font-size: 18px; margin-bottom: 30px; }
          .tier-badge { display: inline-block; background: #10b981; color: white; padding: 8px 16px; border-radius: 20px; font-size: 14px; font-weight: 600; margin-bottom: 20px; }
          .features { background: #f8fafc; border-radius: 8px; padding: 20px; margin: 20px 0; }
          .features h3 { margin: 0 0 15px; color: #1f2937; font-size: 16px; }
          .features ul { margin: 0; padding-left: 20px; }
          .features li { margin-bottom: 8px; color: #4b5563; }
          .cta-button { display: inline-block; background: #10b981; color: white; text-decoration: none; padding: 14px 28px; border-radius: 6px; font-weight: 600; margin: 20px 0; }
          .next-steps { border-left: 4px solid #10b981; padding-left: 20px; margin: 30px 0; }
          .footer { background: #f9fafb; padding: 30px; text-align: center; font-size: 14px; color: #6b7280; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to eHomes Vendor Marketplace!</h1>
            <p>Your journey to success starts here</p>
          </div>
          
          <div class="content">
            <div class="welcome-message">
              Hi ${full_name},<br><br>
              Congratulations! Your vendor account for <strong>${business_name}</strong> has been successfully created on eHomes Vendor Marketplace.
            </div>
            
            <div class="tier-badge">${tierInfo.label} Tier Account</div>
            
            <div class="features">
              <h3>Your Account Features:</h3>
              <ul>
                <li>Upload up to ${tierInfo.maxProducts} products</li>
                <li>Access to vendor dashboard and analytics</li>
                <li>Customer order management</li>
                <li>Secure payment processing with escrow protection</li>
                ${tier !== 'tier_1_basic' ? '<li>Create promotional campaigns</li>' : ''}
                ${tier === 'tier_3_trusted' ? '<li>Priority customer support</li>' : ''}
                ${tier === 'tier_3_trusted' ? '<li>Advanced analytics and insights</li>' : ''}
              </ul>
            </div>
            
            <div style="text-align: center;">
              <a href="${supabaseUrl.replace('https://', 'https://').replace('.supabase.co', '')}.lovable.app/dashboard/vendor" class="cta-button">
                Access Your Dashboard
              </a>
            </div>
            
            <div class="next-steps">
              <h3>Next Steps:</h3>
              <ol>
                <li><strong>Complete your profile:</strong> Add your business logo, description, and contact information</li>
                <li><strong>Upload your first products:</strong> Start showcasing your services to thousands of potential customers</li>
                <li><strong>Set up your wallet:</strong> Configure payment methods for receiving payments</li>
                ${tier === 'tier_1_basic' ? '<li><strong>Upgrade your tier:</strong> Upload CAC document to unlock more features</li>' : ''}
              </ol>
            </div>
            
            <div style="margin-top: 30px; padding: 20px; background: #eff6ff; border-radius: 8px;">
              <h3 style="margin: 0 0 10px; color: #1e40af;">Need Help?</h3>
              <p style="margin: 0; color: #1e40af;">
                Our support team is here to help you succeed. Contact us at 
                <a href="mailto:vendors@ehomes.ng" style="color: #1e40af;">vendors@ehomes.ng</a> 
                or visit our <a href="#" style="color: #1e40af;">Vendor Help Center</a>.
              </p>
            </div>
          </div>
          
          <div class="footer">
            <p>
              <strong>eHomes</strong> - Nigeria's Premier Home Services Marketplace<br>
              Making home ownership and management easier for everyone.
            </p>
            <p style="margin-top: 20px; font-size: 12px;">
              This email was sent to ${email}. If you didn't create this account, please contact our support team.
            </p>
          </div>
        </div>
      </body>
      </html>
    `;

    // Send email using unified email sender
    console.log('Sending welcome email to:', email);
    const { data: emailResult, error: emailError } = await supabase.functions.invoke('unified-email-sender', {
      body: {
        to: email,
        subject: `Welcome to eHomes Vendor Marketplace - ${business_name}`,
        html: emailHtml,
        purpose: 'vendor_welcome'
      }
    });

    let emailStatus = 'sent';
    if (emailError) {
      console.error('Email sending failed:', emailError);
      emailStatus = 'failed';
    }

    // Log the welcome email
    const { error: logError } = await supabase
      .from('vendor_welcome_emails')
      .insert({
        vendor_id,
        email,
        email_status: emailStatus,
        sent_at: new Date().toISOString()
      });

    if (logError) {
      console.error('Error logging welcome email:', logError);
    }

    return new Response(JSON.stringify({ 
      success: true, 
      message: 'Welcome email sent successfully',
      email_status: emailStatus
    }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error: any) {
    console.error('Error in vendor-welcome-email function:', error);
    return new Response(JSON.stringify({ 
      success: false, 
      error: error.message || 'Internal server error' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
};

serve(handler);