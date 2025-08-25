import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { LucideIcon } from 'lucide-react';

interface ModernStatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  } | "up" | "down" | "neutral";
  description?: string;
  className?: string;
}

export const ModernStatsCard = ({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  description,
  className = "" 
}: ModernStatsCardProps) => {
  const getTrendDisplay = () => {
    if (!trend) return null;
    
    if (typeof trend === 'string') {
      switch (trend) {
        case 'up':
          return <p className="text-xs text-green-600">↗ Trending up</p>;
        case 'down':
          return <p className="text-xs text-red-600">↘ Trending down</p>;
        case 'neutral':
        default:
          return <p className="text-xs text-muted-foreground">→ Stable</p>;
      }
    } else {
      return (
        <p className={`text-xs ${trend.isPositive ? 'text-green-600' : 'text-red-600'}`}>
          {trend.isPositive ? '+' : ''}{trend.value}% from last month
        </p>
      );
    }
  };

  return (
    <Card className={`${className}`}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="text-sm font-medium text-muted-foreground">{title}</div>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {getTrendDisplay()}
        {description && (
          <p className="text-xs text-muted-foreground mt-1">{description}</p>
        )}
      </CardContent>
    </Card>
  );
};