import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { Resend } from "npm:resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface NotificationRequest {
  disputeId: string;
  newStatus: string;
  adminNotes?: string;
}

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { disputeId, newStatus, adminNotes }: NotificationRequest = await req.json();

    // Create Supabase client with service role key for admin operations
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );

    // Get dispute details with buyer and vendor information
    const { data: dispute, error: disputeError } = await supabaseAdmin
      .from('dispute_cases')
      .select(`
        *,
        buyer:buyer_id(email, full_name),
        vendor:vendor_id(email, business_name)
      `)
      .eq('id', disputeId)
      .single();

    if (disputeError || !dispute) {
      throw new Error(`Failed to fetch dispute: ${disputeError?.message || 'Dispute not found'}`);
    }

    // Prepare notification content based on status
    const getStatusMessage = (status: string) => {
      switch (status) {
        case 'under_review':
          return {
            subject: 'Dispute Under Admin Review',
            buyerMessage: 'Your dispute is now being reviewed by our admin team. We will provide an update within 24-48 hours.',
            vendorMessage: 'A dispute regarding your order is now under admin review. Please ensure you have provided all necessary information.',
          };
        case 'resolved_buyer_favor':
          return {
            subject: 'Dispute Resolved in Your Favor',
            buyerMessage: 'Good news! Your dispute has been resolved in your favor. Any applicable refunds will be processed to your wallet within 24 hours.',
            vendorMessage: 'The dispute regarding your order has been resolved in favor of the buyer. Please review the admin decision for details.',
          };
        case 'resolved_vendor_favor':
          return {
            subject: 'Dispute Resolved',
            buyerMessage: 'Your dispute has been reviewed and resolved in favor of the vendor. Please review the admin decision for details.',
            vendorMessage: 'Good news! The dispute regarding your order has been resolved in your favor.',
          };
        case 'escalated':
          return {
            subject: 'Dispute Escalated for Senior Review',
            buyerMessage: 'Your dispute has been escalated to our senior review team for further investigation. We will provide an update within 3-5 business days.',
            vendorMessage: 'The dispute regarding your order has been escalated for senior review. Please ensure all documentation is complete.',
          };
        case 'closed':
          return {
            subject: 'Dispute Case Closed',
            buyerMessage: 'Your dispute case has been officially closed. Thank you for your patience during the resolution process.',
            vendorMessage: 'The dispute case has been officially closed. Thank you for your cooperation during the resolution process.',
          };
        default:
          return {
            subject: 'Dispute Status Update',
            buyerMessage: `Your dispute status has been updated to: ${status}`,
            vendorMessage: `The dispute status has been updated to: ${status}`,
          };
      }
    };

    const statusMessages = getStatusMessage(newStatus);

    // Send email to buyer
    if (dispute.buyer?.email) {
      const buyerEmailHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h2 style="color: #333; margin: 0;">eHomes Dispute Update</h2>
          </div>
          
          <div style="background-color: white; padding: 20px; border-radius: 8px; border: 1px solid #e1e5e9;">
            <h3 style="color: #333;">Hello ${dispute.buyer?.full_name || 'Valued Customer'},</h3>
            
            <p>We have an update regarding your dispute case:</p>
            
            <div style="background-color: #f8f9fa; padding: 15px; border-radius: 6px; margin: 15px 0;">
              <strong>Dispute ID:</strong> ${dispute.dispute_id}<br>
              <strong>Order ID:</strong> ${dispute.order_id}<br>
              <strong>New Status:</strong> <span style="color: #28a745; font-weight: bold;">${newStatus.replace(/_/g, ' ').toUpperCase()}</span>
            </div>
            
            <p>${statusMessages.buyerMessage}</p>
            
            ${adminNotes ? `
              <div style="background-color: #fff3cd; padding: 15px; border-radius: 6px; margin: 15px 0; border-left: 4px solid #ffc107;">
                <strong>Admin Notes:</strong><br>
                ${adminNotes}
              </div>
            ` : ''}
            
            <p>If you have any questions, please don't hesitate to contact our support team.</p>
            
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e1e5e9;">
              <p style="color: #666; font-size: 14px;">
                Best regards,<br>
                The eHomes Support Team
              </p>
            </div>
          </div>
        </div>
      `;

      await resend.emails.send({
        from: "eHomes Support <disputes@ehomes.ng>",
        to: [dispute.buyer.email],
        subject: `${statusMessages.subject} - ${dispute.dispute_id}`,
        html: buyerEmailHtml,
      });
    }

    // Send email to vendor
    if (dispute.vendor?.email) {
      const vendorEmailHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h2 style="color: #333; margin: 0;">eHomes Dispute Update</h2>
          </div>
          
          <div style="background-color: white; padding: 20px; border-radius: 8px; border: 1px solid #e1e5e9;">
            <h3 style="color: #333;">Hello ${dispute.vendor?.business_name || 'Valued Vendor'},</h3>
            
            <p>We have an update regarding a dispute case involving your business:</p>
            
            <div style="background-color: #f8f9fa; padding: 15px; border-radius: 6px; margin: 15px 0;">
              <strong>Dispute ID:</strong> ${dispute.dispute_id}<br>
              <strong>Order ID:</strong> ${dispute.order_id}<br>
              <strong>New Status:</strong> <span style="color: #28a745; font-weight: bold;">${newStatus.replace(/_/g, ' ').toUpperCase()}</span>
            </div>
            
            <p>${statusMessages.vendorMessage}</p>
            
            ${adminNotes ? `
              <div style="background-color: #fff3cd; padding: 15px; border-radius: 6px; margin: 15px 0; border-left: 4px solid #ffc107;">
                <strong>Admin Decision Notes:</strong><br>
                ${adminNotes}
              </div>
            ` : ''}
            
            <p>Please log into your vendor dashboard to view complete dispute details.</p>
            
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e1e5e9;">
              <p style="color: #666; font-size: 14px;">
                Best regards,<br>
                The eHomes Admin Team
              </p>
            </div>
          </div>
        </div>
      `;

      await resend.emails.send({
        from: "eHomes Admin <admin@ehomes.ng>",
        to: [dispute.vendor.email],
        subject: `Dispute Update - ${dispute.dispute_id}`,
        html: vendorEmailHtml,
      });
    }

    // Create in-app notifications
    const notifications = [];
    
    if (dispute.buyer_id) {
      notifications.push({
        user_id: dispute.buyer_id,
        type: 'dispute_update',
        title: statusMessages.subject,
        message: statusMessages.buyerMessage,
        metadata: {
          dispute_id: dispute.dispute_id,
          order_id: dispute.order_id,
          status: newStatus
        }
      });
    }

    if (dispute.vendor_id) {
      notifications.push({
        user_id: dispute.vendor_id,
        type: 'dispute_update',
        title: 'Dispute Status Update',
        message: statusMessages.vendorMessage,
        metadata: {
          dispute_id: dispute.dispute_id,
          order_id: dispute.order_id,
          status: newStatus
        }
      });
    }

    // Insert notifications if we have any
    if (notifications.length > 0) {
      const { error: notificationError } = await supabaseAdmin
        .from('notifications')
        .insert(notifications);

      if (notificationError) {
        console.error('Failed to create in-app notifications:', notificationError);
        // Don't throw here as email notifications were successful
      }
    }

    console.log(`Dispute notifications sent successfully for dispute ${disputeId}`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Dispute notifications sent successfully',
        emailsSent: [
          dispute.buyer?.email && 'buyer',
          dispute.vendor?.email && 'vendor'
        ].filter(Boolean)
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );

  } catch (error: any) {
    console.error("Error in dispute-notification function:", error);
    return new Response(
      JSON.stringify({ 
        error: error.message,
        success: false 
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
});