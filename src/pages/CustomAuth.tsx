import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Mail, Lock, User, ArrowLeft, Building, Package, Truck, UserCheck, Shield } from 'lucide-react';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { CustomOTPVerification } from '@/components/CustomOTPVerification';
import { RoleSpecificSignupFields } from '@/components/RoleSpecificSignupFields';
import { useDocumentUpload } from '@/hooks/useDocumentUpload';
import { useToast } from '@/hooks/use-toast';

interface FormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: string;
  phone: string;
  preferred_location: string;
  company_name: string;
  registration_number: string;
  business_type: string;
  fleet_size: number;
  vehicle_types: string[];
  invite_code: string;
  government_id_type: string;
  government_id_number: string;
  address: string;
}

interface OTPState {
  show: boolean;
  email: string;
  purpose: 'signup' | 'login' | 'password_reset';
}

export default function CustomAuth() {
  const [activeTab, setActiveTab] = useState('signin');
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: '',
    phone: '',
    preferred_location: '',
    company_name: '',
    registration_number: '',
    business_type: '',
    fleet_size: 0,
    vehicle_types: [],
    invite_code: '',
    government_id_type: '',
    government_id_number: '',
    address: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [otpState, setOtpState] = useState<OTPState>({
    show: false,
    email: '',
    purpose: 'login'
  });

  const { user, loading: authLoading, signUp, signIn, resetPassword } = useCustomAuth();
  const documentUpload = useDocumentUpload();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!authLoading && user) {
      // Redirect based on user role with replace: true for proper history management
      switch (user.role) {
        case 'super_admin':
        case 'admin':
          navigate('/dashboard/admin', { replace: true });
          break;
        case 'agent':
        case 'developer':
          navigate('/dashboard/agent', { replace: true });
          break;
        case 'vendor':
          navigate('/dashboard/vendor', { replace: true });
          break;
        case 'logistics':
        case 'logistics_provider':
          navigate('/dashboard/logistics', { replace: true });
          break;
        default:
          navigate('/dashboard/user', { replace: true });
      }
    }
  }, [user, authLoading, navigate]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (otpState.show) {
    return (
      <CustomOTPVerification
        email={otpState.email}
        purpose={otpState.purpose}
        onSuccess={(userData) => {
          if (otpState.purpose === 'password_reset') {
            // Redirect to password reset form
            navigate('/reset-password', { state: { email: otpState.email } });
          } else {
            // Login/signup success - use role-based redirect
            if (userData?.redirect) {
              navigate(userData.redirect, { replace: true });
            } else {
              // Fallback redirect based on user role
              switch (userData?.role) {
                case 'super_admin':
                case 'admin':
                  navigate('/dashboard/admin', { replace: true });
                  break;
                case 'agent':
                case 'developer':
                  navigate('/dashboard/agent', { replace: true });
                  break;
                case 'vendor':
                  navigate('/dashboard/vendor', { replace: true });
                  break;
                case 'logistics':
                case 'logistics_provider':
                  navigate('/dashboard/logistics', { replace: true });
                  break;
                default:
                  navigate('/dashboard/user', { replace: true });
              }
            }
          }
        }}
        onBack={() => setOtpState({ show: false, email: '', purpose: 'login' })}
      />
    );
  }

  const updateFormData = (field: keyof FormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError('');
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('🚀 Starting signup process...');
    
    if (!formData.name.trim()) {
      setError('Name is required');
      return;
    }
    
    if (!formData.email.trim()) {
      setError('Email is required');
      return;
    }
    
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }
    
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    // For roles that require documents, validate that documents are uploaded
    // Note: logistics_provider removed from this check as Tier 1 doesn't require documents
    const requiresDocuments = ['agent', 'developer', 'vendor'].includes(formData.role);
    if (requiresDocuments && documentUpload.documents.length === 0) {
      setError('Please upload the required verification documents');
      return;
    }

    console.log('✅ Validation passed, setting loading to true...');
    setLoading(true);
    setError('');

    try {
      // Prepare role-specific data
      const roleData: any = { phone: formData.phone };
      
      if (formData.role === 'end_user') {
        roleData.preferred_location = formData.preferred_location;
      } else if (formData.role === 'agent' || formData.role === 'developer') {
        roleData.company_name = formData.company_name;
        if (formData.registration_number) {
          roleData.registration_number = formData.registration_number;
        }
      } else if (formData.role === 'vendor') {
        roleData.company_name = formData.company_name;
        roleData.business_type = formData.business_type;
      } else if (formData.role === 'logistics_provider') {
        roleData.company_name = formData.company_name;
        roleData.government_id_type = formData.government_id_type;
        roleData.government_id_number = formData.government_id_number;
        roleData.address = formData.address;
      } else if (formData.role === 'admin' && formData.invite_code) {
        roleData.invite_code = formData.invite_code;
      }

      console.log('📞 Calling signUp function...');
      const result = await signUp(formData.name, formData.email, formData.password, formData.role, roleData);
      
      console.log('📋 Signup result:', result);
      
      if (result.success && result.requiresOTP) {
        console.log('✅ Success! Redirecting to OTP...');
        
        // Show appropriate toast based on status
        if (result.status === 'partial') {
          toast({
            title: "Account Created!",
            description: result.message || "Account created, but failed to send OTP. You can resend it from the verification page.",
            variant: "default"
          });
        } else {
          toast({
            title: "Account Created!",
            description: result.message || "Please check your email for the verification code.",
          });
        }
        
        // Store document upload info for after OTP verification
        if (requiresDocuments && documentUpload.documents.length > 0) {
          localStorage.setItem('pendingDocumentUpload', JSON.stringify({
            email: formData.email,
            documents: documentUpload.documents.map(doc => ({
              type: doc.type,
              fileName: doc.file.name
            }))
          }));
        }

        // Use the email from the response if available, otherwise use form email
        const emailForOTP = result.email || formData.email;
        
        setOtpState({
          show: true,
          email: emailForOTP,
          purpose: 'signup'
        });
      } else if (!result.success) {
        console.log('❌ Signup failed:', result.error);
        setError(result.error || 'Signup failed');
        toast({
          title: "Signup Failed",
          description: result.error || 'Please try again.',
          variant: "destructive"
        });
      } else {
        console.log('⚠️ Unexpected response format:', result);
        setError('Unexpected response from server. Please try again.');
        toast({
          title: "Error",
          description: 'Unexpected response from server. Please try again.',
          variant: "destructive"
        });
      }
    } catch (error: any) {
      console.error('💥 Signup error:', error);
      setError(error.message || 'An unexpected error occurred during signup');
    } finally {
      console.log('🔄 Setting loading to false...');
      setLoading(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.email.trim() || !formData.password.trim()) {
      setError('Email and password are required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await signIn(formData.email, formData.password);
      
      if (result.success && result.requiresOTP) {
        setOtpState({
          show: true,
          email: formData.email,
          purpose: 'login'
        });
      } else if (result.success && result.redirect) {
        // Handle direct login redirect
        navigate(result.redirect);
      } else if (!result.success) {
        setError(result.error || 'Login failed');
      }
    } catch (error: any) {
      setError(error.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.email.trim()) {
      setError('Email is required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await resetPassword(formData.email);
      
      if (result.success && result.requiresOTP) {
        setOtpState({
          show: true,
          email: formData.email,
          purpose: 'password_reset'
        });
      } else if (!result.success) {
        setError(result.error || 'Password reset failed');
      }
    } catch (error: any) {
      setError(error.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-split-screen">
      {/* Left Side - Branding & Services */}
      <div className="auth-branding-side">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/90 via-primary-dark/90 to-foreground/90"></div>
        
        {/* Floating Background Icons */}
        <div className="auth-floating-icon top-10 left-10 text-6xl" style={{ animationDelay: '0s' }}>🏠</div>
        <div className="auth-floating-icon top-32 right-20 text-4xl" style={{ animationDelay: '2s' }}>🛒</div>
        <div className="auth-floating-icon bottom-32 left-16 text-5xl" style={{ animationDelay: '4s' }}>⚖️</div>
        <div className="auth-floating-icon bottom-10 right-10 text-4xl" style={{ animationDelay: '1s' }}>🛡️</div>
        
        <div className="relative z-10 flex flex-col justify-center h-full p-12 text-white">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-4">eHomes</h1>
            <p className="text-xl opacity-90 mb-2">The Future of Real Estate Living</p>
            <p className="text-lg opacity-75">Find your dream property, pay rent securely, shop home essentials, and more.</p>
          </div>
          
          <div className="auth-service-grid">
            <div className="auth-service-item">
              <div className="text-2xl">🏡</div>
              <div>
                <p className="font-medium">Properties</p>
                <p className="text-sm opacity-75">Buy, Rent, Rent-to-Own</p>
              </div>
            </div>
            <div className="auth-service-item">
              <div className="text-2xl">🛒</div>
              <div>
                <p className="font-medium">Marketplace</p>
                <p className="text-sm opacity-75">Furniture & Appliances</p>
              </div>
            </div>
            <div className="auth-service-item">
              <div className="text-2xl">⚖️</div>
              <div>
                <p className="font-medium">Legal Services</p>
                <p className="text-sm opacity-75">Document Verification</p>
              </div>
            </div>
            <div className="auth-service-item">
              <div className="text-2xl">🛡️</div>
              <div>
                <p className="font-medium">Insurance</p>
                <p className="text-sm opacity-75">Protect Your Assets</p>
              </div>
            </div>
            <div className="auth-service-item">
              <div className="text-2xl">🚚</div>
              <div>
                <p className="font-medium">Logistics</p>
                <p className="text-sm opacity-75">Moving & Delivery</p>
              </div>
            </div>
            <div className="auth-service-item">
              <div className="text-2xl">💳</div>
              <div>
                <p className="font-medium">Wallet</p>
                <p className="text-sm opacity-75">Secure Payments</p>
              </div>
            </div>
          </div>
          
          <div className="mt-8 pt-8 border-t border-white/20">
            <p className="text-sm opacity-75">Trusted by Agents, Developers, Renters, and Homeowners across Nigeria</p>
            <p className="text-xs opacity-60 mt-2">🔒 Your data is protected with bank-grade encryption</p>
          </div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="auth-form-side">
        <Card className="w-full max-w-md shadow-large">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-2xl font-bold text-foreground mb-2">
              {activeTab === 'signin' ? 'Welcome Back' : activeTab === 'signup' ? 'Join eHomes' : 'Reset Password'}
            </CardTitle>
            <p className="text-muted-foreground">
              {activeTab === 'signin' ? 'Sign in to access your dashboard' : 
               activeTab === 'signup' ? 'Create your account to get started' : 
               'Enter your email to reset password'}
            </p>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-3 mb-6">
                <TabsTrigger value="signin" className="text-sm">Sign In</TabsTrigger>
                <TabsTrigger value="signup" className="text-sm">Sign Up</TabsTrigger>
                <TabsTrigger value="reset" className="text-sm">Reset</TabsTrigger>
              </TabsList>

              {error && (
                <Alert variant="destructive" className="mb-4">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <TabsContent value="signin" className="space-y-4">
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signin-email">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="signin-email"
                        type="email"
                        placeholder="Enter your email"
                        value={formData.email}
                        onChange={(e) => updateFormData('email', e.target.value)}
                        className="pl-10"
                        disabled={loading}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signin-password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="signin-password"
                        type="password"
                        placeholder="Enter your password"
                        value={formData.password}
                        onChange={(e) => updateFormData('password', e.target.value)}
                        className="pl-10"
                        disabled={loading}
                      />
                    </div>
                  </div>

                  <Button type="submit" className="w-full btn-primary" disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Signing In...
                      </>
                    ) : (
                      'Sign In to Dashboard'
                    )}
                  </Button>
                </form>

                <div className="text-center space-y-2">
                  <p className="text-sm">New here? <button type="button" onClick={() => setActiveTab('signup')} className="text-primary font-medium hover:underline">Create an account</button></p>
                  <p className="text-sm">Forgot password? <button type="button" onClick={() => setActiveTab('reset')} className="text-primary font-medium hover:underline">Reset it here</button></p>
                  
                  <div className="mt-4 pt-4 border-t border-muted">
                    <p className="text-xs text-muted-foreground">Test Admin Credentials:</p>
                    <p className="text-xs font-mono text-muted-foreground">admin@ehomes.ng / admin123456</p>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="signup" className="space-y-4">
                <form onSubmit={handleSignUp} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="signup-name">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="signup-name"
                      type="text"
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={(e) => updateFormData('name', e.target.value)}
                      className="pl-10"
                      disabled={loading}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="signup-email"
                      type="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={(e) => updateFormData('email', e.target.value)}
                      className="pl-10"
                      disabled={loading}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="signup-password"
                      type="password"
                      placeholder="Create a password"
                      value={formData.password}
                      onChange={(e) => updateFormData('password', e.target.value)}
                      className="pl-10"
                      disabled={loading}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-confirm-password">Confirm Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="signup-confirm-password"
                      type="password"
                      placeholder="Confirm your password"
                      value={formData.confirmPassword}
                      onChange={(e) => updateFormData('confirmPassword', e.target.value)}
                      className="pl-10"
                      disabled={loading}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-role">Role</Label>
                  <Select value={formData.role} onValueChange={(value) => updateFormData('role', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your role" />
                    </SelectTrigger>
                    <SelectContent className="bg-card border border-border shadow-lg z-50">
                      <SelectItem value="end_user">
                        <div className="flex items-center gap-2">
                          <UserCheck className="h-4 w-4" />
                          <span>End User (Buy/Rent)</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="agent">
                        <div className="flex items-center gap-2">
                          <Building className="h-4 w-4" />
                          <span>Agent/Developer</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="vendor">
                        <div className="flex items-center gap-2">
                          <Package className="h-4 w-4" />
                          <span>Vendor</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="logistics_provider">
                        <div className="flex items-center gap-2">
                          <Truck className="h-4 w-4" />
                          <span>Logistics Provider</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="admin">
                        <div className="flex items-center gap-2">
                          <Shield className="h-4 w-4" />
                          <span>Admin (Invite Only)</span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Role-specific fields */}
                <RoleSpecificSignupFields 
                  role={formData.role}
                  formData={formData}
                  handleInputChange={updateFormData}
                  documents={documentUpload.documents}
                  requiredDocuments={documentUpload.getRequiredDocuments(formData.role)}
                  uploading={documentUpload.uploading}
                  onAddDocument={documentUpload.addDocument}
                  onRemoveDocument={documentUpload.removeDocument}
                />

                <Button type="submit" className="w-full btn-primary" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating Account...
                    </>
                  ) : (
                    'Create My Account & Get Started'
                  )}
                </Button>
              </form>
              
              <div className="text-center">
                <p className="text-sm">Already have an account? <button onClick={() => setActiveTab('signin')} className="text-primary font-medium hover:underline">Sign in here</button></p>
              </div>
            </TabsContent>

            <TabsContent value="reset" className="space-y-4">
              <form onSubmit={handleResetPassword} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="reset-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="reset-email"
                      type="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={(e) => updateFormData('email', e.target.value)}
                      className="pl-10"
                      disabled={loading}
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending Reset Code...
                    </>
                  ) : (
                    'Send Reset Code'
                  )}
                </Button>
              </form>
              
              <div className="text-center">
                <Button
                  variant="ghost"
                  onClick={() => setActiveTab('signin')}
                  className="text-sm"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Sign In
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
        </Card>
      </div>
    </div>
  );
}