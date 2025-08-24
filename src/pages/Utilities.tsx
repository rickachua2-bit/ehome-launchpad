import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Zap, 
  Smartphone, 
  Tv, 
  Wifi, 
  Gamepad2,
  CreditCard,
  CheckCircle,
  ArrowRight,
  Shield,
  Clock,
  Star,
  Users
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const Utilities = () => {
  const utilityServices = [
    {
      icon: Zap,
      title: 'Electricity Bills',
      description: 'Pay NEPA/Electricity bills instantly',
      providers: ['AEDC', 'EKEDC', 'IBEDC', 'KEDCO'],
      color: 'yellow-500',
      href: '/utilities/electricity'
    },
    {
      icon: Smartphone,
      title: 'Airtime & Data',
      description: 'Top up airtime and buy data bundles',
      providers: ['MTN', 'Glo', 'Airtel', '9Mobile'],
      color: 'blue-500',
      href: '/utilities/airtime'
    },
    {
      icon: Tv,
      title: 'TV Subscriptions',
      description: 'Renew cable and satellite TV subscriptions',
      providers: ['DSTV', 'GOTv', 'StarTimes', 'MyTV'],
      color: 'purple-500',
      href: '/utilities/tv'
    },
    {
      icon: Wifi,
      title: 'Internet Services',
      description: 'Pay for broadband and fiber internet',
      providers: ['Spectranet', 'Swift', 'Smile', 'InterC'],
      color: 'green-500',
      href: '/utilities/internet'
    },
    {
      icon: Gamepad2,
      title: 'Betting Top-ups',
      description: 'Fund betting accounts securely',
      providers: ['Bet9ja', 'SportyBet', 'NairaBet', 'BetKing'],
      color: 'red-500',
      href: '/utilities/betting'
    }
  ];

  const processSteps = [
    {
      icon: CreditCard,
      title: 'Select Service',
      description: 'Choose from electricity, airtime, TV, internet, or betting'
    },
    {
      icon: Shield,
      title: 'Pay Securely',
      description: 'Use eHomes Wallet or card for secure transactions'
    },
    {
      icon: CheckCircle,
      title: 'Get Instant Value',
      description: 'Receive confirmation and instant service activation'
    }
  ];

  const partnerLogos = [
    { name: 'DSTV', logo: '📺' },
    { name: 'MTN', logo: '📱' },
    { name: 'AEDC', logo: '⚡' },
    { name: 'Bet9ja', logo: '🎯' },
    { name: 'Spectranet', logo: '🌐' },
    { name: 'GOTv', logo: '📺' }
  ];

  const benefits = [
    {
      icon: Clock,
      title: 'Instant Processing',
      description: '99.9% success rate with immediate confirmation'
    },
    {
      icon: Shield,
      title: 'Secure Payments',
      description: 'Bank-grade security for all transactions'
    },
    {
      icon: Star,
      title: 'Best Rates',
      description: 'Competitive prices with no hidden charges'
    },
    {
      icon: Users,
      title: '24/7 Support',
      description: 'Round-the-clock customer assistance'
    }
  ];

  return (
    <div className="min-h-screen">
      <title>Pay Bills & Utilities - Electricity, Airtime, TV | eHomes Nigeria</title>
      <meta name="description" content="Pay electricity bills, buy airtime, renew TV subscriptions, and fund betting accounts. Secure, instant utility payments in Nigeria." />
      
      <Header />
      
      {/* Hero Section */}
      <section className="relative pt-20 pb-16 bg-gradient-to-br from-accent/20 via-background to-primary/10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <Badge className="mb-6 bg-accent/20 text-accent-foreground">
              <Zap className="w-4 h-4 mr-2" />
              All Bills in One Place
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 animate-fade-in">
              Pay All Your Bills & Utilities
            </h1>
            <p className="text-xl lg:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto">
              Electricity, Airtime, Internet, TV Subscriptions & Betting Top-ups — Pay securely and get instant value
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/utilities/electricity">
                <Button className="btn-hero">
                  <Zap className="w-5 h-5 mr-2" />
                  Pay Electricity Bill
                </Button>
              </Link>
              <Link to="/utilities/airtime">
                <Button variant="outline" className="btn-outline-primary">
                  <Smartphone className="w-5 h-5 mr-2" />
                  Buy Airtime & Data
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Utility Services */}
      <section className="section-padding">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">
              Supported Services
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Pay for all your essential services through our secure platform
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {utilityServices.map((service, index) => (
              <Card key={index} className="card-property group cursor-pointer h-full">
                <CardHeader className="text-center">
                  <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-${service.color}/10 to-${service.color}/20 flex items-center justify-center group-hover:from-${service.color}/20 group-hover:to-${service.color}/30 transition-all duration-300`}>
                    <service.icon className={`w-8 h-8 text-${service.color}`} />
                  </div>
                  <CardTitle className="text-xl group-hover:text-primary transition-colors">
                    {service.title}
                  </CardTitle>
                  <CardDescription>{service.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-medium text-sm mb-2">Supported Providers:</h4>
                    <div className="flex flex-wrap gap-2">
                      {service.providers.map((provider, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {provider}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <Link to={service.href} className="block">
                    <Button className="w-full group-hover:bg-primary group-hover:text-white transition-all">
                      Pay {service.title}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Partner Logos */}
      <section className="section-padding bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="text-2xl font-bold mb-4">Trusted Partners</h3>
            <p className="text-muted-foreground">
              We work with leading service providers across Nigeria
            </p>
          </div>
          
          <div className="grid grid-cols-3 md:grid-cols-6 gap-8 items-center">
            {partnerLogos.map((partner, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl mb-2">{partner.logo}</div>
                <p className="text-sm font-medium text-muted-foreground">{partner.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section-padding">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">
              Simple Process
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Select Service → Pay Securely → Get Instant Value
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {processSteps.map((step, index) => (
              <div key={index} className="text-center">
                <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-xl">
                  {index + 1}
                </div>
                <div className="mb-4">
                  <step.icon className="w-8 h-8 text-primary mx-auto" />
                </div>
                <h3 className="text-xl font-bold mb-3">{step.title}</h3>
                <p className="text-muted-foreground">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="section-padding bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">
              Why Choose eHomes Utilities?
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((benefit, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                  <benefit.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-lg font-bold mb-2">{benefit.title}</h3>
                <p className="text-muted-foreground text-sm">{benefit.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Utilities;