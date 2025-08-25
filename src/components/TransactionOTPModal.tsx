import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ShieldCheck, Clock, AlertCircle, Wallet, ArrowRight, DollarSign } from 'lucide-react';


interface TransactionOTPModalProps {
  open: boolean;
  onClose: () => void;
  onVerify: (otp: string) => Promise<boolean>;
  transactionType: string;
  amount?: number;
  recipientEmail?: string;
  userEmail: string;
  description?: string;
}

const TransactionOTPModal = ({ 
  open, 
  onClose, 
  onVerify, 
  transactionType, 
  amount, 
  recipientEmail, 
  userEmail,
  description 
}: TransactionOTPModalProps) => {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes
  const [isFirstLoad, setIsFirstLoad] = useState(true); // Track if this is first load
  const [otpSent, setOtpSent] = useState(false); // Track if OTP was sent
  

  useEffect(() => {
    if (!open) return;

    // Reset state when modal opens; OTP should already be sent by the caller (useOTPTransaction)
    setTimeLeft(600);
    setIsFirstLoad(true);
    setOtpSent(true); // assume OTP already sent prior to opening modal
    setError('');
    setOtp('');

    let intervalId: number | undefined;
    const startTimer = () => {
      intervalId = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            if (intervalId) clearInterval(intervalId);
            onClose();
            return 0;
          }
          return prev - 1;
        });
      }, 1000) as unknown as number;
    };

    // Delay timer start slightly to surface the "OTP sent" message on first load
    const timeoutId = setTimeout(() => {
      startTimer();
      setIsFirstLoad(false);
    }, 2000) as unknown as number;

    return () => {
      clearTimeout(timeoutId);
      if (intervalId) clearInterval(intervalId);
    };
  }, [open, onClose]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getTransactionTypeDisplay = (type: string) => {
    const types = {
      'wallet_funding': 'Wallet Funding',
      'fund_transfer': 'Fund Transfer',
      'withdrawal': 'Withdrawal',
      'property_transaction': 'Property Transaction',
      'rent_payment': 'Rent Payment',
      'escrow_release': 'Escrow Release',
    };
    return types[type as keyof typeof types] || 'Transaction';
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'wallet_funding':
        return <Wallet className="w-5 h-5" />;
      case 'fund_transfer':
        return <ArrowRight className="w-5 h-5" />;
      case 'withdrawal':
        return <DollarSign className="w-5 h-5" />;
      default:
        return <ShieldCheck className="w-5 h-5" />;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const success = await onVerify(otp);
      if (success) {
        setOtp('');
      }
    } catch (error: any) {
      setError(error.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (value: string) => {
    // Only allow numeric input, max 6 digits
    const numericValue = value.replace(/\D/g, '').slice(0, 6);
    setOtp(numericValue);
    setError('');
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-primary" />
            Transaction Verification Required
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Transaction Details */}
          <div className="p-4 bg-muted rounded-lg space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {getTransactionIcon(transactionType)}
                <span className="font-medium">{getTransactionTypeDisplay(transactionType)}</span>
              </div>
              <Badge variant="secondary">High Security</Badge>
            </div>
            
            {amount && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Amount:</span>
                <span className="font-medium">₦{amount.toLocaleString()}</span>
              </div>
            )}
            
            {recipientEmail && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Recipient:</span>
                <span className="font-medium">{recipientEmail}</span>
              </div>
            )}
            
            {description && (
              <div className="text-sm">
                <span className="text-muted-foreground">Description:</span>
                <p className="mt-1 font-medium">{description}</p>
              </div>
            )}
          </div>

          <Separator />

          {/* OTP Input Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="otp">Enter Verification Code</Label>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Clock className="w-3 h-3" />
                {formatTime(timeLeft)}
              </div>
            </div>
            
            <p className="text-sm text-muted-foreground">
              {otpSent 
                ? `We've automatically sent a 6-digit verification code to ${userEmail}` 
                : `Sending verification code to ${userEmail}...`
              }
            </p>
            
            {/* Success message on first load */}
            {otpSent && isFirstLoad && (
              <div className="text-center text-sm text-green-600 font-medium bg-green-50 p-2 rounded-lg">
                ✅ Verification code sent successfully! Check your email.
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                id="otp"
                type="text"
                placeholder="000000"
                value={otp}
                onChange={(e) => handleOtpChange(e.target.value)}
                className="text-center text-lg tracking-widest"
                maxLength={6}
                autoFocus
              />

              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="flex gap-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={onClose}
                  className="flex-1"
                  disabled={loading}
                >
                  Cancel Transaction
                </Button>
                <Button 
                  type="submit" 
                  className="flex-1"
                  disabled={loading || !otp || otp.length !== 6}
                >
                  {loading ? 'Verifying...' : 'Verify & Proceed'}
                </Button>
              </div>
            </form>
          </div>

          {/* Security Notice */}
          <Alert>
            <ShieldCheck className="h-4 w-4" />
            <AlertDescription className="text-xs">
              For your security, this transaction requires OTP verification. 
              Never share your verification code with anyone.
            </AlertDescription>
          </Alert>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TransactionOTPModal;