import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Eye, 
  EyeOff, 
  Home, 
  Mail, 
  Lock, 
  ArrowLeft, 
  CheckCircle, 
  Shield,
  Zap,
  Users,
  Building,
  Truck,
  Phone,
  Star,
  TrendingUp,
  MapPin,
  CreditCard,
  Globe
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { toast } from 'sonner';

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  const { signIn, user } = useCustomAuth();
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
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const result = await signIn(formData.email, formData.password);
      
      if (result.success) {
        toast.success('Welcome back to eHomes!');
      } else {
        throw new Error(result.error || 'Login failed');
      }
    } catch (error: any) {
      toast.error(error.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      // Google sign-in not implemented in custom auth yet
      toast.error('Google sign-in not available yet. Please use email login.');
    } catch (error: any) {
      toast.error(error.message || 'Google sign in failed');
    } finally {
      setIsLoading(false);
    }
  };

  const services = [
    {
      icon: Building,
      title: 'Properties',
      description: 'Verified homes across Nigeria',
      color: 'from-emerald-500 to-emerald-600'
    },
    {
      icon: Zap,
      title: 'Utilities',
      description: 'Pay bills seamlessly in ₦NGN',
      color: 'from-yellow-500 to-yellow-600'
    },
    {
      icon: Truck,
      title: 'Movers & Services',
      description: 'Trusted logistics partners',
      color: 'from-blue-500 to-blue-600'
    },
    {
      icon: Shield,
      title: 'Insurance',
      description: 'Protect your investments',
      color: 'from-purple-500 to-purple-600'
    }
  ];

  const slides = [
    {
      title: 'Verified Properties',
      subtitle: 'Browse 25,000+ verified homes',
      description: 'From Lagos to Abuja, find your perfect home with our AI-powered search.',
      image: '🏠',
      stats: '25K+ Properties'
    },
    {
      title: 'Seamless Payments',
      subtitle: 'Pay in Nigerian Naira',
      description: 'Secure escrow, rent payments, and utilities - all powered by Paystack.',
      image: '💳',
      stats: '₦50B+ Processed'
    },
    {
      title: 'Trusted Movers',
      subtitle: 'Professional logistics',
      description: 'Track your move in real-time with verified logistics partners.',
      image: '🚚',
      stats: '500+ Movers'
    },
    {
      title: 'Complete Insurance',
      subtitle: 'Protect what matters',
      description: 'Home, content, and moving insurance from top Nigerian providers.',
      image: '🛡️',
      stats: '98% Claims Approved'
    }
  ];

  const currentSlideData = slides[currentSlide];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="grid lg:grid-cols-2 min-h-[calc(100vh-80px)]">
        
        {/* Left Side - Login Form */}
        <div className="flex items-center justify-center px-4 py-8 lg:px-12 order-2 lg:order-1">
          <div className="w-full max-w-md">
            
            {/* Mobile Logo */}
            <div className="lg:hidden text-center mb-8">
              <div className="flex items-center justify-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center shadow-lg">
                  <Home className="w-7 h-7 text-white" />
                </div>
                <span className="text-3xl font-bold text-gradient">
                  eHomes
                </span>
              </div>
              <p className="text-muted-foreground">Welcome back to the future of real estate</p>
            </div>

            <Card className="shadow-2xl border-0 bg-card/95 backdrop-blur-sm">
              <CardHeader className="text-center pb-6">
                <CardTitle className="text-2xl lg:text-3xl font-bold text-foreground">
                  Welcome Back
                </CardTitle>
                <CardDescription className="text-base text-muted-foreground">
                  Continue your real estate journey with eHomes
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-medium text-foreground">
                      Email or Phone Number
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="Enter your email or phone"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        className="pl-11 h-12 text-base border-2 focus:border-primary rounded-lg"
                        required
                      />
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
                        placeholder="Enter your password"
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

                  <div className="flex items-center justify-between text-sm">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" className="rounded border-2 border-primary text-primary focus:ring-primary" />
                      <span className="text-muted-foreground">Remember me</span>
                    </label>
                    <Button variant="link" className="text-sm text-primary p-0 h-auto hover:text-primary-dark">
                      Forgot password?
                    </Button>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full h-12 text-base bg-primary hover:bg-primary-dark text-white font-semibold rounded-lg shadow-lg hover:shadow-primary transition-all duration-300 hover:-translate-y-0.5" 
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Signing in...
                      </div>
                    ) : (
                      <>
                        <CheckCircle className="w-5 h-5 mr-2" />
                        Login to eHomes
                      </>
                    )}
                  </Button>
                </form>

                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <Separator className="w-full" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="bg-card px-4 text-muted-foreground font-medium">Or continue with</span>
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
                  Login with Google
                </Button>

                <div className="text-center pt-4">
                  <p className="text-sm text-muted-foreground">
                    Don't have an account?{' '}
                    <Link to="/signup" className="text-primary hover:underline font-semibold hover:text-primary-dark transition-colors">
                      Join eHomes today
                    </Link>
                  </p>
                </div>

                {/* Trust Badge */}
                <div className="flex items-center justify-center gap-2 pt-4 text-xs text-muted-foreground">
                  <Shield className="w-4 h-4 text-primary" />
                  <span>Secured with bank-level encryption</span>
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

        {/* Right Side - Storytelling Panel */}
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
                Welcome back to the 
                <span className="text-gradient block">
                  future of real estate
                </span>
              </h1>
              
              <p className="text-lg lg:text-xl text-muted-foreground mb-6 leading-relaxed">
                Pay rent, buy homes, move, pay bills & insure — all in one super app
              </p>
              
              <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20 mb-8">
                <Star className="w-4 h-4 mr-2" />
                Changing the status quo of real estate in Nigeria & Africa
              </Badge>
            </div>

            {/* Dynamic Slideshow */}
            <div className="mb-8 bg-white/50 backdrop-blur-sm rounded-2xl p-6 border shadow-lg">
              <div className="text-center mb-4">
                <div className="text-4xl mb-3">{currentSlideData.image}</div>
                <h3 className="text-xl font-bold text-foreground mb-2">{currentSlideData.title}</h3>
                <p className="text-sm text-primary font-semibold mb-2">{currentSlideData.subtitle}</p>
                <p className="text-muted-foreground text-sm">{currentSlideData.description}</p>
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

            {/* Service Icons */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              {services.map((service, index) => (
                <div key={index} className="bg-white/30 backdrop-blur-sm rounded-xl p-4 border hover:shadow-md transition-all duration-300 hover:-translate-y-0.5">
                  <div className={`w-10 h-10 bg-gradient-to-br ${service.color} rounded-lg flex items-center justify-center mb-3 shadow-sm`}>
                    <service.icon className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="font-semibold text-sm text-foreground mb-1">{service.title}</h3>
                  <p className="text-xs text-muted-foreground">{service.description}</p>
                </div>
              ))}
            </div>

            {/* Trust Indicators */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle className="w-4 h-4 text-primary" />
                <span>Powered by Paystack, VTPass & VerifyMe</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Shield className="w-4 h-4 text-primary" />
                <span>Secure escrow payments in ₦ NGN</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="w-4 h-4 text-primary" />
                <span>50,000+ trusted by Nigerians</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Login;