import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { useToast } from '@/hooks/use-toast';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { Loader2, Mail, Shield, ArrowLeft } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface CustomOTPVerificationProps {
  email: string;
  purpose: 'signup' | 'login' | 'password_reset' | 'wallet_funding' | 'fund_transfer' | 'withdrawals' | 'property_transactions';
  onSuccess: (user?: any) => void;
  onBack?: () => void;
}

export const CustomOTPVerification = ({ 
  email, 
  purpose, 
  onSuccess, 
  onBack 
}: CustomOTPVerificationProps) => {
  const [otpValue, setOtpValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [error, setError] = useState('');
  const [timeRemaining, setTimeRemaining] = useState(600); // 10 minutes
  const [canResend, setCanResend] = useState(false);
  const [attemptCount, setAttemptCount] = useState(0);
  const maxAttempts = 5;

  const { verifyOTP, generateOTP } = useCustomAuth();
  const { toast } = useToast();

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (otpValue.length === 6) {
      handleVerifyOTP();
    }
  }, [otpValue]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getPurposeDisplayName = (purpose: string) => {
    switch (purpose) {
      case 'signup': return 'Account Verification';
      case 'login': return 'Login Verification';
      case 'password_reset': return 'Password Reset';
      case 'wallet_funding': return 'Wallet Funding';
      case 'fund_transfer': return 'Fund Transfer';
      case 'withdrawals': return 'Withdrawal';
      case 'property_transactions': return 'Property Transaction';
      default: return 'Verification';
    }
  };

  const handleVerifyOTP = async () => {
    if (otpValue.length !== 6) return;
    
    setLoading(true);
    setError('');

    try {
      const result = await verifyOTP(email, otpValue, purpose);

      if (result.success) {
        toast({
          title: "Verification Successful",
          description: "OTP verified successfully!",
        });
        onSuccess(result.user);
      } else {
        setError(result.error || 'Verification failed');
        setAttemptCount(prev => prev + 1);
        setOtpValue('');
        
        if (attemptCount >= maxAttempts - 1) {
          toast({
            title: "Maximum Attempts Exceeded",
            description: "You have exceeded the maximum number of attempts. Please request a new OTP.",
            variant: "destructive",
          });
        }
      }
    } catch (error: any) {
      setError(error.message || 'Verification failed');
      setOtpValue('');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setResendLoading(true);
    setError('');

    try {
      const result = await generateOTP(email, purpose);

      if (result.success) {
        toast({
          title: "OTP Resent",
          description: `A new verification code has been sent to ${email}`,
        });
        
        setTimeRemaining(600);
        setCanResend(false);
        setAttemptCount(0);
        setOtpValue('');
      } else {
        setError(result.error || 'Failed to resend OTP');
      }
    } catch (error: any) {
      setError(error.message || 'Failed to resend OTP');
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/20 to-accent/20 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
            <Shield className="w-6 h-6 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold">
            {getPurposeDisplayName(purpose)}
          </CardTitle>
          <p className="text-muted-foreground">
            Enter the 6-digit verification code sent to
          </p>
          <p className="font-medium text-primary">{email}</p>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-4">
            <InputOTP
              maxLength={6}
              value={otpValue}
              onChange={(value) => setOtpValue(value)}
              disabled={loading || attemptCount >= maxAttempts}
            >
              <InputOTPGroup className="gap-2">
                <InputOTPSlot index={0} className="w-12 h-12" />
                <InputOTPSlot index={1} className="w-12 h-12" />
                <InputOTPSlot index={2} className="w-12 h-12" />
                <InputOTPSlot index={3} className="w-12 h-12" />
                <InputOTPSlot index={4} className="w-12 h-12" />
                <InputOTPSlot index={5} className="w-12 h-12" />
              </InputOTPGroup>
            </InputOTP>

            {loading && (
              <div className="flex items-center justify-center text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Verifying...
              </div>
            )}
          </div>

          <div className="text-center space-y-4">
            {timeRemaining > 0 ? (
              <p className="text-sm text-muted-foreground">
                Code expires in {formatTime(timeRemaining)}
              </p>
            ) : (
              <p className="text-sm text-destructive">
                Code has expired
              </p>
            )}

            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Mail className="w-4 h-4" />
              Attempts remaining: {Math.max(0, maxAttempts - attemptCount)}
            </div>

            <div className="flex gap-2">
              {onBack && (
                <Button
                  variant="outline"
                  onClick={onBack}
                  className="flex-1"
                  disabled={loading}
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
              )}
              
              <Button
                variant="outline"
                onClick={handleResendOTP}
                disabled={!canResend || resendLoading || attemptCount >= maxAttempts}
                className="flex-1"
              >
                {resendLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Sending...
                  </>
                ) : (
                  'Resend Code'
                )}
              </Button>
            </div>

            <p className="text-xs text-muted-foreground">
              Didn't receive the code? Check your spam folder or try resending.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};