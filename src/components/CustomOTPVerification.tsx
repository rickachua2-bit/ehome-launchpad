import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowLeft, Mail, Shield, Clock, CheckCircle, AlertTriangle } from 'lucide-react';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { toast } from 'sonner';

interface CustomOTPVerificationProps {
  email: string;
  purpose: 'signup' | 'login' | 'password_reset';
  onSuccess: (result: any) => void;
  onBack: () => void;
}

export const CustomOTPVerification = ({ email, purpose, onSuccess, onBack }: CustomOTPVerificationProps) => {
  const [otpCode, setOtpCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [expiryLeft, setExpiryLeft] = useState(600); // 10 minutes code expiry
  const [resendLeft, setResendLeft] = useState(60); // 60 seconds resend cooldown
  const [isExpired, setIsExpired] = useState(false);
  const [showWarning, setShowWarning] = useState(false);
  const [isAutoResending, setIsAutoResending] = useState(false);
  const [isFirstLoad, setIsFirstLoad] = useState(true); // Track if this is first load
  const [remainingAttempts, setRemainingAttempts] = useState<number | null>(null);

  const { verifyOTP, generateOTP, resendOTP } = useCustomAuth();

  // Auto-generate OTP on component mount
  useEffect(() => {
    const sendInitialOTP = async () => {
      try {
        await resendOTP(email, purpose);
        toast.success('Verification code sent to your email');
      } catch (error) {
        console.error('Failed to send initial OTP:', error);
        toast.error('Failed to send verification code. Please click Resend.');
      }
    };
    
    sendInitialOTP();
  }, []); // Only run once on mount

  useEffect(() => {
    // Start timers only after component is mounted
    const startDelay = isFirstLoad ? 2000 : 0;
    
    const startTimers = () => {
      const expiryTimer = setInterval(() => {
        setExpiryLeft((prev) => {
          const newTime = prev > 0 ? prev - 1 : 0;
          
          // Show warning when 2 minutes (120 seconds) remain
          if (newTime === 120 && !showWarning) {
            setShowWarning(true);
          }
          
          // Auto-resend when expired
          if (newTime === 0 && !isExpired) {
            setIsExpired(true);
            handleAutoResend();
          }
          
          return newTime;
        });
      }, 1000);

      const resendTimer = setInterval(() => {
        setResendLeft((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);

      return () => {
        clearInterval(expiryTimer);
        clearInterval(resendTimer);
      };
    };

    if (isFirstLoad) {
      setIsFirstLoad(false);
      const timer = setTimeout(startTimers, startDelay);
      return () => clearTimeout(timer);
    } else {
      return startTimers();
    }
  }, [isExpired, showWarning, isFirstLoad]);

  const handleAutoResend = async () => {
    setIsAutoResending(true);
    setError('');
    
    try {
      const result = await resendOTP(email, purpose);
      
      if (result.success) {
        setExpiryLeft(result.expires_in || 600);
        setResendLeft(60);
        setIsExpired(false);
        setShowWarning(false);
        toast.success('Your OTP has expired. We sent you a new one automatically.');
      } else {
        setError(result.error || 'Failed to send new OTP');
        toast.error('Failed to send new OTP. Please try again.');
      }
    } catch (error: any) {
      setError('Failed to send new OTP');
      toast.error('Failed to send new OTP');
    } finally {
      setIsAutoResending(false);
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (otpCode.length !== 6) {
      setError('Please enter a valid 6-digit code');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const result = await verifyOTP(email, otpCode, purpose);
      
      if (result.success) {
        setSuccess('✅ Verification successful! Redirecting...');
        toast.success('Verification successful!');
        // Pass the full result object to get the redirect path
        setTimeout(() => onSuccess(result), 1000);
      } else if ((result as any)?.status === 'expired') {
        setError((result as any)?.message || 'Your OTP expired. A new one has been sent.');
        setExpiryLeft(600);
        setResendLeft(60);
        toast.info('Your OTP expired. We sent a new one to your email.');
      } else {
        // Show remaining attempts if available
        if (result.remainingAttempts !== undefined) {
          setRemainingAttempts(result.remainingAttempts);
          setError(`Invalid code. ${result.remainingAttempts} attempts remaining.`);
        } else {
          setError(result.error || 'Verification failed');
        }
      }
    } catch (error: any) {
      setError(error.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const result = await resendOTP(email, purpose);
      
      if (result.success) {
        setExpiryLeft(result.expires_in || 600);
        setResendLeft(60);
        setIsExpired(false);
        setShowWarning(false);
        setRemainingAttempts(null);
        setSuccess('✅ New code sent! Check your email.');
        toast.success('New verification code sent! Check your spam folder if you don\'t see it.');
      } else {
        setError(result.error || 'Failed to resend code. Please try again in a few minutes.');
      }
    } catch (error: any) {
      setError(error.message || 'Failed to resend code');
    } finally {
      setLoading(false);
    }
  };

  const getPurposeTitle = () => {
    switch (purpose) {
      case 'signup':
        return 'Verify Your Account';
      case 'login':
        return 'Secure Login';
      case 'password_reset':
        return 'Reset Password';
      default:
        return 'Verify Code';
    }
  };

  const getPurposeDescription = () => {
    switch (purpose) {
      case 'signup':
        return 'We automatically sent a 6-digit verification code to your email. Please check and enter it below to complete signup.';
      case 'login':
        return 'We automatically sent a 6-digit security code to your email for secure login.';
      case 'password_reset':
        return 'We automatically sent a 6-digit code to your email to reset your password.';
      default:
        return 'We automatically sent a verification code to your email.';
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/20 to-accent/20 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold text-primary">
            {getPurposeTitle()}
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            {getPurposeDescription()}
          </CardDescription>
          
          <div className="flex items-center justify-center gap-2 mt-4 p-3 bg-muted/30 rounded-lg">
            <Mail className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">{email}</span>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {success && (
            <Alert className="bg-green-50 border-green-200">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-700 font-medium">{success}</AlertDescription>
            </Alert>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertDescription>
                {error}
                {remainingAttempts !== null && remainingAttempts === 0 && (
                  <p className="mt-2 font-semibold">Please request a new code to try again.</p>
                )}
              </AlertDescription>
            </Alert>
          )}

          {showWarning && !isExpired && (
            <Alert variant="destructive" className="border-orange-200 bg-orange-50">
              <AlertTriangle className="h-4 w-4 text-orange-600" />
              <AlertDescription className="text-orange-800">
                ⚠️ Your OTP will expire in 2 minutes. Please enter it now or request a new OTP.
              </AlertDescription>
            </Alert>
          )}

          {isExpired && (
            <Alert className="border-blue-200 bg-blue-50">
              <Mail className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-800">
                {isAutoResending 
                  ? "Your OTP has expired. Sending you a new one..." 
                  : "Your OTP has expired. We've sent you a new OTP automatically."
                }
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleVerify} className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-center">
                  <Input
                    type="text"
                    placeholder="000000"
                    value={otpCode}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '');
                      if (value.length <= 6) {
                        setOtpCode(value);
                        setError('');
                      }
                    }}
                    className={`text-center text-2xl font-mono tracking-widest h-14 max-w-48 ${
                      isExpired ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                    maxLength={6}
                    disabled={loading || isExpired || isAutoResending}
                  />
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full h-12" 
              disabled={loading || otpCode.length !== 6 || isExpired || isAutoResending}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Verifying...
                </div>
              ) : (
                <>
                  <CheckCircle className="w-5 h-5 mr-2" />
                  Verify Code
                </>
              )}
            </Button>
          </form>

          {/* Timer and resend */}
          <div className="text-center space-y-4">
            {expiryLeft > 0 ? (
              <div className={`flex items-center justify-center gap-2 text-sm transition-colors ${
                showWarning && expiryLeft <= 120 
                  ? 'text-red-600 font-medium animate-pulse' 
                  : 'text-muted-foreground'
              }`}>
                <Clock className={`w-4 h-4 ${showWarning && expiryLeft <= 120 ? 'text-red-600' : ''}`} />
                <span>OTP expires in {formatTime(expiryLeft)}</span>
              </div>
            ) : (
              <div className="text-sm text-destructive font-medium">
                {isAutoResending ? 'Generating new OTP...' : 'OTP has expired'}
              </div>
            )}
            
            <Button
              variant="ghost"
              onClick={handleResend}
              disabled={resendLeft > 0 || loading || isAutoResending}
              className="text-sm"
            >
              {isAutoResending 
                ? 'Sending new OTP...'
                : resendLeft <= 0 
                  ? 'Resend Code' 
                  : `Resend in ${formatTime(resendLeft)}`
              }
            </Button>
            
            {/* First load success message */}
            {isFirstLoad && (
              <div className="text-center text-sm text-green-600 font-medium bg-green-50 p-2 rounded-lg">
                ✅ Verification code sent successfully! Check your email.
              </div>
            )}
          </div>

          <div className="text-center">
            <Button
              variant="ghost"
              onClick={onBack}
              className="text-sm"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to {purpose === 'signup' ? 'Sign Up' : purpose === 'login' ? 'Sign In' : 'Reset Password'}
            </Button>
          </div>

          {/* Security notice */}
          <div className="text-center text-xs text-muted-foreground p-3 bg-muted/20 rounded-lg">
            <Shield className="w-4 h-4 inline mr-2" />
            Your account is protected with enterprise-grade security
          </div>
        </CardContent>
      </Card>
    </div>
  );
};