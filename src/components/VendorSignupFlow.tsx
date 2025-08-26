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
  EyeOff,
  Crown,
  Shield,
  Zap
} from 'lucide-react';
import { OTPVerification } from './OTPVerification';
import { useNavigate } from 'react-router-dom';

interface VendorSignupFlowProps {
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
  businessType: string;
  governmentIdType: 'nin' | 'drivers_license' | 'passport';
  governmentIdNumber: string;
  cacDocument?: File | null;
  businessPermit?: File | null;
}

const businessTypes = [
  'Furniture', 'Appliances', 'Handyman', 'Electronics',
  'Home Decor', 'Kitchen & Dining', 'Lighting', 'Plumbing',
  'Electrical', 'Building Materials', 'Security Systems',
  'Cleaning Services', 'Garden & Outdoor', 'Textiles',
  'Automotive Parts', 'Tools & Hardware', 'Other'
];

export const VendorSignupFlow: React.FC<VendorSignupFlowProps> = ({ onSuccess, onCancel }) => {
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
    businessType: '',
    governmentIdType: 'nin',
    governmentIdNumber: '',
    cacDocument: null,
    businessPermit: null,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const { signUp } = useCustomAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const updateFormData = (field: keyof VendorSignupData, value: string | File | null) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError('');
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
    // Only validate required core business fields - CAC and Business Permit are optional
    if (!formData.businessName || !formData.storeAddress || !formData.businessType || !formData.governmentIdNumber) {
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
        business_type: formData.businessType,
        government_id_type: formData.governmentIdType,
        government_id_number: formData.governmentIdNumber,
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
            title: "Almost There!",
            description: "We've sent a verification code to your email. Enter it to complete your vendor registration.",
          });
        } else {
          toast({
            title: "Welcome to eHomes Vendor Marketplace!",
            description: "Your Tier 1 (Basic) vendor account has been created successfully!",
          });
          navigate('/dashboard/vendor');
        }
      } else {
        setError(result.error || 'Vendor registration failed');
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOTPSuccess = () => {
    toast({
      title: "🎉 Welcome to eHomes Vendor Marketplace!",
      description: "You're now a Tier 1 (Basic) Vendor. Start listing your first 20 products!",
    });
    // Navigate directly to vendor dashboard
    navigate('/dashboard/vendor');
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
        <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary/80 rounded-xl flex items-center justify-center mx-auto mb-4">
          <Store className="w-8 h-8 text-primary-foreground" />
        </div>
        <CardTitle className="text-2xl">Join eHomes Vendor Marketplace</CardTitle>
        <CardDescription>
          Start your vendor journey with Tier 1 access immediately after verification
        </CardDescription>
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

        {/* Tier Benefits Banner */}
        <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-primary/20 rounded-lg">
              <Zap className="w-4 h-4 text-primary" />
            </div>
            <h3 className="font-semibold text-foreground">Instant Tier 1 Benefits</h3>
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-3 h-3 text-success" />
              <span>List up to 20 products</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-3 h-3 text-success" />
              <span>Escrow protection</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-3 h-3 text-success" />
              <span>Basic marketplace listing</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-3 h-3 text-primary" />
              <span>Start selling immediately</span>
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
            <h3 className="text-lg font-semibold mb-4">Business Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="businessName">Store/Business Name *</Label>
                <div className="relative">
                  <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    id="businessName"
                    placeholder="Enter your store/business name"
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
                    placeholder="Enter your store address"
                    value={formData.storeAddress}
                    onChange={(e) => updateFormData('storeAddress', e.target.value)}
                    className="pl-10"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="businessType">Business Category *</Label>
                <Select 
                  value={formData.businessType} 
                  onValueChange={(value) => updateFormData('businessType', value)}
                  disabled={isSubmitting}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select business category" />
                  </SelectTrigger>
                  <SelectContent>
                    {businessTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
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

              {/* Optional Documents Section */}
              <div className="space-y-4 border-t pt-4">
                <h4 className="text-md font-medium text-muted-foreground">Optional Documents (for future tier upgrades)</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="cacDocument">CAC Document (Optional)</Label>
                    <div className="relative">
                      <Upload className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                      <Input
                        id="cacDocument"
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={(e) => updateFormData('cacDocument', e.target.files?.[0] || null)}
                        className="pl-10"
                        disabled={isSubmitting}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">Required for Tier 3 upgrade only</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="businessPermit">Business Permit (Optional)</Label>
                    <div className="relative">
                      <Upload className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                      <Input
                        id="businessPermit"
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={(e) => updateFormData('businessPermit', e.target.files?.[0] || null)}
                        className="pl-10"
                        disabled={isSubmitting}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">Required for Tier 3 upgrade only</p>
                  </div>
                </div>
              </div>

              <Alert>
                <Crown className="h-4 w-4" />
                <AlertDescription>
                  <strong>Start Selling Immediately:</strong> Get instant Tier 1 access with 20 product uploads. Upgrade later with CAC/Business Permit for Tier 2 (50 products) or Tier 3 (unlimited products).
                </AlertDescription>
              </Alert>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-between pt-6">
          <Button
            type="button"
            variant="outline"
            onClick={currentStep === 1 ? onCancel : () => setCurrentStep(1)}
            disabled={isSubmitting}
          >
            {currentStep === 1 ? 'Cancel' : 'Back'}
          </Button>

          <Button
            type="button"
            onClick={handleNextStep}
            disabled={isSubmitting}
            className="min-w-[120px]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : currentStep === 1 ? (
              'Next Step'
            ) : (
              'Create Vendor Account'
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};