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

// Import new modular components
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { QuickActions } from '@/components/dashboard/QuickActions';
import { StatsGrid } from '@/components/dashboard/StatsGrid';
import { PropertiesGrid } from '@/components/dashboard/PropertiesGrid';
import { RightSidebar } from '@/components/dashboard/RightSidebar';
import { ExpandableSections } from '@/components/dashboard/ExpandableSections';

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

  // Mock data for demo purposes
  const mockInspections = [
    {
      id: '1',
      propertyTitle: '3BR Apartment in Lekki',
      clientName: 'John Doe',
      date: '2024-08-30',
      time: '10:00 AM',
      location: 'Lekki Phase 1',
      status: 'confirmed' as const
    },
    {
      id: '2',
      propertyTitle: '4BR House in Victoria Island',
      clientName: 'Jane Smith',
      date: '2024-08-31',
      time: '2:00 PM',
      location: 'Victoria Island',
      status: 'pending' as const
    }
  ];

  const mockNotifications = [
    {
      id: '1',
      title: 'New Property Inquiry',
      message: 'A client is interested in your 3BR apartment listing',
      time: '2 hours ago',
      type: 'info' as const
    },
    {
      id: '2',
      title: 'KYC Document Required',
      message: 'Please upload your updated professional license',
      time: '1 day ago',
      type: 'warning' as const
    },
    {
      id: '3',
      title: 'Payment Received',
      message: 'Commission payment of ₦150,000 has been processed',
      time: '2 days ago',
      type: 'success' as const
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/2">
      <div className="container mx-auto p-4 lg:p-6 space-y-6">
        
        {/* Dashboard Header */}
        <DashboardHeader 
          role="agent" 
          walletBalance={125450}
          kycTier={1}
          kycProgress={33}
        />

        {/* Quick Actions */}
        <QuickActions 
          role="agent" 
          messageCount={stats.inquiries}
        />

        {/* Stats Grid */}
        <StatsGrid 
          role="agent" 
          stats={{
            properties: stats.activeListings,
            inquiries: stats.inquiries,
            inspections: 0,
            earnings: stats.revenue
          }}
        />

        {/* Main Content Area */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Column - Properties */}
          <div className="lg:col-span-8 space-y-6">
            <PropertiesGrid 
              role="agent" 
              properties={myListings}
            />
          </div>

          {/* Right Column - Sidebar */}
          <div className="lg:col-span-4">
            <RightSidebar 
              role="agent" 
              inspections={mockInspections}
              notifications={mockNotifications}
            />
          </div>
        </div>

        {/* Expandable Sections */}
        <ExpandableSections 
          role="agent"
          kycDetails={{
            documents: 5,
            verified: 3,
            pending: 2
          }}
          crmSummary={{
            totalLeads: 25,
            activeLeads: 12,
            convertedLeads: 8
          }}
        />
      </div>
    </div>
  );
};

export default AgentDashboard;