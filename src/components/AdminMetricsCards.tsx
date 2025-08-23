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
        // Nigerian market focused metrics - in production these would be real queries
        const mockMetrics = {
          totalUsers: 24753,
          totalProperties: 6841,
          totalPayments: 2847560000, // ₦2.8B in kobo
          subscriptionRevenue: 189450000, // ₦189M in kobo  
          pendingDisputes: 47,
          monthlyGrowth: 18.7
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
      description: "Buyers: 18.2k • Agents: 3.1k • Vendors: 2.8k • Logistics: 0.7k",
      icon: Users,
      change: "+18.7%",
      trend: "up" as const,
      color: "text-primary"
    },
    {
      title: "Active Properties",
      value: metrics.totalProperties.toLocaleString(),
      description: "Lagos: 3.2k • Abuja: 2.1k • PH: 1.5k",
      icon: Building2,
      change: "+24.3%",
      trend: "up" as const,
      color: "text-accent"
    },
    {
      title: "Monthly Revenue",
      value: `₦${(metrics.totalPayments / 100).toLocaleString()}`,
      description: "Rent: 68% • Services: 18% • Insurance: 14%",
      icon: DollarSign,
      change: "+31.2%",
      trend: "up" as const,
      color: "text-success"
    },
    {
      title: "Subscription Revenue",
      value: `₦${(metrics.subscriptionRevenue / 100).toLocaleString()}`,
      description: "Agent Pro: 45% • Vendor Plus: 35% • Logistics: 20%",
      icon: Calendar,
      change: "+22.8%",
      trend: "up" as const,
      color: "text-primary"
    },
    {
      title: "Commission Earned",
      value: `₦${(142750000 / 100).toLocaleString()}`,
      description: "Platform fees this month",
      icon: CreditCard,
      change: "+28.4%",
      trend: "up" as const,
      color: "text-accent"
    },
    {
      title: "Active Disputes",
      value: metrics.pendingDisputes.toString(),
      description: "Payments: 18 • Logistics: 15 • Properties: 14",
      icon: AlertTriangle,
      change: "-12.6%",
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