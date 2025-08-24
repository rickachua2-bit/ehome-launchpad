import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuthWithOTP } from '@/hooks/useAuthWithOTP';

export const useAdminActions = () => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { user } = useAuthWithOTP();

  const executeUserAction = async (
    userId: string, 
    action: 'verify' | 'suspend' | 'activate' | 'delete' | 'edit',
    data?: any
  ) => {
    if (!user?.id) {
      throw new Error('Admin user not authenticated');
    }

    setLoading(true);
    try {
      const { data: result, error } = await supabase.functions.invoke('admin-user-actions', {
        body: {
          action,
          userId,
          adminUserId: user.id,
          data,
          reason: `Admin ${action} action`
        }
      });

      if (error) throw error;
      if (!result.success) throw new Error(result.error);

      return result;
    } catch (error) {
      console.error(`Admin ${action} error:`, error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const executePropertyAction = async (
    propertyId: string,
    action: 'approve' | 'reject' | 'flag' | 'unflag' | 'status_change',
    newStatus?: string
  ) => {
    if (!user?.id) {
      throw new Error('Admin user not authenticated');
    }

    setLoading(true);
    try {
      const { data: result, error } = await supabase.functions.invoke('admin-property-actions', {
        body: {
          action,
          propertyId,
          adminUserId: user.id,
          newStatus,
          reason: `Admin ${action} action`
        }
      });

      if (error) throw error;
      if (!result.success) throw new Error(result.error);

      return result;
    } catch (error) {
      console.error(`Admin property ${action} error:`, error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const executeEscrowAction = async (
    escrowId: string,
    action: 'release' | 'refund' | 'dispute_resolve',
    releaseToAgent: boolean = true
  ) => {
    if (!user?.id) {
      throw new Error('Admin user not authenticated');
    }

    setLoading(true);
    try {
      const { data: result, error } = await supabase.functions.invoke('admin-escrow-actions', {
        body: {
          action,
          escrowId,
          adminUserId: user.id,
          releaseToAgent,
          reason: `Admin ${action} action`
        }
      });

      if (error) throw error;
      if (!result.success) throw new Error(result.error);

      return result;
    } catch (error) {
      console.error(`Admin escrow ${action} error:`, error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return {
    executeUserAction,
    executePropertyAction,
    executeEscrowAction,
    loading
  };
};