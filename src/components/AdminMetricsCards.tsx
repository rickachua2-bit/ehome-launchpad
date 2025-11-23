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
}

export function AdminMetricsCards() {
  const [metrics, setMetrics] = useState<MetricsData>({
    totalUsers: 0,
    totalProperties: 0,
    totalPayments: 0,
    subscriptionRevenue: 0,
    pendingDisputes: 0,
    monthlyGrowth: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMetrics = async () => {
      try {
        // Get profiles count (more accurate than auth.users)
        const { count: totalUsers } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true });

        // Get properties count
        const { count: totalProperties } = await supabase
          .from('properties')
          .select('*', { count: 'exact', head: true });

        // Get wallet transactions (completed payments)
        const { data: transactionsData } = await supabase
          .from('wallet_transactions')
          .select('amount')
          .eq('status', 'completed')
          .eq('transaction_type', 'credit');

        // Get subscription revenue
        const { data: subscriptionsData } = await supabase
          .from('agent_subscriptions')
          .select('monthly_amount')
          .eq('status', 'active');

        // Get open disputes
        const { count: pendingDisputes } = await supabase
          .from('inspection_disputes')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'open');

        const totalPayments = transactionsData?.reduce((sum, txn) => sum + Math.abs(txn.amount || 0), 0) || 0;
        const subscriptionRevenue = subscriptionsData?.reduce((sum, sub) => sum + (sub.monthly_amount || 0), 0) || 0;
        
        setMetrics({
          totalUsers: totalUsers || 0,
          totalProperties: totalProperties || 0,
          totalPayments: totalPayments,
          subscriptionRevenue: subscriptionRevenue,
          pendingDisputes: pendingDisputes || 0,
          monthlyGrowth: 0
        });
      } catch (error) {
        console.error('Error loading metrics:', error);
        setMetrics({
          totalUsers: 0,
          totalProperties: 0,
          totalPayments: 0,
          subscriptionRevenue: 0,
          pendingDisputes: 0,
          monthlyGrowth: 0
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
      description: metrics.totalUsers > 0 ? "Registered platform users" : "No users registered yet",
      icon: Users,
      change: metrics.totalUsers > 0 ? "Live data" : "No data",
      trend: "up" as const,
      color: "text-primary"
    },
    {
      title: "Active Properties",
      value: metrics.totalProperties.toLocaleString(),
      description: metrics.totalProperties > 0 ? "Listed properties on platform" : "No properties listed yet",
      icon: Building2,
      change: metrics.totalProperties > 0 ? "Live data" : "No data",
      trend: "up" as const,
      color: "text-accent"
    },
    {
      title: "Total Payments",
      value: `₦${metrics.totalPayments.toLocaleString('en-NG', { minimumFractionDigits: 2 })}`,
      description: metrics.totalPayments > 0 ? "All-time payment total" : "No payments recorded yet",
      icon: DollarSign,
      change: metrics.totalPayments > 0 ? "Live data" : "No data",
      trend: "up" as const,
      color: "text-success"
    },
    {
      title: "Subscription Revenue",
      value: `₦${metrics.subscriptionRevenue.toLocaleString('en-NG', { minimumFractionDigits: 2 })}`,
      description: metrics.subscriptionRevenue > 0 ? "Active agent subscriptions" : "No subscription revenue yet",
      icon: Calendar,
      change: metrics.subscriptionRevenue > 0 ? "Live data" : "No data",
      trend: "up" as const,
      color: "text-primary"
    },
    {
      title: "Platform Commission",
      value: `₦${(metrics.totalPayments * 0.05).toLocaleString('en-NG', { minimumFractionDigits: 2 })}`,
      description: metrics.totalPayments > 0 ? "Estimated 5% commission" : "No commission earned yet",
      icon: CreditCard,
      change: metrics.totalPayments > 0 ? "Live data" : "No data",
      trend: "up" as const,
      color: "text-accent"
    },
    {
      title: "Open Disputes",
      value: metrics.pendingDisputes.toString(),
      description: metrics.pendingDisputes > 0 ? "Active disputes requiring attention" : "No open disputes",
      icon: AlertTriangle,
      change: metrics.pendingDisputes > 0 ? "Live data" : "No data",
      trend: "down" as const,
      color: "text-destructive"
    }
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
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
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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