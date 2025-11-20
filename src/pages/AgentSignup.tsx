import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import {
  Building2, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Upload, 
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff,
  ArrowLeft,
  Home,
  Shield,
  Award,
  Users
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const AgentSignup = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    agencyName: '',
    licenseNumber: '',
    experience: '',
    specialization: '',
    bio: '',
    location: '',
    agreeToTerms: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [step, setStep] = useState(1);
  
  const { signUp, loading } = useCustomAuth();
  const navigate = useNavigate();

  const specializations = [
    'Residential Sales',
    'Commercial Properties',
    'Luxury Homes',
    'Investment Properties',
    'Property Management',
    'Land Development',
    'Industrial Properties',
    'Rental Properties'
  ];

  const experienceLevels = [
    '0-1 years',
    '2-5 years',
    '6-10 years',
    '11-15 years',
    '15+ years'
  ];

  const validateStep1 = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Invalid email format';
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    if (!formData.password) newErrors.password = 'Password is required';
    if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.agencyName.trim()) newErrors.agencyName = 'Agency name is required';
    if (!formData.experience) newErrors.experience = 'Experience level is required';
    if (!formData.specialization) newErrors.specialization = 'Specialization is required';
    if (!formData.location.trim()) newErrors.location = 'Location is required';
    if (!formData.agreeToTerms) newErrors.agreeToTerms = 'You must agree to the terms';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateStep2()) return;

    try {
      const result = await signUp(
        formData.fullName,
        formData.email,
        formData.password,
        'agent',
        {
          phone: formData.phone,
          preferred_location: formData.location,
          company_name: formData.agencyName
        }
      );

      if (result.error) {
        setErrors({ submit: result.error });
      } else if (result.success) {
        // Redirect to dashboard with success message
        navigate('/dashboard/agent');
      }
    } catch (error) {
      console.error('Agent signup error:', error);
      setErrors({ submit: 'Registration failed. Please try again.' });
    }
  };

  const benefits = [
    {
      icon: Building2,
      title: 'List Unlimited Properties',
      description: 'Showcase your entire portfolio with high-quality photos and virtual tours'
    },
    {
      icon: Users,
      title: 'Connect with Buyers',
      description: 'Access our verified buyer network and get quality leads'
    },
    {
      icon: Shield,
      title: 'Verified Agent Badge',
      description: 'Build trust with our verification system and professional badge'
    },
    {
      icon: Award,
      title: 'Professional Tools',
      description: 'CRM, analytics, and marketing tools to grow your business'
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary via-primary/90 to-primary-dark py-20">
        <div className="absolute inset-0 bg-[url('/api/placeholder/1920/600')] bg-cover bg-center opacity-10" />
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-white mb-12">
            <Badge className="mb-6 bg-accent/20 text-accent-foreground border-accent/30">
              Agent / Realtor Registration
            </Badge>
            <h1 className="text-4xl sm:text-5xl font-bold mb-6">
              Join Nigeria's Leading
              <span className="block text-accent">Real Estate Platform</span>
            </h1>
            <p className="text-xl max-w-2xl mx-auto opacity-90">
              Connect with verified buyers, showcase your properties, and grow your real estate business with eHomes
            </p>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16 bg-secondary/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <div key={index} className="text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">{benefit.title}</h3>
                  <p className="text-sm text-muted-foreground">{benefit.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Registration Form */}
      <section className="py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-2xl">
          <Card className="card-elevated">
            <CardHeader>
              <div className="flex items-center gap-4">
                <Link to="/" className="p-2 hover:bg-muted rounded-lg transition-colors">
                  <ArrowLeft className="w-5 h-5" />
                </Link>
                <div>
                  <CardTitle className="text-2xl">Agent / Realtor Registration</CardTitle>
                  <p className="text-muted-foreground mt-1">
                    Step {step} of 2: {step === 1 ? 'Personal Information' : 'Professional Details'}
                  </p>
                </div>
              </div>
              
              {/* Progress Bar */}
              <div className="w-full bg-muted rounded-full h-2 mt-4">
                <div 
                  className="bg-primary h-2 rounded-full transition-all duration-300" 
                  style={{ width: `${(step / 2) * 100}%` }}
                />
              </div>
            </CardHeader>
            
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {step === 1 && (
                  <>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="fullName">Full Name *</Label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                          <Input
                            id="fullName"
                            type="text"
                            value={formData.fullName}
                            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                            className="pl-10"
                            placeholder="Enter your full name"
                          />
                        </div>
                        {errors.fullName && <p className="text-sm text-destructive mt-1">{errors.fullName}</p>}
                      </div>

                      <div>
                        <Label htmlFor="email">Email Address *</Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                          <Input
                            id="email"
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="pl-10"
                            placeholder="agent@example.com"
                          />
                        </div>
                        {errors.email && <p className="text-sm text-destructive mt-1">{errors.email}</p>}
                      </div>

                      <div>
                        <Label htmlFor="phone">Phone Number *</Label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                          <Input
                            id="phone"
                            type="tel"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            className="pl-10"
                            placeholder="+234 8123456789"
                          />
                        </div>
                        {errors.phone && <p className="text-sm text-destructive mt-1">{errors.phone}</p>}
                      </div>

                      <div>
                        <Label htmlFor="password">Password *</Label>
                        <div className="relative">
                          <Input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            className="pr-10"
                            placeholder="Minimum 6 characters"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                        </div>
                        {errors.password && <p className="text-sm text-destructive mt-1">{errors.password}</p>}
                      </div>

                      <div>
                        <Label htmlFor="confirmPassword">Confirm Password *</Label>
                        <div className="relative">
                          <Input
                            id="confirmPassword"
                            type={showConfirmPassword ? "text" : "password"}
                            value={formData.confirmPassword}
                            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                            className="pr-10"
                            placeholder="Re-enter your password"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          >
                            {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                        </div>
                        {errors.confirmPassword && <p className="text-sm text-destructive mt-1">{errors.confirmPassword}</p>}
                      </div>
                    </div>

                    <Button type="button" onClick={handleNext} className="w-full btn-primary">
                      Continue to Professional Details
                    </Button>
                  </>
                )}

                {step === 2 && (
                  <>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="agencyName">Agency/Company Name *</Label>
                        <div className="relative">
                          <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                          <Input
                            id="agencyName"
                            type="text"
                            value={formData.agencyName}
                            onChange={(e) => setFormData({ ...formData, agencyName: e.target.value })}
                            className="pl-10"
                            placeholder="Your agency or company name"
                          />
                        </div>
                        {errors.agencyName && <p className="text-sm text-destructive mt-1">{errors.agencyName}</p>}
                      </div>

                      <div>
                        <Label htmlFor="licenseNumber">Professional License Number (Optional)</Label>
                        <Input
                          id="licenseNumber"
                          type="text"
                          value={formData.licenseNumber}
                          onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
                          placeholder="Professional license or certification"
                        />
                      </div>

                      <div>
                        <Label htmlFor="experience">Experience Level *</Label>
                        <Select value={formData.experience} onValueChange={(value) => setFormData({ ...formData, experience: value })}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select your experience level" />
                          </SelectTrigger>
                          <SelectContent>
                            {experienceLevels.map((level) => (
                              <SelectItem key={level} value={level}>
                                {level}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {errors.experience && <p className="text-sm text-destructive mt-1">{errors.experience}</p>}
                      </div>

                      <div>
                        <Label htmlFor="specialization">Specialization *</Label>
                        <Select value={formData.specialization} onValueChange={(value) => setFormData({ ...formData, specialization: value })}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select your specialization" />
                          </SelectTrigger>
                          <SelectContent>
                            {specializations.map((spec) => (
                              <SelectItem key={spec} value={spec}>
                                {spec}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {errors.specialization && <p className="text-sm text-destructive mt-1">{errors.specialization}</p>}
                      </div>

                      <div>
                        <Label htmlFor="location">Primary Location *</Label>
                        <div className="relative">
                          <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                          <Input
                            id="location"
                            type="text"
                            value={formData.location}
                            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                            className="pl-10"
                            placeholder="Lagos, Abuja, Port Harcourt, etc."
                          />
                        </div>
                        {errors.location && <p className="text-sm text-destructive mt-1">{errors.location}</p>}
                      </div>

                      <div>
                        <Label htmlFor="bio">Professional Bio (Optional)</Label>
                        <Textarea
                          id="bio"
                          value={formData.bio}
                          onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                          placeholder="Tell us about your experience and what makes you unique..."
                          rows={4}
                        />
                      </div>

                      <div className="flex items-start space-x-2">
                        <Checkbox 
                          id="agreeToTerms"
                          checked={formData.agreeToTerms}
                          onCheckedChange={(checked) => setFormData({ ...formData, agreeToTerms: checked as boolean })}
                        />
                        <Label htmlFor="agreeToTerms" className="text-sm leading-relaxed">
                          I agree to the <Link to="/terms" className="text-primary hover:underline">Terms of Service</Link> and <Link to="/privacy" className="text-primary hover:underline">Privacy Policy</Link>. I understand that my account will be subject to verification before I can list properties.
                        </Label>
                      </div>
                      {errors.agreeToTerms && <p className="text-sm text-destructive mt-1">{errors.agreeToTerms}</p>}
                    </div>

                    {errors.submit && (
                      <Alert>
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>{errors.submit}</AlertDescription>
                      </Alert>
                    )}

                    <div className="flex gap-4">
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => setStep(1)}
                        className="flex-1"
                      >
                        Back
                      </Button>
                      <Button 
                        type="submit" 
                        disabled={loading}
                        className="flex-1 btn-primary"
                      >
                        {loading ? 'Creating Account...' : 'Complete Registration'}
                      </Button>
                    </div>
                  </>
                )}
              </form>

              <div className="mt-6 pt-6 border-t text-center">
                <p className="text-sm text-muted-foreground">
                  Already have an account?{' '}
                  <Link to="/login" className="text-primary hover:underline font-medium">
                    Sign in here
                  </Link>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default AgentSignup;