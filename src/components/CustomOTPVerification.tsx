import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowLeft, Mail, Shield, Clock, CheckCircle } from 'lucide-react';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { toast } from 'sonner';

interface CustomOTPVerificationProps {
  email: string;
  purpose: 'signup' | 'login' | 'password_reset';
  onSuccess: (user: any) => void;
  onBack: () => void;
}

export const CustomOTPVerification = ({ email, purpose, onSuccess, onBack }: CustomOTPVerificationProps) => {
  const [otpCode, setOtpCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [expiryLeft, setExpiryLeft] = useState(600); // 10 minutes code expiry
  const [resendLeft, setResendLeft] = useState(60); // 60 seconds resend cooldown

  const { verifyOTP, generateOTP } = useCustomAuth();

  useEffect(() => {
    const expiryTimer = setInterval(() => {
      setExpiryLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    const resendTimer = setInterval(() => {
      setResendLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => {
      clearInterval(expiryTimer);
      clearInterval(resendTimer);
    };
  }, []);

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

    try {
      const result = await verifyOTP(email, otpCode, purpose);
      
      if (result.success) {
        toast.success('Verification successful!');
        onSuccess(result.user);
      } else if ((result as any)?.status === 'expired') {
        setError((result as any)?.message || 'Your OTP expired. A new one has been sent.');
        setExpiryLeft(600);
        setResendLeft(60);
        toast.info('Your OTP expired. We sent a new one to your email.');
      } else {
        setError(result.error || 'Verification failed');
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

    try {
      const result = await generateOTP(email, purpose);
      
      if (result.success) {
        toast.success('New verification code sent!');
        setExpiryLeft(600); // Reset to 10 minutes
        setResendLeft(60); // Reset to 60 seconds
      } else {
        setError(result.error || 'Failed to resend code');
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
        return 'We sent a new OTP to your email. Please check and verify to complete signup.';
      case 'login':
        return 'Enter the 6-digit security code sent to your email';
      case 'password_reset':
        return 'Enter the 6-digit code to reset your password';
      default:
        return 'Enter the verification code sent to your email';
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
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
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
                  className="text-center text-2xl font-mono tracking-widest h-14 max-w-48"
                  maxLength={6}
                  disabled={loading}
                />
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full h-12" 
              disabled={loading || otpCode.length !== 6}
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
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span>Code expires in {formatTime(expiryLeft)}</span>
              </div>
            ) : (
              <div className="text-sm text-destructive font-medium">
                Code has expired
              </div>
            )}
            
            <Button
              variant="ghost"
              onClick={handleResend}
              disabled={resendLeft > 0 || loading}
              className="text-sm"
            >
              {resendLeft <= 0 ? 'Resend Code' : `Resend available in ${formatTime(resendLeft)}`}
            </Button>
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