import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.56.0";
import { hash } from "https://deno.land/x/scrypt@v4.2.1/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") as string;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string;
const SMTP_ENCRYPTION_KEY = Deno.env.get("SMTP_ENCRYPTION_KEY") as string;
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") as string;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

function decrypt(encryptedText: string): string {
  try {
    const decoded = atob(encryptedText);
    return decoded
      .split("")
      .map((char, i) =>
        String.fromCharCode(
          char.charCodeAt(0) ^ SMTP_ENCRYPTION_KEY.charCodeAt(i % SMTP_ENCRYPTION_KEY.length),
        )
      )
      .join("");
  } catch (_err) {
    throw new Error("Failed to decrypt SMTP password");
  }
}

interface RequestBody {
  email: string;
  purpose: string;
  user_id?: string | null;
  test_mode?: boolean;
}

function generateOTPCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

async function getSMTPConfig() {
  const { data, error } = await supabase
    .from("smtp_settings")
    .select("smtp_host, smtp_port, encryption_type, smtp_username, smtp_password_encrypted, from_email, from_name, is_enabled")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error || !data) throw new Error("SMTP settings not configured");
  if (!data.is_enabled) throw new Error("SMTP is disabled in settings");
  if (!data.smtp_password_encrypted) throw new Error("No SMTP password configured");

  return data;
}

async function logEmailAttempt(params: {
  recipient_email: string;
  sender_email: string;
  subject: string;
  template_type: string;
  delivery_status: string;
  error_message?: string;
  retry_count: number;
  sent_via: string;
  provider_used: string;
  fallback_used: boolean;
  attempt_details?: any;
}) {
  await supabase.from("email_delivery_logs").insert({
    recipient_email: params.recipient_email,
    sender_email: params.sender_email,
    subject: params.subject,
    template_type: params.template_type,
    delivery_status: params.delivery_status,
    error_message: params.error_message ?? null,
    retry_count: params.retry_count,
    sent_via: params.sent_via,
    provider_used: params.provider_used,
    fallback_used: params.fallback_used,
    attempt_details: params.attempt_details ?? null,
  });
}

