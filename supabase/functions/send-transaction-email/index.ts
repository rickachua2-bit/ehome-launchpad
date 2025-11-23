import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';
import React from 'npm:react@18.3.1';
import { renderAsync } from 'npm:@react-email/components@0.0.22';
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";
import { TransactionReceipt } from './_templates/transaction-receipt.tsx';
import { AdminNotification } from './_templates/admin-notification.tsx';

// Configure SMTP client with Hostinger credentials
const smtpClient = new SMTPClient({
  connection: {
    hostname: Deno.env.get('SMTP_HOST') as string,
    port: 465, // SSL port for Hostinger
    tls: true,
    auth: {
      username: Deno.env.get('SMTP_USERNAME') as string,
      password: Deno.env.get('SMTP_PASSWORD') as string,
    },
  },
});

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

    // Send email to user via SMTP
    try {
      await smtpClient.send({
        from: Deno.env.get('SMTP_USERNAME') as string, // Your Hostinger email
        to: userEmail,
        subject: `Transaction Receipt - ${description}`,
        html: userEmailHtml,
      });
      
      console.log('✅ User email sent successfully via SMTP to:', userEmail);
    } catch (userError) {
      console.error('Error sending user email:', userError);
      throw userError;
    }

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

    // Send email to admins via SMTP
    let adminEmailSuccess = false;
    try {
      for (const adminEmail of alertEmails) {
        await smtpClient.send({
          from: Deno.env.get('SMTP_USERNAME') as string, // Your Hostinger email
          to: adminEmail,
          subject: `[Admin Alert] New ${transactionType === 'credit' ? 'Credit' : 'Debit'} Transaction - ${formattedAmount}`,
          html: adminEmailHtml,
        });
      }
      console.log('✅ Admin emails sent successfully via SMTP to:', alertEmails);
      adminEmailSuccess = true;
    } catch (adminError) {
      console.error('Error sending admin email:', adminError);
      // Don't throw - user email was sent successfully
    }

    // Close SMTP connection
    await smtpClient.close();

    return new Response(
      JSON.stringify({ 
        success: true, 
        userEmailSent: true,
        adminEmailSent: adminEmailSuccess,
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
