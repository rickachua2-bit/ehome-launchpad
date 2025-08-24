import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { QuickAccessCard } from '@/components/QuickAccessCard';
import { NotificationPanel } from '@/components/NotificationPanel';
import { WalletDashboardCard } from '@/components/WalletDashboardCard';
import { AIRecommendationsCard } from '@/components/AIRecommendationsCard';
import { CrossProviderLeaderboard } from '@/components/CrossProviderLeaderboard';
import { useAuthWithOTP } from '@/hooks/useAuthWithOTP';
import { useWallet } from '@/hooks/useWallet';
import { useProperties } from '@/hooks/useProperties';
import { useInsurance } from '@/hooks/useInsurance';
import { useUtilities } from '@/hooks/useUtilities';
import { useNotifications } from '@/hooks/useNotifications';
import { 
  Building2, 
  CreditCard, 
  Truck, 
  Zap, 
  Shield, 
  Heart,
  ArrowRight,
  TrendingUp,
  Clock,
  CheckCircle,
  Calendar,
  MessageSquare
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Dashboard = () => {
  const navigate = useNavigate();
  const { profile } = useAuthWithOTP();
  const { wallet } = useWallet();
  const { properties } = useProperties();
  const { userPolicies } = useInsurance();
  const { bills } = useUtilities();
  const { notifications, unreadCount } = useNotifications();

  const user = {
    name: profile?.full_name || "User",
    firstName: profile?.full_name?.split(' ')[0] || "User",
    role: profile?.primary_role || "User"
  };

  const savedProperties = properties.slice(0, 5); // Last 5 saved properties
  const activePolicies = userPolicies.filter(p => p.status === 'active');
  const pendingBills = bills.filter(b => b.status === 'unpaid');
  const nextRentPayment = {
    amount: 450000,
    dueDate: '2024-09-01',
    daysUntil: 3
  };

  // AI Recommendations (mock data)
  const recommendedProperties = [
    {
      id: '1',
      title: '3BR Apartment in Lekki',
      price: 500000,
      location: 'Lekki Phase 1',
      image: '/api/placeholder/400/300',
      match: 95
    },
    {
      id: '2',
      title: '2BR Duplex in Ikeja',
      price: 380000,
      location: 'Ikeja GRA',
      image: '/api/placeholder/400/300',
      match: 87
    },
    {
      id: '3',
      title: '4BR House in Victoria Island',
      price: 850000,
      location: 'Victoria Island',
      image: '/api/placeholder/400/300',
      match: 92
    }
  ];

  const stats = [
    {
      title: 'Properties Viewed',
      value: '24',
      change: '+12%',
      trend: 'up'
    },
    {
      title: 'Total Saved',
      value: `₦${wallet ? wallet.balance.toLocaleString() : '0'}`,
      change: '+5.2%',
      trend: 'up'
    },
    {
      title: 'Active Services',
      value: '7',
      change: '+2',
      trend: 'up'
    },
    {
      title: 'This Month Spent',
      value: '₦125,400',
      change: '-8.1%',
      trend: 'down'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Welcome back, {user.firstName}! 👋</h1>
        <p className="text-muted-foreground">
          Here's what's happening with your properties and services today.
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Card key={index} className="card-elevated">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold">{stat.value}</p>
                </div>
                <div className={`flex items-center gap-1 text-sm ${
                  stat.trend === 'up' ? 'text-green-600' : 'text-red-600'
                }`}>
                  <TrendingUp className={`w-4 h-4 ${
                    stat.trend === 'down' ? 'rotate-180' : ''
                  }`} />
                  {stat.change}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Access Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Quick Access</h2>
          <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard/marketplace')}>
            View All <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <QuickAccessCard
            title="Saved Properties"
            description={`${savedProperties.length} properties in your wishlist`}
            value={savedProperties.length.toString()}
            icon={Heart}
            iconColor="text-red-500"
            actionLabel="View Properties"
            onAction={() => navigate('/dashboard/marketplace/favorites')}
          />

          <QuickAccessCard
            title="Next Rent Payment"
            description={`Due in ${nextRentPayment.daysUntil} days`}
            value={`₦${nextRentPayment.amount.toLocaleString()}`}
            badge={nextRentPayment.daysUntil <= 5 ? 'Due Soon' : 'Upcoming'}
            badgeVariant={nextRentPayment.daysUntil <= 5 ? 'destructive' : 'secondary'}
            icon={CreditCard}
            iconColor="text-blue-600"
            actionLabel="Pay Now"
            onAction={() => navigate('/dashboard/payments')}
          />

          <QuickAccessCard
            title="Pending Bills"
            description={`${pendingBills.length} utility bills pending`}
            value={pendingBills.length.toString()}
            badge={pendingBills.length > 0 ? 'Action Required' : 'All Clear'}
            badgeVariant={pendingBills.length > 0 ? 'destructive' : 'default'}
            icon={Zap}
            iconColor="text-yellow-600"
            actionLabel="Pay Bills"
            onAction={() => navigate('/dashboard/utilities')}
          />

          <QuickAccessCard
            title="Active Insurance"
            description={`${activePolicies.length} active policies`}
            value={activePolicies.length.toString()}
            icon={Shield}
            iconColor="text-green-600"
            actionLabel="View Policies"
            onAction={() => navigate('/dashboard/insurance')}
          />

          <QuickAccessCard
            title="Moving Services"
            description="Schedule your next move"
            icon={Truck}
            iconColor="text-purple-600"
            actionLabel="Book Movers"
            onAction={() => navigate('/dashboard/movers')}
          />

          <QuickAccessCard
            title="Wallet Balance"
            description="Manage your wallet funds"
            value={wallet ? `₦${wallet.balance.toLocaleString()}` : '₦0'}
            icon={Building2}
            iconColor="text-primary"
            actionLabel="Top Up"
            onAction={() => navigate('/dashboard/wallet')}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Content Area */}
        <div className="lg:col-span-8 space-y-6">
          {/* AI Recommendations */}
          <AIRecommendationsCard />
          
          {/* Cross-Provider Leaderboard */}
          <CrossProviderLeaderboard />

          {/* Quick Actions Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <QuickAccessCard
              title="Messages"
              description={`${unreadCount} new messages`}
              value={unreadCount.toString()}
              badge={unreadCount > 0 ? 'New' : 'All Clear'}
              badgeVariant={unreadCount > 0 ? 'destructive' : 'default'}
              icon={MessageSquare}
              iconColor="text-blue-600"
              actionLabel="View Messages"
              onAction={() => navigate('/dashboard/messages')}
            />

            <QuickAccessCard
              title="Appointments"
              description="Upcoming property visits"
              value="2"
              badge="Today"
              badgeVariant="default"
              icon={Calendar}
              iconColor="text-purple-600"
              actionLabel="View Calendar"
              onAction={() => navigate('/dashboard/appointments')}
            />
          </div>
        </div>

        {/* Sidebar Content */}
        <div className="lg:col-span-4 space-y-6">
          {/* Wallet Card */}
          <WalletDashboardCard />
          
          {/* Notifications Panel */}
          <NotificationPanel />
        </div>
      </div>

      {/* Recent Activity */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
              <div className="p-2 bg-green-100 rounded-full">
                <CheckCircle className="w-4 h-4 text-green-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Insurance payment completed</p>
                <p className="text-xs text-muted-foreground">2 hours ago</p>
              </div>
              <span className="text-sm font-medium">₦25,000</span>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
              <div className="p-2 bg-blue-100 rounded-full">
                <Building2 className="w-4 h-4 text-blue-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Saved property to wishlist</p>
                <p className="text-xs text-muted-foreground">5 hours ago</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
              <div className="p-2 bg-purple-100 rounded-full">
                <Clock className="w-4 h-4 text-purple-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Scheduled moving service</p>
                <p className="text-xs text-muted-foreground">1 day ago</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;