import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Shield, Loader2, ArrowLeft } from 'lucide-react';

export default function VerifyOtp() {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const returnTo = (location.state as any)?.from || '/';

  useEffect(() => {
    checkAuthAndGenerateOtp();
  }, []);

  const checkAuthAndGenerateOtp = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in first",
        variant: "destructive",
      });
      navigate('/auth');
      return;
    }

    setUserEmail(user.email || '');

    // Auto-generate OTP when page loads
    await generateNewOtp(user.id, user.email || '');
  };

  const generateNewOtp = async (userId: string, email: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('generate-otp', {
        body: { user_id: userId, email }
      });

      if (error) throw error;

      if (data.success) {
        toast({
          title: "OTP Sent",
          description: "A new verification code has been sent to your email",
        });
      }
    } catch (error: any) {
      console.error('Error generating OTP:', error);
      toast({
        title: "Error",
        description: "Failed to send OTP. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleResendOtp = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    setResending(true);
    await generateNewOtp(user.id, user.email || '');
    setResending(false);
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!otp || otp.length !== 6) {
      toast({
        title: "Invalid OTP",
        description: "Please enter a 6-digit code",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase.functions.invoke('verify-otp', {
        body: { 
          user_id: user.id,
          otp_code: otp 
        }
      });

      if (error) throw error;

      if (data.success) {
        toast({
          title: "Verification Successful",
          description: "You can now access your account",
        });
        
        // Navigate to intended destination or default route
        navigate(returnTo, { replace: true });
      } else {
        throw new Error(data.error || 'Verification failed');
      }
    } catch (error: any) {
      console.error('Verification error:', error);
      toast({
        title: "Verification Failed",
        description: error.message || "Invalid or expired OTP code",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/auth');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="card-elevated max-w-md w-full">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 p-4 bg-primary/10 rounded-full w-fit">
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-2xl">Security Verification Required</CardTitle>
          <CardDescription>
            Enter the 6-digit code sent to {userEmail}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleVerify} className="space-y-4">
            <div>
              <Input
                type="text"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                  setOtp(value);
                }}
                maxLength={6}
                className="text-center text-2xl tracking-widest"
                disabled={loading}
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={loading || otp.length !== 6}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Verifying...
                </>
              ) : (
                'Verify OTP'
              )}
            </Button>
          </form>

          <div className="flex flex-col gap-2">
            <Button
              variant="outline"
              onClick={handleResendOtp}
              disabled={resending || loading}
              className="w-full"
            >
              {resending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                'Resend OTP'
              )}
            </Button>

            <Button
              variant="ghost"
              onClick={handleSignOut}
              disabled={loading}
              className="w-full"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>

          <div className="text-center text-sm text-muted-foreground">
            <p>This is a mandatory security step.</p>
            <p className="mt-1">You must verify your identity to continue.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
