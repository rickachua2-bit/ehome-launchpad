import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Wrench, 
  Sofa, 
  Star, 
  Hammer, 
  Zap,
  Paintbrush,
  Droplets,
  Shield,
  Truck,
  Users,
  Clock,
  CheckCircle,
  Search,
  Filter,
  ArrowRight,
  Phone,
  Calendar,
  MapPin,
  Award,
  TrendingUp,
  Building2
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const Services = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('all');
  const [location, setLocation] = useState('all');

  const serviceCategories = [
    {
      id: 'furniture',
      name: 'Furniture & Furnishing',
      icon: Sofa,
      description: 'Complete home furniture solutions from beds to dining sets',
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      count: 150
    },
    {
      id: 'appliances',
      name: 'Home Appliances',
      icon: Zap,
      description: 'Quality appliances with installation and warranty',
      color: 'text-accent',
      bgColor: 'bg-accent/10',
      count: 85
    },
    {
      id: 'handyman',
      name: 'Handyman Services',
      icon: Hammer,
      description: 'Professional repairs, installations, and maintenance',
      color: 'text-warning',
      bgColor: 'bg-warning/10',
      count: 200
    },
    {
      id: 'electrical',
      name: 'Electrical Services',
      icon: Zap,
      description: 'Licensed electricians for all electrical needs',
      color: 'text-info',
      bgColor: 'bg-info/10',
      count: 75
    },
    {
      id: 'plumbing',
      name: 'Plumbing Services',
      icon: Droplets,
      description: 'Expert plumbers for installations and repairs',
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      count: 90
    },
    {
      id: 'painting',
      name: 'Painting & Decoration',
      icon: Paintbrush,
      description: 'Interior and exterior painting by professionals',
      color: 'text-accent',
      bgColor: 'bg-accent/10',
      count: 65
    },
    {
      id: 'cleaning',
      name: 'Cleaning Services',
      icon: Shield,
      description: 'Deep cleaning and regular maintenance services',
      color: 'text-success',
      bgColor: 'bg-success/10',
      count: 120
    },
    {
      id: 'moving',
      name: 'Moving & Logistics',
      icon: Truck,
      description: 'Professional moving and delivery services',
      color: 'text-warning',
      bgColor: 'bg-warning/10',
      count: 45
    }
  ];

  const featuredServices = [
    {
      id: 1,
      name: 'Premium Sofa Set Installation',
      provider: 'Comfort Home Solutions',
      rating: 4.9,
      reviews: 156,
      price: '₦25,000',
      duration: '2-3 hours',
      isVerified: true,
      category: 'furniture',
      image: '/api/placeholder/300/200'
    },
    {
      id: 2,
      name: 'Complete Kitchen Plumbing',
      provider: 'AquaFix Professionals',
      rating: 4.8,
      reviews: 203,
      price: '₦45,000',
      duration: '4-6 hours',
      isVerified: true,
      category: 'plumbing',
      image: '/api/placeholder/300/200'
    },
    {
      id: 3,
      name: 'House Painting (3 Bedroom)',
      provider: 'ColorCraft Painters',
      rating: 4.7,
      reviews: 89,
      price: '₦180,000',
      duration: '3-5 days',
      isVerified: true,
      category: 'painting',
      image: '/api/placeholder/300/200'
    }
  ];

  const whyChooseUs = [
    {
      icon: CheckCircle,
      title: 'Verified Professionals',
      description: 'All service providers are background-checked and verified'
    },
    {
      icon: Star,
      title: 'Quality Guarantee',
      description: '100% satisfaction guarantee on all services with warranty'
    },
    {
      icon: Clock,
      title: 'Quick Response',
      description: 'Same-day booking available for most services'
    },
    {
      icon: Shield,
      title: 'Secure Payments',
      description: 'Safe and secure payments through eHomes wallet'
    }
  ];

  const stats = [
    { label: 'Happy Customers', value: '15,000+', icon: Users },
    { label: 'Service Providers', value: '500+', icon: Award },
    { label: 'Services Completed', value: '25,000+', icon: TrendingUp },
    { label: 'Cities Covered', value: '12', icon: MapPin }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-primary-dark">
        <div className="absolute inset-0 bg-[url('/api/placeholder/1920/800')] bg-cover bg-center opacity-10" />
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="text-center text-white">
            <Badge className="mb-6 bg-white/20 text-white border-white/30 font-medium">
              Home Services
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 animate-fade-in text-white">
              Transform Your House
              <span className="block text-white">Into a Home</span>
            </h1>
            <p className="text-xl sm:text-2xl mb-12 max-w-3xl mx-auto text-white/90 font-medium">
              Professional home services from furniture to handyman work - all verified, insured, and guaranteed
            </p>

            {/* Search Bar */}
            <div className="max-w-4xl mx-auto bg-white backdrop-blur-sm rounded-2xl p-6 shadow-2xl animate-scale-in">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Service Type</label>
                  <div className="relative">
                    <Wrench className="absolute left-3 top-1/2 transform -translate-y-1/2 text-primary h-5 w-5 z-10 pointer-events-none" />
                    <Select value={searchQuery} onValueChange={setSearchQuery}>
                      <SelectTrigger className="pl-10 h-12 border-0 bg-muted text-foreground">
                        <SelectValue placeholder="Select a service..." />
                      </SelectTrigger>
                      <SelectContent className="bg-background border border-border shadow-lg z-50">
                        <SelectItem value="all" className="text-foreground">All Services</SelectItem>
                        {serviceCategories.map((category) => (
                          <SelectItem key={category.id} value={category.id} className="text-foreground">
                            <div className="flex items-center gap-2">
                              <category.icon className={`w-4 h-4 ${category.color}`} />
                              <span>{category.name}</span>
                              <span className="text-xs text-muted-foreground">({category.count} providers)</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-primary h-5 w-5 z-10 pointer-events-none" />
                    <Select value={location} onValueChange={setLocation}>
                      <SelectTrigger className="pl-10 h-12 border-0 bg-muted text-foreground">
                        <SelectValue placeholder="Select location..." />
                      </SelectTrigger>
                      <SelectContent className="bg-background border border-border shadow-lg z-50 max-h-80 overflow-y-auto">
                        <SelectItem value="all" className="text-foreground">All Locations</SelectItem>
                        
                        {/* States Section */}
                        <div className="px-2 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                          Nigerian States
                        </div>
                        <SelectItem value="abia" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Abia State
                          </div>
                        </SelectItem>
                        <SelectItem value="adamawa" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Adamawa State
                          </div>
                        </SelectItem>
                        <SelectItem value="akwa-ibom" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Akwa Ibom State
                          </div>
                        </SelectItem>
                        <SelectItem value="anambra" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Anambra State
                          </div>
                        </SelectItem>
                        <SelectItem value="bauchi" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Bauchi State
                          </div>
                        </SelectItem>
                        <SelectItem value="bayelsa" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Bayelsa State
                          </div>
                        </SelectItem>
                        <SelectItem value="benue" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Benue State
                          </div>
                        </SelectItem>
                        <SelectItem value="borno" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Borno State
                          </div>
                        </SelectItem>
                        <SelectItem value="cross-river" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Cross River State
                          </div>
                        </SelectItem>
                        <SelectItem value="delta" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Delta State
                          </div>
                        </SelectItem>
                        <SelectItem value="ebonyi" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Ebonyi State
                          </div>
                        </SelectItem>
                        <SelectItem value="edo" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Edo State
                          </div>
                        </SelectItem>
                        <SelectItem value="ekiti" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Ekiti State
                          </div>
                        </SelectItem>
                        <SelectItem value="enugu" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Enugu State
                          </div>
                        </SelectItem>
                        <SelectItem value="fct" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-accent" />
                            Federal Capital Territory (FCT)
                          </div>
                        </SelectItem>
                        <SelectItem value="gombe" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Gombe State
                          </div>
                        </SelectItem>
                        <SelectItem value="imo" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Imo State
                          </div>
                        </SelectItem>
                        <SelectItem value="jigawa" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Jigawa State
                          </div>
                        </SelectItem>
                        <SelectItem value="kaduna" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Kaduna State
                          </div>
                        </SelectItem>
                        <SelectItem value="kano" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Kano State
                          </div>
                        </SelectItem>
                        <SelectItem value="katsina" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Katsina State
                          </div>
                        </SelectItem>
                        <SelectItem value="kebbi" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Kebbi State
                          </div>
                        </SelectItem>
                        <SelectItem value="kogi" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Kogi State
                          </div>
                        </SelectItem>
                        <SelectItem value="kwara" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Kwara State
                          </div>
                        </SelectItem>
                        <SelectItem value="lagos" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-accent" />
                            Lagos State
                          </div>
                        </SelectItem>
                        <SelectItem value="nasarawa" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Nasarawa State
                          </div>
                        </SelectItem>
                        <SelectItem value="niger" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Niger State
                          </div>
                        </SelectItem>
                        <SelectItem value="ogun" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Ogun State
                          </div>
                        </SelectItem>
                        <SelectItem value="ondo" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Ondo State
                          </div>
                        </SelectItem>
                        <SelectItem value="osun" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Osun State
                          </div>
                        </SelectItem>
                        <SelectItem value="oyo" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Oyo State
                          </div>
                        </SelectItem>
                        <SelectItem value="plateau" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Plateau State
                          </div>
                        </SelectItem>
                        <SelectItem value="rivers" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Rivers State
                          </div>
                        </SelectItem>
                        <SelectItem value="sokoto" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Sokoto State
                          </div>
                        </SelectItem>
                        <SelectItem value="taraba" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Taraba State
                          </div>
                        </SelectItem>
                        <SelectItem value="yobe" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Yobe State
                          </div>
                        </SelectItem>
                        <SelectItem value="zamfara" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-primary" />
                            Zamfara State
                          </div>
                        </SelectItem>

                        {/* Major Cities Section */}
                        <div className="px-2 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider mt-2 border-t">
                          Major Cities
                        </div>
                        <SelectItem value="lagos-city" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <Building2 className="w-3 h-3 text-accent" />
                            Lagos
                            <span className="text-xs text-muted-foreground ml-auto">Lagos State</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="abuja" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <Building2 className="w-3 h-3 text-accent" />
                            Abuja
                            <span className="text-xs text-muted-foreground ml-auto">FCT</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="kano-city" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <Building2 className="w-3 h-3 text-muted-foreground" />
                            Kano
                            <span className="text-xs text-muted-foreground ml-auto">Kano State</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="ibadan" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <Building2 className="w-3 h-3 text-muted-foreground" />
                            Ibadan
                            <span className="text-xs text-muted-foreground ml-auto">Oyo State</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="port-harcourt" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <Building2 className="w-3 h-3 text-muted-foreground" />
                            Port Harcourt
                            <span className="text-xs text-muted-foreground ml-auto">Rivers State</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="benin-city" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <Building2 className="w-3 h-3 text-muted-foreground" />
                            Benin City
                            <span className="text-xs text-muted-foreground ml-auto">Edo State</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="maiduguri" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <Building2 className="w-3 h-3 text-muted-foreground" />
                            Maiduguri
                            <span className="text-xs text-muted-foreground ml-auto">Borno State</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="zaria" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <Building2 className="w-3 h-3 text-muted-foreground" />
                            Zaria
                            <span className="text-xs text-muted-foreground ml-auto">Kaduna State</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="jos" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <Building2 className="w-3 h-3 text-muted-foreground" />
                            Jos
                            <span className="text-xs text-muted-foreground ml-auto">Plateau State</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="ilorin" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <Building2 className="w-3 h-3 text-muted-foreground" />
                            Ilorin
                            <span className="text-xs text-muted-foreground ml-auto">Kwara State</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="owerri" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <Building2 className="w-3 h-3 text-muted-foreground" />
                            Owerri
                            <span className="text-xs text-muted-foreground ml-auto">Imo State</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="enugu-city" className="text-foreground">
                          <div className="flex items-center gap-2">
                            <Building2 className="w-3 h-3 text-muted-foreground" />
                            Enugu
                            <span className="text-xs text-muted-foreground ml-auto">Enugu State</span>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <Button 
                  className="btn-hero h-12 bg-primary hover:bg-primary-dark text-white font-semibold"
                  onClick={() => {
                    // Scroll to services section
                    const servicesSection = document.getElementById('featured-services');
                    if (servicesSection) {
                      servicesSection.scrollIntoView({ behavior: 'smooth' });
                    }
                    
                    // Show filtering feedback
                    console.log('Searching for:', { 
                      serviceType: searchQuery, 
                      location: location 
                    });
                    
                    // You can add toast notification here
                    // toast({ title: `Searching for ${searchQuery} services in ${location}` });
                  }}
                >
                  <Search className="w-5 h-5 mr-2" />
                  Find Services
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-secondary/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-8 h-8 text-primary" />
                  </div>
                  <div className="text-3xl font-bold text-foreground mb-1">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Service Categories */}
      <section className="section-padding">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              All Home Services in One App
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              From furniture installation to emergency repairs - we've got you covered
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {serviceCategories.map((category) => {
              const Icon = category.icon;
              return (
                <Card key={category.id} className="card-elevated group cursor-pointer hover:scale-105 transition-all duration-300">
                  <CardHeader className="text-center pb-2">
                    <div className={`w-16 h-16 ${category.bgColor} rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform`}>
                      <Icon className={`w-8 h-8 ${category.color}`} />
                    </div>
                    <CardTitle className="text-lg">{category.name}</CardTitle>
                    <Badge variant="secondary" className="w-fit mx-auto">
                      {category.count} providers
                    </Badge>
                  </CardHeader>
                  <CardContent className="text-center">
                    <p className="text-muted-foreground text-sm mb-4">
                      {category.description}
                    </p>
                    <Button variant="ghost" size="sm" className="text-primary hover:text-primary-dark">
                      View Services
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Services */}
      <section id="featured-services" className="section-padding bg-secondary/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-3xl lg:text-4xl font-bold mb-4">
                Popular Services
              </h2>
              <p className="text-xl text-muted-foreground">
                Most booked services this month
              </p>
            </div>
            <Button variant="outline" className="hidden md:flex">
              <Filter className="w-4 h-4 mr-2" />
              Filter Services
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredServices.map((service) => (
              <Card key={service.id} className="card-property group">
                <div className="relative h-48 overflow-hidden">
                  <img 
                    src={service.image} 
                    alt={service.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  
                  {service.isVerified && (
                    <Badge className="absolute top-4 left-4 bg-success text-success-foreground">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Verified
                    </Badge>
                  )}

                  <div className="absolute bottom-4 left-4">
                    <div className="text-2xl font-bold text-white">{service.price}</div>
                    <div className="text-sm text-white/80">{service.duration}</div>
                  </div>
                </div>

                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          className={`w-4 h-4 ${i < Math.floor(service.rating) ? 'text-accent fill-current' : 'text-muted-foreground'}`} 
                        />
                      ))}
                      <span className="text-sm text-muted-foreground ml-1">({service.reviews})</span>
                    </div>
                  </div>

                  <h3 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
                    {service.name}
                  </h3>
                  
                  <p className="text-muted-foreground mb-4">
                    by {service.provider}
                  </p>

                  <div className="flex gap-2">
                    <Button size="sm" className="btn-primary flex-1">
                      <Calendar className="w-4 h-4 mr-2" />
                      Book Now
                    </Button>
                    <Button size="sm" variant="outline">
                      <Phone className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="section-padding">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              Why Choose eHomes Services?
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              We're committed to providing the best home service experience in Nigeria
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {whyChooseUs.map((item, index) => {
              const Icon = item.icon;
              return (
                <div key={index} className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-r from-primary to-accent rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{item.title}</h3>
                  <p className="text-muted-foreground">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary to-primary-dark text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold mb-6">
            Ready to Transform Your Home?
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto opacity-90">
            Join thousands of satisfied customers who trust eHomes for all their home service needs
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-white text-primary hover:bg-white/90">
              Get Started Now
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <Link to="/agent-signup">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 hover:shadow-lg transition-all duration-300">
                Become a Provider
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Services;