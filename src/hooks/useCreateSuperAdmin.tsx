import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface CreateSuperAdminData {
  email: string;
  password: string;
  full_name?: string;
}

export function useCreateSuperAdmin() {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const createSuperAdmin = async (data: CreateSuperAdminData) => {
    setLoading(true);
    try {
      const { data: result, error } = await supabase.functions.invoke('create-super-admin', {
        body: data
      });

      if (error) {
        console.error('Super Admin creation error:', error);
        toast({
          title: "Creation Failed",
          description: error.message || "Failed to create Super Admin user",
          variant: "destructive",
        });
        return { success: false, error };
      }

      if (result?.success) {
        toast({
          title: "Super Admin Created",
          description: `Super Admin user ${data.email} created successfully`,
        });
        return { success: true, data: result };
      } else {
        toast({
          title: "Creation Failed",
          description: result?.error || "Unknown error occurred",
          variant: "destructive",
        });
        return { success: false, error: result?.error };
      }
    } catch (error: any) {
      console.error('Unexpected error:', error);
      toast({
        title: "Creation Failed",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  return {
    createSuperAdmin,
    loading
  };
}