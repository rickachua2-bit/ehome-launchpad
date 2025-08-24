import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.56.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") as string;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string;
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") as string | undefined;
const ALERT_EMAILS = Deno.env.get("ALERT_EMAILS") || ""; // comma-separated

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const resend = RESEND_API_KEY ? new Resend(RESEND_API_KEY) : undefined;

interface Payload {
  fraud_alert_id?: string;
  legal_request_id?: string;
}

async function buildAlertContext(fraud_alert_id?: string, legal_request_id?: string) {
  let alert: any = null;
  if (fraud_alert_id) {
    const { data } = await supabase
      .from('fraud_alerts')
      .select('*, legal_request:legal_request_id(*)')
      .eq('id', fraud_alert_id)
      .maybeSingle();
    alert = data;
  }

  if (!alert && legal_request_id) {
    alert = { legal_request_id };
    const { data: legal } = await supabase
      .from('legal_services_requests')
      .select('*')
      .eq('id', legal_request_id)
      .maybeSingle();
    alert.legal_request = legal;
  }

  // fetch user profile for name and email if available
  const userId = alert?.legal_request?.user_id as string | undefined;
  let userProfile: any = null;
  if (userId) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('user_id, full_name, phone')
      .eq('user_id', userId)
      .maybeSingle();
    userProfile = profile;
  }

  return { alert, userProfile };
}

async function sendEmail(subject: string, html: string) {
  if (!resend) return { sent: false, reason: 'RESEND_API_KEY not set' };
  const recipients = ALERT_EMAILS
    .split(',')
    .map((e) => e.trim())
    .filter(Boolean);
  if (recipients.length === 0) return { sent: false, reason: 'ALERT_EMAILS not configured' };

  const resp = await resend.emails.send({
    from: "eHomes Alerts <alerts@resend.dev>",
    to: recipients,
    subject,
    html,
  });
  return { sent: true, resp };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const payload: Payload = await req.json();
    const { alert, userProfile } = await buildAlertContext(payload.fraud_alert_id, payload.legal_request_id);

    if (!alert?.legal_request) {
      return new Response(JSON.stringify({ error: 'No legal request found' }), { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } });
    }

    const request = alert.legal_request;
    const subject = `[Fraud Alert] Fraudulent Document Detected on eHomes`;
    const viewUrl = `${SUPABASE_URL.replace('supabase.co', 'supabase.co')}`; // placeholder to avoid leaking URL variants

    const html = `
      <div>
        <h2>Fraudulent Document Flagged</h2>
        <p><strong>Request ID:</strong> ${request.request_reference || request.id}</p>
        <p><strong>User:</strong> ${userProfile?.full_name || request.user_id}</p>
        <p><strong>Service Type:</strong> ${request.service_type}</p>
        <p><strong>Document Type:</strong> ${request.document_type}</p>
        <p><strong>Date Submitted:</strong> ${new Date(request.created_at).toLocaleString()}</p>
        <p><strong>Description:</strong> ${alert.description || 'Fraudulent/Invalid document detected.'}</p>
        <p>
          <a href="https://ehomes.lovable.app/admin/services/legal/fraud-alerts" target="_blank">Review Case</a>
        </p>
      </div>
    `;

    const emailResult = await sendEmail(subject, html);

    // Update flags
    if (alert.id) {
      await supabase
        .from('fraud_alerts')
        .update({ email_sent: emailResult.sent, in_app_notification_sent: true })
        .eq('id', alert.id);
    }

    // Add an admin alert log row
    await supabase.from('admin_alert_logs').insert({
      alert_type: 'fraud_detected',
      message: `Fraudulent document flagged in Verification Request ${request.request_reference || request.id}`,
      recipients: ALERT_EMAILS ? ALERT_EMAILS.split(',').map((e) => e.trim()) : [],
      meta: {
        legal_request_id: request.id,
        request_reference: request.request_reference,
        user_id: request.user_id,
        service_type: request.service_type,
        document_type: request.document_type,
      }
    });

    return new Response(JSON.stringify({ ok: true, email: emailResult }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    });
  } catch (e: any) {
    console.error('legal-fraud-alerts error', e);
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    });
  }
});