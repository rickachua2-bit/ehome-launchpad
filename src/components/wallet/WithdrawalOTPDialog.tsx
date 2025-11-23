import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Shield, AlertCircle, CheckCircle, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface WithdrawalOTPDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  otpId: string;
  amount: number;
  bankDetails: {
    bank_name: string;
    account_number: string;
  };
  onSuccess: () => void;
}

export const WithdrawalOTPDialog = ({
  open,
  onOpenChange,
  otpId,
  amount,
  bankDetails,
  onSuccess
}: WithdrawalOTPDialogProps) => {
  const [otpCode, setOtpCode] = useState('');
  const [processing, setProcessing] = useState(false);

  const handleVerifyOTP = async () => {
    if (!otpCode || otpCode.length !== 6) {
      toast.error('Please enter the 6-digit verification code');
      return;
    }

    try {
      setProcessing(true);

      // Always use app session token for wallet operations
      const sessionToken = localStorage.getItem('app_session_token');
      
      console.log('Session token check:', { 
        hasToken: !!sessionToken,
        tokenLength: sessionToken?.length 
      });

      if (!sessionToken) {
        toast.error('Session expired. Please refresh the page.');
        return;
      }

      // Pass OTP data via query parameters and session token in headers
      const functionName = `verify-withdrawal-otp?otpId=${encodeURIComponent(
        otpId
      )}&otpCode=${encodeURIComponent(otpCode.trim())}`;

      console.log('Calling function with session token');

      const { data, error } = await supabase.functions.invoke(functionName, {
        headers: {
          'x-app-session-token': sessionToken,
        },
      });

      console.log('Function response:', { data, error });

      if (error) throw error;

      if (data?.success) {
        toast.success('✓ Withdrawal completed! Funds will arrive in 2-5 minutes.', {
          duration: 5000,
          icon: <CheckCircle className="w-5 h-5 text-green-600" />,
        });
        setOtpCode('');
        onOpenChange(false);
        onSuccess();
      } else {
        toast.error(data?.error || 'Invalid verification code. Please try again.');
      }
    } catch (error: any) {
      console.error('OTP verification error:', error);
      toast.error(error.message || 'Failed to verify code. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const handleResendOTP = async () => {
    toast.info('Please request a new withdrawal to receive a new code');
    onOpenChange(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
    setOtpCode(value);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="p-2 bg-blue-100 rounded-full">
              <Shield className="w-5 h-5 text-blue-600" />
            </div>
            Verify Withdrawal
          </DialogTitle>
          <DialogDescription>
            Enter the 6-digit verification code sent to your email
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Withdrawal Info */}
          <div className="p-4 bg-muted/30 rounded-lg">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Withdrawal Amount:</span>
                <span className="font-semibold">₦{amount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Bank:</span>
                <span className="font-semibold">{bankDetails.bank_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Account:</span>
                <span className="font-mono text-xs">{bankDetails.account_number}</span>
              </div>
            </div>
          </div>

          {/* OTP Input */}
          <div className="space-y-3">
            <Label htmlFor="otp-code">Verification Code</Label>
            <Input
              id="otp-code"
              type="text"
              placeholder="Enter 6-digit code"
              value={otpCode}
              onChange={handleInputChange}
              maxLength={6}
              disabled={processing}
              className="text-lg text-center tracking-widest font-mono"
              autoComplete="off"
            />
            
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <AlertCircle className="w-3 h-3" />
              <span>
                Check your email for the verification code (expires in 10 minutes)
              </span>
            </div>
          </div>

          {/* Security Notice */}
          <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-blue-800 mb-1">Secure Verification</p>
              <p className="text-blue-700">
                Never share your verification code with anyone. eHomes staff will never ask for this code.
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              onClick={handleVerifyOTP}
              disabled={otpCode.length !== 6 || processing}
              className="flex-1"
            >
              {processing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                  Verifying...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Verify & Complete
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={processing}
            >
              Cancel
            </Button>
          </div>

          {/* Help Text */}
          <div className="text-center space-y-2">
            <p className="text-xs text-muted-foreground">
              Didn't receive the code? Check your spam folder
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleResendOTP}
              disabled={processing}
              className="text-xs"
            >
              <RefreshCw className="w-3 h-3 mr-1" />
              Request New Code
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
