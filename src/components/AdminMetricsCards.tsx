import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  Building2, 
  CreditCard, 
  DollarSign, 
  TrendingUp, 
  TrendingDown,
  Calendar,
  AlertTriangle
} from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface MetricsData {
  totalUsers: number;
  totalProperties: number;
  totalPayments: number;
  subscriptionRevenue: number;
  pendingDisputes: number;
  monthlyGrowth: number;
  totalAgents: number;
  verifiedAgents: number;
  weeklyNewUsers: number;
  monthlyNewUsers: number;
  totalTransactionVolume: number;
  failedTransactions: number;
}

export function AdminMetricsCards() {
  const [metrics, setMetrics] = useState<MetricsData>({
    totalUsers: 0,
    totalProperties: 0,
    totalPayments: 0,
    subscriptionRevenue: 0,
    pendingDisputes: 0,
    monthlyGrowth: 0,
    totalAgents: 0,
    verifiedAgents: 0,
    weeklyNewUsers: 0,
    monthlyNewUsers: 0,
    totalTransactionVolume: 0,
    failedTransactions: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMetrics = async () => {
      try {
        // Get profiles count
        const { count: totalUsers } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true });

        // Get new users in last 7 and 30 days
        const { data: newUsersData } = await supabase
          .from('profiles')
          .select('created_at');
        
        const now = new Date();
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        
        const weeklyNewUsers = newUsersData?.filter(u => 
          new Date(u.created_at) >= sevenDaysAgo
        ).length || 0;
        
        const monthlyNewUsers = newUsersData?.filter(u => 
          new Date(u.created_at) >= thirtyDaysAgo
        ).length || 0;

        // Get properties count
        const { count: totalProperties } = await supabase
          .from('properties')
          .select('*', { count: 'exact', head: true });

        // Get agent statistics
        const { data: agentsData } = await supabase
          .from('agents')
          .select('is_verified');
        
        const totalAgents = agentsData?.length || 0;
        const verifiedAgents = agentsData?.filter(a => a.is_verified).length || 0;

        // Get all wallet transactions for comprehensive stats
        const { data: allTransactions } = await supabase
          .from('wallet_transactions')
          .select('amount, status, transaction_type');

        // Calculate payment metrics
        const completedCredits = allTransactions?.filter(
          t => t.status === 'completed' && t.transaction_type === 'credit'
        ) || [];
        
        const totalPayments = completedCredits.reduce(
          (sum, txn) => sum + Math.abs(txn.amount || 0), 0
        );

        // Calculate total transaction volume (all completed)
        const totalTransactionVolume = allTransactions
          ?.filter(t => t.status === 'completed')
          .reduce((sum, txn) => sum + Math.abs(txn.amount || 0), 0) || 0;

        // Count failed transactions
        const failedTransactions = allTransactions?.filter(
          t => t.status === 'failed'
        ).length || 0;

        // Get subscription revenue
        const { data: subscriptionsData } = await supabase
          .from('agent_subscriptions')
          .select('monthly_amount')
          .eq('status', 'active');

        const subscriptionRevenue = subscriptionsData?.reduce(
          (sum, sub) => sum + (sub.monthly_amount || 0), 0
        ) || 0;

        // Get open disputes
        const { count: pendingDisputes } = await supabase
          .from('inspection_disputes')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'open');

        // Calculate growth percentage
        const monthlyGrowth = totalUsers && totalUsers > monthlyNewUsers 
          ? Math.round((monthlyNewUsers / (totalUsers - monthlyNewUsers)) * 100)
          : 0;
        
        setMetrics({
          totalUsers: totalUsers || 0,
          totalProperties: totalProperties || 0,
          totalPayments,
          subscriptionRevenue,
          pendingDisputes: pendingDisputes || 0,
          monthlyGrowth,
          totalAgents,
          verifiedAgents,
          weeklyNewUsers,
          monthlyNewUsers,
          totalTransactionVolume,
          failedTransactions
        });
      } catch (error) {
        console.error('Error loading metrics:', error);
        setMetrics({
          totalUsers: 0,
          totalProperties: 0,
          totalPayments: 0,
          subscriptionRevenue: 0,
          pendingDisputes: 0,
          monthlyGrowth: 0,
          totalAgents: 0,
          verifiedAgents: 0,
          weeklyNewUsers: 0,
          monthlyNewUsers: 0,
          totalTransactionVolume: 0,
          failedTransactions: 0
        });
      } finally {
        setLoading(false);
      }
    };

    loadMetrics();
  }, []);

  const metricsCards = [
    {
      title: "Total Users",
      value: metrics.totalUsers.toLocaleString(),
      description: metrics.totalUsers > 0 
        ? `+${metrics.weeklyNewUsers} this week, +${metrics.monthlyNewUsers} this month`
        : "No users registered yet",
      icon: Users,
      change: metrics.monthlyGrowth > 0 ? `+${metrics.monthlyGrowth}%` : "No growth",
      trend: metrics.monthlyGrowth > 0 ? "up" as const : "down" as const,
      color: "text-primary"
    },
    {
      title: "Active Properties",
      value: metrics.totalProperties.toLocaleString(),
      description: metrics.totalProperties > 0 
        ? "Listed properties on platform" 
        : "No properties listed yet",
      icon: Building2,
      change: metrics.totalProperties > 0 ? "Live data" : "No data",
      trend: "up" as const,
      color: "text-accent"
    },
    {
      title: "Total Agents",
      value: `${metrics.verifiedAgents}/${metrics.totalAgents}`,
      description: metrics.totalAgents > 0
        ? `${metrics.verifiedAgents} verified, ${metrics.totalAgents - metrics.verifiedAgents} pending`
        : "No agents registered yet",
      icon: Users,
      change: metrics.verifiedAgents > 0 
        ? `${Math.round((metrics.verifiedAgents / metrics.totalAgents) * 100)}% verified`
        : "No data",
      trend: "up" as const,
      color: "text-primary"
    },
    {
      title: "Transaction Volume",
      value: `₦${metrics.totalTransactionVolume.toLocaleString('en-NG', { minimumFractionDigits: 2 })}`,
      description: metrics.totalTransactionVolume > 0 
        ? `All completed transactions (${metrics.failedTransactions} failed)`
        : "No transactions recorded yet",
      icon: DollarSign,
      change: metrics.totalTransactionVolume > 0 ? "Live data" : "No data",
      trend: "up" as const,
      color: "text-success"
    },
    {
      title: "Total Payments Received",
      value: `₦${metrics.totalPayments.toLocaleString('en-NG', { minimumFractionDigits: 2 })}`,
      description: metrics.totalPayments > 0 
        ? "All-time credit payments" 
        : "No payments received yet",
      icon: CreditCard,
      change: metrics.totalPayments > 0 ? "Live data" : "No data",
      trend: "up" as const,
      color: "text-success"
    },
    {
      title: "Subscription Revenue",
      value: `₦${metrics.subscriptionRevenue.toLocaleString('en-NG', { minimumFractionDigits: 2 })}/mo`,
      description: metrics.subscriptionRevenue > 0 
        ? "Monthly recurring revenue from subscriptions" 
        : "No subscription revenue yet",
      icon: Calendar,
      change: metrics.subscriptionRevenue > 0 ? "MRR" : "No data",
      trend: "up" as const,
      color: "text-primary"
    },
    {
      title: "Platform Commission",
      value: `₦${(metrics.totalPayments * 0.05).toLocaleString('en-NG', { minimumFractionDigits: 2 })}`,
      description: metrics.totalPayments > 0 
        ? "Estimated 5% commission on payments" 
        : "No commission earned yet",
      icon: DollarSign,
      change: metrics.totalPayments > 0 ? "5% rate" : "No data",
      trend: "up" as const,
      color: "text-accent"
    },
    {
      title: "Open Disputes",
      value: metrics.pendingDisputes.toString(),
      description: metrics.pendingDisputes > 0 
        ? "Active disputes requiring attention" 
        : "No open disputes",
      icon: AlertTriangle,
      change: metrics.pendingDisputes > 0 ? "Needs action" : "All clear",
      trend: metrics.pendingDisputes > 0 ? "up" as const : "down" as const,
      color: metrics.pendingDisputes > 0 ? "text-destructive" : "text-success"
    }
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-20 bg-muted rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {metricsCards.map((metric, index) => (
        <Card key={index} className="card-elevated">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {metric.title}
            </CardTitle>
            <metric.icon className={`h-5 w-5 ${metric.color}`} />
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-foreground">
                  {metric.value}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {metric.description}
                </p>
              </div>
              <Badge 
                variant={metric.trend === "up" ? "default" : "secondary"}
                className={`flex items-center gap-1 ${
                  metric.trend === "up" 
                    ? "bg-success/10 text-success border-success/20" 
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {metric.trend === "up" ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                {metric.change}
              </Badge>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}