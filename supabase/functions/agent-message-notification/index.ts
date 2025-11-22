import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.56.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") as string;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

interface MessageNotificationRequest {
  agent_id: string;
  sender_name: string;
  message_preview: string;
  conversation_id?: string;
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { agent_id, sender_name, message_preview, conversation_id }: MessageNotificationRequest =
      await req.json();

    if (!agent_id || !sender_name || !message_preview) {
      return new Response(
        JSON.stringify({ error: "Missing required fields: agent_id, sender_name, message_preview" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Get notification settings
    const { data: notificationSettings, error: settingsError } = await supabase
      .from("notification_settings")
      .select("setting_key, setting_value")
      .eq("is_active", true);

    if (settingsError) {
      console.error("Error fetching notification settings:", settingsError);
    }

    // Check if message notifications are enabled
    const settings = Object.fromEntries(
      (notificationSettings || []).map(s => [s.setting_key, s.setting_value])
    );

    const messageNotificationsEnabled = settings['agent_message_notification_enabled'] === 'true';

    if (!messageNotificationsEnabled) {
      console.log("Message notifications are disabled in settings");
      return new Response(
        JSON.stringify({ success: true, message: "Message notifications are disabled" }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    console.log(`Sending message notification to agent ${agent_id}`);

    // Get agent details
    const { data: agent, error: agentError } = await supabase
      .from("users")
      .select("id, email, name, role")
      .eq("id", agent_id)
      .single();

    if (agentError || !agent) {
      console.error("Error fetching agent:", agentError);
      return new Response(
        JSON.stringify({ error: "Agent not found" }),
        { status: 404, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Check if agent is an agent or developer
    if (agent.role !== "agent" && agent.role !== "developer") {
      return new Response(
        JSON.stringify({ error: "User is not an agent or developer" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Create message link
    const messageLink = conversation_id
      ? `${SUPABASE_URL.replace('https://', 'https://')}/dashboard/${agent.role}/messages?conversation=${conversation_id}`
      : `${SUPABASE_URL.replace('https://', 'https://')}/dashboard/${agent.role}/messages`;

    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #f9f9f9; padding: 20px;">
        <div style="background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
          <div style="width: 60px; height: 60px; background-color: rgba(255,255,255,0.2); border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center;">
            <span style="font-size: 24px;">💬</span>
          </div>
          <h1 style="margin: 0; font-size: 28px; font-weight: 600;">New Message Received</h1>
          <p style="margin: 10px 0 0; opacity: 0.9; font-size: 16px;">You have a new message from ${sender_name}</p>
        </div>
        <div style="background-color: white; padding: 40px; border-radius: 0 0 12px 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
          <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
            Hi ${agent.name || 'there'},
          </p>
          <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
            <strong>${sender_name}</strong> sent you a message:
          </p>
          <div style="background-color: #f3f4f6; border-left: 4px solid #10b981; padding: 16px; border-radius: 0 8px 8px 0; margin: 24px 0;">
            <p style="margin: 0; color: #1f2937; font-size: 15px; font-style: italic;">
              "${message_preview.substring(0, 200)}${message_preview.length > 200 ? '...' : ''}"
            </p>
          </div>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${messageLink}" 
               style="display: inline-block; background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px;">
              View & Reply to Message
            </a>
          </div>
          <div style="background-color: #dbeafe; border-left: 4px solid #3b82f6; padding: 16px; border-radius: 0 8px 8px 0; margin: 24px 0;">
            <p style="margin: 0; color: #1e40af; font-size: 14px; font-weight: 500;">
              💡 <strong>Tip:</strong> Quick responses improve your rating and help build trust with clients!
            </p>
          </div>
          <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">
            You're receiving this notification because you're an active ${agent.role} on the eHomes platform.
          </p>
          <div style="margin-top: 30px; padding: 20px; background-color: #f9fafb; border-radius: 8px; text-align: center;">
            <p style="color: #6b7280; font-size: 12px; margin: 0 0 8px;">
              © ${new Date().getFullYear()} eHomes Platform • Secure Property & Financial Services
            </p>
            <p style="color: #6b7280; font-size: 11px; margin: 0;">
              To manage notification preferences, visit your dashboard settings.
            </p>
          </div>
        </div>
      </div>
    `;

    // Send email notification
    const { error: emailError } = await supabase.functions.invoke("smtp-email-sender", {
      body: {
        to: agent.email,
        subject: `New Message from ${sender_name}`,
        html: emailHtml,
        template_type: "new_message_notification",
      },
    });

    if (emailError) {
      console.error(`Failed to send message notification to ${agent.email}:`, emailError);
      
      // Log failed notification
      await supabase.from("notification_logs").insert({
        notification_type: "message_alert",
        recipient_email: agent.email,
        recipient_id: agent.id,
        status: "failed",
        failed_at: new Date().toISOString(),
        error_message: emailError.message,
        metadata: { sender_name, conversation_id }
      });
      
      return new Response(
        JSON.stringify({ error: "Failed to send email notification", details: emailError.message }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Log successful notification
    await supabase.from("notification_logs").insert({
      notification_type: "message_alert",
      recipient_email: agent.email,
      recipient_id: agent.id,
      status: "sent",
      sent_at: new Date().toISOString(),
      metadata: { sender_name, conversation_id, message_preview: message_preview.substring(0, 100) }
    });

    console.log(`Message notification sent successfully to ${agent.email}`);

    return new Response(
      JSON.stringify({
        success: true,
        message: `Notification sent to ${agent.email}`,
      }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Error in agent message notification:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
});
