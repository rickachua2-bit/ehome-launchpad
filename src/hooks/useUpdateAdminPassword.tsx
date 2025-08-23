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
    setLoading(true);
    try {
      const { data: result, error } = await supabase.functions.invoke('update-admin-password', {
        body: data
      });

      if (error) {
        console.error('Password update error:', error);
        toast({
          title: "Update Failed",
          description: error.message || "Failed to update password",
          variant: "destructive",
        });
        return { success: false, error };
      }

      if (result?.success) {
        toast({
          title: "Password Updated",
          description: `Password for ${data.email} updated successfully`,
        });
        return { success: true, data: result };
      } else {
        toast({
          title: "Update Failed",
          description: result?.error || "Unknown error occurred",
          variant: "destructive",
        });
        return { success: false, error: result?.error };
      }
    } catch (error: any) {
      console.error('Unexpected error:', error);
      toast({
        title: "Update Failed",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  return {
    updatePassword,
    loading
  };
}