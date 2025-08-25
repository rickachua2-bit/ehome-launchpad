import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Users, 
  DollarSign, 
  TrendingUp, 
  AlertTriangle, 
  Plus, 
  Search,
  Filter,
  Calendar,
  MoreVertical,
  CheckCircle,
  XCircle,
  Clock,
  Shield
} from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ModernStatsCard } from '@/components/shared/ModernStatsCard';
import { useCobroking } from '@/hooks/useCobroking';
import { CobrokingDealModal } from './CobrokingDealModal';
import { CobrokingDealCard } from './CobrokingDealCard';
import { CobrokingAnalytics } from './CobrokingAnalytics';

const statusColors = {
  draft: 'secondary',
  active: 'default',
  pending_closure: 'secondary',
  partially_closed: 'secondary',
  closed: 'default',
  cancelled: 'destructive',
  disputed: 'destructive'
} as const;

const statusIcons = {
  draft: Clock,
  active: TrendingUp,
  pending_closure: Clock,
  partially_closed: TrendingUp,
  closed: CheckCircle,
  cancelled: XCircle,
  disputed: AlertTriangle
};

export function CobrokingDashboard() {
  const { deals, loading, createDeal, updateDealStatus, acceptParticipation, declineParticipation, getAnalytics } = useCobroking();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('created_at');

  const analytics = getAnalytics;

  // Filter and sort deals
  const filteredDeals = deals
    .filter(deal => {
      const matchesSearch = deal.deal_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           deal.deal_description?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || deal.deal_status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'created_at':
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case 'deal_value':
          return (b.deal_value || 0) - (a.deal_value || 0);
        case 'commission':
          return b.total_commission_amount - a.total_commission_amount;
        default:
          return 0;
      }
    });

  const handleCreateDeal = async (dealData: any) => {
    return createDeal(dealData);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Co-Broking Dashboard</h1>
          <p className="text-muted-foreground">Collaborate with other agents and share commissions securely</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Start Co-Broking
        </Button>
      </div>

      <Tabs defaultValue="dashboard" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="deals">My Deals</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-6">
          {/* Analytics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <ModernStatsCard
              title="Total Co-Broking Deals"
              value={analytics.totalDeals}
              icon={Users}
              trend="up"
              description="All-time deals"
            />
            <ModernStatsCard
              title="Active Collaborations"
              value={analytics.activeDeals}
              icon={TrendingUp}
              trend="up"
              description="Currently active"
            />
            <ModernStatsCard
              title="Commission Earned"
              value={`₦${analytics.totalCommissionEarned.toLocaleString()}`}
              icon={DollarSign}
              trend="up"
              description="Total from co-broking"
            />
            <ModernStatsCard
              title="Commissions in Escrow"
              value={`₦${analytics.commissionsInEscrow.toLocaleString()}`}
              icon={Shield}
              trend="neutral"
              description="Secured in escrow"
            />
          </div>

          {/* Recent Deals */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Recent Co-Broking Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              {filteredDeals.slice(0, 5).length > 0 ? (
                <div className="space-y-3">
                  {filteredDeals.slice(0, 5).map((deal) => (
                    <CobrokingDealCard key={deal.id} deal={deal} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No co-broking deals yet</p>
                  <p className="text-sm">Create your first deal to start collaborating</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="deals" className="space-y-6">
          {/* Filters and Search */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search deals..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-40">
                      <Filter className="h-4 w-4 mr-2" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="pending_closure">Pending Closure</SelectItem>
                      <SelectItem value="closed">Closed</SelectItem>
                      <SelectItem value="disputed">Disputed</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="created_at">Recent</SelectItem>
                      <SelectItem value="deal_value">Deal Value</SelectItem>
                      <SelectItem value="commission">Commission</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Deals List */}
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="mt-2 text-muted-foreground">Loading deals...</p>
            </div>
          ) : filteredDeals.length > 0 ? (
            <div className="grid gap-4">
              {filteredDeals.map((deal) => (
                <CobrokingDealCard 
                  key={deal.id} 
                  deal={deal}
                  onStatusUpdate={updateDealStatus}
                  onAccept={acceptParticipation}
                  onDecline={declineParticipation}
                />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <Users className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-semibold mb-2">
                  {searchTerm || statusFilter !== 'all' ? 'No matching deals found' : 'No co-broking deals yet'}
                </h3>
                <p className="text-muted-foreground mb-6">
                  {searchTerm || statusFilter !== 'all' 
                    ? 'Try adjusting your search or filters' 
                    : 'Start your first co-broking deal to collaborate with other agents'
                  }
                </p>
                {!searchTerm && statusFilter === 'all' && (
                  <Button onClick={() => setShowCreateModal(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create First Deal
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <CobrokingAnalytics analytics={analytics} deals={deals} />
        </TabsContent>
      </Tabs>

      {/* Create Deal Modal */}
      <CobrokingDealModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreateDeal}
      />
    </div>
  );
}