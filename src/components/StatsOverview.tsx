import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, 
  TrendingDown, 
  Building, 
  Eye, 
  MessageSquare, 
  DollarSign,
  Calendar,
  Users,
  BarChart3,
  ArrowUpRight
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Stat {
  id: string;
  title: string;
  value: string | number;
  change: string;
  changeType: "increase" | "decrease" | "neutral";
  icon: any;
  color: string;
  trend?: number[];
}

interface StatsOverviewProps {
  stats?: Stat[];
  period?: "today" | "week" | "month" | "year";
}

const defaultStats: Stat[] = [
  {
    id: "1",
    title: "Total Properties",
    value: 24,
    change: "+3 this month",
    changeType: "increase",
    icon: Building,
    color: "text-blue-600",
    trend: [12, 15, 18, 22, 24]
  },
  {
    id: "2", 
    title: "Property Views",
    value: "2.4K",
    change: "+12% vs last month",
    changeType: "increase",
    icon: Eye,
    color: "text-emerald-600",
    trend: [1800, 2000, 2200, 2350, 2400]
  },
  {
    id: "3",
    title: "Active Inquiries", 
    value: 18,
    change: "+5 new this week",
    changeType: "increase",
    icon: MessageSquare,
    color: "text-purple-600",
    trend: [10, 12, 15, 16, 18]
  },
  {
    id: "4",
    title: "Monthly Earnings",
    value: "₦850K",
    change: "+18% vs last month",
    changeType: "increase", 
    icon: DollarSign,
    color: "text-orange-600",
    trend: [600, 650, 720, 780, 850]
  },
  {
    id: "5",
    title: "Inspections Booked",
    value: 12,
    change: "+4 this week",
    changeType: "increase",
    icon: Calendar,
    color: "text-indigo-600",
    trend: [5, 7, 8, 10, 12]
  },
  {
    id: "6",
    title: "New Clients",
    value: 8,
    change: "+2 this week", 
    changeType: "increase",
    icon: Users,
    color: "text-pink-600",
    trend: [3, 4, 5, 6, 8]
  }
];

export const StatsOverview = ({ 
  stats = defaultStats, 
  period = "month" 
}: StatsOverviewProps) => {
  const getTrendIcon = (changeType: string) => {
    switch (changeType) {
      case "increase":
        return <TrendingUp className="h-4 w-4 text-emerald-600" />;
      case "decrease":
        return <TrendingDown className="h-4 w-4 text-red-600" />;
      default:
        return <BarChart3 className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getTrendColor = (changeType: string) => {
    switch (changeType) {
      case "increase":
        return "text-emerald-600 bg-emerald-50 border-emerald-200";
      case "decrease":
        return "text-red-600 bg-red-50 border-red-200";
      default:
        return "text-muted-foreground bg-muted/30 border-muted";
    }
  };

  const renderMiniChart = (trend?: number[]) => {
    if (!trend || trend.length < 2) return null;
    
    const max = Math.max(...trend);
    const min = Math.min(...trend);
    const range = max - min || 1;
    
    const points = trend.map((value, index) => {
      const x = (index / (trend.length - 1)) * 60;
      const y = 20 - ((value - min) / range) * 20;
      return `${x},${y}`;
    }).join(' ');

    return (
      <div className="absolute bottom-2 right-2 opacity-20 group-hover:opacity-40 transition-opacity">
        <svg width="60" height="20" viewBox="0 0 60 20">
          <polyline
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            points={points}
          />
        </svg>
      </div>
    );
  };

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {stats.map((stat) => {
        const Icon = stat.icon;
        
        return (
          <Card 
            key={stat.id}
            className="group relative overflow-hidden border-0 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-1 cursor-pointer"
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                {stat.title}
              </CardTitle>
              <div className={cn(
                "p-2 rounded-lg transition-all duration-300 group-hover:scale-110",
                "bg-white/60 backdrop-blur-sm group-hover:bg-primary/10"
              )}>
                <Icon className={cn("h-4 w-4 transition-colors", stat.color, "group-hover:text-primary")} />
              </div>
            </CardHeader>
            
            <CardContent className="pb-4">
              <div className="space-y-3">
                {/* Main Value */}
                <div className="text-2xl font-bold text-foreground group-hover:text-primary transition-colors">
                  {stat.value}
                </div>
                
                {/* Change Indicator */}
                <div className="flex items-center gap-2">
                  <Badge 
                    variant="outline" 
                    className={cn("text-xs px-2 py-1", getTrendColor(stat.changeType))}
                  >
                    <div className="flex items-center gap-1">
                      {getTrendIcon(stat.changeType)}
                      <span>{stat.change}</span>
                    </div>
                  </Badge>
                </div>
              </div>
              
              {/* Mini Chart */}
              {renderMiniChart(stat.trend)}
              
              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/3 to-primary/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};