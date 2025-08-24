import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.56.0';
import { corsHeaders } from '../_shared/cors.ts';

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

interface AdminPropertyActionRequest {
  action: 'approve' | 'reject' | 'flag' | 'unflag' | 'status_change';
  propertyId: string;
  adminUserId: string;
  reason?: string;
  newStatus?: string;
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { action, propertyId, adminUserId, reason, newStatus }: AdminPropertyActionRequest = await req.json();

    console.log(`Admin ${adminUserId} performing ${action} on property ${propertyId}`);

    let updateData: any = {};
    let auditAction = action;
    let auditDetails: any = { property_id: propertyId };

    switch (action) {
      case 'approve':
        updateData = { 
          property_status: 'approved',
          is_verified: true,
          reviewed_by: adminUserId,
          reviewed_at: new Date().toISOString()
        };
        auditDetails.approval_granted = true;
        break;

      case 'reject':
        updateData = { 
          property_status: 'rejected',
          is_verified: false,
          reviewed_by: adminUserId,
          reviewed_at: new Date().toISOString(),
          rejection_reason: reason
        };
        auditDetails.rejection_reason = reason;
        break;

      case 'flag':
        updateData = { 
          property_status: 'flagged',
          flagged_by: adminUserId,
          flagged_at: new Date().toISOString(),
          flag_reason: reason
        };
        auditDetails.flagged_reason = reason;
        break;

      case 'unflag':
        updateData = { 
          property_status: 'pending',
          flagged_by: null,
          flagged_at: null,
          flag_reason: null
        };
        auditDetails.flag_removed = true;
        break;

      case 'status_change':
        if (!newStatus) {
          throw new Error('New status is required for status change');
        }
        updateData = { 
          property_status: newStatus,
          status_updated_by: adminUserId,
          status_updated_at: new Date().toISOString()
        };
        auditDetails.old_status = 'previous'; // Will be updated with actual old status
        auditDetails.new_status = newStatus;
        break;

      default:
        throw new Error('Invalid action');
    }

    // Get current property data for audit trail
    const { data: currentProperty } = await supabase
      .from('properties')
      .select('property_status, title, agent_id')
      .eq('id', propertyId)
      .single();

    if (currentProperty && action === 'status_change') {
      auditDetails.old_status = currentProperty.property_status;
    }

    // Perform property update
    const { data: updatedProperty, error } = await supabase
      .from('properties')
      .update(updateData)
      .eq('id', propertyId)
      .select('*')
      .single();

    if (error) {
      console.error('Error updating property:', error);
      throw error;
    }

    // Create notification for agent if property status changed
    if (currentProperty?.agent_id && ['approve', 'reject', 'flag'].includes(action)) {
      await supabase.from('agent_status_reminders').insert({
        agent_id: currentProperty.agent_id,
        property_id: propertyId,
        reminder_type: 'status_update',
        due_date: new Date().toISOString(),
        status: 'completed'
      });
    }

    // Log the action
    await supabase.from('admin_audit_log').insert({
      admin_user_id: adminUserId,
      admin_role: 'super_admin',
      action_type: `${action}_property`,
      module_name: 'property_management',
      target_type: 'property',
      target_id: propertyId,
      action_details: auditDetails
    });

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Property ${action}d successfully`,
        property: updatedProperty,
        action
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Admin property action error:', error);
    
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