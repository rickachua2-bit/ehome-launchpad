import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface CreateSuperAdminRequest {
  email: string;
  password: string;
  full_name?: string;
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

    console.log("Creating Super Admin user...");

    // Parse request body
    const { email, password, full_name }: CreateSuperAdminRequest = await req.json();

    // Validate input
    if (!email || !password) {
      return new Response(
        JSON.stringify({ error: "Email and password are required" }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 400,
        }
      );
    }

    // Create the auth user using admin client
    const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: email,
      password: password,
      email_confirm: true, // Skip email verification for super admin
      user_metadata: {
        full_name: full_name || "Super Administrator",
        role: "super_admin"
      }
    });

    if (authError) {
      console.error("Auth user creation failed:", authError);
      return new Response(
        JSON.stringify({ error: `Failed to create auth user: ${authError.message}` }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 400,
        }
      );
    }

    if (!authUser.user) {
      return new Response(
        JSON.stringify({ error: "User creation failed - no user returned" }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 400,
        }
      );
    }

    console.log("Auth user created:", authUser.user.id);

    // Create profile entry
    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .insert({
        user_id: authUser.user.id,
        full_name: full_name || "Super Administrator",
        phone: "+234-800-000-0001",
        role: "super_admin",
        primary_role: "super_admin",
        is_verified: true,
        is_active: true
      });

    if (profileError) {
      console.error("Profile creation failed:", profileError);
      // Clean up auth user if profile creation fails
      await supabaseAdmin.auth.admin.deleteUser(authUser.user.id);
      return new Response(
        JSON.stringify({ error: `Failed to create profile: ${profileError.message}` }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 400,
        }
      );
    }

    console.log("Profile created successfully");

    // Create user role entry
    const { error: roleError } = await supabaseAdmin
      .from("user_roles")
      .insert({
        user_id: authUser.user.id,
        role: "super_admin",
        is_active: true
      });

    if (roleError) {
      console.error("User role creation failed:", roleError);
      // Note: We don't clean up here since profile creation succeeded
      // The user can still function with just the profile role
      console.log("Warning: User role creation failed but profile exists");
    } else {
      console.log("User role created successfully");
    }

    // Create super admin settings
    const { error: settingsError } = await supabaseAdmin
      .from("super_admin_settings")
      .insert({
        user_id: authUser.user.id,
        session_timeout_minutes: 30,
        require_2fa: false,
        password_reset_required: false
      });

    if (settingsError) {
      console.error("Super admin settings creation failed:", settingsError);
      // Non-critical, continue without failing
    } else {
      console.log("Super admin settings created successfully");
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "Super Admin user created successfully",
        user: {
          id: authUser.user.id,
          email: authUser.user.email,
          full_name: full_name || "Super Administrator",
          role: "super_admin"
        }
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );

  } catch (error: any) {
    console.error("Super Admin creation error:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Internal server error" }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});