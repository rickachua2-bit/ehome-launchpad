import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.56.0';
import { corsHeaders } from '../_shared/cors.ts';

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

// Admin client with service role for privileged operations
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

interface AdminUserActionRequest {
  action: 'verify' | 'suspend' | 'activate' | 'delete' | 'edit';
  userId: string;
  adminUserId: string;
  data?: {
    full_name?: string;
    phone?: string;
    role?: string;
  };
  reason?: string;
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { action, userId, adminUserId, data, reason }: AdminUserActionRequest = await req.json();

    console.log(`Admin ${adminUserId} performing ${action} on user ${userId}`);

    let updateData: any = {};
    let auditAction = action;
    let auditDetails: any = { user_id: userId };

    switch (action) {
      case 'verify':
        updateData = { is_verified: true };
        auditDetails.verification_granted = true;
        break;

      case 'suspend':
        updateData = { is_active: false };
        auditDetails.suspended_reason = reason;
        break;

      case 'activate':
        updateData = { is_active: true };
        auditDetails.reactivated_reason = reason;
        break;

      case 'edit':
        if (data) {
          updateData = { ...data };
          auditDetails.updated_fields = Object.keys(data);
        }
        break;

      case 'delete':
        // Permanent deletion with cascade
        const { error: profileDeleteError } = await supabase
          .from('profiles')
          .delete()
          .eq('user_id', userId);

        if (profileDeleteError) {
          console.error('Error deleting profile:', profileDeleteError);
          throw profileDeleteError;
        }

        // Delete from auth.users using admin API
        const { error: authDeleteError } = await supabase.auth.admin.deleteUser(userId);

        if (authDeleteError) {
          console.error('Error deleting auth user:', authDeleteError);
          throw authDeleteError;
        }

        // Log deletion
        await supabase.from('admin_audit_log').insert({
          admin_user_id: adminUserId,
          admin_role: 'super_admin',
          action_type: 'delete_user',
          module_name: 'user_management',
          target_type: 'user',
          target_id: userId,
          action_details: {
            permanent_deletion: true,
            reason: reason
          }
        });

        return new Response(
          JSON.stringify({ 
            success: true, 
            message: 'User permanently deleted',
            action: 'delete'
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );

      default:
        throw new Error('Invalid action');
    }

    // Perform update for non-delete actions
    if (action !== 'delete') {
      const { data: updatedUser, error } = await supabase
        .from('profiles')
        .update(updateData)
        .eq('user_id', userId)
        .select()
        .single();

      if (error) {
        console.error('Error updating user:', error);
        throw error;
      }

      // Log the action
      await supabase.from('admin_audit_log').insert({
        admin_user_id: adminUserId,
        admin_role: 'super_admin',
        action_type: `${action}_user`,
        module_name: 'user_management',
        target_type: 'user',
        target_id: userId,
        action_details: auditDetails
      });

      return new Response(
        JSON.stringify({ 
          success: true, 
          message: `User ${action}d successfully`,
          user: updatedUser,
          action
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

  } catch (error) {
    console.error('Admin user action error:', error);
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});