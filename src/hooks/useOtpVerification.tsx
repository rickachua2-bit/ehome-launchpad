import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export type OtpType = 'login' | 'wallet_access' | 'property_submission' | 'marketplace_purchase' | 'withdrawal';

interface UseOtpVerificationOptions {
  onVerified?: () => void;
  onError?: (error: string) => void;
}

export const useOtpVerification = (options?: UseOtpVerificationOptions) => {
  const [isOtpDialogOpen, setIsOtpDialogOpen] = useState(false);
  const [currentOtpType, setCurrentOtpType] = useState<OtpType | null>(null);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);
  const { toast } = useToast();

  const requestOtpVerification = async (
    otpType: OtpType,
    action: () => void
  ): Promise<boolean> => {
    return new Promise((resolve) => {
      setCurrentOtpType(otpType);
      setPendingAction(() => action);
      setIsOtpDialogOpen(true);

      // Store resolve function for later
      (window as any)._otpResolve = resolve;
    });
  };

  const handleOtpVerified = () => {
    setIsOtpDialogOpen(false);
    
    // Execute the pending action
    if (pendingAction) {
      pendingAction();
    }

    // Call the callback if provided
    if (options?.onVerified) {
      options.onVerified();
    }

    // Resolve the promise
    if ((window as any)._otpResolve) {
      (window as any)._otpResolve(true);
      delete (window as any)._otpResolve;
    }

    // Reset state
    setCurrentOtpType(null);
    setPendingAction(null);
  };

  const handleOtpDialogClose = () => {
    setIsOtpDialogOpen(false);
    
    // Reject/resolve with false
    if ((window as any)._otpResolve) {
      (window as any)._otpResolve(false);
      delete (window as any)._otpResolve;
    }

    setCurrentOtpType(null);
    setPendingAction(null);
  };

  const getOtpTitle = (type: OtpType): string => {
    switch (type) {
      case 'login':
        return 'Login Verification';
      case 'wallet_access':
        return 'Wallet Access Verification';
      case 'property_submission':
        return 'Property Submission Verification';
      case 'marketplace_purchase':
        return 'Purchase Verification';
      case 'withdrawal':
        return 'Withdrawal Verification';
      default:
        return 'Security Verification';
    }
  };

  const getOtpDescription = (type: OtpType): string => {
    switch (type) {
      case 'login':
        return 'Please enter the verification code sent to your email to complete login.';
      case 'wallet_access':
        return 'Please verify your identity to access your wallet.';
      case 'property_submission':
        return 'Please verify your identity before submitting this property.';
      case 'marketplace_purchase':
        return 'Please verify your identity to complete this purchase.';
      case 'withdrawal':
        return 'Please verify your identity to process this withdrawal.';
      default:
        return 'Please enter the verification code sent to your email.';
    }
  };

  return {
    isOtpDialogOpen,
    currentOtpType,
    requestOtpVerification,
    handleOtpVerified,
    handleOtpDialogClose,
    getOtpTitle,
    getOtpDescription,
  };
};
