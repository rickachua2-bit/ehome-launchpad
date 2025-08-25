import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Lock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import bcrypt from 'bcryptjs';

export default function ResetPassword() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();

  const email = location.state?.email;

  if (!email) {
    navigate('/auth');
    return null;
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }
    
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Hash the new password
      const saltRounds = 12;
      const passwordHash = await bcrypt.hash(password, saltRounds);

      // Update user password
      const { error: updateError } = await supabase
        .from('users')
        .update({ password_hash: passwordHash })
        .eq('email', email.toLowerCase());

      if (updateError) {
        setError(updateError.message);
        return;
      }

      toast({
        title: "Password Reset Successful",
        description: "Your password has been updated successfully.",
      });

      navigate('/auth');
    } catch (error: any) {
      setError(error.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-split-screen">
      {/* Left Side - Security Branding */}
      <div className="auth-branding-side">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/90 via-primary-dark/90 to-foreground/90"></div>
        
        {/* Floating Security Icons */}
        <div className="auth-floating-icon top-10 left-10 text-6xl" style={{ animationDelay: '0s' }}>🔐</div>
        <div className="auth-floating-icon top-32 right-20 text-4xl" style={{ animationDelay: '2s' }}>🛡️</div>
        <div className="auth-floating-icon bottom-32 left-16 text-5xl" style={{ animationDelay: '4s' }}>🔑</div>
        <div className="auth-floating-icon bottom-10 right-10 text-4xl" style={{ animationDelay: '1s' }}>✅</div>
        
        <div className="relative z-10 flex flex-col justify-center h-full p-12 text-white">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-4">Secure Account Recovery</h1>
            <p className="text-xl opacity-90 mb-4">Protecting Your eHomes Journey</p>
            <p className="text-lg opacity-75">Secure your account with OTP protection and modern authentication. Reset your password safely with our secure verification system.</p>
          </div>
          
          <div className="flex items-center justify-center mb-8">
            <div className="w-64 h-48 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 flex items-center justify-center">
              <div className="text-center">
                <div className="text-6xl mb-4">🏠</div>
                <p className="font-medium">Your Home Journey</p>
                <p className="text-sm opacity-75">Remains Protected</p>
              </div>
            </div>
          </div>
          
          <div className="pt-8 border-t border-white/20">
            <p className="text-sm opacity-75">🔒 Bank-grade security for your peace of mind</p>
            <p className="text-xs opacity-60 mt-2">Trusted by thousands of users across Nigeria</p>
          </div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="auth-form-side">
        <Card className="w-full max-w-md shadow-large">
          <CardHeader className="text-center pb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary-dark rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold text-foreground mb-2">
              Create New Password
            </CardTitle>
            <p className="text-muted-foreground">
              Enter your new password for <span className="font-medium text-primary">{email}</span>
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <form onSubmit={handleResetPassword} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="password">New Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter new password (min 8 characters)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10"
                    disabled={loading}
                    minLength={8}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirm New Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="confirm-password"
                    type="password"
                    placeholder="Confirm your new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="pl-10"
                    disabled={loading}
                    minLength={8}
                  />
                </div>
              </div>

              <Button type="submit" className="w-full btn-primary" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Updating Password...
                  </>
                ) : (
                  'Update Password & Sign In'
                )}
              </Button>
            </form>
            
            <div className="text-center">
              <p className="text-sm">Remember your password? <button type="button" onClick={() => navigate('/auth')} className="text-primary font-medium hover:underline">Back to Sign In</button></p>
            </div>
        </CardContent>
        </Card>
      </div>
    </div>
  );
}