import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Building, 
  Plus, 
  Eye, 
  MessageSquare, 
  DollarSign, 
  TrendingUp, 
  Calendar,
  Users,
  Star,
  Crown,
  BarChart3,
  Clock,
  CheckCircle,
  AlertCircle,
  Flag,
  Shield
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { AgentPropertyStatusManager } from '@/components/AgentPropertyStatusManager';
import { AgentTrustBadge } from '@/components/AgentTrustBadge';
import { useAgentTrust } from '@/hooks/useAgentTrust';
import { useProperties } from '@/hooks/useProperties';
import { supabase } from '@/integrations/supabase/client';

const AgentDashboard = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const { getPendingRemindersCount, getOverdueRemindersCount } = useAgentTrust();
  const { properties, loading: propertiesLoading } = useProperties();
  
  const [stats, setStats] = useState({
    activeListings: 0,
    totalViews: 0,
    inquiries: 0,
    revenue: 0
  });
  const [recentInquiries, setRecentInquiries] = useState([]);
  const [subscriptionData, setSubscriptionData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAgentData = async () => {
      try {
        // Get agent's properties
        const agentProperties = properties?.filter(p => p.agent_id === profile?.user_id) || [];
        
        // Get conversation data for inquiries
        const { data: conversations } = await supabase
          .from('conversations')
          .select('*')
          .or(`participant_1_id.eq.${profile?.user_id},participant_2_id.eq.${profile?.user_id}`)
          .order('created_at', { ascending: false })
          .limit(10);

        setStats({
          activeListings: agentProperties.filter(p => p.availability === 'available').length,
          totalViews: 0, // Would need view tracking table
          inquiries: conversations?.length || 0,
          revenue: 0 // Would need commission/earnings table
        });

        setRecentInquiries(conversations || []);
        
      } catch (error) {
        console.error('Error loading agent data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (profile?.user_id) {
      loadAgentData();
    }
  }, [profile, properties]);

  const myListings = properties?.filter(p => p.agent_id === profile?.user_id) || [];

  const statsCards = [
    {
      title: 'Active Listings',
      value: stats.activeListings.toString(),
      change: stats.activeListings > 0 ? 'Live data' : 'No listings yet',
      icon: Building,
      color: 'text-blue-600'
    },
    {
      title: 'Total Views',
      value: stats.totalViews.toString(),
      change: stats.totalViews > 0 ? 'Live data' : 'No views tracked',
      icon: Eye,
      color: 'text-green-600'
    },
    {
      title: 'Inquiries',
      value: stats.inquiries.toString(),
      change: stats.inquiries > 0 ? 'Live conversations' : 'No inquiries yet',
      icon: MessageSquare,
      color: 'text-purple-600'
    },
    {
      title: 'Revenue (Est.)',
      value: `₦${stats.revenue.toLocaleString()}`,
      change: stats.revenue > 0 ? 'Live data' : 'No revenue tracked',
      icon: DollarSign,
      color: 'text-emerald-600'
    }
  ];

  const subscriptionStatus = {
    plan: 'Basic',
    listingsUsed: myListings.length,
    listingsLimit: 5,
    renewalDate: 'Not Available',
    features: ['Basic listings', 'Standard support']
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'sold': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Welcome Section */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Agent Dashboard</h1>
            <p className="text-muted-foreground">
              Welcome back, {profile?.full_name}! Manage your property listings and grow your business.
            </p>
          </div>
          <div className="flex items-center gap-4">
            {/* Trust Badge */}
            <AgentTrustBadge />
            {/* Status Reminders Alert */}
            {(getPendingRemindersCount() > 0 || getOverdueRemindersCount() > 0) && (
              <Card className="border-orange-200 bg-orange-50">
                <CardContent className="p-3">
                  <div className="flex items-center gap-2">
                    <Flag className="h-4 w-4 text-orange-600" />
                    <div className="text-sm">
                      <span className="font-medium text-orange-800">
                        {getOverdueRemindersCount() > 0 
                          ? `${getOverdueRemindersCount()} overdue property updates`
                          : `${getPendingRemindersCount()} pending property updates`
                        }
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statsCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground">{stat.change}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Subscription Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Crown className="h-5 w-5 text-yellow-500" />
            Subscription Status - {subscriptionStatus.plan} Plan
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center">
            <span>Listings Used</span>
            <span className="font-medium">
              {subscriptionStatus.listingsUsed} / {subscriptionStatus.listingsLimit}
            </span>
          </div>
          <Progress 
            value={(subscriptionStatus.listingsUsed / subscriptionStatus.listingsLimit) * 100} 
            className="w-full"
          />
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Renews on {subscriptionStatus.renewalDate}</span>
            <Button variant="outline" size="sm">
              Upgrade Plan
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2">
            {subscriptionStatus.features.map((feature, index) => (
              <div key={index} className="flex items-center gap-2 text-sm">
                <CheckCircle className="h-4 w-4 text-green-500" />
                {feature}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Button asChild className="h-20 flex-col">
          <Link to="/dashboard/properties/new">
            <Plus className="h-6 w-6 mb-2" />
            Add New Listing
          </Link>
        </Button>
        <Button variant="outline" asChild className="h-20 flex-col">
          <Link to="/dashboard/messages">
            <MessageSquare className="h-6 w-6 mb-2" />
            View Messages
          </Link>
        </Button>
        <Button variant="outline" asChild className="h-20 flex-col">
          <Link to="/analytics">
            <BarChart3 className="h-6 w-6 mb-2" />
            Analytics
          </Link>
        </Button>
      </div>

      <Tabs defaultValue="listings" className="space-y-4">
        <TabsList>
          <TabsTrigger value="listings">My Listings</TabsTrigger>
          <TabsTrigger value="inquiries">Recent Inquiries</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="property-status">
            Property Status
            {(getPendingRemindersCount() > 0 || getOverdueRemindersCount() > 0) && (
              <Badge variant="destructive" className="ml-2 text-xs px-1.5 py-0.5">
                {getOverdueRemindersCount() + getPendingRemindersCount()}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="listings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Property Listings</CardTitle>
              <CardDescription>
                Manage your active property listings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {myListings.length > 0 ? (
                  myListings.map((listing) => (
                    <Card key={listing.id}>
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <h3 className="font-medium">{listing.title}</h3>
                              <Badge className={getStatusColor(listing.availability || 'pending')}>
                                {listing.availability || 'pending'}
                              </Badge>
                            </div>
                            <p className="text-lg font-bold text-primary">
                              ₦{listing.price?.toLocaleString() || 'Price TBD'}
                            </p>
                            <div className="flex gap-4 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Eye className="h-4 w-4" />
                                0 views
                              </span>
                              <span className="flex items-center gap-1">
                                <MessageSquare className="h-4 w-4" />
                                0 inquiries
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="h-4 w-4" />
                                Listed recently
                              </span>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => navigate(`/dashboard/properties/edit/${listing.id}`)}
                            >
                              Edit
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => navigate(`/dashboard/properties/${listing.id}`)}
                            >
                              View
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Building className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No properties listed yet</p>
                    <Button className="mt-4" asChild>
                      <Link to="/property-form">Add Your First Property</Link>
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="inquiries" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Inquiries</CardTitle>
              <CardDescription>
                Messages from potential buyers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentInquiries.length > 0 ? (
                  recentInquiries.slice(0, 5).map((conversation, index) => (
                    <Card key={conversation.id || index}>
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <h4 className="font-medium">Property Inquiry</h4>
                              <Badge variant="default">Active</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              New conversation started
                            </p>
                            <p className="text-sm">Click to view conversation details</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(conversation.created_at).toLocaleDateString()}
                            </p>
                          </div>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => navigate('/dashboard/messages')}
                          >
                            View
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No inquiries yet</p>
                    <p className="text-sm">Customer messages will appear here</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Monthly Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Properties Listed</span>
                    <span className="font-medium">{myListings.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Properties Sold</span>
                    <span className="font-medium">{myListings.filter(p => p.availability === 'sold').length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Commission</span>
                    <span className="font-medium">₦{stats.revenue.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Active Conversations</span>
                    <span className="font-medium">{recentInquiries.length}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Market Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-green-500" />
                    <span className="text-sm">
                      {stats.activeListings > 0 
                        ? `${stats.activeListings} properties currently listed`
                        : 'No properties listed yet'
                      }
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-blue-500" />
                    <span className="text-sm">
                      {recentInquiries.length > 0 
                        ? `${recentInquiries.length} active conversations`
                        : 'No customer inquiries yet'
                      }
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm">
                      Profile is active and verified
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Trust Score Details */}
            <div className="md:col-span-2">
              <AgentTrustBadge showDetails={true} />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="property-status" className="space-y-4">
          <AgentPropertyStatusManager />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AgentDashboard;