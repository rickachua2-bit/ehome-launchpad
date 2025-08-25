import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
  Zap,
  Wallet,
  Bell
} from 'lucide-react';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { AgentTrustBadge } from '@/components/AgentTrustBadge';
import { useAgentTrust } from '@/hooks/useAgentTrust';
import { useProperties } from '@/hooks/useProperties';
import { supabase } from '@/integrations/supabase/client';
import { ModernStatsCard } from '@/components/shared/ModernStatsCard';
import { KycProgressBar } from '@/components/KycProgressBar';
import { WalletCard } from '@/components/WalletCard';
import { InspectionsList } from '@/components/InspectionsList';
import { NotificationPanel } from '@/components/NotificationPanel';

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
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/3">
      <div className="space-y-6 p-4 lg:p-6">
        
        {/* Top Section - Header Row */}
        <div className="grid gap-4 lg:grid-cols-12 lg:gap-6">
          {/* Greeting & Profile */}
          <div className="lg:col-span-6">
            <Card className="border-0 shadow-soft bg-gradient-to-r from-primary/10 via-primary/5 to-accent/5 h-full">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <Avatar className="h-14 w-14 border-2 border-primary/20">
                    <AvatarFallback className="bg-primary/10 text-primary font-semibold text-lg">
                      {user?.name?.charAt(0) || 'A'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h1 className="text-2xl font-bold text-gradient">Good morning!</h1>
                    <p className="text-foreground font-medium">{user?.name || 'Agent'}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <AgentTrustBadge />
                      {(getPendingRemindersCount() > 0 || getOverdueRemindersCount() > 0) && (
                        <Badge variant="outline" className="border-orange-300 text-orange-600">
                          {getOverdueRemindersCount() + getPendingRemindersCount()} pending
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* KYC Tier Summary */}
          <div className="lg:col-span-3">
            <Card className="border-0 shadow-soft h-full">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <Shield className="h-5 w-5 text-primary" />
                  <span className="font-semibold">Tier 1 Agent</span>
                </div>
                <div className="space-y-2">
                  <Progress value={33} className="h-2" />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Basic Verified</span>
                    <span>33%</span>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="w-full mt-3" onClick={() => navigate('/dashboard/agent/profile')}>
                  Upgrade Tier
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Wallet Balance */}
          <div className="lg:col-span-3">
            <Card className="border-0 shadow-soft bg-gradient-to-br from-primary/5 to-accent/5 h-full">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <Wallet className="h-5 w-5 text-primary" />
                  <Button variant="ghost" size="sm" className="h-auto p-1" onClick={() => navigate('/dashboard/agent/wallet')}>
                    <ArrowUpRight className="h-4 w-4" />
                  </Button>
                </div>
                <div className="space-y-1">
                  <p className="text-2xl font-bold text-primary">₦125,450</p>
                  <p className="text-sm text-muted-foreground">Available Balance</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Quick Actions - Large Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="group cursor-pointer overflow-hidden border-0 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-1">
            <Link to="/property-form" className="block">
              <CardContent className="p-6 text-center bg-gradient-to-br from-primary to-primary-dark text-white">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors">
                    <Plus className="h-8 w-8" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Add Property</h3>
                    <p className="text-white/80 text-sm">List new property</p>
                  </div>
                </div>
              </CardContent>
            </Link>
          </Card>

          <Card className="group cursor-pointer overflow-hidden border-0 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-1">
            <Link to="/dashboard/agent/messages" className="block">
              <CardContent className="p-6 text-center bg-gradient-to-br from-accent to-accent/80">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors">
                    <MessageSquare className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg text-white">Messages</h3>
                    <p className="text-white/80 text-sm">{stats.inquiries} conversations</p>
                  </div>
                </div>
              </CardContent>
            </Link>
          </Card>

          <Card className="group cursor-pointer overflow-hidden border-0 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-1">
            <Link to="/dashboard/agent/analytics" className="block">
              <CardContent className="p-6 text-center bg-gradient-to-br from-blue-500 to-blue-600">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors">
                    <BarChart3 className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg text-white">Analytics</h3>
                    <p className="text-white/80 text-sm">Performance insights</p>
                  </div>
                </div>
              </CardContent>
            </Link>
          </Card>

          <Card className="group cursor-pointer overflow-hidden border-0 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-1">
            <CardContent className="p-6 text-center bg-gradient-to-br from-purple-500 to-purple-600" onClick={() => navigate('/dashboard/agent/profile')}>
              <div className="flex flex-col items-center gap-3">
                <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors">
                  <Crown className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-white">Upgrade</h3>
                  <p className="text-white/80 text-sm">Premium features</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Stats & Analytics Row */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {statsCards.map((stat) => (
            <ModernStatsCard
              key={stat.title}
              title={stat.title}
              value={stat.value}
              trend={stat.changeType === 'increase' ? 'up' : stat.changeType === 'decrease' ? 'down' : 'neutral'}
              description={stat.change}
              icon={stat.icon}
              className="border-0 shadow-soft hover:shadow-medium transition-all duration-300 cursor-pointer"
            />
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Properties Section - Left Column */}
          <div className="lg:col-span-8 space-y-6">
            {/* Recent Properties */}
            <Card className="border-0 shadow-soft">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl">Recent Properties</CardTitle>
                    <CardDescription>Your latest property listings</CardDescription>
                  </div>
                  <Button asChild size="sm">
                    <Link to="/property-form">
                      <Plus className="h-4 w-4 mr-2" />
                      Add New
                    </Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {myListings.length > 0 ? (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {myListings.slice(0, 6).map((listing) => (
                      <Card key={listing.id} className="border shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-0.5">
                        <CardContent className="p-4">
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <Badge 
                                variant={listing.availability === 'available' ? 'default' : 'secondary'}
                                className="text-xs"
                              >
                                {listing.availability || 'pending'}
                              </Badge>
                              <div className="flex gap-1">
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => navigate(`/dashboard/properties/${listing.id}`)}>
                                <Eye className="h-4 w-4" />
                              </Button>
                              </div>
                            </div>
                            <div>
                              <h4 className="font-semibold text-sm line-clamp-1">{listing.title}</h4>
                              <p className="text-lg font-bold text-primary">
                                ₦{listing.price?.toLocaleString() || 'TBD'}
                              </p>
                            </div>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Eye className="h-3 w-3" />
                                0
                              </span>
                              <span className="flex items-center gap-1">
                                <MessageSquare className="h-3 w-3" />
                                0
                              </span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Building className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No properties yet</h3>
                    <p className="text-muted-foreground mb-4">Add your first property to get started</p>
                    <Button asChild>
                      <Link to="/property-form">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Property
                      </Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            {/* Upcoming Inspections */}
            <Card className="border-0 shadow-soft">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Upcoming Inspections
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-center py-8">
                    <Calendar className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No upcoming inspections</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Notifications Panel */}
            <Card className="border-0 shadow-soft">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Notifications
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-center py-8">
                    <Bell className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">All caught up!</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentDashboard;