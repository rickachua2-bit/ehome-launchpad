import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.56.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") as string;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

interface WelcomeEmailRequest {
  user_id: string;
  email: string;
  business_name: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { user_id, email, business_name }: WelcomeEmailRequest = await req.json();

    if (!user_id || !email || !business_name) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Create email content
    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to eHomes Vendor Marketplace</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
          .tier-badge { background: #6b7280; color: white; padding: 8px 16px; border-radius: 20px; display: inline-block; font-size: 14px; margin: 10px 0; }
          .benefits { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .benefit-item { display: flex; align-items: center; margin: 10px 0; }
          .checkmark { color: #10b981; margin-right: 10px; font-weight: bold; }
          .cta-button { background: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 20px 0; }
          .footer { text-align: center; color: #6b7280; margin-top: 30px; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Welcome to eHomes Vendor Marketplace!</h1>
            <p>Your vendor account has been successfully activated</p>
          </div>
          
          <div class="content">
            <h2>Hello ${business_name}!</h2>
            <p>Congratulations! Your vendor account has been verified and you now have immediate access to our marketplace with <strong>Tier 1 (Basic Vendor)</strong> privileges.</p>
            
            <div class="tier-badge">Basic Vendor (Tier 1)</div>
            
            <div class="benefits">
              <h3>🚀 You can now:</h3>
              <div class="benefit-item">
                <span class="checkmark">✓</span>
                <span>List up to <strong>20 products</strong> on our marketplace</span>
              </div>
              <div class="benefit-item">
                <span class="checkmark">✓</span>
                <span>Access <strong>escrow-protected transactions</strong> for safe payments</span>
              </div>
              <div class="benefit-item">
                <span class="checkmark">✓</span>
                <span>Manage orders through your vendor dashboard</span>
              </div>
              <div class="benefit-item">
                <span class="checkmark">✓</span>
                <span>Connect your <strong>Paystack wallet</strong> for seamless payments</span>
              </div>
              <div class="benefit-item">
                <span class="checkmark">✓</span>
                <span>Access CRM tools and customer messaging</span>
              </div>
              <div class="benefit-item">
                <span class="checkmark">✓</span>
                <span>View analytics and track your business performance</span>
              </div>
            </div>

            <h3>🔝 Ready to Upgrade?</h3>
            <p>Complete your business document verification to unlock higher tiers:</p>
            <ul>
              <li><strong>Tier 2 (Verified):</strong> Up to 50 products + promotional features</li>
              <li><strong>Tier 3 (Trusted):</strong> Unlimited products + featured listings + advanced analytics</li>
            </ul>

            <a href="https://nkqqwzehyakeegrockyt.lovable.app/dashboard/vendor" class="cta-button">
              Access Your Dashboard
            </a>

            <h3>📞 Need Help?</h3>
            <p>Our support team is here to help you get started. Contact us anytime for assistance with:</p>
            <ul>
              <li>Setting up your store and uploading products</li>
              <li>Understanding the tier upgrade process</li>
              <li>Payment and wallet configuration</li>
              <li>General marketplace questions</li>
            </ul>
          </div>
          
          <div class="footer">
            <p>Welcome to the eHomes family! 🏠</p>
            <p>Start selling today and grow your business with us.</p>
            <p><em>This is an automated message. Please do not reply to this email.</em></p>
          </div>
        </div>
      </body>
      </html>
    `;

    // Send email using Resend
    if (!RESEND_API_KEY) {
      console.log('RESEND_API_KEY not configured, skipping email send');
      return new Response(
        JSON.stringify({ success: true, message: "Email sending skipped (no API key)" }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "eHomes Marketplace <noreply@ehomes.ng>",
        to: [email],
        subject: "🎉 Welcome to eHomes Vendor Marketplace - Tier 1 Access Activated!",
        html: emailHtml,
      }),
    });

    if (!emailResponse.ok) {
      const errorText = await emailResponse.text();
      console.error("Resend API error:", errorText);
      throw new Error(`Email sending failed: ${errorText}`);
    }

    const emailResult = await emailResponse.json();
    console.log("Welcome email sent successfully:", emailResult);

    // Log the email event
    await supabase
      .from('vendor_email_logs')
      .insert({
        vendor_user_id: user_id,
        email_type: 'welcome',
        recipient_email: email,
        email_status: 'sent',
        provider_response: emailResult,
        sent_at: new Date().toISOString()
      });

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "Welcome email sent successfully",
        email_id: emailResult.id 
      }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );

  } catch (error: any) {
    console.error("Error sending welcome email:", error);
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message || "Failed to send welcome email" 
      }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
});