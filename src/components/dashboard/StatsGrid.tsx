import { ModernStatsCard } from "@/components/shared/ModernStatsCard";
import { Building, MessageSquare, Calendar, DollarSign, FileText, TrendingUp, CheckCircle2 } from "lucide-react";

interface StatsGridProps {
  role: "agent" | "developer";
  stats: {
    properties: number;
    inquiries: number;
    inspections: number;
    earnings: number;
  };
}

export const StatsGrid = ({ role, stats }: StatsGridProps) => {
  const getStatsConfig = () => {
    if (role === 'agent') {
      return [
        {
          title: "Properties Listed",
          value: stats.properties.toString(),
          icon: Building,
          trend: "up" as const,
          description: `${stats.properties} active listings`
        },
        {
          title: "Active Inquiries",
          value: stats.inquiries.toString(),
          icon: MessageSquare,
          trend: stats.inquiries > 0 ? "up" as const : "neutral" as const,
          description: `${stats.inquiries} client conversations`
        },
        {
          title: "Inspections Booked",
          value: stats.inspections.toString(),
          icon: Calendar,
          trend: "neutral" as const,
          description: "This month"
        },
        {
          title: "Earnings This Month",
          value: `₦${stats.earnings.toLocaleString()}`,
          icon: DollarSign,
          trend: "up" as const,
          description: "+15% from last month"
        }
      ];
    } else {
      return [
        {
          title: "Active Contracts",
          value: stats.properties.toString(),
          icon: FileText,
          trend: "neutral" as const,
          description: `${stats.properties} total contracts`
        },
        {
          title: "Portfolio Value",
          value: `₦${(stats.earnings * 10).toLocaleString()}`,
          icon: TrendingUp,
          trend: "up" as const,
          description: "Total contract value"
        },
        {
          title: "Completed Deals",
          value: Math.floor(stats.properties * 0.3).toString(),
          icon: CheckCircle2,
          trend: "up" as const,
          description: "Successfully completed"
        },
        {
          title: "Monthly Earnings",
          value: `₦${stats.earnings.toLocaleString()}`,
          icon: DollarSign,
          trend: "up" as const,
          description: "After platform fees"
        }
      ];
    }
  };

  const statsConfig = getStatsConfig();

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
      {statsConfig.map((stat, index) => (
        <ModernStatsCard
          key={index}
          title={stat.title}
          value={stat.value}
          icon={stat.icon}
          trend={stat.trend}
          description={stat.description}
          className="border-0 shadow-soft hover:shadow-medium transition-all duration-300"
        />
      ))}
    </div>
  );
};