import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ReceiptRequest {
  transaction_id: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    );

    const { transaction_id }: ReceiptRequest = await req.json();

    // Fetch transaction details
    const { data: transaction, error } = await supabaseClient
      .from('escrow_transactions')
      .select('*')
      .eq('id', transaction_id)
      .single();

    if (error) throw error;

    // Generate PDF receipt (simplified version)
    const receiptData = {
      id: transaction.id,
      reference: transaction.transaction_reference,
      amount: transaction.amount,
      currency: transaction.currency || 'NGN',
      status: transaction.status,
      date: transaction.created_at,
      property_id: transaction.property_id,
      description: transaction.description || 'Property Transaction',
      payment_method: transaction.payment_provider || 'wallet',
      escrow_badge: transaction.status === 'pending' ? 'Protected by Escrow' : null
    };

    // Simple HTML receipt template
    const receiptHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>eHomes Receipt</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { text-align: center; border-bottom: 2px solid #10b981; padding-bottom: 20px; margin-bottom: 30px; }
          .logo { color: #10b981; font-size: 24px; font-weight: bold; }
          .receipt-info { background: #f9fafb; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
          .amount { font-size: 28px; font-weight: bold; color: #10b981; text-align: center; margin: 20px 0; }
          .details { margin: 20px 0; }
          .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e5e7eb; }
          .escrow-badge { background: #fef3c7; color: #92400e; padding: 10px; border-radius: 6px; text-align: center; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">eHomes</div>
          <p>Your Trusted Real Estate Partner</p>
        </div>
        
        <div class="receipt-info">
          <h2>Payment Receipt</h2>
          <div class="amount">₦${receiptData.amount.toLocaleString()}</div>
        </div>
        
        <div class="details">
          <div class="detail-row"><span>Transaction ID:</span><span>${receiptData.reference}</span></div>
          <div class="detail-row"><span>Date:</span><span>${new Date(receiptData.date).toLocaleDateString()}</span></div>
          <div class="detail-row"><span>Property ID:</span><span>${receiptData.property_id || 'N/A'}</span></div>
          <div class="detail-row"><span>Description:</span><span>${receiptData.description}</span></div>
          <div class="detail-row"><span>Payment Method:</span><span>${receiptData.payment_method}</span></div>
          <div class="detail-row"><span>Status:</span><span>${receiptData.status.toUpperCase()}</span></div>
        </div>
        
        ${receiptData.escrow_badge ? `<div class="escrow-badge">${receiptData.escrow_badge}</div>` : ''}
        
        <div class="footer">
          <p>This is an electronically generated receipt.</p>
          <p>For support, contact: support@ehomes.ng</p>
          <p>Generated on ${new Date().toLocaleDateString()}</p>
        </div>
      </body>
      </html>
    `;

    // Store receipt in database
    const receiptNumber = `RCP-${new Date().toISOString().split('T')[0]}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    
    const { error: receiptError } = await supabaseClient
      .from('transaction_receipts')
      .insert({
        escrow_transaction_id: transaction_id,
        receipt_number: receiptNumber,
        receipt_data: receiptData,
      });

    if (receiptError) {
      console.error('Error storing receipt:', receiptError);
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        receipt_html: receiptHTML,
        receipt_number: receiptNumber 
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      }
    );

  } catch (error: any) {
    console.error('Error generating receipt:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      }
    );
  }
};

serve(handler);