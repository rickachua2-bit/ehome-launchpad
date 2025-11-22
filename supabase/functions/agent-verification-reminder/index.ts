import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.56.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") as string;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Starting agent verification reminder process...");

    // Get notification settings
    const { data: notificationSettings, error: settingsError } = await supabase
      .from("notification_settings")
      .select("setting_key, setting_value")
      .eq("is_active", true);

    if (settingsError) {
      console.error("Error fetching notification settings:", settingsError);
    }

    // Check if verification reminders are enabled
    const settings = Object.fromEntries(
      (notificationSettings || []).map(s => [s.setting_key, s.setting_value])
    );

    const reminderEnabled = settings['agent_verification_reminder_enabled'] === 'true';
    const minDays = parseInt(settings['agent_verification_reminder_days'] || '1');

    if (!reminderEnabled) {
      console.log("Verification reminders are disabled in settings");
      return new Response(
        JSON.stringify({ success: true, message: "Verification reminders are disabled" }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    console.log(`Verification reminders enabled - min days: ${minDays}`);

    // Get all agents who are not verified
    const { data: unverifiedAgents, error: agentsError } = await supabase
      .from("users")
      .select("id, email, name, created_at, is_verified")
      .eq("role", "agent")
      .eq("is_verified", false)
      .order("created_at", { ascending: false });

    if (agentsError) {
      console.error("Error fetching unverified agents:", agentsError);
      throw agentsError;
    }

    console.log(`Found ${unverifiedAgents?.length || 0} unverified agents`);

    if (!unverifiedAgents || unverifiedAgents.length === 0) {
      return new Response(
        JSON.stringify({ success: true, message: "No unverified agents to remind" }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Send reminder emails to unverified agents
    const emailPromises = unverifiedAgents.map(async (agent) => {
      try {
        const daysSinceRegistration = Math.floor(
          (Date.now() - new Date(agent.created_at).getTime()) / (1000 * 60 * 60 * 24)
        );

        // Only send reminders if they registered more than configured days ago
        if (daysSinceRegistration < minDays) {
          console.log(`Skipping agent ${agent.email} - registered ${daysSinceRegistration} days ago (min: ${minDays})`);
          return { email: agent.email, status: "skipped", reason: "too recent" };
        }

        const emailHtml = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #f9f9f9; padding: 20px;">
            <div style="background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
              <div style="width: 60px; height: 60px; background-color: rgba(255,255,255,0.2); border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center;">
                <span style="font-size: 24px;">✅</span>
              </div>
              <h1 style="margin: 0; font-size: 28px; font-weight: 600;">Complete Your Agent Verification</h1>
              <p style="margin: 10px 0 0; opacity: 0.9; font-size: 16px;">Your eHomes account is almost ready!</p>
            </div>
            <div style="background-color: white; padding: 40px; border-radius: 0 0 12px 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
              <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
                Hi ${agent.name || 'there'},
              </p>
              <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
                We noticed that your eHomes agent account is not yet verified. Complete your verification to unlock all features:
              </p>
              <ul style="color: #4b5563; font-size: 16px; line-height: 1.8; margin-bottom: 30px;">
                <li>✨ List unlimited properties</li>
                <li>💼 Access the Co-Broking marketplace</li>
                <li>📊 View detailed analytics</li>
                <li>💰 Receive payments and commissions</li>
                <li>🤝 Build trust with verified badge</li>
              </ul>
              <div style="text-align: center; margin: 30px 0;">
                <a href="${SUPABASE_URL.replace('https://', 'https://')}/dashboard/agent/profile" 
                   style="display: inline-block; background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px;">
                  Complete Verification Now
                </a>
              </div>
              <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 16px; border-radius: 0 8px 8px 0; margin: 24px 0;">
                <p style="margin: 0; color: #92400e; font-size: 14px; font-weight: 500;">
                  ⏰ <strong>Reminder:</strong> You registered ${daysSinceRegistration} day(s) ago. Complete your verification to start earning!
                </p>
              </div>
              <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">
                Need help? Contact our support team at support@ehomesng.com
              </p>
              <div style="margin-top: 30px; padding: 20px; background-color: #f9fafb; border-radius: 8px; text-align: center;">
                <p style="color: #6b7280; font-size: 12px; margin: 0 0 8px;">
                  © ${new Date().getFullYear()} eHomes Platform • Secure Property & Financial Services
                </p>
              </div>
            </div>
          </div>
        `;

        const { error: emailError } = await supabase.functions.invoke("smtp-email-sender", {
          body: {
            to: agent.email,
            subject: "Complete Your eHomes Agent Verification",
            html: emailHtml,
            template_type: "agent_verification_reminder",
          },
        });

        if (emailError) {
          console.error(`Failed to send reminder to ${agent.email}:`, emailError);
          
          // Log failed notification
          await supabase.from("notification_logs").insert({
            notification_type: "verification_reminder",
            recipient_email: agent.email,
            recipient_id: agent.id,
            status: "failed",
            failed_at: new Date().toISOString(),
            error_message: emailError.message,
            metadata: { days_since_registration: daysSinceRegistration }
          });
          
          return { email: agent.email, status: "failed", error: emailError.message };
        }

        // Log successful notification
        await supabase.from("notification_logs").insert({
          notification_type: "verification_reminder",
          recipient_email: agent.email,
          recipient_id: agent.id,
          status: "sent",
          sent_at: new Date().toISOString(),
          metadata: { days_since_registration: daysSinceRegistration }
        });

        console.log(`Reminder sent successfully to ${agent.email}`);
        return { email: agent.email, status: "sent" };
      } catch (error: any) {
        console.error(`Error processing agent ${agent.email}:`, error);
        return { email: agent.email, status: "error", error: error.message };
      }
    });

    const results = await Promise.all(emailPromises);
    const successful = results.filter((r) => r.status === "sent").length;
    const failed = results.filter((r) => r.status === "failed" || r.status === "error").length;

    console.log(
      `Verification reminders sent: ${successful} successful, ${failed} failed, ${
        results.length - successful - failed
      } skipped`
    );

    return new Response(
      JSON.stringify({
        success: true,
        message: `Sent ${successful} reminders, ${failed} failed, ${
          results.length - successful - failed
        } skipped`,
        results,
      }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Error in agent verification reminder:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
});
