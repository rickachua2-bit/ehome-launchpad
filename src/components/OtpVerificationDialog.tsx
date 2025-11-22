import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Shield, Loader2, AlertCircle } from "lucide-react";

interface OtpVerificationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onVerified: () => void;
  otpType: string;
  title: string;
  description: string;
}

export const OtpVerificationDialog = ({
  isOpen,
  onClose,
  onVerified,
  otpType,
  title,
  description,
}: OtpVerificationDialogProps) => {
  const [otpCode, setOtpCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [attemptsRemaining, setAttemptsRemaining] = useState<number | null>(null);
  const [countdown, setCountdown] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen && countdown === 0) {
      generateOtp();
    }
  }, [isOpen]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const generateOtp = async () => {
    setGenerating(true);
    setError("");
    
    try {
      const { data, error } = await supabase.functions.invoke('generate-otp', {
        body: { otp_type: otpType },
      });

      if (error) throw error;

      toast({
        title: "OTP Sent",
        description: "Check your email for the verification code.",
      });

      setCountdown(60); // 60 second cooldown before resend
    } catch (err: any) {
      console.error('Error generating OTP:', err);
      setError(err.message || 'Failed to generate OTP');
      toast({
        title: "Error",
        description: "Failed to send OTP. Please try again.",
        variant: "destructive",
      });
    } finally {
      setGenerating(false);
    }
  };

  const verifyOtp = async () => {
    if (otpCode.length !== 6) {
      setError("Please enter a 6-digit code");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const { data, error } = await supabase.functions.invoke('verify-otp', {
        body: { 
          otp_code: otpCode,
          otp_type: otpType 
        },
      });

      if (error) throw error;

      if (data?.success) {
        toast({
          title: "Verified",
          description: "OTP verified successfully!",
        });
        setOtpCode("");
        onVerified();
      } else {
        setError(data?.error || 'Verification failed');
        if (data?.attempts_remaining !== undefined) {
          setAttemptsRemaining(data.attempts_remaining);
        }
      }
    } catch (err: any) {
      console.error('Error verifying OTP:', err);
      setError(err.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setOtpCode("");
    setError("");
    setAttemptsRemaining(null);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-2">
            <Shield className="h-6 w-6 text-primary" />
            <DialogTitle>{title}</DialogTitle>
          </div>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {attemptsRemaining !== null && attemptsRemaining > 0 && (
            <Alert>
              <AlertDescription>
                {attemptsRemaining} {attemptsRemaining === 1 ? 'attempt' : 'attempts'} remaining
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium">Enter 6-Digit Code</label>
            <Input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
              placeholder="000000"
              className="text-center text-2xl tracking-widest"
              disabled={loading || generating}
            />
          </div>

          <div className="flex gap-2">
            <Button
              onClick={verifyOtp}
              disabled={loading || generating || otpCode.length !== 6}
              className="flex-1"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                'Verify'
              )}
            </Button>
            <Button
              onClick={generateOtp}
              disabled={generating || countdown > 0}
              variant="outline"
            >
              {generating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : countdown > 0 ? (
                `Resend (${countdown}s)`
              ) : (
                'Resend Code'
              )}
            </Button>
          </div>

          <p className="text-xs text-muted-foreground text-center">
            Didn't receive the code? Check your spam folder or click Resend Code
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};
