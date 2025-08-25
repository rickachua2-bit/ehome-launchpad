import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  User, 
  Mail, 
  Lock, 
  Phone, 
  Building, 
  Eye, 
  EyeOff, 
  AlertCircle,
  CheckCircle,
  Shield,
  Loader2
} from 'lucide-react';
import { KycDocumentUpload } from './KycDocumentUpload';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { useToast } from '@/hooks/use-toast';

interface AgentDeveloperSignupProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

interface SignupFormData {
  fullName: string;
  email: string;
  phone: string;
  companyName: string;
  password: string;
  confirmPassword: string;
  role: 'agent' | 'developer';
}

export const AgentDeveloperSignup: React.FC<AgentDeveloperSignupProps> = ({
  onSuccess,
  onCancel
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<SignupFormData>({
    fullName: '',
    email: '',
    phone: '',
    companyName: '',
    password: '',
    confirmPassword: '',
    role: 'agent'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [hasRequiredDocuments, setHasRequiredDocuments] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  
  const { signUp } = useCustomAuth();
  const { toast } = useToast();

  const updateFormData = (field: keyof SignupFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError(''); // Clear error when user starts typing
  };

  const validateStep1 = () => {
    const { fullName, email, phone, companyName, password, confirmPassword } = formData;
    
    if (!fullName.trim()) return 'Full name is required';
    if (!email.trim()) return 'Email is required';
    if (!phone.trim()) return 'Phone number is required';
    if (!companyName.trim()) return 'Company name is required';
    if (!password) return 'Password is required';
    if (password.length < 6) return 'Password must be at least 6 characters';
    if (password !== confirmPassword) return 'Passwords do not match';
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return 'Please enter a valid email address';
    
    // Phone validation (basic)
    const phoneRegex = /^[\+\d\s\-\(\)]{10,}$/;
    if (!phoneRegex.test(phone)) return 'Please enter a valid phone number';
    
    return null;
  };

  const validateStep2 = () => {
    if (!hasRequiredDocuments) {
      return 'Please provide your NIN number and upload a valid government ID to proceed';
    }
    return null;
  };

  const handleStep1Next = () => {
    const validation = validateStep1();
    if (validation) {
      setError(validation);
      return;
    }
    setCurrentStep(2);
    setError('');
  };

  const handleSignup = async () => {
    const step2Validation = validateStep2();
    if (step2Validation) {
      setError(step2Validation);
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      // Add additional fields for the signup
      const signupData = {
        ...formData,  
        additionalData: {
          company_name: formData.companyName,
          phone: formData.phone,
          kyc_tier: 'tier_1_basic', // Start with basic tier
          requires_documents: true,
          is_verified: false, // Will be verified after document review
          verification_status: 'documents_submitted' // Basic documents submitted
        }
      };

      const result = await signUp(
        signupData.fullName,
        signupData.email,
        signupData.password,
        signupData.role,
        signupData.additionalData
      );

      if (result && result.success) {
        toast({
          title: "Account Created Successfully!",
          description: "Welcome to eHomes! You can now access your dashboard with Tier 1 verification.",
        });
        onSuccess?.();
      } else {
        setError(result?.error || 'Failed to create account. Please try again.');
      }
    } catch (error) {
      console.error('Signup error:', error);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStepProgress = () => {
    if (currentStep === 1) {
      const fields = ['fullName', 'email', 'phone', 'companyName', 'password', 'confirmPassword'];
      const completed = fields.filter(field => formData[field as keyof SignupFormData].trim() !== '').length;
      return Math.round((completed / fields.length) * 100);
    }
    return hasRequiredDocuments ? 100 : 50;
  };

  return (
    <div className="max-w-2xl mx-auto p-4">
      <Card className="shadow-xl">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
              <Shield className="w-6 h-6 text-primary-foreground" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">
            {formData.role === 'agent' ? 'Real Estate Agent' : 'Developer'} Registration
          </CardTitle>
          <div className="flex items-center justify-center gap-2 mt-4">
            <Badge variant="outline" className="flex items-center gap-1">
              <Shield className="w-3 h-3" />
              Start with Tier 1 - Basic Verification
            </Badge>
          </div>
        </CardHeader>

        <CardContent>
          {/* Progress Indicator */}
          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">Step {currentStep} of 2</span>
              <span className="text-sm text-muted-foreground">{getStepProgress()}% Complete</span>
            </div>
            <Progress value={getStepProgress()} className="w-full" />
          </div>

          {/* Role Selection */}
          <div className="mb-6">
            <Label className="text-base font-medium">Account Type</Label>
            <Tabs value={formData.role} onValueChange={(value) => updateFormData('role', value)} className="mt-2">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="agent">Real Estate Agent</TabsTrigger>
                <TabsTrigger value="developer">Property Developer</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {currentStep === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name *</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <Input
                      id="fullName"
                      type="text"
                      placeholder="Enter your full name"
                      value={formData.fullName}
                      onChange={(e) => updateFormData('fullName', e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email Address *</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={(e) => updateFormData('email', e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number *</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="Enter your phone number"
                      value={formData.phone}
                      onChange={(e) => updateFormData('phone', e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="companyName">
                    {formData.role === 'agent' ? 'Agency Name' : 'Company Name'} *
                  </Label>
                  <div className="relative">
                    <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <Input
                      id="companyName"
                      type="text"
                      placeholder={`Enter your ${formData.role === 'agent' ? 'agency' : 'company'} name`}
                      value={formData.companyName}
                      onChange={(e) => updateFormData('companyName', e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="password">Password *</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Create a password"
                      value={formData.password}
                      onChange={(e) => updateFormData('password', e.target.value)}
                      className="pl-10 pr-10"
                      required
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <Eye className="h-4 w-4 text-muted-foreground" />
                      )}
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm Password *</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <Input
                      id="confirmPassword"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Confirm your password"
                      value={formData.confirmPassword}
                      onChange={(e) => updateFormData('confirmPassword', e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                {onCancel && (
                  <Button variant="outline" onClick={onCancel} className="flex-1">
                    Cancel
                  </Button>
                )}
                <Button onClick={handleStep1Next} className="flex-1">
                  Next: Document Upload
                </Button>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-6">
              <KycDocumentUpload
                userRole={formData.role}
                currentTier="tier_1_basic"
                onDocumentsChange={setHasRequiredDocuments}
                isSignupFlow={true}
              />

              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => setCurrentStep(1)}
                  className="flex-1"
                >
                  Back
                </Button>
                <Button 
                  onClick={handleSignup}
                  className="flex-1"
                  disabled={isSubmitting || !hasRequiredDocuments}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating Account...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Create Account
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};