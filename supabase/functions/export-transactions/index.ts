import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ExportRequest {
  format: 'csv' | 'excel';
  user_role: string;
  transactions: string[];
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

    const { format, user_role, transactions }: ExportRequest = await req.json();

    // Fetch transaction details
    const { data: transactionData, error } = await supabaseClient
      .from('escrow_transactions')
      .select('*')
      .in('id', transactions);

    if (error) throw error;

    // Generate CSV format
    if (format === 'csv') {
      const headers = [
        'Transaction ID',
        'Date',
        'Property ID', 
        'Amount',
        'Status',
        'Payment Method',
        'Description'
      ];

      const csvRows = [
        headers.join(','),
        ...transactionData.map(t => [
          t.transaction_reference || t.id,
          new Date(t.created_at).toISOString().split('T')[0],
          t.property_id || 'N/A',
          t.amount,
          t.status,
          t.payment_provider || 'wallet',
          `"${t.description || 'Property Transaction'}"`
        ].join(','))
      ];

      const csvContent = csvRows.join('\n');

      return new Response(csvContent, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="transactions-${new Date().toISOString().split('T')[0]}.csv"`,
          ...corsHeaders,
        },
      });
    }

    // For Excel format, return JSON that can be processed by frontend
    return new Response(
      JSON.stringify({ 
        success: true, 
        data: transactionData,
        format: 'excel'
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      }
    );

  } catch (error: any) {
    console.error('Error exporting transactions:', error);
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