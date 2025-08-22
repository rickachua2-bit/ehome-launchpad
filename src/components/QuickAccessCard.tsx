import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LucideIcon } from 'lucide-react';

interface QuickAccessCardProps {
  title: string;
  description: string;
  value?: string;
  badge?: string;
  badgeVariant?: 'default' | 'secondary' | 'destructive' | 'outline';
  icon: LucideIcon;
  iconColor?: string;
  actionLabel: string;
  onAction: () => void;
  isLoading?: boolean;
}

export const QuickAccessCard = ({ 
  title, 
  description, 
  value, 
  badge, 
  badgeVariant = 'secondary',
  icon: Icon, 
  iconColor = 'text-primary',
  actionLabel, 
  onAction,
  isLoading = false
}: QuickAccessCardProps) => {
  return (
    <Card className="card-elevated hover:shadow-lg transition-shadow cursor-pointer" onClick={onAction}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-muted/50 rounded-lg">
              <Icon className={`w-5 h-5 ${iconColor}`} />
            </div>
            <div>
              <CardTitle className="text-base">{title}</CardTitle>
              {badge && (
                <Badge variant={badgeVariant} className="mt-1">
                  {badge}
                </Badge>
              )}
            </div>
          </div>
          {value && (
            <div className="text-right">
              <div className="text-lg font-bold">{value}</div>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-sm text-muted-foreground mb-4">{description}</p>
        <Button 
          variant="outline" 
          size="sm" 
          className="w-full"
          disabled={isLoading}
          onClick={(e) => {
            e.stopPropagation();
            onAction();
          }}
        >
          {actionLabel}
        </Button>
      </CardContent>
    </Card>
  );
};