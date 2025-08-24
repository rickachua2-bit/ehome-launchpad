import { useState, useEffect } from 'react';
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
import { useProperties } from '@/hooks/useProperties';
import { useWallet } from '@/hooks/useWallet';
import { supabase } from '@/integrations/supabase/client';

const BuyerDashboard = () => {
  const { profile } = useAuth();
  const { properties } = useProperties();
  const { wallet } = useWallet();
  const [searchQuery, setSearchQuery] = useState('');
  const [savedProperties, setSavedProperties] = useState([]);
  const [recentSearches, setRecentSearches] = useState([]);
  const [stats, setStats] = useState({
    propertiesViewed: 0,
    savedFavorites: 0,
    messagesSent: 0,
    budgetRange: 'Not set'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadBuyerData = async () => {
      try {
        // Get user's favorites
        const { data: favorites } = await supabase
          .from('user_favorites')
          .select('*, properties(*)')
          .eq('user_id', profile?.user_id);

        // Get user's conversations for message count
        const { data: conversations } = await supabase
          .from('conversations')
          .select('*')
          .or(`participant_1_id.eq.${profile?.user_id},participant_2_id.eq.${profile?.user_id}`);

        const favoriteProperties = favorites?.map(f => f.properties) || [];
        
        setSavedProperties(favoriteProperties);
        setStats({
          propertiesViewed: 0, // Would need view tracking
          savedFavorites: favoriteProperties.length,
          messagesSent: conversations?.length || 0,
          budgetRange: 'Not set'
        });
        
      } catch (error) {
        console.error('Error loading buyer data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (profile?.user_id) {
      loadBuyerData();
    }
  }, [profile]);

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
      description: `${stats.savedFavorites} saved properties`,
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
      description: `${stats.messagesSent} conversations`,
      icon: MessageSquare,
      href: '/messages',
      color: 'bg-purple-50 text-purple-600'
    }
  ];

  const statsCards = [
    {
      title: 'Properties Viewed',
      value: stats.propertiesViewed.toString(),
      change: stats.propertiesViewed > 0 ? 'Live data' : 'Start browsing',
      icon: Home
    },
    {
      title: 'Saved Favorites',
      value: stats.savedFavorites.toString(),
      change: stats.savedFavorites > 0 ? 'Saved properties' : 'No favorites yet',
      icon: Heart
    },
    {
      title: 'Messages Sent',
      value: stats.messagesSent.toString(),
      change: stats.messagesSent > 0 ? 'Active conversations' : 'No messages yet',
      icon: MessageSquare
    },
    {
      title: 'Wallet Balance',
      value: wallet ? `₦${wallet.balance.toLocaleString()}` : '₦0',
      change: 'Current balance',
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
        {statsCards.map((stat) => {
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
                  {stat.change}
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
              {recentSearches.length > 0 ? (
                recentSearches.map((search, index) => (
                  <Badge key={index} variant="secondary" className="cursor-pointer">
                    {search}
                  </Badge>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No recent searches</p>
              )}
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
            {savedProperties.length > 0 ? (
              savedProperties.slice(0, 4).map((property) => (
                <Card key={property.id} className="overflow-hidden">
                  <div className="aspect-video bg-muted relative">
                    <img 
                      src={property.image?.[0] || property.images?.[0] || '/assets/property-1.jpg'} 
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
                        ₦{property.price?.toLocaleString() || 'Price on request'}
                      </span>
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm">{property.rating || '0.0'}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="col-span-2 text-center py-8 text-muted-foreground">
                <Heart className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No saved properties yet</p>
                <Button className="mt-4" asChild>
                  <Link to="/marketplace">Browse Properties</Link>
                </Button>
              </div>
            )}
          </div>
          {savedProperties.length > 0 && (
            <div className="mt-4">
              <Button variant="outline" asChild>
                <Link to="/favorites">
                  View All Favorites
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
            </div>
          )}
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