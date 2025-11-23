import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';
import React from 'npm:react@18.3.1';
import { Resend } from 'npm:resend@4.0.0';
import { renderAsync } from 'npm:@react-email/components@0.0.22';
import { TransactionReceipt } from './_templates/transaction-receipt.tsx';
import { AdminNotification } from './_templates/admin-notification.tsx';

const resend = new Resend(Deno.env.get('RESEND_API_KEY') as string);

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface TransactionEmailRequest {
  transactionId: string;
  userId: string;
  userName: string;
  userEmail: string;
  transactionType: 'credit' | 'debit';
  amount: number;
  description: string;
  reference: string;
  status: string;
  paymentMethod?: string;
  balanceAfter?: number;
  category?: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const {
      transactionId,
      userId,
      userName,
      userEmail,
      transactionType,
      amount,
      description,
      reference,
      status,
      paymentMethod,
      balanceAfter,
      category,
    }: TransactionEmailRequest = await req.json();

    console.log('Sending transaction email:', {
      transactionId,
      userEmail,
      transactionType,
      amount,
    });

    // Format amounts
    const formattedAmount = `₦${Math.abs(amount).toLocaleString('en-NG', { minimumFractionDigits: 2 })}`;
    const formattedBalance = balanceAfter 
      ? `₦${balanceAfter.toLocaleString('en-NG', { minimumFractionDigits: 2 })}`
      : undefined;

    // Format date
    const date = new Date().toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    // Render user receipt email
    const userEmailHtml = await renderAsync(
      React.createElement(TransactionReceipt, {
        userName,
        transactionType,
        amount: formattedAmount,
        description,
        reference,
        transactionId,
        date,
        status,
        paymentMethod,
        balanceAfter: formattedBalance,
      })
    );

    // Send email to user
    const { data: userData, error: userError } = await resend.emails.send({
      from: 'eHomes Nigeria <transactions@ehomesng.com>',
      to: [userEmail],
      subject: `Transaction Receipt - ${description}`,
      html: userEmailHtml,
    });

    if (userError) {
      console.error('Error sending user email:', userError);
      throw userError;
    }

    console.log('✅ User email sent successfully:', userData?.id);

    // Get admin emails from environment
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    // Fetch admin emails from settings or use fallback
    const alertEmails = Deno.env.get('ALERT_EMAILS')?.split(',') || ['support@ehomesng.com'];
    
    console.log('Sending admin notification to:', alertEmails);

    // Render admin notification email
    const adminEmailHtml = await renderAsync(
      React.createElement(AdminNotification, {
        userName,
        userEmail,
        transactionType,
        amount: formattedAmount,
        description,
        reference,
        transactionId,
        date,
        status,
        paymentMethod,
        category,
      })
    );

    // Send email to admins
    const { data: adminData, error: adminError } = await resend.emails.send({
      from: 'eHomes Alerts <alerts@ehomesng.com>',
      to: alertEmails,
      subject: `[Admin Alert] New ${transactionType === 'credit' ? 'Credit' : 'Debit'} Transaction - ${formattedAmount}`,
      html: adminEmailHtml,
    });

    if (adminError) {
      console.error('Error sending admin email:', adminError);
      // Don't throw - user email was sent successfully
    } else {
      console.log('✅ Admin email sent successfully:', adminData?.id);
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        userEmailId: userData?.id,
        adminEmailId: adminData?.id,
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      }
    );
  } catch (error: any) {
    console.error('Error in send-transaction-email function:', error);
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
