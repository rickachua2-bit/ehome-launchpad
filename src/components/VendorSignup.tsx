import { useState } from 'react';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  AlertCircle,
  CheckCircle,
  Store,
  Loader2,
  User,
  Mail,
  Lock,
  Phone,
  Building,
  CreditCard,
  Upload,
  Eye,
  EyeOff
} from 'lucide-react';
import { OTPVerification } from './OTPVerification';

interface VendorSignupProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

interface VendorSignupData {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  businessName: string;
  storeAddress: string;
  businessCategory: string;
  governmentIdType: 'nin' | 'drivers_license' | 'passport';
  governmentIdNumber: string;
  cacDocument?: File;
  businessPermit?: File;
}

// Nigerian market-focused business categories
const businessCategories = [
  'Furniture',
  'Home Appliances', 
  'Electronics',
  'Handyman Services',
  'Home Decor',
  'Kitchen & Dining',
  'Bedding & Bath',
  'Building Materials',
  'Garden & Outdoor',
  'Security Systems',
  'Cleaning Services',
  'Interior Design',
  'Air Conditioning & Electrical',
  'Plumbing Services',
  'Painting Services',
  'Other'
];

export const VendorSignup: React.FC<VendorSignupProps> = ({ onSuccess, onCancel }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [showOTP, setShowOTP] = useState(false);
  const [otpEmail, setOtpEmail] = useState('');
  const [formData, setFormData] = useState<VendorSignupData>({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    businessName: '',
    storeAddress: '',
    businessCategory: '',
    governmentIdType: 'nin',
    governmentIdNumber: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState<{ [key: string]: File }>({});

  const { signUp } = useCustomAuth();
  const { toast } = useToast();

  const updateFormData = (field: keyof VendorSignupData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError('');
  };

  const handleFileUpload = (field: string, file: File | null) => {
    if (file) {
      setUploadedFiles(prev => ({ ...prev, [field]: file }));
      setFormData(prev => ({ ...prev, [field]: file }));
    }
  };

  const validateStep1 = () => {
    if (!formData.fullName || !formData.email || !formData.phone || !formData.password || !formData.confirmPassword) {
      setError('Please fill in all required fields');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return false;
    }
    if (!/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/.test(formData.email)) {
      setError('Please enter a valid email address');
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    if (!formData.businessName || !formData.storeAddress || !formData.businessCategory || !formData.governmentIdNumber) {
      setError('Please fill in all required business information');
      return false;
    }
    return true;
  };

  const handleNextStep = () => {
    if (currentStep === 1 && validateStep1()) {
      setCurrentStep(2);
    } else if (currentStep === 2 && validateStep2()) {
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    setError('');
    setIsSubmitting(true);

    try {
      const vendorData = {
        phone: formData.phone,
        business_name: formData.businessName,
        store_address: formData.storeAddress,
        business_category: formData.businessCategory,
        government_id_type: formData.governmentIdType,
        government_id_number: formData.governmentIdNumber,
        tier: 'tier_1_basic', // Auto-assign Tier 1
      };

      const result = await signUp(
        formData.fullName,
        formData.email,
        formData.password,
        'vendor',
        vendorData
      );

      if (result.success) {
        if (result.requiresOTP) {
          setOtpEmail(formData.email);
          setShowOTP(true);
          toast({
            title: "Verification Required",
            description: "Please check your email for the verification code.",
          });
        } else {
          toast({
            title: "Account Created",
            description: "Your vendor account has been created successfully!",
          });
          onSuccess?.();
        }
      } else {
        setError(result.error || 'Account creation failed');
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOTPSuccess = () => {
    toast({
      title: "Account Verified",
      description: "Welcome to eHomes Vendor Marketplace!",
    });
    onSuccess?.();
  };

  if (showOTP) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="text-center">
          <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mx-auto mb-4">
            <Store className="w-6 h-6 text-primary-foreground" />
          </div>
          <CardTitle>Verify Your Email</CardTitle>
          <CardDescription>
            Enter the verification code sent to {otpEmail}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <OTPVerification
            email={otpEmail}
            purpose="signup"
            onSuccess={handleOTPSuccess}
            onBack={() => setShowOTP(false)}
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="text-center">
        <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mx-auto mb-4">
          <Store className="w-6 h-6 text-primary-foreground" />
        </div>
        <CardTitle>Join eHomes Vendor Marketplace</CardTitle>
        <CardDescription>
          Start selling immediately with Tier 1 access. Upgrade anytime for more features!
        </CardDescription>
        
        {/* Tier 1 Benefits Banner */}
        <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 mt-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
              <Store className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h4 className="font-semibold text-primary mb-1">Tier 1 Benefits (Free)</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• List up to 20 products</li>
                <li>• Secure escrow payments</li>
                <li>• Basic marketplace exposure</li>
                <li>• Start selling immediately</li>
              </ul>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {/* Progress Indicator */}
        <div className="flex items-center justify-center mb-6">
          <div className="flex items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              currentStep >= 1 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
            }`}>
              {currentStep > 1 ? <CheckCircle className="w-4 h-4" /> : '1'}
            </div>
            <div className={`w-12 h-0.5 ${currentStep > 1 ? 'bg-primary' : 'bg-muted'}`} />
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              currentStep >= 2 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
            }`}>
              2
            </div>
          </div>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {currentStep === 1 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold mb-4">Personal Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name *</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    id="fullName"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={(e) => updateFormData('fullName', e.target.value)}
                    className="pl-10"
                    disabled={isSubmitting}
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
                    disabled={isSubmitting}
                  />
                </div>
              </div>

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
                    disabled={isSubmitting}
                  />
                </div>
              </div>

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
                    disabled={isSubmitting}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isSubmitting}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Eye className="h-4 w-4 text-muted-foreground" />
                    )}
                  </Button>
                </div>
              </div>

              <div className="space-y-2 md:col-span-2">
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
                    disabled={isSubmitting}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold mb-4">Store & Business Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="businessName">Store/Business Name *</Label>
                <div className="relative">
                  <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    id="businessName"
                    placeholder="e.g. John's Furniture Store"
                    value={formData.businessName}
                    onChange={(e) => updateFormData('businessName', e.target.value)}
                    className="pl-10"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="storeAddress">Store Address *</Label>
                <div className="relative">
                  <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    id="storeAddress"
                    placeholder="e.g. 123 Market Street, Lagos"
                    value={formData.storeAddress}
                    onChange={(e) => updateFormData('storeAddress', e.target.value)}
                    className="pl-10"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="businessCategory">Business Category *</Label>
                <Select 
                  value={formData.businessCategory} 
                  onValueChange={(value) => updateFormData('businessCategory', value)}
                  disabled={isSubmitting}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select what you sell" />
                  </SelectTrigger>
                  <SelectContent>
                    {businessCategories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="governmentIdType">Government ID Type *</Label>
                <Select 
                  value={formData.governmentIdType} 
                  onValueChange={(value) => updateFormData('governmentIdType', value as 'nin' | 'drivers_license' | 'passport')}
                  disabled={isSubmitting}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select ID type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="nin">National Identity Number (NIN)</SelectItem>
                    <SelectItem value="drivers_license">Driver's License</SelectItem>
                    <SelectItem value="passport">Passport</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="governmentIdNumber">Government ID Number *</Label>
                <div className="relative">
                  <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    id="governmentIdNumber"
                    placeholder="Enter your ID number"
                    value={formData.governmentIdNumber}
                    onChange={(e) => updateFormData('governmentIdNumber', e.target.value)}
                    className="pl-10"
                    disabled={isSubmitting}
                  />
                </div>
              </div>
            </div>

            {/* Optional Document Uploads */}
            <div className="space-y-4 mt-6">
              <h4 className="text-md font-medium text-muted-foreground">Optional Documents (Upload now or later for Tier 2/3 upgrade)</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cacDocument">CAC Document (Optional)</Label>
                  <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-4 text-center">
                    <input
                      id="cacDocument"
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => handleFileUpload('cacDocument', e.target.files?.[0] || null)}
                      className="hidden"
                      disabled={isSubmitting}
                    />
                    <label htmlFor="cacDocument" className="cursor-pointer">
                      <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">
                        {uploadedFiles.cacDocument ? uploadedFiles.cacDocument.name : 'Click to upload CAC document'}
                      </p>
                    </label>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="businessPermit">Business Permit (Optional)</Label>
                  <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-4 text-center">
                    <input
                      id="businessPermit"
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => handleFileUpload('businessPermit', e.target.files?.[0] || null)}
                      className="hidden"
                      disabled={isSubmitting}
                    />
                    <label htmlFor="businessPermit" className="cursor-pointer">
                      <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">
                        {uploadedFiles.businessPermit ? uploadedFiles.businessPermit.name : 'Click to upload business permit'}
                      </p>
                    </label>
                  </div>
                </div>
              </div>

              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  You'll start with <strong>Tier 1 (Basic)</strong> access - upload up to 20 products. 
                  Upload optional documents later to upgrade to higher tiers with more features.
                </AlertDescription>
              </Alert>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-between mt-6">
          <Button 
            type="button" 
            variant="outline" 
            onClick={currentStep === 1 ? onCancel : () => setCurrentStep(1)}
            disabled={isSubmitting}
          >
            {currentStep === 1 ? 'Cancel' : 'Back'}
          </Button>
          
          <Button 
            onClick={handleNextStep}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating Account...
              </>
            ) : (
              currentStep === 1 ? 'Next' : 'Create Account'
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};