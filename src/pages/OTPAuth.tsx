import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { OTPVerification } from '@/components/OTPVerification';
import { useAuthWithOTP } from '@/hooks/useAuthWithOTP';
import { useOTP } from '@/hooks/useOTP';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Eye, EyeOff, Loader2, Mail, Shield } from 'lucide-react';

export default function OTPAuth() {
  const navigate = useNavigate();
  const location = useLocation();
  const { 
    otpRequired, 
    otpPurpose, 
    otpEmail, 
    tempUserId,
    verifyOTPAndComplete, 
    clearOTPState,
    signIn,
    signUp,
    resetPassword,
    user,
    userRole,
    loading 
  } = useAuthWithOTP();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState('signin');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    full_name: '',
    phone: '',
    role: 'end_user'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Handle redirection for authenticated users
  useEffect(() => {
    if (!loading && user && userRole && !otpRequired) {
      const redirectPath = location.state?.from?.pathname || getDashboardPath(userRole);
      navigate(redirectPath, { replace: true });
    }
  }, [user, userRole, loading, otpRequired, navigate, location.state]);

  const getDashboardPath = (role: string) => {
    switch (role) {
      case 'super_admin':
      case 'sub_admin':
      case 'admin':
      case 'finance_admin':
      case 'property_admin':
      case 'support_admin':
      case 'content_admin':
        return '/admin-dashboard';
      case 'agent':
        return '/agent-dashboard';
      case 'developer':
        return '/developer-dashboard';
      case 'vendor':
        return '/vendor-dashboard';
      case 'logistics_provider':
        return '/logistics-dashboard';
      default:
        return '/dashboard';
    }
  };

  const updateFormData = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});

    try {
      const { error, otpRequired: needsOTP } = await signIn(formData.email, formData.password);
      
      if (error) {
        setErrors({ general: error.message });
      } else if (!needsOTP) {
        // Signed in successfully without OTP
        toast({
          title: "Login Successful",
          description: "Welcome back!",
        });
      }
      // If OTP is required, the component will show the OTP verification
    } catch (error: any) {
      setErrors({ general: error.message || 'An unexpected error occurred' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setErrors({ confirmPassword: 'Passwords do not match' });
      setSubmitting(false);
      return;
    }

    try {
      const { error, otpRequired: needsOTP } = await signUp(
        formData.email, 
        formData.password,
        {
          full_name: formData.full_name,
          phone: formData.phone,
          role: formData.role
        }
      );

      if (error) {
        setErrors({ general: error.message });
      } else if (!needsOTP) {
        // Account created successfully without OTP
        toast({
          title: "Account Created",
          description: "Please check your email to verify your account.",
        });
      }
      // If OTP is required, the component will show the OTP verification
    } catch (error: any) {
      setErrors({ general: error.message || 'An unexpected error occurred' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});

    try {
      const { error, otpRequired: needsOTP } = await resetPassword(formData.email);
      
      if (error) {
        setErrors({ general: error.message });
      } else if (!needsOTP) {
        // Password reset sent successfully without OTP
        toast({
          title: "Reset Link Sent",
          description: "Check your email for the password reset link.",
        });
      }
      // If OTP is required, the component will show the OTP verification
    } catch (error: any) {
      setErrors({ general: error.message || 'An unexpected error occurred' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleOTPSuccess = async (verified: boolean) => {
    if (!verified || !otpPurpose) return;

    try {
      // Handle different purposes after OTP verification
      switch (otpPurpose) {
        case 'signup':
          toast({
            title: "Account Verified",
            description: "Your account has been verified. You can now sign in.",
          });
          clearOTPState();
          setActiveTab('signin');
          break;

        case 'login':
          // Complete the login process
          const { error } = await supabase.auth.signInWithPassword({
            email: otpEmail!,
            password: formData.password,
          });

          if (error) {
            toast({
              title: "Login Failed",
              description: error.message,
              variant: "destructive",
            });
            clearOTPState();
          }
          // User will be redirected by useEffect
          break;

        case 'password_reset':
          toast({
            title: "Password Reset Verified",
            description: "You can now reset your password.",
          });
          // Redirect to password reset form or handle inline
          clearOTPState();
          // For now, redirect to standard password reset
          await supabase.auth.resetPasswordForEmail(otpEmail!, {
            redirectTo: `${window.location.origin}/auth`,
          });
          break;
      }
    } catch (error: any) {
      console.error('OTP completion error:', error);
      toast({
        title: "Error",
        description: error.message || 'An unexpected error occurred',
        variant: "destructive",
      });
    }
  };

  const handleBack = () => {
    clearOTPState();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  // Show OTP verification if required
  if (otpRequired && otpEmail && otpPurpose) {
    return (
      <OTPVerification
        email={otpEmail}
        purpose={otpPurpose}
        onSuccess={handleOTPSuccess}
        onBack={handleBack}
        userId={tempUserId || undefined}
      />
    );
  }

  // Show auth forms
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-secondary/20 p-4">
      <div className="w-full max-w-md">
        <Card>
          <CardHeader className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-gradient-to-br from-primary to-primary-glow rounded-full flex items-center justify-center">
              <Shield className="w-8 h-8 text-primary-foreground" />
            </div>
            <div>
              <CardTitle className="text-2xl font-bold">Welcome to eHomes</CardTitle>
              <CardDescription>
                Secure authentication with OTP verification
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="signin">Sign In</TabsTrigger>
                <TabsTrigger value="signup">Sign Up</TabsTrigger>
                <TabsTrigger value="reset">Reset</TabsTrigger>
              </TabsList>

              {/* Sign In Tab */}
              <TabsContent value="signin">
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signin-email">Email</Label>
                    <Input
                      id="signin-email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => updateFormData('email', e.target.value)}
                      placeholder="Enter your email"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signin-password">Password</Label>
                    <div className="relative">
                      <Input
                        id="signin-password"
                        type={showPassword ? "text" : "password"}
                        value={formData.password}
                        onChange={(e) => updateFormData('password', e.target.value)}
                        placeholder="Enter your password"
                        required
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 p-0"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>

                  {errors.general && (
                    <Alert variant="destructive">
                      <AlertDescription>{errors.general}</AlertDescription>
                    </Alert>
                  )}

                  <Button type="submit" className="w-full" disabled={submitting}>
                    {submitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Signing In...
                      </>
                    ) : (
                      'Sign In'
                    )}
                  </Button>
                </form>
              </TabsContent>

              {/* Sign Up Tab */}
              <TabsContent value="signup">
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-name">Full Name</Label>
                    <Input
                      id="signup-name"
                      value={formData.full_name}
                      onChange={(e) => updateFormData('full_name', e.target.value)}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-email">Email</Label>
                    <Input
                      id="signup-email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => updateFormData('email', e.target.value)}
                      placeholder="Enter your email"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-phone">Phone (Optional)</Label>
                    <Input
                      id="signup-phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => updateFormData('phone', e.target.value)}
                      placeholder="Enter your phone number"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-password">Password</Label>
                    <div className="relative">
                      <Input
                        id="signup-password"
                        type={showPassword ? "text" : "password"}
                        value={formData.password}
                        onChange={(e) => updateFormData('password', e.target.value)}
                        placeholder="Create a strong password"
                        required
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 p-0"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">Confirm Password</Label>
                    <div className="relative">
                      <Input
                        id="confirm-password"
                        type={showConfirmPassword ? "text" : "password"}
                        value={formData.confirmPassword}
                        onChange={(e) => updateFormData('confirmPassword', e.target.value)}
                        placeholder="Confirm your password"
                        required
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 p-0"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      >
                        {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                    {errors.confirmPassword && (
                      <p className="text-sm text-destructive">{errors.confirmPassword}</p>
                    )}
                  </div>

                  {errors.general && (
                    <Alert variant="destructive">
                      <AlertDescription>{errors.general}</AlertDescription>
                    </Alert>
                  )}

                  <Button type="submit" className="w-full" disabled={submitting}>
                    {submitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating Account...
                      </>
                    ) : (
                      'Create Account'
                    )}
                  </Button>
                </form>
              </TabsContent>

              {/* Password Reset Tab */}
              <TabsContent value="reset">
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="reset-email">Email</Label>
                    <Input
                      id="reset-email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => updateFormData('email', e.target.value)}
                      placeholder="Enter your email"
                      required
                    />
                  </div>

                  {errors.general && (
                    <Alert variant="destructive">
                      <AlertDescription>{errors.general}</AlertDescription>
                    </Alert>
                  )}

                  <Button type="submit" className="w-full" disabled={submitting}>
                    {submitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      'Send Reset Code'
                    )}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>

            <div className="mt-6 text-center">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/')}
                className="text-muted-foreground"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Homepage
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}