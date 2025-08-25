import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Types kept minimal to avoid tight coupling with DB types
interface EscrowTx {
  id: string;
  payer_id: string;
  payee_id: string;
  escrow_type: string;
  amount: number;
  currency?: string;
  status: string;
  auto_release_date?: string | null;
  dispute_reason?: string | null;
  admin_notes?: string | null;
  release_conditions?: Record<string, any> | null;
}

serve(async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  const url = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !serviceKey) {
    return new Response(JSON.stringify({ error: 'Missing Supabase env vars' }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }

  const admin = createClient(url, serviceKey);

  try {
    const nowIso = new Date().toISOString();

    // 1) Fetch eligible escrow transactions for auto-release (generic table)
    const { data: escrows, error: escrowsErr } = await admin
      .from('escrow_transactions')
      .select('*')
      .in('status', ['funded', 'held'])
      .lte('auto_release_date', nowIso)
      .or('dispute_raised_at.is.null,dispute_raised_at.eq.' ) // allow null or empty
      .is('admin_hold', null); // treat admin_hold = null/false as eligible

    if (escrowsErr) throw escrowsErr;

    let processed = 0;
    let failed = 0;
    const failures: Array<{ id: string; reason: string }> = [];

    for (const tx of (escrows || []) as any as EscrowTx[]) {
      try {
        if (!tx.payee_id || !tx.amount || tx.amount <= 0) {
          failures.push({ id: tx.id, reason: 'Invalid payee or amount' });
          failed++;
          continue;
        }

        // Skip if flagged by admin in notes (optional convention)
        if (tx.admin_notes && /hold|manual/i.test(tx.admin_notes)) {
          continue;
        }

        // Get or create payee wallet
        const { data: wallet, error: walletErr } = await admin
          .from('wallets')
          .select('*')
          .eq('user_id', tx.payee_id)
          .single();

        let walletId: string;
        let currentBalance = 0;

        if (walletErr && walletErr.code !== 'PGRST116') throw walletErr;

        if (!wallet) {
          const { data: newWallet, error: createWalletErr } = await admin
            .from('wallets')
            .insert({ user_id: tx.payee_id, balance: 0, currency: tx.currency || 'NGN' })
            .select()
            .single();
          if (createWalletErr) throw createWalletErr;
          walletId = newWallet.id;
          currentBalance = newWallet.balance || 0;
        } else {
          walletId = wallet.id;
          currentBalance = wallet.balance || 0;
        }

        // Credit wallet balance
        const newBalance = Number(currentBalance) + Number(tx.amount);
        const { error: updateBalErr } = await admin
          .from('wallets')
          .update({ balance: newBalance })
          .eq('id', walletId);
        if (updateBalErr) throw updateBalErr;

        // Record wallet transaction
        const { error: wtxErr } = await admin.from('wallet_transactions').insert({
          wallet_id: walletId,
          user_id: tx.payee_id,
          transaction_type: 'credit',
          amount: tx.amount,
          description: `Escrow release (${tx.escrow_type})`,
          reference: `escrow_release_${tx.id}`,
          status: 'completed',
        });
        if (wtxErr) throw wtxErr;

        // Update escrow transaction status
        const { error: upEscErr } = await admin
          .from('escrow_transactions')
          .update({ status: 'released', released_at: new Date().toISOString() })
          .eq('id', tx.id);
        if (upEscErr) throw upEscErr;

        // Log escrow event
        const { error: evErr } = await admin.from('escrow_events').insert({
          escrow_id: tx.id,
          event_type: 'released',
          event_description: 'Escrow auto-released by rules engine',
          metadata: { auto: true, rule: 'auto_release_date' },
        });
        if (evErr) throw evErr;

        processed++;
      } catch (innerErr: any) {
        console.error('Failed to process escrow', tx.id, innerErr?.message || innerErr);
        failures.push({ id: tx.id, reason: innerErr?.message || 'unknown' });
        failed++;
      }
    }

    // 2) Also process co-broking escrow transactions by scheduled_release_date
    const { data: cbe, error: cbeErr } = await admin
      .from('co_broking_escrow_transactions')
      .select('id, deal_id, transaction_amount, transaction_status, scheduled_release_date')
      .in('transaction_status', ['held', 'pending'])
      .lte('scheduled_release_date', nowIso);
    if (cbeErr) throw cbeErr;

    for (const row of cbe || []) {
      try {
        // Check for open disputes on the deal
        const { data: openDisputes, error: dispErr } = await admin
          .from('co_broking_disputes')
          .select('id')
          .eq('deal_id', row.deal_id)
          .eq('current_status', 'open');
        if (dispErr) throw dispErr;
        if (openDisputes && openDisputes.length > 0) continue; // skip if disputed

        // For co-broking, just mark as released; actual commission split handled elsewhere
        const { error: updErr } = await admin
          .from('co_broking_escrow_transactions')
          .update({ transaction_status: 'released', actual_release_date: new Date().toISOString() })
          .eq('id', row.id);
        if (updErr) throw updErr;

        processed++;
      } catch (cbErr) {
        console.error('Failed to process co-broking escrow', row.id, cbErr);
        failed++;
      }
    }

    const body = { success: true, processed, failed, failures };
    return new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } });
  } catch (error: any) {
    console.error('auto-release-escrow-rules error:', error);
    return new Response(JSON.stringify({ error: error.message || 'Internal error' }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
});