// Send email via Resend API
async function sendViaResend(params: {
  to: string;
  subject: string;
  html: string;
  from: string;
}): Promise<boolean> {
  if (!RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY not configured");
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: params.from,
      to: [params.to],
      subject: params.subject,
      html: params.html,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Resend API error: ${error}`);
  }

  return true;
}

// Minimal SMTP with STARTTLS/SSL
async function sendSMTP({
  host,
  port,
  encryption,
  username,
  password,
  from,
  to,
  subject,
  html,
  text,
}: {
  host: string;
  port: number;
  encryption: string;
  username: string;
  password: string;
  from: string;
  to: string;
  subject: string;
  html: string;
  text: string;
}) {
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  const conn = await Deno.connect({ hostname: host, port });
  async function readLine() {
    const buf = new Uint8Array(4096);
    const n = await conn.read(buf);
    if (!n) throw new Error("SMTP: no response");
    return decoder.decode(buf.subarray(0, n));
  }
  async function write(cmd: string) {
    await conn.write(encoder.encode(cmd + "\r\n"));
  }

  let resp = await readLine();
  if (!resp.startsWith("220")) throw new Error("SMTP greeting failed: " + resp);

  await write(`EHLO ${host}`);
  resp = await readLine();
  if (!resp.startsWith("250")) throw new Error("EHLO failed: " + resp);

  const useTLS = encryption === "TLS" || port === 587;
  const useSSL = encryption === "SSL" || port === 465;

  if (useSSL) {
    conn.close();
    const tlsConn = await Deno.connectTls({ hostname: host, port });
    // @ts-ignore
    conn = tlsConn;
    await write(`EHLO ${host}`);
    resp = await readLine();
    if (!resp.startsWith("250")) throw new Error("EHLO over SSL failed: " + resp);
  } else if (useTLS) {
    await write("STARTTLS");
    resp = await readLine();
    if (!resp.startsWith("220")) throw new Error("STARTTLS not supported: " + resp);
    const tlsConn = await (conn as Deno.Conn & { startTls?: any }).startTls?.({
      hostname: host,
      port,
    });
    if (!tlsConn) throw new Error("Failed to start TLS session");
    // @ts-ignore
    conn = tlsConn;
    await write(`EHLO ${host}`);
    resp = await readLine();
    if (!resp.startsWith("250")) throw new Error("EHLO after STARTTLS failed: " + resp);
  }

  await write("AUTH LOGIN");
  resp = await readLine();
  if (!resp.startsWith("334")) throw new Error("AUTH LOGIN not accepted");
  await write(btoa(username));
  resp = await readLine();
  if (!resp.startsWith("334")) throw new Error("Username not accepted");
  await write(btoa(password));
  resp = await readLine();
  if (!resp.startsWith("235")) throw new Error("SMTP auth failed: " + resp);

  await write(`MAIL FROM:<${from}>`);
  resp = await readLine();
  if (!resp.startsWith("250")) throw new Error("MAIL FROM failed: " + resp);

  await write(`RCPT TO:<${to}>`);
  resp = await readLine();
  if (!resp.startsWith("250")) throw new Error("RCPT TO failed: " + resp);

  await write("DATA");
  resp = await readLine();
  if (!resp.startsWith("354")) throw new Error("DATA not accepted: " + resp);

  const boundary = "----=_eHomesBoundary" + crypto.randomUUID();
  const headers = [
    `From: ${from}`,
    `To: ${to}`,
    `Subject: ${subject}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary=${boundary}`,
  ].join("\r\n");

  const payload = [
    headers,
    "",
    `--${boundary}`,
    "Content-Type: text/plain; charset=utf-8",
    "",
    text,
    `--${boundary}`,
    "Content-Type: text/html; charset=utf-8",
    "",
    html,
    `--${boundary}--`,
    ".",
  ].join("\r\n");

  await write(payload);
  resp = await readLine();
  if (!resp.startsWith("250")) throw new Error("SMTP send failed: " + resp);

  await write("QUIT");
  try { await conn.close(); } catch (_) {}
}

function renderOTPMailHtml(code: string, purpose: string, expiryMinutes: number) {
  const purposeNames: Record<string, string> = {
    'signup': 'Account Verification',
    'login': 'Login Verification',
    'password_reset': 'Password Reset',
    'wallet_funding': 'Wallet Funding',
    'fund_transfer': 'Fund Transfer',
    'withdrawal': 'Withdrawal Request',
    'property_transaction': 'Property Transaction',
  };
  const displayPurpose = purposeNames[purpose] || 'Verification';

  return `
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #f9f9f9; padding: 20px;">
    <div style="background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
      <div style="width: 60px; height: 60px; background-color: rgba(255,255,255,0.2); border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center;">
        <span style="font-size: 24px;">🔐</span>
      </div>
      <h1 style="margin: 0; font-size: 28px; font-weight: 600;">eHomes Verification</h1>
      <p style="margin: 10px 0 0; opacity: 0.9; font-size: 16px;">${displayPurpose}</p>
    </div>
    <div style="background-color: white; padding: 40px; border-radius: 0 0 12px 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
      <h2 style="color: #1f2937; margin: 0 0 24px; font-size: 20px; font-weight: 600;">Your Security Code</h2>
      <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin-bottom: 30px;">
        Here's your verification code for ${displayPurpose.toLowerCase()}:
      </p>
      <div style="text-align: center; margin: 30px 0;">
        <div style="display: inline-block; background: linear-gradient(135deg, #f0fdf4, #d1fae5); border: 2px solid #10b981; border-radius: 12px; padding: 20px 30px;">
          <span style="font-size: 32px; font-weight: 700; color: #059669; letter-spacing: 4px; font-family: 'Courier New', monospace;">${code}</span>
        </div>
      </div>
      <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 16px; border-radius: 0 8px 8px 0; margin: 24px 0;">
        <p style="margin: 0; color: #92400e; font-size: 14px; font-weight: 500;">
          ⚠️ <strong>Security Notice:</strong> This code expires in ${expiryMinutes} minutes. Never share this code with anyone.
        </p>
      </div>
      <div style="margin-top: 30px; padding: 20px; background-color: #f9fafb; border-radius: 8px; text-align: center;">
        <p style="color: #6b7280; font-size: 12px; margin: 0 0 8px;">
          If you didn't request this verification code, please ignore this email or contact our support team.
        </p>
        <p style="color: #6b7280; font-size: 12px; margin: 0; font-weight: 500;">
          © ${new Date().getFullYear()} eHomes Platform • Secure Property & Financial Services
        </p>
      </div>
    </div>
  </div>`;
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const requestId = crypto.randomUUID();
  console.log(`[${requestId}] OTP Request started at ${new Date().toISOString()}`);

  try {
    const body = (await req.json()) as RequestBody;
    const { email, purpose, user_id, test_mode } = body;

    console.log(`[${requestId}] Processing OTP for email: ${email}, purpose: ${purpose}`);

    // Check rate limiting (max 3 OTP requests per 5 minutes)
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
    const { data: recentOTPs, error: rateLimitError } = await supabase
      .from('otp_verifications')
      .select('id')
      .eq('email', email)
      .gte('created_at', fiveMinutesAgo);

    if (!rateLimitError && recentOTPs && recentOTPs.length >= 3) {
      console.log(`[${requestId}] Rate limit exceeded for ${email}`);
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: "Too many OTP requests. Please wait 5 minutes before trying again." 
        }),
        { status: 429, headers: { "Content-Type": "application/json", ...corsHeaders } },
      );
    }

    const subject = "Your eHomes OTP Code";
    const code = generateOTPCode();

    // Fetch OTP settings
    const { data: otpSettings } = await supabase
      .from("otp_settings")
      .select("otp_expiry_minutes, max_attempts")
      .maybeSingle();

    const expiryMinutes = otpSettings?.otp_expiry_minutes ?? 10;
    const maxAttempts = otpSettings?.max_attempts ?? 5;
    const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000).toISOString();

    // **CRITICAL SECURITY: Hash the OTP before storing**
    const hashedCode = await hash(code);

    if (!test_mode) {
      const insertPayload: any = {
        user_id: user_id ?? null,
        email,
        otp_code: hashedCode, // Store hashed, not plaintext!
        purpose,
        expires_at: expiresAt,
        attempts: 0,
        max_attempts: maxAttempts,
        is_used: false,
      };

      const { error: insertError } = await supabase.from("otp_verifications").insert(insertPayload);
      if (insertError) {
        console.error(`[${requestId}] Error storing OTP:`, insertError);
        throw new Error(insertError.message || 'Failed to store OTP record');
      }
      console.log(`[${requestId}] OTP stored successfully (hashed)`);
    }

    const html = renderOTPMailHtml(code, purpose, expiryMinutes);
    const text = `Your OTP code is ${code}. It expires in ${expiryMinutes} minutes. Do not share with anyone.`;

    let smtpSuccess = false;
    let smtpError: any = null;

    // Try SMTP first with timeout
    try {
      const smtp = await getSMTPConfig();
      const password = decrypt(smtp.smtp_password_encrypted);

      console.log(`[${requestId}] Attempting SMTP delivery...`);
      
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          // Add 10 second timeout to prevent hanging
          const smtpPromise = sendSMTP({
            host: smtp.smtp_host,
            port: Number(smtp.smtp_port),
            encryption: smtp.encryption_type,
            username: smtp.smtp_username,
            password,
            from: `${smtp.from_name} <${smtp.from_email}>`,
            to: email,
            subject,
            html,
            text,
          });

          const timeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error('SMTP connection timeout (10s)')), 10000)
          );

          await Promise.race([smtpPromise, timeoutPromise]);

          await logEmailAttempt({
            recipient_email: email,
            sender_email: smtp.from_email,
            subject,
            template_type: "otp",
            delivery_status: "sent",
            retry_count: attempt - 1,
            sent_via: "smtp",
            provider_used: "smtp",
            fallback_used: false,
          });

          console.log(`[${requestId}] ✅ SMTP delivery successful`);
          smtpSuccess = true;
          break;
        } catch (err) {
          smtpError = err;
          console.log(`[${requestId}] SMTP attempt ${attempt} failed:`, err.message);
          if (attempt < 3) await new Promise((r) => setTimeout(r, 500 * attempt));
        }
      }
    } catch (err) {
      smtpError = err;
      console.error(`[${requestId}] SMTP configuration error:`, err.message);
    }

    // If SMTP failed, try Resend as fallback
    if (!smtpSuccess && RESEND_API_KEY) {
      console.log(`[${requestId}] SMTP failed, attempting Resend fallback...`);
      
      try {
        await sendViaResend({
          to: email,
          subject,
          html,
          // Use Resend's default verified domain for reliable delivery
          from: "eHomes <onboarding@resend.dev>",
        });

        await logEmailAttempt({
          recipient_email: email,
          sender_email: "noreply@ehomesng.com",
          subject,
          template_type: "otp",
          delivery_status: "sent",
          retry_count: 0,
          sent_via: "resend",
          provider_used: "resend",
          fallback_used: true,
        });

        console.log(`[${requestId}] ✅ Resend fallback successful`);

        return new Response(
          JSON.stringify({ 
            success: true, 
            message: "OTP sent successfully", 
            expires_in_minutes: expiryMinutes,
            provider: "resend"
          }),
          { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } },
        );
      } catch (resendError: any) {
        console.error(`[${requestId}] ❌ Resend fallback failed:`, resendError.message);
        
        await logEmailAttempt({
          recipient_email: email,
          sender_email: "noreply@ehomesng.com",
          subject,
          template_type: "otp",
          delivery_status: "failed",
          error_message: `SMTP: ${smtpError?.message || 'Unknown'} | Resend: ${resendError.message}`,
          retry_count: 3,
          sent_via: "resend",
          provider_used: "resend",
          fallback_used: true,
          attempt_details: { smtp_error: smtpError?.message, resend_error: resendError.message },
        });

        return new Response(
          JSON.stringify({ 
            success: false, 
            message: "Unable to send OTP. Both SMTP and backup email service failed. Please contact support.",
            technical_details: "Email delivery systems unavailable"
          }),
          { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } },
        );
      }
    }

    // If SMTP succeeded
    if (smtpSuccess) {
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: "OTP sent via SMTP", 
          expires_in_minutes: expiryMinutes,
          provider: "smtp"
        }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } },
      );
    }

    // If no fallback available
    await logEmailAttempt({
      recipient_email: email,
      sender_email: "noreply@ehomesng.com",
      subject,
      template_type: "otp",
      delivery_status: "failed",
      error_message: smtpError?.message || "SMTP failed and no fallback configured",
      retry_count: 3,
      sent_via: "smtp",
      provider_used: "smtp",
      fallback_used: false,
      attempt_details: { error: smtpError?.message || smtpError },
    });

    console.log(`[${requestId}] ❌ All delivery methods failed`);

    return new Response(
      JSON.stringify({ 
        success: false, 
        message: "Unable to send OTP via SMTP. Check SMTP settings or configure backup email service." 
      }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } },
    );
  } catch (error: any) {
    console.error(`[${requestId}] ❌ Critical error:`, error);
    return new Response(
      JSON.stringify({ success: false, message: error.message || "Unexpected error" }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } },
    );
  }
});