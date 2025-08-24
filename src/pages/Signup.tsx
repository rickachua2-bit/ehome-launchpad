import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Eye, 
  EyeOff, 
  Home, 
  Mail, 
  Lock, 
  User, 
  Phone, 
  Building, 
  Package, 
  Truck, 
  ArrowLeft,
  Shield,
  CheckCircle,
  Star,
  Users,
  Zap,
  Globe,
  Award,
  TrendingUp,
  CreditCard,
  MapPin,
  Verified,
  Clock
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { toast } from 'sonner';
import { RoleSpecificSignupFields } from '@/components/RoleSpecificSignupFields';

const Signup = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    phone: '',
    role: '',
    // Role-specific fields
    preferred_location: '',
    company_name: '',
    registration_number: '',
    business_type: '',
    fleet_size: 0,
    vehicle_types: [] as string[],
    invite_code: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  const { signUp, user } = useCustomAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      // Redirect authenticated users to their dashboard based on role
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
          navigate('/dashboard', { replace: true });
      }
    }
  }, [user, navigate]);

  // Slideshow effect
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % 4);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (!formData.role) {
        throw new Error('Please select your role');
      }
      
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
        roleData.fleet_size = parseInt(formData.fleet_size.toString()) || 0;
        roleData.vehicle_types = formData.vehicle_types;
      } else if (formData.role === 'admin' && formData.invite_code) {
        roleData.invite_code = formData.invite_code;
      }

      const result = await signUp(formData.fullName, formData.email, formData.password, formData.role, roleData);
      
      if (result.success) {
        toast.success('Account created! Please verify your email with the OTP sent.');
        // Navigate to OTP verification or login page
        navigate('/auth');
      } else {
        throw new Error(result.error);
      }
    } catch (error: any) {
      toast.error(error.message || 'Signup failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      // Google sign-in not implemented in custom auth yet
      toast.error('Google sign-in not available yet. Please use email signup.');
    } catch (error: any) {
      toast.error(error.message || 'Google sign up failed');
    } finally {
      setIsLoading(false);
    }
  };

  const roleOptions = [
    { 
      value: 'end_user', 
      label: 'Buyer/Renter', 
      icon: User,
      description: 'Find and secure your dream property',
      benefit: 'Access verified listings'
    },
    { 
      value: 'agent', 
      label: 'Agent/Developer', 
      icon: Building,
      description: 'List properties and grow your business',
      benefit: 'Sell faster with our tools'
    },
    { 
      value: 'vendor', 
      label: 'Home Services Vendor', 
      icon: Package,
      description: 'Offer furniture and home services',
      benefit: 'Reach more customers'
    },
    { 
      value: 'logistics_provider', 
      label: 'Logistics Provider', 
      icon: Truck,
      description: 'Provide moving and logistics services',
      benefit: 'Get more bookings'
    },
    { 
      value: 'admin', 
      label: 'Admin', 
      icon: Shield,
      description: 'Manage platform operations (invite only)',
      benefit: 'Full platform control'
    }
  ];

  const slides = [
    {
      title: 'Verified Property Cards',
      description: 'Browse AI-verified listings with 360° tours and detailed insights.',
      image: '🏠',
      features: ['360° Virtual Tours', 'AI Verification', 'Price Analytics', 'Neighborhood Insights'],
      stats: '25,000+ Properties'
    },
    {
      title: 'Secure Paystack Checkout',
      description: 'Safe, fast payments in Nigerian Naira with full escrow protection.',
      image: '💳',
      features: ['Escrow Protection', 'NGN Payments', 'Instant Receipts', 'Payment Plans'],
      stats: '₦50B+ Processed'
    },
    {
      title: 'Real-time Moving Tracker',
      description: 'Track your belongings with GPS precision and live updates.',
      image: '🚚',
      features: ['GPS Tracking', 'Live Updates', 'Photo Reports', 'ETA Notifications'],
      stats: '98% On-time Delivery'
    },
    {
      title: 'Digital Insurance Certificates',
      description: 'Instant insurance coverage for your property and belongings.',
      image: '🛡️',
      features: ['Instant Coverage', 'Digital Certificates', 'Claims Processing', 'Premium Calculators'],
      stats: '99% Claims Approved'
    }
  ];

  const trustBadges = [
    {
      icon: Verified,
      title: 'Verified Properties',
      description: 'Every listing verified by experts'
    },
    {
      icon: Shield,
      title: 'Secure Escrow in ₦ NGN',
      description: 'Your money is protected until completion'
    },
    {
      icon: Award,
      title: 'Powered by Top Partners',
      description: 'Paystack, VTPass, VerifyMe integration'
    }
  ];

  const currentSlideData = slides[currentSlide];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="grid lg:grid-cols-2 min-h-[calc(100vh-80px)]">
        
        {/* Left Side - Signup Form */}
        <div className="flex items-center justify-center px-4 py-8 lg:px-12 order-2 lg:order-1">
          <div className="w-full max-w-md">
            
            {/* Mobile Logo */}
            <div className="lg:hidden text-center mb-6">
              <div className="flex items-center justify-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center shadow-lg">
                  <Home className="w-7 h-7 text-white" />
                </div>
                <span className="text-3xl font-bold text-gradient">
                  eHomes
                </span>
              </div>
              <p className="text-muted-foreground">Join the real estate revolution</p>
            </div>

            <Card className="shadow-2xl border-0 bg-card/95 backdrop-blur-sm">
              <CardHeader className="text-center pb-6">
                <CardTitle className="text-2xl lg:text-3xl font-bold text-foreground">
                  Join the Revolution
                </CardTitle>
                <CardDescription className="text-base text-muted-foreground">
                  Create your eHomes account in seconds
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-5">
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="fullName" className="text-sm font-medium text-foreground">
                      Full Name
                    </Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input
                        id="fullName"
                        type="text"
                        placeholder="Enter your full name"
                        value={formData.fullName}
                        onChange={(e) => handleInputChange('fullName', e.target.value)}
                        className="pl-11 h-12 text-base border-2 focus:border-primary rounded-lg"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-sm font-medium text-foreground">
                        Email Address
                      </Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input
                          id="email"
                          type="email"
                          placeholder="your@email.com"
                          value={formData.email}
                          onChange={(e) => handleInputChange('email', e.target.value)}
                          className="pl-11 h-12 text-base border-2 focus:border-primary rounded-lg"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone" className="text-sm font-medium text-foreground">
                        Phone Number
                      </Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input
                          id="phone"
                          type="tel"
                          placeholder="+234 800 000 0000"
                          value={formData.phone}
                          onChange={(e) => handleInputChange('phone', e.target.value)}
                          className="pl-11 h-12 text-base border-2 focus:border-primary rounded-lg"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-sm font-medium text-foreground">
                      Password
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Create a strong password"
                        value={formData.password}
                        onChange={(e) => handleInputChange('password', e.target.value)}
                        className="pl-11 pr-12 h-12 text-base border-2 focus:border-primary rounded-lg"
                        required
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0 hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="role" className="text-sm font-medium text-foreground">
                      I am a...
                    </Label>
                    <Select value={formData.role} onValueChange={(value) => handleInputChange('role', value)}>
                      <SelectTrigger className="h-12 border-2 focus:border-primary rounded-lg">
                        <SelectValue placeholder="Select your role" />
                      </SelectTrigger>
                      <SelectContent>
                        {roleOptions.map((option) => {
                          const Icon = option.icon;
                          return (
                            <SelectItem key={option.value} value={option.value} className="p-3">
                              <div className="flex items-center justify-between w-full">
                                <div className="flex items-center">
                                  <Icon className="h-5 w-5 mr-3 text-primary" />
                                  <div>
                                    <div className="font-semibold text-foreground">{option.label}</div>
                                    <div className="text-xs text-muted-foreground">{option.description}</div>
                                    <Badge variant="secondary" className="text-xs mt-1 bg-primary/10 text-primary">
                                      {option.benefit}
                                    </Badge>
                                  </div>
                                </div>
                              </div>
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </div>

                  <RoleSpecificSignupFields 
                    role={formData.role}
                    formData={formData}
                    handleInputChange={handleInputChange}
                  />

                  {/* KYC Tier Information */}
                  {formData.role && (
                    <div className="p-4 bg-blue-50 dark:bg-blue-950/30 rounded-lg border border-blue-200 dark:border-blue-800">
                      <div className="flex items-center gap-2 mb-2">
                        <Shield className="w-4 h-4 text-blue-600" />
                        <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                          KYC Tier Assignment
                        </span>
                      </div>
                      <div className="text-sm text-blue-600 dark:text-blue-400">
                        {(() => {
                          const tierInfo = {
                            end_user: 'Tier 1 - Basic (₦100k wallet, ₦50k daily)',
                            vendor: 'Tier 2 - Business Lite (₦500k wallet, ₦200k daily)',
                            agent: 'Tier 3 - Verified Business (₦5M wallet, ₦2M daily)',
                            developer: 'Tier 3 - Verified Business (₦5M wallet, ₦2M daily)',
                            logistics_provider: 'Tier 3 - Verified Business (₦5M wallet, ₦2M daily)',
                            admin: 'Tier 4 - Enterprise (₦50M wallet, ₦10M daily)'
                          };
                          return tierInfo[formData.role as keyof typeof tierInfo] || 'Basic tier assigned';
                        })()}
                      </div>
                      <div className="text-xs text-blue-500 dark:text-blue-500 mt-1">
                        You can upgrade your tier after signup with additional verification.
                      </div>
                    </div>
                  )}

                  <div className="flex items-start gap-3 text-sm p-3 bg-muted/30 rounded-lg">
                    <input type="checkbox" required className="mt-1 rounded border-2 border-primary text-primary focus:ring-primary" />
                    <span className="text-muted-foreground">
                      I agree to eHomes{' '}
                      <Link to="/terms" className="text-primary hover:underline font-medium">Terms of Service</Link>
                      {' '}and{' '}
                      <Link to="/privacy" className="text-primary hover:underline font-medium">Privacy Policy</Link>
                    </span>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full h-12 text-base bg-primary hover:bg-primary-dark text-white font-semibold rounded-lg shadow-lg hover:shadow-primary transition-all duration-300 hover:-translate-y-0.5" 
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Creating account...
                      </div>
                    ) : (
                      <>
                        <Zap className="w-5 h-5 mr-2" />
                        Join eHomes Revolution
                      </>
                    )}
                  </Button>
                </form>

                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <Separator className="w-full" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="bg-card px-4 text-muted-foreground font-medium">Or sign up with</span>
                  </div>
                </div>

                <Button 
                  variant="outline" 
                  className="w-full h-12 text-base border-2 hover:bg-card/50 rounded-lg font-medium" 
                  onClick={handleGoogleSignIn}
                  disabled={isLoading}
                >
                  <svg className="h-5 w-5 mr-3" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Continue with Google
                </Button>

                <div className="text-center pt-4">
                  <p className="text-sm text-muted-foreground">
                    Already revolutionizing real estate?{' '}
                    <Link to="/login" className="text-primary hover:underline font-semibold hover:text-primary-dark transition-colors">
                      Login here
                    </Link>
                  </p>
                </div>

                {/* Security Badge */}
                <div className="flex items-center justify-center gap-2 pt-4 text-xs text-muted-foreground">
                  <Shield className="w-4 h-4 text-primary" />
                  <span>Enterprise-grade security & encryption</span>
                </div>
              </CardContent>
            </Card>

            {/* Back to Home */}
            <div className="text-center mt-6">
              <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                <ArrowLeft className="w-4 h-4" />
                Back to Homepage
              </Link>
            </div>
          </div>
        </div>

        {/* Right Side - Vision Showcase */}
        <div className="lg:flex flex-col justify-center px-8 lg:px-12 bg-gradient-to-br from-primary/5 via-background to-accent/5 relative overflow-hidden order-1 lg:order-2 min-h-[400px] lg:min-h-full">
          
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-20 left-20 w-32 h-32 border-2 border-primary rounded-full animate-pulse"></div>
            <div className="absolute top-1/2 right-10 w-24 h-24 border-2 border-accent rounded-full animate-pulse" style={{animationDelay: '1s'}}></div>
            <div className="absolute bottom-20 left-1/3 w-20 h-20 border-2 border-primary rounded-full animate-pulse" style={{animationDelay: '2s'}}></div>
          </div>

          <div className="relative z-10 max-w-lg mx-auto lg:mx-0 py-8 lg:py-0">
            {/* Logo & Main Message */}
            <div className="mb-8">
              <div className="hidden lg:flex items-center gap-3 mb-6">
                <div className="w-14 h-14 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center shadow-lg">
                  <Home className="w-8 h-8 text-white" />
                </div>
                <span className="text-4xl font-bold text-gradient">
                  eHomes
                </span>
              </div>
              
              <h1 className="text-3xl lg:text-5xl font-bold mb-4 text-foreground leading-tight">
                Join the Real Estate 
                <span className="text-gradient block">
                  Revolution
                </span>
              </h1>
              
              <p className="text-lg lg:text-xl text-muted-foreground mb-6 leading-relaxed">
                From searching to moving, from paying bills to securing your home — eHomes is your trusted super app
              </p>
            </div>

            {/* Dynamic Slideshow */}
            <div className="mb-8 bg-white/60 backdrop-blur-sm rounded-2xl p-6 border shadow-lg">
              <div className="text-center mb-4">
                <div className="text-4xl mb-3">{currentSlideData.image}</div>
                <h3 className="text-xl font-bold text-foreground mb-2">{currentSlideData.title}</h3>
                <p className="text-muted-foreground text-sm mb-4">{currentSlideData.description}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-2 mb-4">
                {currentSlideData.features.map((feature, index) => (
                  <div key={index} className="flex items-center gap-2 text-xs">
                    <CheckCircle className="w-3 h-3 text-primary flex-shrink-0" />
                    <span className="text-muted-foreground">{feature}</span>
                  </div>
                ))}
              </div>

              <div className="flex justify-center items-center gap-2 mb-4">
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  {currentSlideData.stats}
                </Badge>
              </div>

              {/* Slide indicators */}
              <div className="flex justify-center gap-2">
                {slides.map((_, index) => (
                  <div
                    key={index}
                    className={`w-2 h-2 rounded-full transition-all duration-300 ${
                      index === currentSlide ? 'bg-primary w-6' : 'bg-muted-foreground/30'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Trust Badges */}
            <div className="space-y-4 mb-6">
              {trustBadges.map((badge, index) => (
                <div key={index} className="flex items-start gap-3 bg-white/30 backdrop-blur-sm rounded-xl p-4 border">
                  <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center flex-shrink-0">
                    <badge.icon className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-foreground mb-1">{badge.title}</h3>
                    <p className="text-xs text-muted-foreground">{badge.description}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Partnership Indicators */}
            <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 border">
              <div className="text-center mb-3">
                <h3 className="font-semibold text-sm text-foreground mb-2">Powered by Trusted Partners</h3>
                <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <CreditCard className="w-3 h-3" />
                    <span>Paystack</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Zap className="w-3 h-3" />
                    <span>VTPass</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Verified className="w-3 h-3" />
                    <span>VerifyMe</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Signup;