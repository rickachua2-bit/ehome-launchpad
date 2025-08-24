import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface OTPSettings {
  signup_enabled: boolean;
  login_enabled: boolean;
  password_reset_enabled: boolean;
  wallet_funding_enabled: boolean;
  fund_transfer_enabled: boolean;
  withdrawals_enabled: boolean;
  property_transactions_enabled: boolean;
  otp_expiry_minutes: number;
  max_attempts: number;
  resend_cooldown_seconds: number;
}

interface GenerateOTPParams {
  email: string;
  purpose: string;
  user_id?: string;
}

interface VerifyOTPParams {
  email: string;
  otp_code: string;
  purpose: string;
}

export const useOTP = () => {
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState<OTPSettings | null>(null);
  const { toast } = useToast();

  const fetchOTPSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('otp_settings')
        .select('*')
        .single();

      if (error) {
        console.error('Error fetching OTP settings:', error);
        return null;
      }

      setSettings(data);
      return data;
    } catch (error) {
      console.error('Error fetching OTP settings:', error);
      return null;
    }
  };

  const generateOTP = async ({ email, purpose, user_id }: GenerateOTPParams) => {
    setLoading(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('otp-generate', {
        body: {
          email,
          purpose,
          user_id
        }
      });

      if (error || !data.success) {
        const errorMessage = data?.error || error?.message || 'Failed to generate OTP';
        
        if (data?.existing_otp) {
          toast({
            title: "OTP Already Sent",
            description: "Please check your email for the existing verification code.",
            variant: "default",
          });
          return { success: false, error: errorMessage, hasExisting: true };
        }
        
        toast({
          title: "Failed to Send OTP",
          description: errorMessage,
          variant: "destructive",
        });
        return { success: false, error: errorMessage };
      }

      toast({
        title: "Verification Code Sent",
        description: `A 6-digit code has been sent to ${email}`,
      });

      return { 
        success: true, 
        expires_in_minutes: data.expires_in_minutes,
        otp_id: data.otp_id
      };
    } catch (error: any) {
      console.error('OTP generation error:', error);
      const errorMessage = error.message || 'An unexpected error occurred';
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
      
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const verifyOTP = async ({ email, otp_code, purpose }: VerifyOTPParams) => {
    setLoading(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('otp-verify', {
        body: {
          email,
          otp_code,
          purpose
        }
      });

      if (error || !data.valid) {
        const errorMessage = data?.error || error?.message || 'Invalid verification code';
        
        return { 
          success: false, 
          error: errorMessage,
          remaining_attempts: data?.remaining_attempts,
          expired: data?.expired,
          max_attempts_exceeded: data?.max_attempts_exceeded
        };
      }

      return { 
        success: true, 
        user_id: data.user_id
      };
    } catch (error: any) {
      console.error('OTP verification error:', error);
      return { 
        success: false, 
        error: error.message || 'An unexpected error occurred'
      };
    } finally {
      setLoading(false);
    }
  };

  const isOTPEnabled = (purpose: string): boolean => {
    if (!settings) return true; // Default to enabled if settings not loaded
    
    const enabledKey = `${purpose}_enabled` as keyof OTPSettings;
    return settings[enabledKey] === true;
  };

  return {
    loading,
    settings,
    fetchOTPSettings,
    generateOTP,
    verifyOTP,
    isOTPEnabled
  };
};