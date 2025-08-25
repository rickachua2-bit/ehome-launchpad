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
  Shield,
  ArrowUpRight,
  Activity,
  Zap
} from 'lucide-react';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { AgentPropertyStatusManager } from '@/components/AgentPropertyStatusManager';
import { AgentTrustBadge } from '@/components/AgentTrustBadge';
import { useAgentTrust } from '@/hooks/useAgentTrust';
import { useProperties } from '@/hooks/useProperties';
import { ProviderSubscriptionManagement } from '@/components/ProviderSubscriptionManagement';
import { supabase } from '@/integrations/supabase/client';
import { ModernStatsCard } from '@/components/ModernStatsCard';
import { ActivityFeed } from '@/components/ActivityFeed';
import { KycProgressBar } from '@/components/KycProgressBar';

const AgentDashboard = () => {
  const { user } = useCustomAuth();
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
        const agentProperties = properties?.filter(p => p.agent_id === user?.id) || [];
        
        // Get conversation data for inquiries
        const { data: conversations } = await supabase
          .from('conversations')
          .select('*')
          .or(`participant_1_id.eq.${user?.id},participant_2_id.eq.${user?.id}`)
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

    if (user?.id) {
      loadAgentData();
    }
  }, [user, properties]);

  const myListings = properties?.filter(p => p.agent_id === user?.id) || [];

  const getChangeType = (current: number, previous: number = 0): "increase" | "decrease" | "neutral" => {
    if (current > previous) return "increase";
    if (current < previous) return "decrease";
    return "neutral";
  };

  const statsCards = [
    {
      title: 'Active Listings',
      value: stats.activeListings.toString(),
      change: stats.activeListings > 0 ? '+12% this month' : 'Start listing properties',
      changeType: getChangeType(stats.activeListings),
      icon: Building,
      gradient: 'from-primary/10 to-primary/5'
    },
    {
      title: 'Property Views',
      value: stats.totalViews.toString(),
      change: stats.totalViews > 0 ? '+25% this week' : 'Views will appear here',
      changeType: getChangeType(stats.totalViews),
      icon: Eye,
      gradient: 'from-accent/10 to-accent/5'
    },
    {
      title: 'Client Inquiries',
      value: stats.inquiries.toString(),
      change: stats.inquiries > 0 ? `${stats.inquiries} active chats` : 'No inquiries yet',
      changeType: getChangeType(stats.inquiries),
      icon: MessageSquare,
      gradient: 'from-blue-50 to-blue-25'
    },
    {
      title: 'Est. Revenue',
      value: `₦${stats.revenue.toLocaleString()}`,
      change: stats.revenue > 0 ? '+₦50k this month' : 'Earnings will show here',
      changeType: getChangeType(stats.revenue),
      icon: DollarSign,
      gradient: 'from-emerald-50 to-emerald-25'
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
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary/10 via-primary/5 to-accent/5 p-6 lg:p-8">
        <div className="relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-primary/20 backdrop-blur-sm">
                  <Building className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gradient">Agent Dashboard</h1>
                  <p className="text-muted-foreground text-lg">
                    Welcome back, {user?.name || 'Agent'}! Ready to grow your business?
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <AgentTrustBadge />
              {(getPendingRemindersCount() > 0 || getOverdueRemindersCount() > 0) && (
                <Card className="border-orange-200 bg-orange-50/80 backdrop-blur-sm">
                  <CardContent className="p-3">
                    <div className="flex items-center gap-2">
                      <Flag className="h-4 w-4 text-orange-600" />
                      <span className="font-medium text-orange-800 text-sm">
                        {getOverdueRemindersCount() > 0 
                          ? `${getOverdueRemindersCount()} overdue updates`
                          : `${getPendingRemindersCount()} pending updates`
                        }
                      </span>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute -top-4 -right-4 w-24 h-24 bg-primary/10 rounded-full blur-2xl"></div>
        <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-accent/10 rounded-full blur-2xl"></div>
      </div>

      {/* Modern Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {statsCards.map((stat) => (
          <ModernStatsCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            change={stat.change}
            changeType={stat.changeType}
            icon={stat.icon}
            gradient={stat.gradient}
            onClick={() => {
              if (stat.title === 'Active Listings') navigate('/dashboard/agent/listings');
              if (stat.title === 'Client Inquiries') navigate('/dashboard/agent/messages');
            }}
          />
        ))}
      </div>

      {/* KYC Progress */}
      <Card className="border-0 shadow-soft bg-gradient-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Verification Progress
          </CardTitle>
          <CardDescription>
            Complete verification to unlock premium features
          </CardDescription>
        </CardHeader>
        <CardContent>
          <KycProgressBar currentTier="1" />
        </CardContent>
      </Card>

      {/* Subscription Management */}
      <ProviderSubscriptionManagement
        providerType="agent"
        providerId={user?.id || ''}
        currentUploads={myListings.length}
      />

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="group cursor-pointer overflow-hidden border-0 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-1">
          <Link to="/property-form" className="block">
            <CardContent className="p-6 text-center bg-gradient-to-br from-primary to-primary-dark text-white">
              <div className="flex flex-col items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors">
                  <Plus className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Add New Property</h3>
                  <p className="text-white/80 text-sm">List your next property</p>
                </div>
              </div>
            </CardContent>
          </Link>
        </Card>

        <Card className="group cursor-pointer overflow-hidden border-0 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-1">
          <Link to="/dashboard/agent/messages" className="block">
            <CardContent className="p-6 text-center bg-gradient-to-br from-accent to-accent/80">
              <div className="flex flex-col items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors">
                  <MessageSquare className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-white">Client Messages</h3>
                  <p className="text-white/80 text-sm">Check your conversations</p>
                </div>
              </div>
            </CardContent>
          </Link>
        </Card>

        <Card className="group cursor-pointer overflow-hidden border-0 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-1">
          <Link to="/dashboard/agent/analytics" className="block">
            <CardContent className="p-6 text-center bg-gradient-to-br from-muted to-secondary">
              <div className="flex flex-col items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center group-hover:bg-primary/30 transition-colors">
                  <BarChart3 className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Analytics</h3>
                  <p className="text-muted-foreground text-sm">View performance insights</p>
                </div>
              </div>
            </CardContent>
          </Link>
        </Card>
      </div>

      {/* Activity Feed */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <ActivityFeed 
            activities={[
              {
                id: '1',
                title: 'New property inquiry',
                description: 'John Doe is interested in your 3-bedroom apartment',
                timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
                type: 'inquiry'
              },
              {
                id: '2',
                title: 'Property view',
                description: 'Your luxury duplex was viewed 5 times today',
                timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
                type: 'inquiry'
              }
            ]}
          />
        </div>

        <div className="space-y-6">
          <Card className="border-0 shadow-soft">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                Quick Stats
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">This Month</span>
                <Badge variant="secondary" className="bg-primary/10 text-primary">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  +12%
                </Badge>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm">New Inquiries</span>
                  <span className="font-semibold">{stats.inquiries}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Property Views</span>
                  <span className="font-semibold">{stats.totalViews}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Active Listings</span>
                  <span className="font-semibold">{stats.activeListings}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Tabs defaultValue="listings" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 bg-muted/50 backdrop-blur-sm">
          <TabsTrigger value="listings" className="data-[state=active]:bg-primary data-[state=active]:text-white">
            My Listings
          </TabsTrigger>
          <TabsTrigger value="inquiries" className="data-[state=active]:bg-primary data-[state=active]:text-white">
            Inquiries
          </TabsTrigger>
          <TabsTrigger value="performance" className="data-[state=active]:bg-primary data-[state=active]:text-white">
            Performance
          </TabsTrigger>
          <TabsTrigger value="property-status" className="data-[state=active]:bg-primary data-[state=active]:text-white">
            Status Updates
            {(getPendingRemindersCount() > 0 || getOverdueRemindersCount() > 0) && (
              <Badge variant="destructive" className="ml-2 text-xs px-1.5 py-0.5">
                {getOverdueRemindersCount() + getPendingRemindersCount()}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="listings" className="space-y-6">
          <Card className="border-0 shadow-soft">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Building className="h-5 w-5 text-primary" />
                    Property Listings
                  </CardTitle>
                  <CardDescription>
                    Manage and track your property portfolio
                  </CardDescription>
                </div>
                <Button asChild className="bg-primary hover:bg-primary-dark">
                  <Link to="/property-form">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Property
                  </Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {myListings.length > 0 ? (
                  <div className="grid gap-4">
                    {myListings.map((listing) => (
                      <Card key={listing.id} className="border-0 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-0.5">
                        <CardContent className="p-6">
                          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                            <div className="space-y-3 flex-1">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                                  <Building className="h-6 w-6 text-primary" />
                                </div>
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <h3 className="font-semibold text-lg">{listing.title}</h3>
                                    <Badge 
                                      variant={listing.availability === 'available' ? 'default' : 'secondary'}
                                      className={`${listing.availability === 'available' 
                                        ? 'bg-green-100 text-green-800 hover:bg-green-200' 
                                        : 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                                      }`}
                                    >
                                      {listing.availability || 'pending'}
                                    </Badge>
                                  </div>
                                  <p className="text-2xl font-bold text-primary">
                                    ₦{listing.price?.toLocaleString() || 'Price TBD'}
                                  </p>
                                </div>
                              </div>
                              
                              <div className="flex gap-6 text-sm">
                                <div className="flex items-center gap-2 text-muted-foreground">
                                  <Eye className="h-4 w-4 text-accent" />
                                  <span>0 views today</span>
                                </div>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                  <MessageSquare className="h-4 w-4 text-blue-500" />
                                  <span>0 inquiries</span>
                                </div>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                  <Clock className="h-4 w-4 text-green-500" />
                                  <span>Recently listed</span>
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex gap-2 lg:flex-col">
                              <Button 
                                variant="outline" 
                                size="sm"
                                className="hover:bg-primary hover:text-white"
                                onClick={() => navigate(`/dashboard/properties/edit/${listing.id}`)}
                              >
                                <ArrowUpRight className="h-4 w-4 mr-1" />
                                Edit
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => navigate(`/dashboard/properties/${listing.id}`)}
                              >
                                View Details
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
                      <Building className="h-12 w-12 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">No properties listed yet</h3>
                    <p className="text-muted-foreground mb-6">Start building your portfolio by adding your first property</p>
                    <Button asChild className="bg-primary hover:bg-primary-dark">
                      <Link to="/property-form">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Your First Property
                      </Link>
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