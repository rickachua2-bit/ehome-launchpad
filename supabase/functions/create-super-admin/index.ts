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
        JSON.stringify({ success: false, error: "Email and password are required" }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        }
      );
    }

    // Check if user already exists first - use a more reliable method
    console.log("Checking if user exists:", email);
    
    let authUser;
    let userExists = false;
    
    // Try to get user by email first
    try {
      const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers({
        page: 1,
        perPage: 1000 // Get all users to search
      });
      
      const foundUser = existingUsers?.users?.find(u => u.email?.toLowerCase() === email.toLowerCase());
      
      if (foundUser) {
        console.log("User found, updating existing user:", foundUser.id);
        userExists = true;
        
        // Update existing user
        const { data: updatedUser, error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
          foundUser.id,
          {
            password: password,
            email_confirm: true,
            user_metadata: {
              full_name: full_name || "Super Administrator",
              role: "super_admin"
            }
          }
        );

        if (updateError) {
          console.error("User update failed:", updateError);
          return new Response(
            JSON.stringify({ success: false, error: `Failed to update existing user: ${updateError.message}` }),
            {
              headers: { ...corsHeaders, "Content-Type": "application/json" },
              status: 200,
            }
          );
        }
        
        authUser = { user: updatedUser.user };
      }
    } catch (listError) {
      console.error("Error checking existing users:", listError);
      // Continue to try creating new user
    }
    
    // If user doesn't exist, create new one
    if (!userExists) {
      console.log("Creating new user");
      try {
        const { data: newUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
          email: email,
          password: password,
          email_confirm: true,
          user_metadata: {
            full_name: full_name || "Super Administrator",
            role: "super_admin"
          }
        });

        if (authError) {
          console.error("Auth user creation failed:", authError);
          // If creation fails due to existing user, try to find and update them
          if (authError.message?.includes('User already registered')) {
            console.log("User exists but not found in listing, trying different approach");
            return new Response(
              JSON.stringify({ success: false, error: "User already exists. Try using the Super Admin Login page instead." }),
              {
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                status: 200,
              }
            );
          }
          return new Response(
            JSON.stringify({ success: false, error: `Failed to create auth user: ${authError.message}` }),
            {
              headers: { ...corsHeaders, "Content-Type": "application/json" },
              status: 200,
            }
          );
        }
        
        authUser = newUser;
      } catch (createError: any) {
        console.error("Unexpected creation error:", createError);
        return new Response(
          JSON.stringify({ success: false, error: `Failed to create user: ${createError.message}` }),
          {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 200,
          }
        );
      }
    }

    if (!authUser.user) {
      return new Response(
        JSON.stringify({ success: false, error: "User creation failed - no user returned" }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        }
      );
    }

    console.log("Auth user created:", authUser.user.id);

    // Create or update profile entry
    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .upsert({
        user_id: authUser.user.id,
        full_name: full_name || "Super Administrator",
        phone: "+234-800-000-0001",
        role: "super_admin",
        primary_role: "super_admin",
        is_verified: true,
        is_active: true
      }, {
        onConflict: 'user_id'
      });

    if (profileError) {
      console.error("Profile creation/update failed:", profileError);
      return new Response(
        JSON.stringify({ success: false, error: `Failed to create/update profile: ${profileError.message}` }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        }
      );
    }

    console.log("Profile created successfully");

    // Create or update user role entry
    const { error: roleError } = await supabaseAdmin
      .from("user_roles")
      .upsert({
        user_id: authUser.user.id,
        role: "super_admin",
        is_active: true
      }, {
        onConflict: 'user_id,role'
      });

    if (roleError) {
      console.error("User role creation/update failed:", roleError);
      console.log("Warning: User role creation failed but profile exists");
    } else {
      console.log("User role created/updated successfully");
    }

    // Create or update super admin settings
    const { error: settingsError } = await supabaseAdmin
      .from("super_admin_settings")
      .upsert({
        user_id: authUser.user.id,
        session_timeout_minutes: 30,
        require_2fa: false,
        password_reset_required: false
      }, {
        onConflict: 'user_id'
      });

    if (settingsError) {
      console.error("Super admin settings creation/update failed:", settingsError);
      // Non-critical, continue without failing
    } else {
      console.log("Super admin settings created/updated successfully");
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: userExists ? "Super Admin user updated successfully" : "Super Admin user created successfully",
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