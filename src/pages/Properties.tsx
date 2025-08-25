import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Home, 
  Building, 
  MapPin, 
  CheckCircle,
  ArrowRight,
  Search,
  Shield,
  Calendar,
  Wallet,
  Key,
  Star,
  TrendingUp
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { FeaturedSection } from '@/components/FeaturedSection';
import propertyImage from '@/assets/property-1.jpg';

const Properties = () => {
  const propertyCategories = [
    {
      icon: Home,
      title: 'For Rent',
      description: 'Find your perfect rental home',
      features: ['Verified listings', 'Instant booking', 'Secure payments'],
      href: '/dashboard/user/properties/rent',
      color: 'primary'
    },
    {
      icon: Building,
      title: 'For Sale',
      description: 'Buy your dream property',
      features: ['Property verification', 'Legal documentation', 'Escrow protection'],
      href: '/dashboard/user/properties/buy',
      color: 'accent'
    },
    {
      icon: Key,
      title: 'Rent-to-Own',
      description: 'Gradual ownership with equity buildup',
      features: ['Monthly payments', 'Equity building', 'Ownership transfer'],
      href: '/dashboard/user/properties/rent-to-own',
      color: 'blue-600'
    },
    {
      icon: TrendingUp,
      title: 'Pay-to-Own',
      description: 'Structured payment plans',
      features: ['Flexible payments', 'No interest charges', 'Direct ownership'],
      href: '/dashboard/user/properties/pay-to-own',
      color: 'green-600'
    },
    {
      icon: Calendar,
      title: 'Service Apartments',
      description: 'Short-term luxury stays',
      features: ['Daily/weekly rates', 'Hotel-like amenities', 'Flexible booking'],
      href: '/dashboard/user/properties/service-apartment',
      color: 'purple-600'
    }
  ];

  const inspectionFeatures = [
    {
      icon: Shield,
      title: 'Professional Inspection',
      description: 'Certified agents inspect properties before viewing'
    },
    {
      icon: Wallet,
      title: 'Escrow Protection',
      description: 'Inspection fees held in escrow until completion'
    },
    {
      icon: CheckCircle,
      title: 'Verification Report',
      description: 'Detailed property condition and authenticity report'
    }
  ];

  return (
    <div className="min-h-screen">
      <title>Properties - Rent, Buy, Rent-to-Own | eHomes Nigeria</title>
      <meta name="description" content="Find verified properties for rent, sale, rent-to-own, and pay-to-own in Nigeria. Professional inspection services with escrow protection." />
      
      <Header />
      
      {/* Hero Section */}
      <section 
        className="relative min-h-[70vh] flex items-center justify-center text-white overflow-hidden"
        style={{
          backgroundImage: `linear-gradient(135deg, hsl(145 63% 49% / 0.9), hsl(210 29% 24% / 0.8)), url(${propertyImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="max-w-4xl mx-auto">
            <Badge className="mb-6 bg-white/20 text-white border-white/30">
              <Home className="w-4 h-4 mr-2" />
              50,000+ Verified Properties
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 animate-fade-in">
              Find Your Perfect Property in Nigeria
            </h1>
            <p className="text-xl lg:text-2xl mb-8 max-w-3xl mx-auto opacity-95">
              From rental homes to ownership plans, discover verified properties with professional inspection services and escrow protection
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link to="/dashboard/user/properties">
              <Button className="btn-hero">
                <Search className="w-5 h-5 mr-2" />
                Browse Properties
              </Button>
            </Link>
              <Link to="/agent-signup">
                <Button variant="outline" className="border-2 border-white text-white hover:bg-white hover:text-primary">
                  List Property
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Property Categories */}
      <section className="section-padding">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">
              Property Categories
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Choose the property solution that fits your needs and budget
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {propertyCategories.map((category, index) => (
              <Card key={index} className="card-property group cursor-pointer h-full">
                <CardHeader className="text-center">
                  <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-${category.color}/10 to-${category.color}/20 flex items-center justify-center group-hover:from-${category.color}/20 group-hover:to-${category.color}/30 transition-all duration-300`}>
                    <category.icon className={`w-8 h-8 text-${category.color}`} />
                  </div>
                  <CardTitle className="text-xl group-hover:text-primary transition-colors">
                    {category.title}
                  </CardTitle>
                  <CardDescription>{category.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-2">
                    {category.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center text-sm">
                        <CheckCircle className="w-4 h-4 text-primary mr-2 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Link to={category.href} className="block">
                    <Button className="w-full group-hover:bg-primary group-hover:text-white transition-all">
                      Explore {category.title}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Inspection Services */}
      <section className="section-padding bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">
              Professional Inspection Services
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Book certified property inspections with escrow-protected fees and detailed verification reports
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {inspectionFeatures.map((feature, index) => (
              <div key={index} className="text-center">
                <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                  <feature.icon className="w-10 h-10 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
          
          <div className="text-center">
            <Link to="/inspections">
              <Button className="btn-hero">
                Book Inspection Service
                <Calendar className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <FeaturedSection />

      {/* Google Maps Integration */}
      <section className="section-padding">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-primary/5 to-accent/5 rounded-2xl p-8 text-center">
            <div className="flex items-center justify-center mb-4">
              <MapPin className="w-8 h-8 text-primary mr-3" />
              <h3 className="text-2xl font-bold">Find Properties Near You</h3>
            </div>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Use our integrated Google Maps search to find properties in your preferred locations across Nigeria
            </p>
            <Link to="/marketplace/properties">
              <Button className="btn-hero">
                <Search className="w-5 h-5 mr-2" />
                Search with Maps
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Properties;