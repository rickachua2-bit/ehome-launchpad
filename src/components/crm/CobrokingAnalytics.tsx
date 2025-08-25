import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ModernStatsCard } from '@/components/shared/ModernStatsCard';
import { Users, DollarSign, TrendingUp, AlertTriangle, Shield, Target, Handshake, PieChart } from 'lucide-react';

interface CobrokingAnalyticsProps {
  analytics: {
    totalDeals: number;
    activeDeals: number;
    closedDeals: number;
    totalCommissionEarned: number;
    commissionsInEscrow: number;
    disputedDeals: number;
    collaborationRate: number;
    avgDealValue: number;
  };
  deals: any[];
}

export function CobrokingAnalytics({ analytics }: CobrokingAnalyticsProps) {
  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <ModernStatsCard
          title="Deals Co-Brokered"
          value={analytics.totalDeals}
          icon={Handshake}
          trend="up"
          description="Total collaborative deals"
        />
        
        <ModernStatsCard
          title="Total Earnings from Co-Broking"
          value={`₦${analytics.totalCommissionEarned.toLocaleString()}`}
          icon={DollarSign}
          trend="up"
          description="Commission earned"
        />
        
        <ModernStatsCard
          title="Commissions in Escrow"
          value={`₦${analytics.commissionsInEscrow.toLocaleString()}`}
          icon={Shield}
          trend="neutral"
          description="Secured funds"
        />
        
        <ModernStatsCard
          title="Success Rate"
          value={`${analytics.collaborationRate}%`}
          icon={Target}
          trend={analytics.collaborationRate > 50 ? "up" : "down"}
          description="Deal closure rate"
        />
      </div>

      {/* Detailed Analytics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5" />
              Deal Status Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">Active Deals</span>
                <span className="font-medium">{analytics.activeDeals}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Closed Deals</span>
                <span className="font-medium">{analytics.closedDeals}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Disputed Deals</span>
                <span className="font-medium text-destructive">{analytics.disputedDeals}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Performance Metrics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">Average Deal Value</span>
                <span className="font-medium">₦{analytics.avgDealValue.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Collaboration Rate</span>
                <span className="font-medium">{analytics.collaborationRate}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Total Participants</span>
                <span className="font-medium">{analytics.totalDeals * 2}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}