import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Loader2 } from 'lucide-react';

interface OtpGuardProps {
  children: React.ReactNode;
}

export function OtpGuard({ children }: OtpGuardProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isVerifying, setIsVerifying] = useState(true);
  const [isOtpVerified, setIsOtpVerified] = useState(false);

  useEffect(() => {
    checkOtpVerification();
  }, [location.pathname]);

  const checkOtpVerification = async () => {
    try {
      // Get current user and session
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();

      if (userError || sessionError || !user || !session) {
        // Not authenticated, let the auth guard handle it
        setIsVerifying(false);
        return;
      }

      // Check if user is super admin (exempt from OTP)
      const { data: roles } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .single();

      if (roles?.role === 'super_admin') {
        setIsOtpVerified(true);
        setIsVerifying(false);
        return;
      }

      // Check if current session has OTP verification
      const sessionId = session.access_token.substring(0, 50);
      const { data: verifiedSession, error } = await supabase
        .from('otp_verified_sessions')
        .select('*')
        .eq('user_id', user.id)
        .eq('session_id', sessionId)
        .gt('expires_at', new Date().toISOString())
        .single();

      if (error || !verifiedSession) {
        // No valid OTP verification for this session
        console.log('No OTP verification found, redirecting to verify-otp');
        navigate('/verify-otp', { 
          state: { from: location.pathname },
          replace: true 
        });
        return;
      }

      // OTP is verified
      setIsOtpVerified(true);
    } catch (error) {
      console.error('Error checking OTP verification:', error);
      navigate('/verify-otp', { 
        state: { from: location.pathname },
        replace: true 
      });
    } finally {
      setIsVerifying(false);
    }
  };

  if (isVerifying) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary mb-4" />
          <p className="text-muted-foreground">Verifying security...</p>
        </div>
      </div>
    );
  }

  if (!isOtpVerified) {
    return null; // Will redirect to OTP page
  }

  return <>{children}</>;
}
