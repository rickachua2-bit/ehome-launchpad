import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface AutoDebitSettings {
  id: string;
  user_id: string;
  preferred_method: 'wallet' | 'card';
  paystack_authorization_code?: string;
  is_active: boolean;
  max_retry_attempts: number;
  notification_preferences: {
    three_days_before: boolean;
    one_day_before: boolean;
    on_success: boolean;
    on_failure: boolean;
  };
  created_at: string;
  updated_at: string;
}

export interface PaymentNotification {
  id: string;
  user_id: string;
  contract_id?: string;
  contract_type?: string;
  notification_type: string;
  title: string;
  message: string;
  scheduled_for?: string;
  sent_at?: string;
  is_read: boolean;
  metadata: Record<string, any>;
  created_at: string;
}

export const useAutoDebit = () => {
  const [settings, setSettings] = useState<AutoDebitSettings | null>(null);
  const [notifications, setNotifications] = useState<PaymentNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchAutoDebitSettings();
    fetchPaymentNotifications();
  }, []);

  const fetchAutoDebitSettings = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError('User not authenticated');
        return;
      }

      const { data, error } = await supabase
        .from('auto_debit_settings')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      setSettings(data ? {
        ...data,
        preferred_method: data.preferred_method as 'wallet' | 'card',
        notification_preferences: typeof data.notification_preferences === 'object' 
          ? data.notification_preferences as any
          : {}
      } : null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const fetchPaymentNotifications = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('payment_notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      setNotifications(data ? data.map(item => ({
        ...item,
        metadata: typeof item.metadata === 'object' ? item.metadata as Record<string, any> : {}
      })) : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  const setupAutoDebit = async (
    preferredMethod: 'wallet' | 'card',
    paystackAuthCode?: string
  ) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: "Error",
          description: "User not authenticated",
          variant: "destructive",
        });
        return false;
      }

      const settingsData = {
        user_id: user.id,
        preferred_method: preferredMethod,
        paystack_authorization_code: paystackAuthCode,
        is_active: true,
        max_retry_attempts: 3,
        notification_preferences: {
          three_days_before: true,
          one_day_before: true,
          on_success: true,
          on_failure: true,
        },
      };

      if (settings) {
        // Update existing settings
        const { error } = await supabase
          .from('auto_debit_settings')
          .update(settingsData)
          .eq('user_id', user.id);

        if (error) throw error;
      } else {
        // Create new settings
        const { error } = await supabase
          .from('auto_debit_settings')
          .insert(settingsData);

        if (error) throw error;
      }

      toast({
        title: "Auto-Debit Enabled",
        description: `Auto-debit has been set up using your ${preferredMethod}`,
      });

      await fetchAutoDebitSettings();
      return true;
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : 'Failed to setup auto-debit',
        variant: "destructive",
      });
      return false;
    }
  };

  const enableContractAutoDebit = async (
    contractId: string,
    contractType: 'rent_to_own' | 'pay_to_own',
    paystackAuthCode?: string
  ) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: "Error",
          description: "User not authenticated",
          variant: "destructive",
        });
        return false;
      }

      const tableName = contractType === 'rent_to_own' ? 'rent_to_own_contracts' : 'pay_to_own_contracts';
      
      const { error } = await supabase
        .from(tableName)
        .update({
          auto_debit_enabled: true,
          payment_mode: 'auto_debit',
          paystack_authorization_code: paystackAuthCode,
        })
        .eq('id', contractId)
        .eq('user_id', user.id);

      if (error) throw error;

      toast({
        title: "Auto-Debit Enabled",
        description: "Auto-debit has been enabled for this contract",
      });

      return true;
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : 'Failed to enable auto-debit',
        variant: "destructive",
      });
      return false;
    }
  };

  const disableContractAutoDebit = async (
    contractId: string,
    contractType: 'rent_to_own' | 'pay_to_own'
  ) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: "Error",
          description: "User not authenticated",
          variant: "destructive",
        });
        return false;
      }

      const tableName = contractType === 'rent_to_own' ? 'rent_to_own_contracts' : 'pay_to_own_contracts';
      
      const { error } = await supabase
        .from(tableName)
        .update({
          auto_debit_enabled: false,
          payment_mode: 'manual',
        })
        .eq('id', contractId)
        .eq('user_id', user.id);

      if (error) throw error;

      toast({
        title: "Auto-Debit Disabled",
        description: "Auto-debit has been disabled for this contract",
      });

      return true;
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : 'Failed to disable auto-debit',
        variant: "destructive",
      });
      return false;
    }
  };

  const toggleAutoDebitSettings = async (isActive: boolean) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !settings) {
        toast({
          title: "Error",
          description: "Settings not found",
          variant: "destructive",
        });
        return false;
      }

      const { error } = await supabase
        .from('auto_debit_settings')
        .update({ is_active: isActive })
        .eq('user_id', user.id);

      if (error) throw error;

      toast({
        title: `Auto-Debit ${isActive ? 'Enabled' : 'Disabled'}`,
        description: `Auto-debit has been ${isActive ? 'enabled' : 'disabled'} globally`,
      });

      await fetchAutoDebitSettings();
      return true;
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : 'Failed to update settings',
        variant: "destructive",
      });
      return false;
    }
  };

  const markNotificationAsRead = async (notificationId: string) => {
    try {
      const { error } = await supabase
        .from('payment_notifications')
        .update({ is_read: true })
        .eq('id', notificationId);

      if (error) throw error;
      await fetchPaymentNotifications();
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  };

  return {
    settings,
    notifications,
    loading,
    error,
    setupAutoDebit,
    enableContractAutoDebit,
    disableContractAutoDebit,
    toggleAutoDebitSettings,
    markNotificationAsRead,
    refetch: () => {
      fetchAutoDebitSettings();
      fetchPaymentNotifications();
    },
  };
};