import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Clock, Mail, Shield } from 'lucide-react';

interface OTPVerificationProps {
  email: string;
  purpose: string;
  onSuccess: (verified: boolean) => void;
  onBack?: () => void;
  userId?: string;
}

export const OTPVerification = ({
  email,
  purpose,
  onSuccess,
  onBack,
  userId
}: OTPVerificationProps) => {
  const [otpCode, setOtpCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes in seconds
  const [canResend, setCanResend] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [remainingAttempts, setRemainingAttempts] = useState(5);
  const [isFirstLoad, setIsFirstLoad] = useState(true); // Track if this is first load
  const { toast } = useToast();

  // Timer countdown with better UX for first load
  useEffect(() => {
    if (timeLeft <= 0) {
      setCanResend(true);
      return;
    }

    // Delay timer start on first load to show "OTP sent" message
    const startDelay = isFirstLoad ? 3000 : 0;
    
    const startTimer = () => {
      return setInterval(() => {
        setTimeLeft(prev => prev > 0 ? prev - 1 : 0);
      }, 1000);
    };

    if (isFirstLoad) {
      setIsFirstLoad(false);
      const delayedTimer = setTimeout(() => {
        const timer = startTimer();
        return () => clearInterval(timer);
      }, startDelay);
      return () => clearTimeout(delayedTimer);
    } else {
      const timer = startTimer();
      return () => clearInterval(timer);
    }
  }, [timeLeft, isFirstLoad]);

  // Auto-verify when OTP is complete
  useEffect(() => {
    if (otpCode.length === 6) {
      verifyOTP();
    }
  }, [otpCode]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getPurposeDisplayName = (purpose: string) => {
    switch (purpose) {
      case 'signup': return 'account verification';
      case 'login': return 'login verification';
      case 'password_reset': return 'password reset';
      case 'wallet_funding': return 'wallet funding';
      case 'fund_transfer': return 'fund transfer';
      case 'withdrawals': return 'withdrawal';
      case 'property_transactions': return 'property transaction';
      default: return purpose.replace('_', ' ');
    }
  };

  const verifyOTP = async () => {
    if (!otpCode || otpCode.length !== 6) {
      setError('Please enter a valid 6-digit code');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { data, error: verifyError } = await supabase.functions.invoke('otp-verify', {
        body: {
          email,
          otp_code: otpCode,
          purpose
        }
      });

      if (verifyError || !data.valid) {
        const errorMessage = data?.error || verifyError?.message || 'Verification failed';
        setError(errorMessage);
        
        if (data?.remaining_attempts !== undefined) {
          setRemainingAttempts(data.remaining_attempts);
        }

        if (data?.max_attempts_exceeded) {
          toast({
            title: "Too Many Attempts",
            description: "Please request a new OTP code.",
            variant: "destructive",
          });
        }

        if (data?.expired) {
          setCanResend(true);
          setTimeLeft(0);
        }

        // Clear OTP for retry
        setOtpCode('');
        return;
      }

      // Success
      toast({
        title: "Verification Successful",
        description: `Your ${getPurposeDisplayName(purpose)} has been verified.`,
      });

      onSuccess(true);
    } catch (error) {
      console.error('OTP verification error:', error);
      setError('An unexpected error occurred. Please try again.');
      setOtpCode('');
    } finally {
      setLoading(false);
    }
  };

  const resendOTP = async () => {
    setResendLoading(true);
    setError('');

    try {
      const { data, error: resendError } = await supabase.functions.invoke('otp-generate', {
        body: {
          email,
          purpose,
          user_id: userId
        }
      });

      if (resendError || !data.success) {
        const errorMessage = data?.error || resendError?.message || 'Failed to resend OTP';
        setError(errorMessage);
        return;
      }

      toast({
        title: "OTP Resent",
        description: "A new verification code has been sent to your email.",
      });

      // Reset timer
      setTimeLeft(data.expires_in_minutes * 60);
      setCanResend(false);
      setOtpCode('');
      setRemainingAttempts(5);
    } catch (error) {
      console.error('OTP resend error:', error);
      setError('Failed to resend OTP. Please try again.');
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="auth-split-screen">
      {/* Left Side - OTP Security Visual */}
      <div className="auth-branding-side">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/90 via-primary-dark/90 to-foreground/90"></div>
        
        {/* Floating Icons with Animation */}
        <div className="auth-floating-icon top-10 left-10 text-6xl" style={{ animationDelay: '0s' }}>📱</div>
        <div className="auth-floating-icon top-32 right-20 text-4xl" style={{ animationDelay: '2s' }}>✉️</div>
        <div className="auth-floating-icon bottom-32 left-16 text-5xl" style={{ animationDelay: '4s' }}>🔐</div>
        <div className="auth-floating-icon bottom-10 right-10 text-4xl" style={{ animationDelay: '1s' }}>🏠</div>
        
        <div className="relative z-10 flex flex-col justify-center h-full p-12 text-white">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-4">Secure Verification</h1>
            <p className="text-xl opacity-90 mb-4">Protecting Your Home Journey</p>
            <p className="text-lg opacity-75">Enter the 6-digit OTP sent to your email to continue. We're protecting your journey with secure verification.</p>
          </div>
          
          <div className="flex items-center justify-center mb-8">
            <div className="w-72 h-56 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 flex flex-col items-center justify-center p-6">
              <div className="text-center mb-6">
                <div className="text-5xl mb-3 animate-bounce-subtle">👨‍👩‍👧‍👦</div>
                <p className="font-medium">Family Unlocking</p>
                <p className="text-sm opacity-75">Their New Home</p>
              </div>
              <div className="w-full border-t border-white/20 pt-4">
                <div className="text-center">
                  <div className="text-3xl mb-2">📋</div>
                  <p className="text-xs opacity-75">Secure Document Signing</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="pt-8 border-t border-white/20">
            <p className="text-sm opacity-75">🔒 Never share your verification code with anyone</p>
            <p className="text-xs opacity-60 mt-2">eHomes will never ask for your OTP via phone or email</p>
          </div>
        </div>
      </div>

      {/* Right Side - OTP Form */}
      <div className="auth-form-side">
        <Card className="w-full max-w-md shadow-large">
          <CardHeader className="text-center space-y-4 pb-4">
            <div className="mx-auto w-16 h-16 bg-gradient-to-br from-primary to-primary-dark rounded-full flex items-center justify-center">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <div>
              <CardTitle className="text-2xl font-bold">Verify Your Account</CardTitle>
              <CardDescription className="text-center mt-2">
                We automatically sent a 6-digit verification code to
              </CardDescription>
              <div className="flex items-center justify-center gap-2 mt-3 p-3 bg-primary/5 border border-primary/20 rounded-lg">
                <Mail className="w-4 w-4 text-primary" />
                <span className="font-medium text-sm text-primary">{email}</span>
              </div>
            </div>
          </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-4">
                {isFirstLoad 
                  ? `✅ Verification code sent! Enter the code to complete your ${getPurposeDisplayName(purpose)}` 
                  : `Enter the code to complete your ${getPurposeDisplayName(purpose)}`
                }
              </p>
              
              <InputOTP
                maxLength={6}
                value={otpCode}
                onChange={(value) => setOtpCode(value)}
                disabled={loading}
              >
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                  <InputOTPSlot index={3} />
                  <InputOTPSlot index={4} />
                  <InputOTPSlot index={5} />
                </InputOTPGroup>
              </InputOTP>
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {remainingAttempts < 5 && remainingAttempts > 0 && (
              <Alert>
                <AlertDescription>
                  {remainingAttempts} attempt{remainingAttempts !== 1 ? 's' : ''} remaining
                </AlertDescription>
              </Alert>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span>
                {timeLeft > 0 ? (
                  `Code expires in ${formatTime(timeLeft)}`
                ) : (
                  'Code has expired'
                )}
              </span>
            </div>

            <div className="space-y-3">
              <Button
                type="button"
                variant="outline"
                onClick={resendOTP}
                disabled={!canResend || resendLoading || timeLeft > 540} // Allow resend after 1 minute
                className="w-full"
              >
                {resendLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : timeLeft > 540 ? (
                  `Resend in ${formatTime(600 - timeLeft)}`
                ) : (
                  'Resend Code'
                )}
              </Button>

              {onBack && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={onBack}
                  className="w-full"
                  disabled={loading}
                >
                  Go Back
                </Button>
              )}
            </div>
          </div>

          <div className="text-xs text-muted-foreground text-center space-y-1">
            <p>🔒 Never share your verification code with anyone</p>
            <p>eHomes will never ask for your OTP via phone or email</p>
          </div>
        </CardContent>
        </Card>
      </div>
    </div>
  );
};