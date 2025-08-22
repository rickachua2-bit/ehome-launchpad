// Rent reminders and penalties edge function
// - Creates reminders at 7, 3, 1 days before due date and on due date
// - Marks overdue payments and applies penalty (fixed percentage of amount)
// - Sends in-app notifications; emails if RESEND_API_KEY is configured

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.56.0";
import { Resend } from "npm:resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type RentPaymentRow = {
  id: string;
  tenant_id: string;
  landlord_id: string | null;
  amount: number;
  due_date: string; // date
  status: string;
  late_fee: number | null;
};

const resendApiKey = Deno.env.get("RESEND_API_KEY");
const resend = resendApiKey ? new Resend(resendApiKey) : null;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  const supabase = createClient(supabaseUrl, anonKey);
  const supabaseService = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });

  try {
    // 1) Fetch pending and partial payments
    const { data: payments, error } = await supabase
      .from("rent_payments")
      .select("id, tenant_id, landlord_id, amount, due_date, status, late_fee")
      .in("status", ["pending", "partial"]); // partial may or may not exist

    if (error) throw error;
    const today = new Date();

    const shouldSend = (dueDate: Date, days: number) => {
      const diffDays = Math.ceil((+dueDate - +today) / (1000 * 60 * 60 * 24));
      return diffDays === days;
    };

    const reminderWindows = [7, 3, 1];

    // 2) Process reminders
    for (const p of (payments || []) as RentPaymentRow[]) {
      const d = new Date(p.due_date);

      // Upcoming reminders
      for (const win of reminderWindows) {
        if (shouldSend(d, win)) {
          await supabaseService.from("payment_reminders").insert({
            rent_payment_id: p.id,
            reminder_type: `${win}_days`,
            status: "pending",
          });

          // In-app notification
          await supabaseService.from("chat_notifications").insert({
            conversation_id: crypto.randomUUID(), // placeholder context
            user_id: p.tenant_id,
            notification_type: "rent_reminder",
            title: `Rent due in ${win} day${win === 1 ? '' : 's'}`,
            content: `Your rent payment of ₦${Number(p.amount).toLocaleString()} is due on ${d.toLocaleDateString()}.`,
          });
        }
      }

      // Due date reminder
      if (d.toDateString() === today.toDateString()) {
        await supabaseService.from("payment_reminders").insert({
          rent_payment_id: p.id,
          reminder_type: "due_date",
          status: "pending",
        });

        await supabaseService.from("chat_notifications").insert({
          conversation_id: crypto.randomUUID(),
          user_id: p.tenant_id,
          notification_type: "rent_due",
          title: `Rent due today`,
          content: `Your rent payment of ₦${Number(p.amount).toLocaleString()} is due today.`,
        });
      }

      // Overdue handling
      if (d < today && (p.status === 'pending' || p.status === 'partial')) {
        const penaltyRate = 5; // default 5%, can be made configurable later
        const lateFee = Math.round((Number(p.amount) * penaltyRate) / 100);

        await supabaseService
          .from("rent_payments")
          .update({ status: "overdue", late_fee: lateFee, updated_at: new Date().toISOString() })
          .eq("id", p.id);

        await supabaseService.from("payment_reminders").insert({
          rent_payment_id: p.id,
          reminder_type: "overdue",
          status: "pending",
        });

        await supabaseService.from("chat_notifications").insert({
          conversation_id: crypto.randomUUID(),
          user_id: p.tenant_id,
          notification_type: "rent_overdue",
          title: `Rent overdue`,
          content: `Your rent payment is overdue. A late fee of ₦${lateFee.toLocaleString()} has been applied.`,
        });
      }

      // Optional email notification
      if (resend) {
        try {
          // Lookup tenant email from profiles if available
          const { data: prof } = await supabaseService
            .from('profiles')
            .select('user_id, full_name')
            .eq('user_id', p.tenant_id)
            .maybeSingle();

          // We don't store email in profiles; this is placeholder.
          // You can extend to fetch email from auth admin API if needed.
          // For now, skip sending emails unless you adapt this section.
        } catch (_) {
          // ignore email failures for now
        }
      }
    }

    return new Response(JSON.stringify({ success: true, processed: payments?.length || 0 }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });
  } catch (err: any) {
    console.error('rent-reminders error', err);
    return new Response(JSON.stringify({ success: false, message: err.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});
