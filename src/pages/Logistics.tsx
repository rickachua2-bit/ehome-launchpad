import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  Truck, 
  Package, 
  MapPin, 
  Clock, 
  Shield, 
  Users, 
  Star,
  Search,
  Calendar,
  DollarSign,
  Route,
  ArrowRight,
  CheckCircle,
  Phone,
  Mail,
  Globe,
  Award,
  TrendingUp,
  Zap,
  Heart,
  Eye,
  FileText
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const Logistics = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const stats = [
    { label: 'Active Movers', value: '2,847', icon: Truck, change: '+12%' },
    { label: 'Completed Moves', value: '45,623', icon: Package, change: '+8%' },
    { label: 'Cities Covered', value: '156', icon: MapPin, change: '+5%' },
    { label: 'Avg Rating', value: '4.8/5', icon: Star, change: '+0.2' }
  ];

  const serviceCategories = [
    {
      title: 'Residential Moving',
      description: 'Complete home relocation services',
      icon: Package,
      services: ['Local Moving', 'Long Distance', 'Packing Services', 'Storage Solutions'],
      price: 'From ₦25,000',
      providers: 234
    },
    {
      title: 'Commercial Moving',
      description: 'Office and business relocations',
      icon: Globe,
      services: ['Office Moving', 'Equipment Transport', 'Document Handling', 'IT Setup'],
      price: 'From ₦50,000',
      providers: 156
    },
    {
      title: 'Logistics & Delivery',
      description: 'Package and cargo transportation',
      icon: Route,
      services: ['Same Day Delivery', 'Express Shipping', 'Cargo Transport', 'Warehousing'],
      price: 'From ₦5,000',
      providers: 445
    },
    {
      title: 'Specialized Services',
      description: 'Special item transportation',
      icon: Shield,
      services: ['Fragile Items', 'Antiques', 'Piano Moving', 'Art Transport'],
      price: 'Custom Quote',
      providers: 89
    }
  ];

  const featuredProviders = [
    {
      id: 1,
      name: 'SwiftMove Nigeria',
      rating: 4.9,
      reviews: 1247,
      image: '/api/placeholder/80/80',
      specialties: ['Residential', 'Commercial'],
      price: '₦25,000',
      responseTime: '< 2 hours',
      verified: true
    },
    {
      id: 2,
      name: 'Lagos Express Movers',
      rating: 4.8,
      reviews: 892,
      image: '/api/placeholder/80/80',
      specialties: ['Long Distance', 'Storage'],
      price: '₦30,000',
      responseTime: '< 1 hour',
      verified: true
    },
    {
      id: 3,
      name: 'Elite Logistics',
      rating: 4.7,
      reviews: 654,
      image: '/api/placeholder/80/80',
      specialties: ['Commercial', 'Specialized'],
      price: '₦45,000',
      responseTime: '< 30 mins',
      verified: true
    }
  ];

  const recentBookings = [
    { id: 1, service: 'Residential Moving', location: 'Lagos to Abuja', status: 'In Transit', progress: 75 },
    { id: 2, service: 'Office Relocation', location: 'Victoria Island', status: 'Completed', progress: 100 },
    { id: 3, service: 'Same Day Delivery', location: 'Ikeja to Lekki', status: 'Pending', progress: 25 }
  ];

  const whyChooseUs = [
    {
      icon: Shield,
      title: 'Verified Providers',
      description: 'All movers are thoroughly vetted and insured'
    },
    {
      icon: Clock,
      title: 'Real-time Tracking',
      description: 'Track your items from pickup to delivery'
    },
    {
      icon: DollarSign,
      title: 'Transparent Pricing',
      description: 'No hidden fees, clear upfront pricing'
    },
    {
      icon: Users,
      title: '24/7 Support',
      description: 'Round-the-clock customer assistance'
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="relative pt-20 pb-16 bg-gradient-to-br from-primary/10 via-background to-secondary/10">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center mb-12">
            <Badge variant="secondary" className="mb-4">
              <Truck className="w-4 h-4 mr-2" />
              Trusted Logistics Network
            </Badge>
            <h1 className="text-4xl lg:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Move with Confidence
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Connect with verified movers and logistics providers across Nigeria. 
              From home relocations to business moves, we've got you covered.
            </p>
            
            {/* Search Bar */}
            <div className="flex flex-col sm:flex-row gap-4 max-w-2xl mx-auto">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <Input
                  placeholder="Search by service, location, or provider..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-12"
                />
              </div>
              <Button size="lg" className="h-12 px-8">
                Find Movers
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 border-b">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <Card key={index} className="text-center">
                <CardContent className="p-6">
                  <stat.icon className="w-8 h-8 text-primary mx-auto mb-3" />
                  <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                  <div className="text-sm text-muted-foreground mb-2">{stat.label}</div>
                  <Badge variant="secondary" className="text-xs">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    {stat.change}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Service Categories */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Our Logistics Services</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Comprehensive moving and logistics solutions tailored to your needs
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {serviceCategories.map((category, index) => (
              <Card key={index} className="group hover:shadow-lg transition-all duration-300 cursor-pointer">
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <category.icon className="w-8 h-8 text-primary" />
                    <Badge variant="outline">{category.providers} providers</Badge>
                  </div>
                  <CardTitle className="text-xl">{category.title}</CardTitle>
                  <CardDescription>{category.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 mb-4">
                    {category.services.map((service, idx) => (
                      <div key={idx} className="flex items-center text-sm text-muted-foreground">
                        <CheckCircle className="w-4 h-4 text-primary mr-2" />
                        {service}
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-primary">{category.price}</span>
                    <Button variant="ghost" size="sm" className="group-hover:bg-primary group-hover:text-primary-foreground">
                      Book Now
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Providers */}
      <section className="py-16 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Featured Providers</h2>
            <p className="text-xl text-muted-foreground">
              Top-rated movers and logistics companies
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {featuredProviders.map((provider) => (
              <Card key={provider.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <img 
                        src={provider.image} 
                        alt={provider.name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      <div>
                        <h3 className="font-semibold flex items-center gap-2">
                          {provider.name}
                          {provider.verified && <Award className="w-4 h-4 text-primary" />}
                        </h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Star className="w-4 h-4 text-yellow-500" />
                          {provider.rating} ({provider.reviews} reviews)
                        </div>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">
                      <Heart className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                      {provider.specialties.map((specialty, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {specialty}
                        </Badge>
                      ))}
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Starting from</span>
                      <span className="font-semibold text-primary">{provider.price}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Response time</span>
                      <span className="font-medium">{provider.responseTime}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button className="flex-1">
                      Book Now
                    </Button>
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="sm">
                      <Phone className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          
          <div className="text-center">
            <Link to="/logistics-marketplace">
              <Button variant="outline" size="lg">
                View All Providers
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Dashboard Preview */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Track Your Moves</h2>
            <p className="text-xl text-muted-foreground">
              Monitor your logistics in real-time
            </p>
          </div>
          
          <div className="max-w-4xl mx-auto">
            <Tabs defaultValue="bookings" className="space-y-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="bookings">Recent Bookings</TabsTrigger>
                <TabsTrigger value="tracking">Live Tracking</TabsTrigger>
                <TabsTrigger value="history">Move History</TabsTrigger>
              </TabsList>
              
              <TabsContent value="bookings" className="space-y-4">
                {recentBookings.map((booking) => (
                  <Card key={booking.id}>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="font-semibold">{booking.service}</h3>
                          <p className="text-sm text-muted-foreground">{booking.location}</p>
                        </div>
                        <Badge variant={booking.status === 'Completed' ? 'default' : booking.status === 'In Transit' ? 'secondary' : 'outline'}>
                          {booking.status}
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span>Progress</span>
                          <span>{booking.progress}%</span>
                        </div>
                        <Progress value={booking.progress} className="h-2" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>
              
              <TabsContent value="tracking">
                <Card>
                  <CardContent className="p-6 text-center">
                    <MapPin className="w-12 h-12 text-primary mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">Real-time Tracking</h3>
                    <p className="text-muted-foreground mb-4">
                      Track your items with GPS precision and live updates
                    </p>
                    <Button>
                      <MapPin className="mr-2 w-4 h-4" />
                      View Live Map
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="history">
                <Card>
                  <CardContent className="p-6 text-center">
                    <FileText className="w-12 h-12 text-primary mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">Move History</h3>
                    <p className="text-muted-foreground mb-4">
                      Access detailed records of all your past moves
                    </p>
                    <Button variant="outline">
                      <FileText className="mr-2 w-4 h-4" />
                      View History
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-16 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Why Choose eHomes Logistics</h2>
            <p className="text-xl text-muted-foreground">
              We make moving simple, safe, and affordable
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {whyChooseUs.map((feature, index) => (
              <Card key={index} className="text-center">
                <CardContent className="p-6">
                  <feature.icon className="w-12 h-12 text-primary mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-primary to-secondary">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
            Ready to Move?
          </h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Get instant quotes from verified movers and start planning your move today
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/logistics-marketplace">
              <Button size="lg" variant="secondary" className="min-w-[200px]">
                <Search className="mr-2 w-5 h-5" />
                Find Movers
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="min-w-[200px] border-white text-white hover:bg-white hover:text-primary">
              <Phone className="mr-2 w-5 h-5" />
              Get Support
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Logistics;