import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Shield, AlertCircle, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface WithdrawalOTPDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  withdrawalId: string;
  transferCode: string;
  amount: number;
  onSuccess: () => void;
}

export const WithdrawalOTPDialog = ({
  open,
  onOpenChange,
  withdrawalId,
  transferCode,
  amount,
  onSuccess
}: WithdrawalOTPDialogProps) => {
  const [otpCode, setOtpCode] = useState('');
  const [processing, setProcessing] = useState(false);

  const handleVerifyOTP = async () => {
    if (!otpCode || otpCode.length < 4) {
      toast.error('Please enter the OTP code');
      return;
    }

    try {
      setProcessing(true);
      
      const sessionToken = localStorage.getItem('app_session_token');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };

      if (sessionToken) {
        headers['x-app-session-token'] = sessionToken;
      }

      const { data, error } = await supabase.functions.invoke('finalize-withdrawal', {
        body: {
          withdrawalId,
          otpCode: otpCode.trim()
        },
        headers
      });

      if (error) throw error;

      if (data?.success) {
        toast.success('✓ Withdrawal completed! Funds will arrive in 2-5 minutes.', {
          duration: 5000,
          icon: <CheckCircle className="w-5 h-5 text-green-600" />
        });
        setOtpCode('');
        onOpenChange(false);
        onSuccess();
      } else {
        toast.error(data?.error || 'Invalid OTP code. Please try again.');
      }
    } catch (error: any) {
      console.error('OTP verification error:', error);
      toast.error(error.message || 'Failed to verify OTP. Please try again.');
    } finally {
      setProcessing(false);
    }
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
            Verify OTP Code
          </DialogTitle>
          <DialogDescription>
            Enter the OTP code sent to your email to complete the withdrawal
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
                <span className="text-muted-foreground">Transfer Code:</span>
                <span className="font-mono text-xs">{transferCode}</span>
              </div>
            </div>
          </div>

          {/* OTP Input */}
          <div className="space-y-3">
            <Label htmlFor="otp-code">OTP Code</Label>
            <Input
              id="otp-code"
              type="text"
              placeholder="Enter OTP code"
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
                Check your email for the OTP code from Paystack
              </span>
            </div>
          </div>

          {/* Security Notice */}
          <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-blue-800 mb-1">Secure Verification</p>
              <p className="text-blue-700">
                This OTP code is required by Paystack to authorize the transfer. Never share your OTP with anyone.
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              onClick={handleVerifyOTP}
              disabled={!otpCode || processing}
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
          <p className="text-xs text-center text-muted-foreground">
            Didn't receive the OTP? Check your spam folder or contact Paystack support.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};
