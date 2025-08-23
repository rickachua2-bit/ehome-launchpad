import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface UpdatePasswordData {
  email: string;
  newPassword: string;
}

export function useUpdateAdminPassword() {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const updatePassword = async (data: UpdatePasswordData) => {
    console.log('useUpdateAdminPassword: Starting password update for:', data.email);
    setLoading(true);
    try {
      console.log('useUpdateAdminPassword: Calling edge function...');
      const { data: result, error } = await supabase.functions.invoke('update-admin-password', {
        body: data
      });

      console.log('useUpdateAdminPassword: Edge function response:', { result, error });

      if (error) {
        console.error('useUpdateAdminPassword: Edge function error:', error);
        toast({
          title: "Update Failed",
          description: error.message || "Failed to update password",
          variant: "destructive",
        });
        return { success: false, error };
      }

      if (result?.success) {
        console.log('useUpdateAdminPassword: Password update successful');
        toast({
          title: "Password Updated",
          description: `Password for ${data.email} updated successfully`,
        });
        return { success: true, data: result };
      } else {
        console.log('useUpdateAdminPassword: Password update failed:', result?.error);
        toast({
          title: "Update Failed",
          description: result?.error || "Unknown error occurred",
          variant: "destructive",
        });
        return { success: false, error: result?.error };
      }
    } catch (error: any) {
      console.error('useUpdateAdminPassword: Unexpected error:', error);
      toast({
        title: "Update Failed",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
      return { success: false, error: error.message };
    } finally {
      console.log('useUpdateAdminPassword: Setting loading to false');
      setLoading(false);
    }
  };

  return {
    updatePassword,
    loading
  };
}