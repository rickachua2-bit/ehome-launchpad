import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { 
  Scale, 
  FileText, 
  Shield, 
  CheckCircle,
  AlertCircle,
  Users,
  Clock,
  Award,
  ArrowRight,
  Search,
  Lock,
  Eye,
  Stamp,
  FileCheck,
  HelpCircle
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useCustomAuth } from '@/hooks/useCustomAuth';

const LegalServices = () => {
  const navigate = useNavigate();
  const { user } = useCustomAuth();

  const documentVerificationOptions = [
    {
      title: 'Single Document',
      price: '₦25,000',
      description: 'Perfect for verifying one property title, C of O, deed, or agreement',
      features: [
        'Property title verification',
        'Legal authenticity check',
        'Government registry search',
        '3-5 business days turnaround',
        'Digital verification certificate'
      ],
      icon: FileCheck,
      popular: false
    },
    {
      title: 'Multiple Documents (up to 3)',
      price: '₦50,000',
      description: 'Comprehensive verification for multiple property documents',
      features: [
        'Up to 3 documents verified',
        'Cross-reference validation',
        'Fraud protection analysis',
        '5-7 business days turnaround',
        'Detailed verification report',
        'Priority support'
      ],
      icon: FileText,
      popular: true
    },
    {
      title: 'More than 3 Documents',
      price: 'Custom Quote',
      description: 'Tailored pricing for bulk document verification needs',
      features: [
        'Unlimited documents',
        'Volume discount pricing',
        'Dedicated legal reviewer',
        'Flexible turnaround time',
        'Comprehensive audit report',
        'Account manager support'
      ],
      icon: Scale,
      popular: false
    }
  ];

  const documentPreparationOptions = [
    {
      title: 'Single Document',
      price: '3% + ₦25,000',
      description: 'Professional drafting of one legal document with full legal backing',
      features: [
        'Tenancy agreements',
        'Deed of assignment',
        'Power of attorney',
        '3% of document value + ₦25,000 base fee',
        'Legal review included',
        'Sealed and stamped',
        '1-2 business days'
      ],
      icon: Stamp,
      popular: false
    },
    {
      title: 'Multiple Documents (up to 3)',
      price: '3% + ₦50,000',
      description: 'Complete document package for complex property transactions',
      features: [
        'Up to 3 legal documents',
        '3% of document value + ₦50,000 base fee',
        'Inter-document consistency check',
        'Legal compliance review',
        'All documents sealed & stamped',
        'Priority processing',
        '2-3 business days'
      ],
      icon: FileText,
      popular: true
    },
    {
      title: 'More than 3 Documents',
      price: 'Custom Quote',
      description: 'Enterprise-level document preparation for large-scale projects',
      features: [
        'Unlimited document drafting',
        'Bulk pricing advantage',
        'Dedicated legal team',
        'Custom templates creation',
        'Ongoing legal support',
        'Flexible delivery schedule'
      ],
      icon: Users,
      popular: false
    }
  ];

  const faqData = [
    {
      question: "How long does verification take?",
      answer: "Single documents typically take 3-5 business days, while multiple documents take 5-7 business days. We provide regular updates throughout the process and can expedite urgent requests for an additional fee."
    },
    {
      question: "Who prepares the documents?",
      answer: "All documents are prepared by licensed legal practitioners with extensive experience in Nigerian property law. Our legal partners are registered with the Nigerian Bar Association and specialize in real estate transactions."
    },
    {
      question: "Are documents legally binding?",
      answer: "Yes, all prepared documents are legally binding and enforceable in Nigerian courts. They are properly sealed, stamped, and notarized according to Nigerian legal requirements."
    },
    {
      question: "What if issues are found during verification?",
      answer: "If our verification process uncovers any issues, we provide a detailed report with recommended actions. We also offer legal consultation to help resolve any problems before you proceed with your transaction."
    },
    {
      question: "Do you offer refunds if documents are rejected?",
      answer: "We stand behind our work with a satisfaction guarantee. If your properly prepared documents are rejected due to our error, we will re-draft them at no cost or provide a full refund."
    },
    {
      question: "Can I track the progress of my request?",
      answer: "Yes! Once you sign up and submit your request, you can track progress in real-time through your eHomes dashboard. You'll receive notifications at each stage of the process."
    }
  ];

  const handleGetStarted = () => {
    if (user) {
      // User is logged in, redirect to legal services in dashboard
      navigate('/dashboard/user/legal');
    } else {
      // User not logged in, redirect to auth page
      navigate('/auth');
    }
  };

  const trustFeatures = [
    {
      icon: Users,
      title: 'Licensed Legal Practitioners',
      description: 'All services handled by qualified lawyers registered with the Nigerian Bar Association'
    },
    {
      icon: Clock,
      title: 'Fast & Reliable',
      description: 'Quick turnaround times with regular status updates throughout the process'
    },
    {
      icon: Shield,
      title: 'Full Legal Protection',
      description: 'All documents backed by legal guarantee and professional indemnity insurance'
    },
    {
      icon: Award,
      title: '99% Success Rate',
      description: 'Proven track record with thousands of successful document verifications and preparations'
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="relative pt-20 pb-16 bg-gradient-to-br from-emerald-50 via-background to-emerald-50/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <Badge className="mb-6 bg-emerald-100 text-emerald-700 border-emerald-200">
              <Scale className="w-4 h-4 mr-2" />
              Licensed Legal Partners
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 text-foreground">
              Protect Your Real Estate Investments with 
              <span className="text-emerald-600"> Legal Assurance</span>
            </h1>
            <p className="text-xl lg:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto">
              From document verification to full agreement preparation, eHomes ensures you buy, rent, and own with confidence.
            </p>
            
            <Button 
              onClick={handleGetStarted}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-lg px-8 py-4 h-auto"
            >
              Get started with legal services
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* Document Verification Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 rounded-full mb-6">
              <FileCheck className="w-8 h-8 text-emerald-600" />
            </div>
            <h2 className="text-4xl font-bold mb-6 text-foreground">
              Document Verification
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Verify your property titles, C of O, deeds, or agreements through our legal partners before you commit.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {documentVerificationOptions.map((option, index) => (
              <Card key={index} className={`relative h-full border-2 transition-all duration-300 hover:shadow-lg ${
                option.popular 
                  ? 'border-emerald-200 bg-emerald-50/30' 
                  : 'border-gray-200 hover:border-emerald-200'
              }`}>
                {option.popular && (
                  <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-emerald-600 text-white">
                    Most Popular
                  </Badge>
                )}
                <CardHeader className="text-center pb-4">
                  <div className="w-12 h-12 mx-auto mb-4 bg-emerald-100 rounded-full flex items-center justify-center">
                    <option.icon className="w-6 h-6 text-emerald-600" />
                  </div>
                  <CardTitle className="text-xl mb-2">{option.title}</CardTitle>
                  <div className="text-3xl font-bold text-emerald-600 mb-2">{option.price}</div>
                  <CardDescription className="text-sm">{option.description}</CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <ul className="space-y-3 mb-6">
                    {option.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start text-sm">
                        <CheckCircle className="w-4 h-4 text-emerald-600 mr-2 flex-shrink-0 mt-0.5" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button 
                    onClick={handleGetStarted}
                    className={`w-full ${
                      option.popular 
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
                        : 'border-emerald-600 text-emerald-600 hover:bg-emerald-600 hover:text-white'
                    }`}
                    variant={option.popular ? 'default' : 'outline'}
                  >
                    Choose {option.title}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Document Preparation Section */}
      <section className="py-16 bg-emerald-50/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 rounded-full mb-6">
              <Stamp className="w-8 h-8 text-emerald-600" />
            </div>
            <h2 className="text-4xl font-bold mb-6 text-foreground">
              Document Preparation
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Our legal experts draft tenancy agreements, deeds of assignment, power of attorney, and more — sealed and stamped for full legal protection.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {documentPreparationOptions.map((option, index) => (
              <Card key={index} className={`relative h-full border-2 transition-all duration-300 hover:shadow-lg ${
                option.popular 
                  ? 'border-emerald-200 bg-white' 
                  : 'border-gray-200 hover:border-emerald-200 bg-white'
              }`}>
                {option.popular && (
                  <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-emerald-600 text-white">
                    Most Popular
                  </Badge>
                )}
                <CardHeader className="text-center pb-4">
                  <div className="w-12 h-12 mx-auto mb-4 bg-emerald-100 rounded-full flex items-center justify-center">
                    <option.icon className="w-6 h-6 text-emerald-600" />
                  </div>
                  <CardTitle className="text-xl mb-2">{option.title}</CardTitle>
                  <div className="text-3xl font-bold text-emerald-600 mb-2">{option.price}</div>
                  <CardDescription className="text-sm">{option.description}</CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <ul className="space-y-3 mb-6">
                    {option.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start text-sm">
                        <CheckCircle className="w-4 h-4 text-emerald-600 mr-2 flex-shrink-0 mt-0.5" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button 
                    onClick={handleGetStarted}
                    className={`w-full ${
                      option.popular 
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
                        : 'border-emerald-600 text-emerald-600 hover:bg-emerald-600 hover:text-white'
                    }`}
                    variant={option.popular ? 'default' : 'outline'}
                  >
                    Choose {option.title}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-6 text-foreground">
              Why Choose eHomes Legal Services?
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Trusted by thousands of property buyers, sellers, and renters across Nigeria
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {trustFeatures.map((feature, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-emerald-100 rounded-full flex items-center justify-center">
                  <feature.icon className="w-8 h-8 text-emerald-600" />
                </div>
                <h3 className="text-lg font-bold mb-2 text-foreground">{feature.title}</h3>
                <p className="text-muted-foreground text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 bg-emerald-50/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 rounded-full mb-6">
                <HelpCircle className="w-8 h-8 text-emerald-600" />
              </div>
              <h2 className="text-4xl font-bold mb-6 text-foreground">
                Frequently Asked Questions
              </h2>
              <p className="text-xl text-muted-foreground">
                Everything you need to know about our legal services
              </p>
            </div>
            
            <Accordion type="single" collapsible className="w-full">
              {faqData.map((faq, index) => (
                <AccordionItem key={index} value={`item-${index}`} className="bg-white rounded-lg mb-4">
                  <AccordionTrigger className="px-6 py-4 hover:no-underline">
                    <span className="text-left font-semibold text-foreground">{faq.question}</span>
                  </AccordionTrigger>
                  <AccordionContent className="px-6 pb-4">
                    <p className="text-muted-foreground">{faq.answer}</p>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-emerald-600">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-4xl font-bold mb-6 text-white">
              Ready to Protect Your Investment?
            </h2>
            <p className="text-xl text-emerald-100 mb-8 max-w-2xl mx-auto">
              Join thousands of Nigerians who trust eHomes for their legal document needs. 
              Get started today and secure your property transactions.
            </p>
            <Button 
              onClick={handleGetStarted}
              className="bg-white text-emerald-600 hover:bg-emerald-50 text-lg px-8 py-4 h-auto"
            >
              {user ? 'Access Legal Services' : 'Sign Up & Get Started'}
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default LegalServices;