import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-app-session-token',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { amount, bankDetails } = await req.json();
    
    // Initialize Supabase client
    const supabaseService = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    // Get user from session - support both app session and Supabase auth
    const appSessionToken = req.headers.get('x-app-session-token');
    const authHeader = req.headers.get('Authorization');
    let userId: string | null = null;
    let userEmail: string | null = null;

    if (appSessionToken) {
      // Try app session first
      const { data: sessionData } = await supabaseService
        .from('user_sessions')
        .select('user_id, users ( email )')
        .eq('session_token', appSessionToken)
        .gt('expires_at', new Date().toISOString())
        .maybeSingle();

      if (sessionData) {
        userId = sessionData.user_id;
        // @ts-ignore
        userEmail = sessionData.users?.email;
      }
    } else if (authHeader) {
      // Fallback to Supabase auth
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_ANON_KEY') ?? '',
        { global: { headers: { Authorization: authHeader } } }
      );

      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (!authError && user) {
        userId = user.id;
        userEmail = user.email ?? null;
      }
    }

    if (!userId || !userEmail) {
      return new Response(
        JSON.stringify({ success: false, error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Generate 6-digit OTP
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Store OTP in database
    const { error: insertError } = await supabaseService
      .from('withdrawal_otp_codes')
      .insert({
        user_id: userId,
        otp_code: otpCode,
        withdrawal_amount: amount,
        bank_details: bankDetails,
        expires_at: expiresAt.toISOString(),
        verified: false,
        attempts: 0,
        max_attempts: 3
      });

    if (insertError) {
      console.error('Failed to store OTP:', insertError);
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to generate OTP' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Send OTP via email
    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #ffffff; padding: 30px; border: 1px solid #e1e8ed; }
            .otp-box { background: #f7fafc; border: 2px dashed #667eea; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px; }
            .otp-code { font-size: 36px; font-weight: bold; color: #667eea; letter-spacing: 8px; }
            .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 style="margin: 0;">eHomes Withdrawal OTP</h1>
            </div>
            <div class="content">
              <p>You requested to withdraw <strong>₦${amount.toLocaleString()}</strong> from your eHomes wallet.</p>
              
              <div class="otp-box">
                <p style="margin: 0 0 10px 0; color: #64748b;">Your Verification Code</p>
                <div class="otp-code">${otpCode}</div>
                <p style="margin: 10px 0 0 0; color: #64748b; font-size: 12px;">Valid for 10 minutes</p>
              </div>

              <div class="warning">
                <strong>⚠️ Security Warning</strong><br>
                Never share this code with anyone. eHomes staff will never ask for your OTP.
              </div>

              <p><strong>Withdrawal Details:</strong></p>
              <ul>
                <li>Bank: ${bankDetails.bank_name}</li>
                <li>Account: ${bankDetails.account_number}</li>
                <li>Account Name: ${bankDetails.account_name}</li>
              </ul>

              <p style="color: #64748b; font-size: 14px; margin-top: 30px;">
                If you didn't request this withdrawal, please secure your account immediately.
              </p>
            </div>
          </div>
        </body>
      </html>
    `;

    await supabaseService.functions.invoke('smtp-email-sender', {
      body: {
        to: userEmail,
        subject: `Withdrawal OTP: ${otpCode} - eHomes`,
        html: emailHtml,
        text: `Your eHomes withdrawal OTP is: ${otpCode}\n\nAmount: ₦${amount}\nBank: ${bankDetails.bank_name}\nValid for 10 minutes.\n\nNever share this code with anyone.`,
        template_type: 'withdrawal_otp'
      }
    });

    console.log('OTP generated and sent for withdrawal:', amount);

    return new Response(
      JSON.stringify({ 
        success: true,
        message: 'OTP sent to your email'
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('Withdrawal OTP generation error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
