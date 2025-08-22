import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Home, 
  Heart, 
  Search, 
  MapPin, 
  DollarSign, 
  Star, 
  Calendar, 
  MessageSquare,
  CreditCard,
  Shield,
  Zap,
  TrendingUp,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

const BuyerDashboard = () => {
  const { profile } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');

  // Mock data - in real app, this would come from API calls
  const savedProperties = [
    {
      id: 1,
      title: '3BR Apartment in Lekki',
      price: 2500000,
      location: 'Lekki, Lagos',
      image: '/assets/property-1.jpg',
      saved: true,
      rating: 4.5
    },
    {
      id: 2,
      title: '4BR Duplex in Ikeja',
      price: 4200000,
      location: 'Ikeja, Lagos',
      image: '/assets/property-2.jpg',
      saved: true,
      rating: 4.8
    }
  ];

  const recentSearches = [
    '3 bedroom apartments in Lekki',
    'Houses under 5M in Abuja',
    'Serviced apartments Victoria Island'
  ];

  const quickActions = [
    {
      title: 'Browse Properties',
      description: 'Explore available properties',
      icon: Home,
      href: '/marketplace',
      color: 'bg-primary/10 text-primary'
    },
    {
      title: 'Saved Favorites',
      description: 'View your saved properties',
      icon: Heart,
      href: '/favorites',
      color: 'bg-red-50 text-red-600'
    },
    {
      title: 'Payment History',
      description: 'Track rent & payments',
      icon: CreditCard,
      href: '/payments',
      color: 'bg-green-50 text-green-600'
    },
    {
      title: 'Insurance Plans',
      description: 'Protect your assets',
      icon: Shield,
      href: '/insurance',
      color: 'bg-blue-50 text-blue-600'
    },
    {
      title: 'Utilities',
      description: 'Pay bills & utilities',
      icon: Zap,
      href: '/utilities',
      color: 'bg-yellow-50 text-yellow-600'
    },
    {
      title: 'Messages',
      description: 'Chat with agents',
      icon: MessageSquare,
      href: '/messages',
      color: 'bg-purple-50 text-purple-600'
    }
  ];

  const stats = [
    {
      title: 'Properties Viewed',
      value: '24',
      change: '+12%',
      icon: Home
    },
    {
      title: 'Saved Favorites',
      value: savedProperties.length.toString(),
      change: '+1',
      icon: Heart
    },
    {
      title: 'Messages Sent',
      value: '8',
      change: '+3',
      icon: MessageSquare
    },
    {
      title: 'Budget Range',
      value: '₦2-5M',
      change: 'Set',
      icon: DollarSign
    }
  ];

  return (
    <div className="space-y-6 p-6">
      {/* Welcome Section */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Welcome back, {profile?.full_name}!</h1>
        <p className="text-muted-foreground">
          Find your dream home with our comprehensive property marketplace
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground">
                  {stat.change} from last month
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Quick Actions
          </CardTitle>
          <CardDescription>
            Access your most used features quickly
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link key={action.title} to={action.href}>
                  <Card className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-lg ${action.color}`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="space-y-1 flex-1">
                          <h3 className="font-medium">{action.title}</h3>
                          <p className="text-sm text-muted-foreground">
                            {action.description}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Property Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Quick Property Search
          </CardTitle>
          <CardDescription>
            Search for properties that match your criteria
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search by location, type, or price..."
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button>
              <Search className="h-4 w-4 mr-2" />
              Search
            </Button>
          </div>
          
          {/* Recent Searches */}
          <div>
            <p className="text-sm text-muted-foreground mb-2">Recent searches:</p>
            <div className="flex gap-2 flex-wrap">
              {recentSearches.map((search, index) => (
                <Badge key={index} variant="secondary" className="cursor-pointer">
                  {search}
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Saved Properties */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-red-500" />
            Your Saved Properties
          </CardTitle>
          <CardDescription>
            Properties you've marked as favorites
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {savedProperties.map((property) => (
              <Card key={property.id} className="overflow-hidden">
                <div className="aspect-video bg-muted relative">
                  <img 
                    src={property.image} 
                    alt={property.title}
                    className="w-full h-full object-cover"
                  />
                  <Button
                    size="sm"
                    variant="secondary"
                    className="absolute top-2 right-2"
                  >
                    <Heart className="h-4 w-4 fill-red-500 text-red-500" />
                  </Button>
                </div>
                <CardContent className="p-4">
                  <h3 className="font-medium mb-2">{property.title}</h3>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                    <MapPin className="h-4 w-4" />
                    {property.location}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold text-primary">
                      ₦{property.price.toLocaleString()}
                    </span>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm">{property.rating}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="mt-4">
            <Button variant="outline" asChild>
              <Link to="/favorites">
                View All Favorites
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle>Recommended for You</CardTitle>
          <CardDescription>
            Based on your search history and preferences
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <Home className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Start browsing properties to get personalized recommendations</p>
            <Button className="mt-4" asChild>
              <Link to="/marketplace">Browse Properties</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default BuyerDashboard;