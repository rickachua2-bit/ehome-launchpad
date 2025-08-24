import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.56.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") as string;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string;
const SMTP_ENCRYPTION_KEY = Deno.env.get("SMTP_ENCRYPTION_KEY") as string;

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
  purpose: string; // signup | login | password_reset | transaction | test
  user_id?: string | null;
  test_mode?: boolean;
}

function generateOTPCode(): string {
  // 6-digit numeric OTP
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
  sent_via: "smtp";
  provider_used: "smtp";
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
  encryption: string; // TLS | SSL | None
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
    // Close and reconnect with TLS (implicit SSL)
    conn.close();
    const tlsConn = await Deno.connectTls({ hostname: host, port });
    // Re-bind helpers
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

function renderOTPMailHtml(code: string) {
  return `
  <div style="font-family: Arial, sans-serif; background:#0d1b12; padding:24px; color:#eafff3;">
    <div style="max-width:520px; margin:0 auto; background:#0f2a1a; border:1px solid #1f4d33; border-radius:12px; overflow:hidden;">
      <div style="padding:20px 24px; background:linear-gradient(135deg,#10b981,#059669); color:white;">
        <h1 style="margin:0; font-size:20px;">eHomes Security</h1>
      </div>
      <div style="padding:24px;">
        <h2 style="margin:0 0 8px; color:#34d399;">Your eHomes OTP Code</h2>
        <p style="margin:0 0 16px; color:#c7f6df;">Use the 6-digit code below. It expires in 10 minutes.</p>
        <div style="font-size:32px; letter-spacing:8px; font-weight:700; background:#062a19; color:#a7f3d0; padding:16px; text-align:center; border:1px dashed #1f4d33; border-radius:10px;">
          ${code}
        </div>
        <p style="margin:16px 0 0; color:#9be8c8;">Do not share this code with anyone.</p>
      </div>
      <div style="padding:16px 24px; background:#0b2115; color:#7bdcb5; font-size:12px;">
        © ${new Date().getFullYear()} eHomes. All rights reserved.
      </div>
    </div>
  </div>`;
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = (await req.json()) as RequestBody;
    const { email, purpose, user_id, test_mode } = body;

    const smtp = await getSMTPConfig();
    const password = decrypt(smtp.smtp_password_encrypted);

    const subject = "Your eHomes OTP Code";

    // Generate OTP
    const code = generateOTPCode();

    // If not test mode, store OTP in DB with expiry and attempt limits
    if (!test_mode) {
      // Fetch OTP settings for expiry/attempts if available
      const { data: otpSettings } = await supabase
        .from("otp_settings")
        .select("otp_expiry_minutes, max_attempts")
        .maybeSingle();

      const expiryMinutes = otpSettings?.otp_expiry_minutes ?? 10;
      const maxAttempts = otpSettings?.max_attempts ?? 5;

      const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000).toISOString();

      const insertPayload: any = {
        user_id: user_id ?? null,
        email,
        otp_code: code,
        purpose,
        expires_at: expiresAt,
        attempts: 0,
        max_attempts: maxAttempts,
        used: false,
      };

      const { error: insertError } = await supabase.from("otp_verifications").insert(insertPayload);
      if (insertError) {
        console.error("Error storing OTP:", insertError);
        throw new Error(
          insertError.message || 'Failed to store OTP record (DB). Contact support.'
        );
      }
    }

    // Send via SMTP with up to 3 retries
    const html = renderOTPMailHtml(code);
    const text = `Your OTP code is ${code}. It expires in 10 minutes. Do not share with anyone.`;

    let lastError: any = null;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        await sendSMTP({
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

        return new Response(
          JSON.stringify({ success: true, message: "OTP sent via SMTP", expires_in_minutes: 10 }),
          { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } },
        );
      } catch (err) {
        lastError = err;
        if (attempt === 3) break;
        await new Promise((r) => setTimeout(r, 500 * attempt));
      }
    }

    // Log failure
    await logEmailAttempt({
      recipient_email: email,
      sender_email: smtp.from_email,
      subject,
      template_type: "otp",
      delivery_status: "failed",
      error_message: lastError?.message || String(lastError),
      retry_count: 3,
      sent_via: "smtp",
      provider_used: "smtp",
      fallback_used: false,
      attempt_details: { error: lastError?.message || lastError },
    });

    return new Response(
      JSON.stringify({ success: false, message: "Unable to send OTP via SMTP. Check SMTP settings." }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } },
    );
  } catch (error: any) {
    console.error("otp-smtp-sender error:", error);
    return new Response(
      JSON.stringify({ success: false, message: error.message || "Unexpected error" }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } },
    );
  }
});
