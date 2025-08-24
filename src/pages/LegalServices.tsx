import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Scale, 
  FileText, 
  Shield, 
  CheckCircle,
  AlertTriangle,
  Users,
  Clock,
  Award,
  ArrowRight,
  Search,
  Lock,
  Eye
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const LegalServices = () => {
  const verificationTiers = [
    {
      title: 'Basic Verification',
      price: '₦25,000',
      duration: '3-5 business days',
      features: [
        'Property title verification',
        'Land ownership confirmation',
        'Basic fraud check',
        'Government registry search',
        'Digital certificate'
      ],
      popular: false
    },
    {
      title: 'Standard Verification',
      price: '₦50,000',
      duration: '5-7 business days',
      features: [
        'Everything in Basic',
        'Survey plan verification',
        'Planning permit check',
        'Encumbrance certificate',
        'Site inspection report',
        'Legal compliance review'
      ],
      popular: true
    },
    {
      title: 'Premium Verification',
      price: '₦100,000',
      duration: '7-10 business days',
      features: [
        'Everything in Standard',
        'Environmental impact assessment',
        'Structural integrity check',
        'Market valuation report',
        'Investment risk analysis',
        'Insurance recommendations',
        '12-month guarantee'
      ],
      popular: false
    }
  ];

  const documentServices = [
    {
      icon: FileText,
      title: 'Property Deeds',
      description: 'Certificate of Occupancy, Deed of Assignment',
      price: 'From ₦15,000'
    },
    {
      icon: Users,
      title: 'Tenancy Agreements',
      description: 'Residential and commercial lease agreements',
      price: 'From ₦8,000'
    },
    {
      icon: Scale,
      title: 'Purchase Agreements',
      description: 'Property sale and purchase contracts',
      price: 'From ₦12,000'
    },
    {
      icon: Shield,
      title: 'Power of Attorney',
      description: 'Legal authorization documents',
      price: 'From ₦10,000'
    }
  ];

  const fraudProtectionFeatures = [
    {
      icon: Eye,
      title: 'Due Diligence Investigation',
      description: 'Comprehensive background checks on properties and sellers'
    },
    {
      icon: Lock,
      title: 'Escrow Protection',
      description: 'Funds held securely until all verifications are complete'
    },
    {
      icon: Award,
      title: 'Legal Guarantee',
      description: 'Full legal backing and compensation for verified fraud cases'
    }
  ];

  const whyChooseUs = [
    {
      icon: Users,
      title: 'Licensed Lawyers',
      description: 'All services handled by qualified legal practitioners'
    },
    {
      icon: Clock,
      title: 'Fast Turnaround',
      description: 'Quick processing with regular status updates'
    },
    {
      icon: Shield,
      title: 'Fraud Protection',
      description: 'Comprehensive protection against property fraud'
    },
    {
      icon: CheckCircle,
      title: '99% Success Rate',
      description: 'Proven track record of successful verifications'
    }
  ];

  return (
    <div className="min-h-screen">
      <title>Legal Services - Property Verification & Document Preparation | eHomes</title>
      <meta name="description" content="Professional legal services for property verification, document preparation, and fraud protection. Licensed lawyers with fraud guarantee." />
      
      <Header />
      
      {/* Hero Section */}
      <section className="relative pt-20 pb-16 bg-gradient-to-br from-purple-600/20 via-background to-blue-600/10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <Badge className="mb-6 bg-purple-600/20 text-purple-700">
              <Scale className="w-4 h-4 mr-2" />
              Licensed Legal Practitioners
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 animate-fade-in">
              Legal Services & Fraud Protection
            </h1>
            <p className="text-xl lg:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto">
              Professional document verification, legal drafting, and comprehensive fraud protection for all your property transactions
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/legal-services/verification">
                <Button className="btn-hero bg-purple-600 hover:bg-purple-700">
                  <Shield className="w-5 h-5 mr-2" />
                  Verify Property Now
                </Button>
              </Link>
              <Link to="/legal-services/documents">
                <Button variant="outline" className="border-2 border-purple-600 text-purple-600 hover:bg-purple-600 hover:text-white">
                  <FileText className="w-5 h-5 mr-2" />
                  Prepare Documents
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Document Verification Tiers */}
      <section className="section-padding">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">
              Document Verification Tiers
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Choose the level of verification that matches your needs and budget
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {verificationTiers.map((tier, index) => (
              <Card key={index} className={`card-property relative h-full ${tier.popular ? 'ring-2 ring-primary' : ''}`}>
                {tier.popular && (
                  <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary">
                    Most Popular
                  </Badge>
                )}
                <CardHeader className="text-center">
                  <CardTitle className="text-2xl">{tier.title}</CardTitle>
                  <div className="text-3xl font-bold text-primary">{tier.price}</div>
                  <CardDescription>{tier.duration}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-3">
                    {tier.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start text-sm">
                        <CheckCircle className="w-4 h-4 text-primary mr-2 flex-shrink-0 mt-0.5" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button className={`w-full ${tier.popular ? 'bg-primary' : ''}`}>
                    Choose {tier.title}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Document Preparation Services */}
      <section className="section-padding bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">
              Document Preparation Services
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Professional legal document drafting and preparation by licensed lawyers
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {documentServices.map((service, index) => (
              <Card key={index} className="card-property group cursor-pointer h-full">
                <CardHeader className="text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-purple-500/10 to-blue-500/20 flex items-center justify-center group-hover:from-purple-500/20 group-hover:to-blue-500/30 transition-all duration-300">
                    <service.icon className="w-8 h-8 text-purple-600" />
                  </div>
                  <CardTitle className="text-lg group-hover:text-primary transition-colors">
                    {service.title}
                  </CardTitle>
                  <CardDescription>{service.description}</CardDescription>
                </CardHeader>
                <CardContent className="text-center">
                  <div className="text-lg font-bold text-primary mb-4">{service.price}</div>
                  <Button className="w-full group-hover:bg-primary group-hover:text-white transition-all">
                    Order Document
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Fraud Protection Features */}
      <section className="section-padding">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">
              Fraud Protection Guarantee
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Comprehensive protection against property fraud with legal backing
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {fraudProtectionFeatures.map((feature, index) => (
              <div key={index} className="text-center">
                <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-red-500/10 to-orange-500/20 flex items-center justify-center">
                  <feature.icon className="w-10 h-10 text-red-600" />
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
          
          <div className="text-center mt-12">
            <div className="bg-gradient-to-r from-red-500/5 to-orange-500/5 rounded-2xl p-8">
              <div className="flex items-center justify-center mb-4">
                <AlertTriangle className="w-8 h-8 text-red-600 mr-3" />
                <h3 className="text-2xl font-bold">100% Fraud Protection</h3>
              </div>
              <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                If fraud is detected after our verification process, we provide full legal support and compensation coverage up to ₦50 million
              </p>
              <Link to="/legal-services/fraud-protection">
                <Button className="bg-red-600 hover:bg-red-700">
                  Learn More About Protection
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="section-padding bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">
              Why Choose eHomes Legal Services?
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {whyChooseUs.map((reason, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                  <reason.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-lg font-bold mb-2">{reason.title}</h3>
                <p className="text-muted-foreground text-sm">{reason.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default LegalServices;