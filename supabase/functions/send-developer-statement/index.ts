import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "npm:resend@4.0.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const resend = new Resend(Deno.env.get('RESEND_API_KEY'));

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { statementId, developerId } = await req.json();

    console.log(`Sending statement ${statementId} to developer ${developerId}`);

    // Get statement data
    const { data: statement, error: statementError } = await supabase
      .from('developer_monthly_statements')
      .select(`
        *,
        statement_payment_items(*),
        statement_defaults_disputes(*),
        statement_property_changes(*)
      `)
      .eq('id', statementId)
      .single();

    if (statementError || !statement) {
      throw new Error('Statement not found');
    }

    // Get developer profile
    const { data: developerProfile } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', developerId)
      .single();

    if (!developerProfile) {
      throw new Error('Developer profile not found');
    }

    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const monthName = monthNames[statement.statement_month - 1];
    const statementPeriod = `${monthName} ${statement.statement_year}`;

    // Generate CSV content
    const csvContent = generateCSVContent(statement);
    
    // Generate PDF content (HTML for now, could be converted to actual PDF)
    const pdfContent = generatePDFContent(statement, developerProfile, statementPeriod);

    // Create email content
    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; color: white; border-radius: 10px 10px 0 0;">
          <h1 style="margin: 0; font-size: 28px;">eHomes Monthly Statement</h1>
          <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">${statementPeriod}</p>
        </div>
        
        <div style="background: white; padding: 30px; border: 1px solid #e1e5e9; border-top: none; border-radius: 0 0 10px 10px;">
          <h2 style="color: #333; margin-top: 0;">Hello ${developerProfile.full_name || 'Developer'},</h2>
          
          <p style="color: #666; line-height: 1.6;">Your monthly eHomes statement for ${statementPeriod} is ready for download.</p>
          
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #333; margin-top: 0;">Statement Summary</h3>
            <div style="display: flex; justify-content: space-between; margin: 10px 0;">
              <span style="color: #666;">Total Earnings:</span>
              <strong style="color: #28a745;">₦${statement.total_earnings?.toLocaleString()}</strong>
            </div>
            <div style="display: flex; justify-content: space-between; margin: 10px 0;">
              <span style="color: #666;">Platform Commission:</span>
              <span style="color: #dc3545;">₦${statement.platform_commission_paid?.toLocaleString()}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin: 10px 0; padding-top: 10px; border-top: 1px solid #dee2e6;">
              <span style="color: #666;"><strong>Net Earnings:</strong></span>
              <strong style="color: #28a745; font-size: 18px;">₦${statement.net_earnings?.toLocaleString()}</strong>
            </div>
          </div>

          ${statement.users_with_missed_payments > 0 || statement.users_with_late_payments > 0 ? `
            <div style="background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 8px; margin: 20px 0;">
              <h4 style="color: #856404; margin-top: 0;">⚠️ Action Required</h4>
              <p style="color: #856404; margin: 0;">
                ${statement.users_with_missed_payments} contracts have overdue payments and ${statement.users_with_late_payments} have late payments. 
                Please review in your dashboard.
              </p>
            </div>
          ` : ''}

          ${statement.trust_badge_level && statement.trust_badge_level !== 'new' ? `
            <div style="background: #d4edda; border: 1px solid #c3e6cb; padding: 15px; border-radius: 8px; margin: 20px 0;">
              <h4 style="color: #155724; margin-top: 0;">🏆 Badge Status</h4>
              <p style="color: #155724; margin: 0;">
                Congratulations! You've maintained your <strong>${statement.trust_badge_level.toUpperCase()}</strong> Trusted Developer Badge this month.
              </p>
            </div>
          ` : ''}

          <div style="text-align: center; margin: 30px 0;">
            <p style="color: #666;">Access your detailed statement and download attachments in your developer dashboard.</p>
            <a href="https://yourdomain.com/dashboard/developer" style="display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">View Dashboard</a>
          </div>

          <div style="border-top: 1px solid #e1e5e9; padding-top: 20px; margin-top: 30px; color: #666; font-size: 14px;">
            <p style="margin: 0;">This statement covers the period from ${new Date(statement.statement_year, statement.statement_month - 1, 1).toLocaleDateString()} to ${new Date(statement.statement_year, statement.statement_month, 0).toLocaleDateString()}.</p>
            <p style="margin: 10px 0 0 0;">For support, contact us at support@ehomes.com</p>
          </div>
        </div>
      </div>
    `;

    // Send email
    const emailResult = await resend.emails.send({
      from: 'eHomes Statements <statements@ehomes.com>',
      to: [developerProfile.email],
      subject: `Your eHomes Monthly Statement - ${statementPeriod}`,
      html: emailHtml,
      attachments: [
        {
          filename: `eHomes-Statement-${statement.statement_year}-${String(statement.statement_month).padStart(2, '0')}.csv`,
          content: btoa(csvContent), // Base64 encode
        },
        {
          filename: `eHomes-Statement-${statement.statement_year}-${String(statement.statement_month).padStart(2, '0')}.html`,
          content: btoa(pdfContent), // Base64 encode
        }
      ]
    });

    if (emailResult.error) {
      throw new Error(`Failed to send email: ${emailResult.error}`);
    }

    // Update statement as sent
    await supabase
      .from('developer_monthly_statements')
      .update({
        email_sent: true,
        email_sent_at: new Date().toISOString()
      })
      .eq('id', statementId);

    console.log('Statement email sent successfully');

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Statement sent successfully',
        emailId: emailResult.data?.id
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error sending statement:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

function generateCSVContent(statement: any): string {
  const csv = [];
  
  // Header
  csv.push(`eHomes Developer Statement,${statement.statement_month}/${statement.statement_year}`);
  csv.push('');
  
  // Summary
  csv.push('EARNINGS SUMMARY');
  csv.push('Description,Amount (NGN)');
  csv.push(`Total Earnings,${statement.total_earnings}`);
  csv.push(`Platform Commission,${statement.platform_commission_paid}`);
  csv.push(`Net Earnings,${statement.net_earnings}`);
  csv.push('');
  
  // Contracts
  csv.push('CONTRACTS OVERVIEW');
  csv.push('Type,Count,Value');
  csv.push(`Rent-to-Own Contracts,${statement.active_rent_to_own_contracts}`);
  csv.push(`Pay-to-Own Contracts,${statement.active_pay_to_own_contracts}`);
  csv.push(`Total Property Value,${statement.total_property_value_managed}`);
  csv.push('');
  
  // Payment Items
  if (statement.statement_payment_items?.length > 0) {
    csv.push('PAYMENT DETAILS');
    csv.push('Property,Buyer,Amount Paid,Commission,Net Credited,Status,Days Late');
    statement.statement_payment_items.forEach((item: any) => {
      csv.push(`${item.property_title},${item.buyer_name},${item.amount_paid},${item.commission_deducted},${item.net_credited},${item.payment_status},${item.days_late}`);
    });
    csv.push('');
  }
  
  return csv.join('\n');
}

function generatePDFContent(statement: any, profile: any, period: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>eHomes Developer Statement - ${period}</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; color: #333; }
        .header { background: #667eea; color: white; padding: 20px; text-align: center; margin-bottom: 20px; }
        .summary-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        .summary-table th, .summary-table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        .summary-table th { background-color: #f2f2f2; }
        .total-row { font-weight: bold; background-color: #f9f9f9; }
        .section { margin-bottom: 30px; }
        .section h2 { color: #667eea; border-bottom: 2px solid #667eea; padding-bottom: 5px; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>eHomes Developer Statement</h1>
        <p>${period}</p>
        <p>Developer: ${profile.full_name || 'N/A'}</p>
      </div>

      <div class="section">
        <h2>Earnings Summary</h2>
        <table class="summary-table">
          <tr><td>Total Earnings</td><td>₦${statement.total_earnings?.toLocaleString()}</td></tr>
          <tr><td>Platform Commission</td><td>₦${statement.platform_commission_paid?.toLocaleString()}</td></tr>
          <tr class="total-row"><td>Net Earnings</td><td>₦${statement.net_earnings?.toLocaleString()}</td></tr>
        </table>
      </div>

      <div class="section">
        <h2>Contracts Overview</h2>
        <table class="summary-table">
          <tr><td>Active Rent-to-Own Contracts</td><td>${statement.active_rent_to_own_contracts}</td></tr>
          <tr><td>Active Pay-to-Own Contracts</td><td>${statement.active_pay_to_own_contracts}</td></tr>
          <tr><td>Total Property Value Managed</td><td>₦${statement.total_property_value_managed?.toLocaleString()}</td></tr>
          <tr><td>Contracts Over 50% Complete</td><td>${statement.contracts_over_50_percent}</td></tr>
        </table>
      </div>

      ${statement.statement_payment_items?.length > 0 ? `
      <div class="section">
        <h2>Payment Details</h2>
        <table class="summary-table">
          <tr>
            <th>Property</th>
            <th>Buyer</th>
            <th>Amount Paid</th>
            <th>Commission</th>
            <th>Net Credited</th>
            <th>Status</th>
          </tr>
          ${statement.statement_payment_items.map((item: any) => `
            <tr>
              <td>${item.property_title}</td>
              <td>${item.buyer_name}</td>
              <td>₦${item.amount_paid?.toLocaleString()}</td>
              <td>₦${item.commission_deducted?.toLocaleString()}</td>
              <td>₦${item.net_credited?.toLocaleString()}</td>
              <td>${item.payment_status}</td>
            </tr>
          `).join('')}
        </table>
      </div>
      ` : ''}

      <div class="section">
        <h2>Trust Badge Status</h2>
        <p><strong>Current Badge:</strong> ${statement.trust_badge_level?.toUpperCase() || 'NEW'}</p>
        <p><strong>Trust Score:</strong> ${statement.trust_score}/100</p>
      </div>

      <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; color: #666;">
        <p>Generated on ${new Date().toLocaleDateString()} | eHomes Developer Portal</p>
      </div>
    </body>
    </html>
  `;
}