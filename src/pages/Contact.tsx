import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from '@/hooks/use-toast';
import { 
  Mail, 
  Phone, 
  MapPin, 
  Clock, 
  MessageSquare, 
  HeadphonesIcon,
  Users,
  Building,
  Home,
  Truck,
  Shield,
  CreditCard,
  Send,
  CheckCircle,
  Globe,
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  MessageCircle,
  Calendar,
  User,
  ArrowRight
} from 'lucide-react';
import Footer from '@/components/Footer';
import Header from '@/components/Header';

const Contact = () => {
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    department: '',
    subject: '',
    message: ''
  });

  const departments = [
    { value: 'sales', label: 'Sales & Properties', icon: Home },
    { value: 'support', label: 'Customer Support', icon: HeadphonesIcon },
    { value: 'logistics', label: 'Logistics & Moving', icon: Truck },
    { value: 'insurance', label: 'Insurance Services', icon: Shield },
    { value: 'payments', label: 'Payments & Billing', icon: CreditCard },
    { value: 'partnerships', label: 'Partnerships', icon: Users }
  ];

  const contactMethods = [
    {
      title: 'Email Support',
      description: 'Get detailed help via email',
      icon: Mail,
      primary: 'support@ehomes.ng',
      secondary: 'sales@ehomes.ng',
      responseTime: '< 2 hours',
      available: '24/7'
    },
    {
      title: 'Phone Support', 
      description: 'Speak directly with our team',
      icon: Phone,
      primary: '+234 (0) 901 234 5678',
      secondary: '+234 (0) 803 456 7890',
      responseTime: 'Immediate',
      available: '9AM - 10PM'
    },
    {
      title: 'Live Chat',
      description: 'Instant messaging support',
      icon: MessageSquare,
      primary: 'Available on website',
      secondary: 'WhatsApp: +234 901 234 5678',
      responseTime: '< 5 minutes',
      available: '24/7'
    },
    {
      title: 'Office Visit',
      description: 'Meet us in person',
      icon: Building,
      primary: 'Lagos HQ',
      secondary: 'Abuja Branch',
      responseTime: 'By appointment',
      available: 'Mon-Fri 9AM-6PM'
    }
  ];

  const offices = [
    {
      city: 'Lagos',
      address: '15 Admiralty Way, Lekki Phase 1, Lagos State',
      phone: '+234 (0) 901 234 5678',
      email: 'lagos@ehomes.ng',
      isHeadquarters: true
    },
    {
      city: 'Abuja',
      address: '45 Gana Street, Maitama, FCT Abuja',
      phone: '+234 (0) 803 456 7890', 
      email: 'abuja@ehomes.ng',
      isHeadquarters: false
    },
    {
      city: 'Port Harcourt',
      address: '12 Stadium Road, GRA Phase II, Port Harcourt',
      phone: '+234 (0) 805 123 4567',
      email: 'portharcourt@ehomes.ng',
      isHeadquarters: false
    }
  ];

  const faqs = [
    {
      question: 'How do I list my property on eHomes?',
      answer: 'You can list your property by signing up as an agent, completing verification, and using our property listing tools in your dashboard.'
    },
    {
      question: 'What payment methods do you accept?',
      answer: 'We accept bank transfers, card payments, Paystack, and mobile money through our secure payment gateway.'
    },
    {
      question: 'How does the insurance service work?',
      answer: 'Our insurance marketplace connects you with verified providers. You can compare plans, get quotes, and purchase coverage directly through our platform.'
    },
    {
      question: 'Is there a fee for using eHomes services?',
      answer: 'Basic property browsing is free. Service fees apply for premium listings, transaction processing, and specialized services. Check our pricing page for details.'
    }
  ];

  const socialLinks = [
    { icon: Facebook, url: 'https://facebook.com/ehomes.ng', label: 'Facebook' },
    { icon: Twitter, url: 'https://twitter.com/ehomes_ng', label: 'Twitter' },
    { icon: Instagram, url: 'https://instagram.com/ehomes.ng', label: 'Instagram' },
    { icon: Linkedin, url: 'https://linkedin.com/company/ehomes-ng', label: 'LinkedIn' }
  ];

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Simulate form submission
    toast({
      title: "Message Sent!",
      description: `Thank you ${formData.firstName}! We'll get back to you within 24 hours.`,
    });
    
    // Reset form
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      department: '',
      subject: '',
      message: ''
    });
  };

  const handleContactMethodClick = (method: any) => {
    switch (method.title) {
      case 'Email Support':
        window.open(`mailto:${method.primary}?subject=eHomes Support Request`, '_self');
        break;
      case 'Phone Support':
        window.open(`tel:${method.primary.replace(/\s/g, '').replace(/\(/g, '').replace(/\)/g, '')}`, '_self');
        break;
      case 'Live Chat':
        window.open('https://wa.me/2349012345678?text=Hello%2C%20I%20need%20help%20with%20eHomes%20services', '_blank');
        break;
      case 'Office Visit':
        toast({
          title: "Office Visit",
          description: "Please call ahead to schedule an appointment during business hours.",
        });
        break;
    }
  };

  const handleSocialClick = (url: string, label: string) => {
    window.open(url, '_blank');
    toast({
      title: `Opening ${label}`,
      description: `Redirecting to our ${label} page...`,
    });
  };

  const handlePhoneClick = (phone: string) => {
    const cleanPhone = phone.replace(/\s/g, '').replace(/\(/g, '').replace(/\)/g, '');
    window.open(`tel:${cleanPhone}`, '_self');
  };

  const handleEmailClick = (email: string) => {
    window.open(`mailto:${email}?subject=eHomes Inquiry`, '_self');
  };

  const handleViewAllFAQs = () => {
    toast({
      title: "FAQ Section",
      description: "Loading complete FAQ section...",
    });
    // In a real app, this would navigate to a dedicated FAQ page
  };

  const handleEmergencyHotline = () => {
    window.open('tel:+2349012345678', '_self');
  };

  const handleLiveChatSupport = () => {
    window.open('https://wa.me/2349012345678?text=Emergency%20Support%20Needed%20-%20Please%20assist%20me%20urgently', '_blank');
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="relative pt-20 pb-16 bg-gradient-to-br from-primary/10 via-background to-secondary/10">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center mb-12">
            <Badge variant="secondary" className="mb-4">
              <MessageCircle className="w-4 h-4 mr-2" />
              24/7 Support Available
            </Badge>
            <h1 className="text-4xl lg:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Get in Touch
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Have questions about properties, services, or need support? 
              Our team is here to help you every step of the way.
            </p>
            
            {/* Quick Contact Actions */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                className="h-12 px-8"
                onClick={() => window.open('https://wa.me/2349012345678?text=Hello%2C%20I%20need%20help%20with%20eHomes%20services', '_blank')}
              >
                <MessageSquare className="mr-2 w-5 h-5" />
                Start Live Chat
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="h-12 px-8"
                onClick={() => window.open('tel:+2349012345678', '_self')}
              >
                <Phone className="mr-2 w-5 h-5" />
                Call Now
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Methods */}
      <section className="py-16 border-b">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">How to Reach Us</h2>
            <p className="text-xl text-muted-foreground">
              Choose the contact method that works best for you
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {contactMethods.map((method, index) => (
              <Card 
                key={index} 
                className="hover:shadow-lg transition-all duration-300 group cursor-pointer"
                onClick={() => handleContactMethodClick(method)}
              >
                <CardHeader className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <method.icon className="w-8 h-8 text-white" />
                  </div>
                  <CardTitle className="text-xl">{method.title}</CardTitle>
                  <p className="text-sm text-muted-foreground">{method.description}</p>
                </CardHeader>
                <CardContent className="text-center space-y-3">
                  <div>
                    <div className="font-semibold text-primary">{method.primary}</div>
                    <div className="text-sm text-muted-foreground">{method.secondary}</div>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <Badge variant="secondary">{method.responseTime}</Badge>
                    <span className="text-muted-foreground">{method.available}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Main Contact Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Contact Form */}
            <div className="lg:col-span-2">
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="text-2xl flex items-center gap-3">
                    <Send className="w-6 h-6 text-primary" />
                    Send us a Message
                  </CardTitle>
                  <p className="text-muted-foreground">
                    Fill out the form below and we'll get back to you within 24 hours
                  </p>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">First Name *</label>
                        <Input 
                          placeholder="Enter your first name"
                          value={formData.firstName}
                          onChange={(e) => handleInputChange('firstName', e.target.value)}
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Last Name *</label>
                        <Input 
                          placeholder="Enter your last name"
                          value={formData.lastName}
                          onChange={(e) => handleInputChange('lastName', e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Email *</label>
                        <Input 
                          type="email" 
                          placeholder="Enter your email"
                          value={formData.email}
                          onChange={(e) => handleInputChange('email', e.target.value)}
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Phone</label>
                        <Input 
                          type="tel" 
                          placeholder="+234 800 000 0000"
                          value={formData.phone}
                          onChange={(e) => handleInputChange('phone', e.target.value)}
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2">Department</label>
                      <Select value={formData.department} onValueChange={(value) => handleInputChange('department', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select department" />
                        </SelectTrigger>
                        <SelectContent>
                          {departments.map((dept) => (
                            <SelectItem key={dept.value} value={dept.value}>
                              <div className="flex items-center gap-2">
                                <dept.icon className="w-4 h-4" />
                                {dept.label}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2">Subject *</label>
                      <Input 
                        placeholder="What's this about?"
                        value={formData.subject}
                        onChange={(e) => handleInputChange('subject', e.target.value)}
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2">Message *</label>
                      <Textarea 
                        placeholder="Tell us how we can help you..."
                        className="min-h-[120px]"
                        value={formData.message}
                        onChange={(e) => handleInputChange('message', e.target.value)}
                        required
                      />
                    </div>
                    
                    <Button type="submit" className="w-full h-12">
                      <Send className="mr-2 w-5 h-5" />
                      Send Message
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              
              {/* Office Locations */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-primary" />
                    Our Offices
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {offices.map((office, index) => (
                    <div key={index} className="border-b last:border-b-0 pb-4 last:pb-0">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold">{office.city}</h3>
                        {office.isHeadquarters && (
                          <Badge variant="secondary">HQ</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{office.address}</p>
                      <div className="space-y-1 text-sm">
                        <div className="flex items-center gap-2">
                          <Phone className="w-3 h-3" />
                          <button 
                            onClick={() => handlePhoneClick(office.phone)}
                            className="text-primary hover:underline cursor-pointer"
                          >
                            {office.phone}
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <Mail className="w-3 h-3" />
                          <button 
                            onClick={() => handleEmailClick(office.email)}
                            className="text-primary hover:underline cursor-pointer"
                          >
                            {office.email}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Business Hours */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-primary" />
                    Business Hours
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span>Monday - Friday</span>
                    <span className="font-medium">9:00 AM - 6:00 PM</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Saturday</span>
                    <span className="font-medium">10:00 AM - 4:00 PM</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Sunday</span>
                    <span className="font-medium">Closed</span>
                  </div>
                  <div className="pt-3 border-t">
                    <div className="flex items-center gap-2 text-sm text-green-600">
                      <CheckCircle className="w-4 h-4" />
                      24/7 Online Support Available
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Social Media */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="w-5 h-5 text-primary" />
                    Follow Us
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-3">
                    {socialLinks.map((social, index) => (
                      <Button 
                        key={index} 
                        variant="outline" 
                        size="sm" 
                        className="justify-start"
                        onClick={() => handleSocialClick(social.url, social.label)}
                      >
                        <social.icon className="w-4 h-4 mr-2" />
                        {social.label}
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>

            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Frequently Asked Questions</h2>
            <p className="text-xl text-muted-foreground">
              Quick answers to common questions
            </p>
          </div>
          
          <div className="max-w-3xl mx-auto space-y-4">
            {faqs.map((faq, index) => (
              <Card key={index} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-3 text-lg">{faq.question}</h3>
                  <p className="text-muted-foreground">{faq.answer}</p>
                </CardContent>
              </Card>
            ))}
          </div>
          
          <div className="text-center mt-8">
            <p className="text-muted-foreground mb-4">Can't find what you're looking for?</p>
            <Button variant="outline" onClick={handleViewAllFAQs}>
              View All FAQs
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Emergency Contact */}
      <section className="py-16 bg-gradient-to-r from-primary to-secondary">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
            Need Immediate Assistance?
          </h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            For urgent matters or emergency support, our team is available 24/7
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              variant="secondary" 
              className="min-w-[200px]"
              onClick={handleEmergencyHotline}
            >
              <Phone className="mr-2 w-5 h-5" />
              Emergency Hotline
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="min-w-[200px] border-white text-white hover:bg-white hover:text-primary"
              onClick={handleLiveChatSupport}
            >
              <MessageSquare className="mr-2 w-5 h-5" />
              Live Chat Support
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Contact;