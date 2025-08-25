import { ModernStatsCard } from "@/components/shared/ModernStatsCard";
import { TrendingUp, Users, DollarSign, Target, Share2, HandCoins, Shield, AlertTriangle } from "lucide-react";

interface ReferralAnalyticsProps {
  leadsShared: number;
  leadsReceived: number;
  totalReferralEarnings: number;
  commissionsInEscrow: number;
  totalReferralDeals: number;
  closedDealsFromReferrals: number;
  pendingCommissions?: number;
  disputedCommissions?: number;
}

export function ReferralAnalytics({ 
  leadsShared, 
  leadsReceived, 
  totalReferralEarnings, 
  commissionsInEscrow, 
  totalReferralDeals, 
  closedDealsFromReferrals,
  pendingCommissions = 0,
  disputedCommissions = 0
}: ReferralAnalyticsProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <ModernStatsCard
          title="Leads Shared"
          value={leadsShared}
          icon={Share2}
          trend={leadsShared > 0 ? "up" : "neutral"}
          description="Total leads you've shared"
        />
        
        <ModernStatsCard
          title="Leads Received"
          value={leadsReceived}
          icon={Users}
          trend={leadsReceived > 0 ? "up" : "neutral"}
          description="Leads received from others"
        />
        
        <ModernStatsCard
          title="Referral Earnings"
          value={`₦${totalReferralEarnings.toLocaleString()}`}
          icon={DollarSign}
          trend={totalReferralEarnings > 0 ? "up" : "neutral"}
          description="Released commissions"
        />
        
        <ModernStatsCard
          title="Commissions in Escrow"
          value={`₦${commissionsInEscrow.toLocaleString()}`}
          icon={Shield}
          trend="neutral"
          description="Secured in escrow"
        />
        
        <ModernStatsCard
          title="Pending Confirmations"
          value={pendingCommissions}
          icon={HandCoins}
          trend="neutral"
          description="Awaiting deal confirmation"
        />
        
        <ModernStatsCard
          title="Disputed Commissions"
          value={disputedCommissions}
          icon={AlertTriangle}
          trend={disputedCommissions > 0 ? "down" : "neutral"}
          description="Commissions under dispute"
        />
        
        <ModernStatsCard
          title="Total Referral Deals"
          value={totalReferralDeals}
          icon={Target}
          trend={totalReferralDeals > 0 ? "up" : "neutral"}
          description="All referral transactions"
        />
        
        <ModernStatsCard
          title="Conversion Rate"
          value={`${leadsReceived > 0 ? Math.round((closedDealsFromReferrals / leadsReceived) * 100) : 0}%`}
          icon={TrendingUp}
          trend={closedDealsFromReferrals > 0 ? "up" : "neutral"}
          description="Closed deals from referrals"
        />
      </div>
    </div>
  );
}