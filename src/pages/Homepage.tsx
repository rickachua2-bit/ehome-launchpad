import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Home, 
  CreditCard, 
  Truck, 
  Wrench, 
  Zap, 
  Shield, 
  Search, 
  MapPin, 
  DollarSign,
  Star,
  CheckCircle,
  Bot,
  Lock,
  MessageCircle,
  Wallet,
  ArrowRight,
  Play
} from 'lucide-react';
import Footer from '@/components/Footer';
import heroImage from '@/assets/hero-real-estate.jpg';
import property1 from '@/assets/property-1.jpg';
import property2 from '@/assets/property-2.jpg';
import property3 from '@/assets/property-3.jpg';

const Homepage = () => {
  const [searchLocation, setSearchLocation] = useState('');
  const [priceRange, setPriceRange] = useState([100000, 1000000]);

  const coreModules = [
    {
      icon: Home,
      title: 'Property Marketplace',
      description: 'Browse, filter, favorites, 3D/VR tours',
      href: '/marketplace',
      color: 'text-primary'
    },
    {
      icon: CreditCard,
      title: 'Rent & Mortgage Payments',
      description: 'Payment gateway, auto reminders, mortgage calculator',
      href: '/payments',
      color: 'text-accent'
    },
    {
      icon: Truck,
      title: 'Logistics & Movers',
      description: 'Book movers, trucks, live tracking',
      href: '/movers',
      color: 'text-blue-600'
    },
    {
      icon: Wrench,
      title: 'Home Services & Furnishing',
      description: 'Furniture, appliances, handyman, reviews',
      href: '/services',
      color: 'text-purple-600'
    },
    {
      icon: Zap,
      title: 'Utilities & Bills',
      description: 'Electricity, water, internet payments',
      href: '/utilities',
      color: 'text-orange-600'
    },
    {
      icon: Shield,
      title: 'Insurance & Security',
      description: 'Buy/rent insurance, claims, CCTV marketplace',
      href: '/insurance',
      color: 'text-red-600'
    }
  ];

  const whyEhomes = [
    {
      icon: CheckCircle,
      title: 'Verified Listings',
      description: 'All properties verified by owners, agents, and developers'
    },
    {
      icon: Bot,
      title: 'AI Recommendations',
      description: 'Personalized property matching powered by AI'
    },
    {
      icon: Lock,
      title: 'Digital Escrow',
      description: 'Secure transactions with digital escrow protection'
    },
    {
      icon: MessageCircle,
      title: 'Chat & Video Call',
      description: 'Direct communication with agents and property owners'
    },
    {
      icon: Wallet,
      title: 'Wallet & Subscriptions',
      description: 'Quick payments and agent/vendor subscriptions'
    }
  ];

  const featuredProperties = [
    {
      id: 1,
      image: property1,
      price: '$750,000',
      title: 'Modern Family Home',
      location: 'Beverly Hills, CA',
      type: 'House',
      beds: 4,
      baths: 3,
      sqft: '2,500 sq ft'
    },
    {
      id: 2,
      image: property2,
      price: '$450,000',
      title: 'Downtown Luxury Apartment',
      location: 'Manhattan, NY',
      type: 'Apartment',
      beds: 2,
      baths: 2,
      sqft: '1,200 sq ft'
    },
    {
      id: 3,
      image: property3,
      price: '$1,200,000',
      title: 'Oceanview Villa',
      location: 'Malibu, CA',
      type: 'Villa',
      beds: 5,
      baths: 4,
      sqft: '3,800 sq ft'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b bg-card/95 backdrop-blur sticky top-0 z-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center space-x-2">
              <Home className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold text-primary">eHomes</span>
            </Link>
            
            <nav className="hidden md:flex items-center space-x-8">
              <Link to="/" className="text-foreground hover:text-primary transition-colors">Home</Link>
              <Link to="/marketplace" className="text-muted-foreground hover:text-primary transition-colors">Properties</Link>
              <Link to="/services" className="text-muted-foreground hover:text-primary transition-colors">Services</Link>
              <Link to="/utilities" className="text-muted-foreground hover:text-primary transition-colors">Utilities</Link>
              <Link to="/insurance" className="text-muted-foreground hover:text-primary transition-colors">Insurance</Link>
              <Link to="/contact" className="text-muted-foreground hover:text-primary transition-colors">Contact</Link>
            </nav>
            
            <div className="flex items-center space-x-4">
              <Link to="/login">
                <Button variant="ghost" className="text-muted-foreground hover:text-primary">
                  Login
                </Button>
              </Link>
              <Link to="/signup">
                <Button className="bg-primary hover:bg-primary/90">
                  Sign Up
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>
      {/* Hero Section */}
      <section 
        className="relative h-[600px] lg:h-[700px] flex items-center justify-center text-white"
        style={{
          backgroundImage: `linear-gradient(135deg, hsl(145 63% 49% / 0.9), hsl(210 29% 24% / 0.8)), url(${heroImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 animate-fade-in">
            Find Your Perfect Home
          </h1>
          <p className="text-xl sm:text-2xl mb-8 max-w-2xl mx-auto animate-slide-up">
            The most comprehensive real estate platform with everything you need
          </p>
          
          {/* Search Bar */}
          <div className="max-w-4xl mx-auto bg-white/95 backdrop-blur-sm rounded-2xl p-6 shadow-large animate-slide-up">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-foreground mb-2">Location</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-5 w-5" />
                  <Input
                    type="text"
                    placeholder="City, neighborhood, or ZIP"
                    value={searchLocation}
                    onChange={(e) => setSearchLocation(e.target.value)}
                    className="pl-10 h-12"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Price Range</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-5 w-5" />
                  <Input
                    type="text"
                    placeholder="$100k - $1M+"
                    className="pl-10 h-12"
                  />
                </div>
              </div>
              
              <Button className="btn-hero h-12">
                <Search className="w-5 h-5 mr-2" />
                Search
              </Button>
            </div>
            
            <div className="flex flex-wrap gap-4 mt-6 justify-center">
              <Button className="btn-hero">
                Find Your Home
              </Button>
              <Button variant="outline" className="btn-outline-primary h-12 px-8">
                List Your Property
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Core Modules */}
      <section className="section-padding bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              Everything You Need in One App
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              From finding your home to managing utilities - eHomes covers every aspect of real estate
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {coreModules.map((module, index) => (
              <Link key={index} to={module.href}>
                <Card className="card-elevated group cursor-pointer">
                  <CardHeader className="text-center pb-4">
                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 ${module.color} bg-current/10`}>
                      <module.icon className={`w-8 h-8 ${module.color}`} />
                    </div>
                    <CardTitle className="text-xl group-hover:text-primary transition-colors">
                      {module.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-center text-base">
                      {module.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why eHomes */}
      <section className="section-padding">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              Why Choose eHomes?
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              We're revolutionizing real estate with cutting-edge technology and trusted partnerships
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            {whyEhomes.slice(0, 3).map((feature, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {whyEhomes.slice(3).map((feature, index) => (
              <div key={index} className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center flex-shrink-0">
                  <feature.icon className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="section-padding bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-3xl lg:text-4xl font-bold mb-4">
                Featured Properties
              </h2>
              <p className="text-xl text-muted-foreground">
                Handpicked premium properties from verified sellers
              </p>
            </div>
            <Button variant="outline" className="hidden md:flex">
              View All Properties
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredProperties.map((property) => (
              <Card key={property.id} className="card-property group cursor-pointer">
                <div className="relative h-48 overflow-hidden">
                  <img 
                    src={property.image} 
                    alt={property.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <Badge className="absolute top-4 left-4 bg-primary text-primary-foreground">
                    {property.type}
                  </Badge>
                  <div className="absolute bottom-4 left-4 text-white">
                    <p className="text-2xl font-bold">{property.price}</p>
                  </div>
                </div>
                <CardContent className="p-6">
                  <h3 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
                    {property.title}
                  </h3>
                  <p className="text-muted-foreground mb-4 flex items-center">
                    <MapPin className="w-4 h-4 mr-1" />
                    {property.location}
                  </p>
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>{property.beds} beds</span>
                    <span>{property.baths} baths</span>
                    <span>{property.sqft}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Trust & Revenue Section */}
      <section className="section-padding">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-primary to-accent rounded-3xl p-8 lg:p-12 text-center text-white">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              Safe, Verified, and Smart Real Estate for Everyone
            </h2>
            <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
              Trusted by thousands of buyers, sellers, and agents nationwide
            </p>
            <div className="flex flex-wrap justify-center items-center gap-8 mb-8">
              <div className="text-center">
                <p className="text-3xl font-bold">50K+</p>
                <p className="opacity-90">Properties Listed</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold">15K+</p>
                <p className="opacity-90">Happy Customers</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold">500+</p>
                <p className="opacity-90">Partner Agents</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section-padding bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">
            Start Your Journey to Your Next Home Today
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands of satisfied customers who found their perfect home with eHomes
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button className="btn-hero">
              Browse Properties
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <Button variant="outline" className="btn-outline-primary h-12 px-8">
              List Your Property
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Homepage;