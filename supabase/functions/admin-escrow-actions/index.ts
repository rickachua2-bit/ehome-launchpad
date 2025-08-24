import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.56.0';
import { corsHeaders } from '../_shared/cors.ts';

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

interface AdminEscrowActionRequest {
  action: 'release' | 'refund' | 'dispute_resolve';
  escrowId: string;
  adminUserId: string;
  reason?: string;
  releaseToAgent?: boolean;
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { action, escrowId, adminUserId, reason, releaseToAgent = true }: AdminEscrowActionRequest = await req.json();

    console.log(`Admin ${adminUserId} performing ${action} on escrow ${escrowId}`);

    // Get escrow transaction details
    const { data: escrowData, error: fetchError } = await supabase
      .from('escrow_transactions')
      .select('*, inspection_bookings(*)')
      .eq('id', escrowId)
      .single();

    if (fetchError || !escrowData) {
      throw new Error('Escrow transaction not found');
    }

    const inspection = escrowData.inspection_bookings;
    if (!inspection) {
      throw new Error('Associated inspection booking not found');
    }

    let updateData: any = {};
    let walletTransactionData: any = {};
    let releaseData: any = {};

    switch (action) {
      case 'release':
        // Release funds to agent (or back to user)
        const recipientId = releaseToAgent ? inspection.agent_id : inspection.user_id;
        const platformCommission = escrowData.amount * 0.05; // 5% platform fee
        const netAmount = escrowData.amount - platformCommission;

        // Update escrow status
        updateData = {
          status: 'released',
          released_at: new Date().toISOString(),
          admin_notes: reason
        };

        // Create wallet transaction for recipient
        walletTransactionData = {
          user_id: recipientId,
          transaction_type: 'escrow_release',
          amount: netAmount,
          currency: 'NGN',
          status: 'completed',
          description: `Escrow release for inspection ${inspection.booking_reference}`,
          metadata: {
            escrow_id: escrowId,
            inspection_id: inspection.id,
            platform_commission: platformCommission,
            released_by: adminUserId
          }
        };

        // Create escrow release record
        releaseData = {
          escrow_transaction_id: escrowId,
          inspection_booking_id: inspection.id,
          amount: escrowData.amount,
          net_amount: netAmount,
          platform_commission: platformCommission,
          released_to: releaseToAgent ? 'agent' : 'user',
          release_type: 'admin_manual',
          reason: reason,
          processed_by: adminUserId
        };

        break;

      case 'refund':
        // Refund to user
        updateData = {
          status: 'refunded',
          released_at: new Date().toISOString(),
          admin_notes: reason
        };

        walletTransactionData = {
          user_id: inspection.user_id,
          transaction_type: 'escrow_refund',
          amount: escrowData.amount,
          currency: 'NGN',
          status: 'completed',
          description: `Escrow refund for inspection ${inspection.booking_reference}`,
          metadata: {
            escrow_id: escrowId,
            inspection_id: inspection.id,
            refund_reason: reason,
            processed_by: adminUserId
          }
        };

        releaseData = {
          escrow_transaction_id: escrowId,
          inspection_booking_id: inspection.id,
          amount: escrowData.amount,
          net_amount: escrowData.amount,
          platform_commission: 0,
          released_to: 'user',
          release_type: 'admin_refund',
          reason: reason,
          processed_by: adminUserId
        };

        break;

      case 'dispute_resolve':
        updateData = {
          status: 'resolved',
          dispute_raised_at: null,
          dispute_reason: null,
          admin_notes: reason
        };
        break;

      default:
        throw new Error('Invalid action');
    }

    // Start transaction
    const { error: escrowUpdateError } = await supabase
      .from('escrow_transactions')
      .update(updateData)
      .eq('id', escrowId);

    if (escrowUpdateError) {
      console.error('Error updating escrow:', escrowUpdateError);
      throw escrowUpdateError;
    }

    // Create wallet transaction if releasing/refunding funds
    if ((action === 'release' || action === 'refund') && Object.keys(walletTransactionData).length > 0) {
      const { error: walletError } = await supabase
        .from('wallet_transactions')
        .insert(walletTransactionData);

      if (walletError) {
        console.error('Error creating wallet transaction:', walletError);
        throw walletError;
      }

      // Update wallet balance
      const { error: balanceError } = await supabase.rpc('update_wallet_balance', {
        user_id: walletTransactionData.user_id,
        amount: walletTransactionData.amount
      });

      if (balanceError) {
        console.error('Error updating wallet balance:', balanceError);
      }
    }

    // Create escrow release record
    if ((action === 'release' || action === 'refund') && Object.keys(releaseData).length > 0) {
      const { error: releaseError } = await supabase
        .from('escrow_releases')
        .insert(releaseData);

      if (releaseError) {
        console.error('Error creating escrow release:', releaseError);
        throw releaseError;
      }
    }

    // Create audit log
    await supabase.from('admin_audit_log').insert({
      admin_user_id: adminUserId,
      admin_role: 'super_admin',
      action_type: `escrow_${action}`,
      module_name: 'escrow_management',
      target_type: 'escrow_transaction',
      target_id: escrowId,
      action_details: {
        ...auditDetails,
        amount: escrowData.amount,
        recipient: action === 'release' ? (releaseToAgent ? 'agent' : 'user') : 'user'
      }
    });

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Escrow ${action}d successfully`,
        action
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Admin escrow action error:', error);
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});