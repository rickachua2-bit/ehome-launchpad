import { useState } from 'react';
import { useOTP } from '@/hooks/useOTP';
import { useToast } from '@/hooks/use-toast';

interface TransactionOTPOptions {
  amount: number;
  transactionType: 'wallet_funding' | 'fund_transfer' | 'withdrawal' | 'property_transaction' | 'rent_payment' | 'escrow_release';
  recipientEmail?: string;
  description?: string;
}

export const useOTPTransaction = () => {
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [currentTransaction, setCurrentTransaction] = useState<TransactionOTPOptions | null>(null);
  const [pendingCallback, setPendingCallback] = useState<(() => void) | null>(null);
  
  const { generateOTP, verifyOTP, isOTPEnabled } = useOTP();
  const { toast } = useToast();

  const requireOTPForTransaction = async (
    userEmail: string,
    options: TransactionOTPOptions,
    onSuccess: () => void
  ) => {
    const { transactionType } = options;
    
    // Check if OTP is enabled for this transaction type
    if (!isOTPEnabled(transactionType)) {
      // If OTP is disabled, proceed directly
      onSuccess();
      return;
    }

    try {
      // Generate OTP
      const result = await generateOTP({
        email: userEmail,
        purpose: transactionType,
      });

      if (result.success) {
        // Store transaction details and callback
        setCurrentTransaction(options);
        setPendingCallback(() => onSuccess);
        setOtpModalOpen(true);
        
        toast({
          title: "OTP Required",
          description: `A verification code has been sent to ${userEmail}`,
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to send OTP",
        variant: "destructive",
      });
    }
  };

  const verifyTransactionOTP = async (userEmail: string, otpCode: string) => {
    if (!currentTransaction) return false;

    try {
      const result = await verifyOTP({
        email: userEmail,
        otp_code: otpCode,
        purpose: currentTransaction.transactionType,
      });

      if (result.success) {
        // Execute the pending transaction
        if (pendingCallback) {
          pendingCallback();
        }
        
        // Clean up
        setOtpModalOpen(false);
        setCurrentTransaction(null);
        setPendingCallback(null);
        
        toast({
          title: "Transaction Verified",
          description: "Your transaction has been processed successfully",
        });
        
        return true;
      } else {
        toast({
          title: "Verification Failed",
          description: result.error || "Invalid OTP code",
          variant: "destructive",
        });
        return false;
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to verify OTP",
        variant: "destructive",
      });
      return false;
    }
  };

  const cancelTransaction = () => {
    setOtpModalOpen(false);
    setCurrentTransaction(null);
    setPendingCallback(null);
  };

  return {
    otpModalOpen,
    currentTransaction,
    requireOTPForTransaction,
    verifyTransactionOTP,
    cancelTransaction,
  };
};