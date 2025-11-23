import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-app-session-token',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

// Generate random 6-digit OTP
function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { amount, bankDetails } = await req.json();
    console.log('Requesting withdrawal OTP for amount:', amount);

    // Validate inputs
    if (!amount || amount < 200) {
      return new Response(
        JSON.stringify({ success: false, error: 'Invalid withdrawal amount' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!bankDetails?.bank_name || !bankDetails?.account_number || !bankDetails?.account_name) {
      return new Response(
        JSON.stringify({ success: false, error: 'Complete bank details are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Use service role client
    const supabaseService = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    // Determine user identity
    const appSessionToken = req.headers.get('x-app-session-token');
    let userId: string | null = null;
    let userEmail: string | null = null;

    if (appSessionToken) {
      const { data: sessionData } = await supabaseService
        .from('user_sessions')
        .select('user_id, users ( email )')
        .eq('session_token', appSessionToken)
        .gt('expires_at', new Date().toISOString())
        .maybeSingle();

      if (!sessionData) {
        return new Response(
          JSON.stringify({ success: false, error: 'Invalid or expired session' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      userId = sessionData.user_id;
      // @ts-ignore
      userEmail = sessionData.users?.email ?? null;
    } else {
      const authHeader = req.headers.get('Authorization');
      if (!authHeader) {
        return new Response(
          JSON.stringify({ success: false, error: 'Authentication required' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const supabase = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_ANON_KEY') ?? '',
        { global: { headers: { Authorization: authHeader } } }
      );

      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        return new Response(
          JSON.stringify({ success: false, error: 'Invalid authentication' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      userId = user.id;
      userEmail = user.email ?? null;
    }

    if (!userEmail) {
      return new Response(
        JSON.stringify({ success: false, error: 'User email not found' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Generate OTP
    const otpCode = generateOTP();
    console.log('Generated OTP for user:', userId);

    // Store OTP in database
    const { data: otpRecord, error: otpError } = await supabaseService
      .from('withdrawal_otp_codes')
      .insert({
        user_id: userId,
        otp_code: otpCode,
        withdrawal_amount: amount,
        bank_details: bankDetails
      })
      .select('id')
      .single();

    if (otpError) {
      console.error('Failed to create OTP record:', otpError);
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to generate OTP' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Send OTP via email
    try {
      const emailHtml = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="UTF-8">
            <style>
              body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
              .content { background: #ffffff; padding: 30px; border: 1px solid #e1e8ed; border-top: none; }
              .otp-box { background: #f7fafc; padding: 30px; border-radius: 8px; margin: 30px 0; text-align: center; border: 2px dashed #cbd5e0; }
              .otp-code { font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #667eea; font-family: monospace; }
              .warning { background: #fef2f2; border-left: 4px solid #ef4444; padding: 15px; margin: 20px 0; border-radius: 4px; }
              .footer { text-align: center; padding: 20px; color: #64748b; font-size: 14px; }
              .details { background: #f7fafc; padding: 20px; border-radius: 8px; margin: 20px 0; }
              .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e2e8f0; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1 style="margin: 0;">eHomes Wallet</h1>
                <p style="margin: 10px 0 0 0; opacity: 0.9;">Withdrawal Verification Code</p>
              </div>
              
              <div class="content">
                <p>Hello,</p>
                <p>You requested to withdraw <strong>₦${amount.toLocaleString()}</strong> from your eHomes wallet. Please use the verification code below to complete your withdrawal:</p>
                
                <div class="otp-box">
                  <p style="margin: 0 0 10px 0; font-size: 14px; color: #64748b;">Your Verification Code</p>
                  <div class="otp-code">${otpCode}</div>
                  <p style="margin: 15px 0 0 0; font-size: 12px; color: #64748b;">This code expires in 10 minutes</p>
                </div>
                
                <div class="details">
                  <h3 style="color: #1e293b; margin-bottom: 15px;">Withdrawal Details</h3>
                  <div class="detail-row">
                    <span style="color: #64748b;">Amount:</span>
                    <span style="font-weight: 600;">₦${amount.toLocaleString()}</span>
                  </div>
                  <div class="detail-row">
                    <span style="color: #64748b;">Bank:</span>
                    <span style="font-weight: 600;">${bankDetails.bank_name}</span>
                  </div>
                  <div class="detail-row">
                    <span style="color: #64748b;">Account Number:</span>
                    <span style="font-weight: 600;">${bankDetails.account_number}</span>
                  </div>
                  <div class="detail-row" style="border: none;">
                    <span style="color: #64748b;">Account Name:</span>
                    <span style="font-weight: 600;">${bankDetails.account_name}</span>
                  </div>
                </div>
                
                <div class="warning">
                  <strong>⚠️ Security Warning:</strong> Never share this code with anyone. eHomes staff will never ask for your verification code.
                </div>
                
                <p style="color: #64748b; font-size: 14px; margin-top: 30px;">
                  If you did not request this withdrawal, please secure your account immediately and contact our support team.
                </p>
              </div>
              
              <div class="footer">
                <p><strong>eHomes</strong> - Your Trusted Property Platform</p>
                <p>This is an automated email. Please do not reply to this message.</p>
              </div>
            </div>
          </body>
        </html>
      `;

      await supabaseService.functions.invoke('smtp-email-sender', {
        body: {
          to: userEmail,
          subject: `Withdrawal Verification Code - ${otpCode} - eHomes`,
          html: emailHtml,
          text: `Your eHomes withdrawal verification code is: ${otpCode}\n\nAmount: ₦${amount.toLocaleString()}\nBank: ${bankDetails.bank_name}\nAccount: ${bankDetails.account_number}\n\nThis code expires in 10 minutes. Never share this code with anyone.`,
          template_type: 'withdrawal_otp'
        }
      });

      console.log('OTP email sent successfully');
    } catch (emailError) {
      console.error('Failed to send OTP email:', emailError);
      // Continue anyway - user might still be able to use the code
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Verification code sent to your email',
        data: {
          otp_id: otpRecord.id,
          expires_in: 600 // 10 minutes in seconds
        }
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('OTP request error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error.message || 'Failed to request OTP' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
