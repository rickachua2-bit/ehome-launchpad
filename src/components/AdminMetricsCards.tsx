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
        // Simulated data - in production these would be real queries
        const mockMetrics = {
          totalUsers: 12847,
          totalProperties: 3429,
          totalPayments: 45632.50,
          subscriptionRevenue: 28950.00,
          pendingDisputes: 23,
          monthlyGrowth: 12.5
        };
        
        setMetrics(mockMetrics);
      } catch (error) {
        console.error('Error loading metrics:', error);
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
      description: "Active platform users",
      icon: Users,
      change: "+8.2%",
      trend: "up" as const,
      color: "text-primary"
    },
    {
      title: "Active Properties",
      value: metrics.totalProperties.toLocaleString(),
      description: "Listed properties",
      icon: Building2,
      change: "+12.1%",
      trend: "up" as const,
      color: "text-accent"
    },
    {
      title: "Total Revenue",
      value: `₦${metrics.totalPayments.toLocaleString()}`,
      description: "Monthly transactions",
      icon: DollarSign,
      change: "+15.3%",
      trend: "up" as const,
      color: "text-success"
    },
    {
      title: "Subscriptions",
      value: `₦${metrics.subscriptionRevenue.toLocaleString()}`,
      description: "Monthly recurring revenue",
      icon: Calendar,
      change: "+9.7%",
      trend: "up" as const,
      color: "text-primary"
    },
    {
      title: "Payment Volume",
      value: "2,847",
      description: "This month",
      icon: CreditCard,
      change: "+6.2%",
      trend: "up" as const,
      color: "text-accent"
    },
    {
      title: "Pending Disputes",
      value: metrics.pendingDisputes.toString(),
      description: "Require attention",
      icon: AlertTriangle,
      change: "-3.1%",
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