import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface UpdatePasswordRequest {
  email: string;
  newPassword: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Create Supabase admin client with service role key
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    console.log("Updating admin password...");

    // Parse request body
    const { email, newPassword }: UpdatePasswordRequest = await req.json();

    // Validate input
    if (!email || !newPassword) {
      return new Response(
        JSON.stringify({ success: false, error: "Email and new password are required" }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        }
      );
    }

    // Get user by email
    console.log("Finding user:", email);
    const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers({
      page: 1,
      perPage: 1000
    });
    
    const foundUser = existingUsers?.users?.find(u => u.email?.toLowerCase() === email.toLowerCase());
    
    if (!foundUser) {
      console.log("User not found:", email);
      return new Response(
        JSON.stringify({ success: false, error: "User not found" }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        }
      );
    }

    console.log("Found user, updating password:", foundUser.id);
    
    // Update user's password
    const { data: updatedUser, error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
      foundUser.id,
      {
        password: newPassword,
        email_confirm: true,
        user_metadata: {
          ...foundUser.user_metadata,
          role: "super_admin"
        }
      }
    );

    if (updateError) {
      console.error("Password update failed:", updateError);
      return new Response(
        JSON.stringify({ success: false, error: `Failed to update password: ${updateError.message}` }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        }
      );
    }

    console.log("Password updated successfully for user:", foundUser.id);

    return new Response(
      JSON.stringify({
        success: true,
        message: "Password updated successfully",
        user: {
          id: updatedUser.user?.id,
          email: updatedUser.user?.email,
        }
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );

  } catch (error: any) {
    console.error("Password update error:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message || "Internal server error" }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  }
});