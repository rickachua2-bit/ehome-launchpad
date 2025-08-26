import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Shield, ShieldCheck, Crown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LogisticsKycTierBadgeProps {
  tier: number;
  size?: 'sm' | 'md' | 'lg';
  showTooltip?: boolean;
  className?: string;
}

const TIER_CONFIG = {
  1: {
    label: 'Tier 1',
    name: 'Basic Access',
    icon: Shield,
    variant: 'secondary' as const,
    color: 'text-muted-foreground',
    description: 'Entry level logistics provider with basic access'
  },
  2: {
    label: 'Tier 2',
    name: 'Verified Partner',
    icon: ShieldCheck,
    variant: 'default' as const,
    color: 'text-primary',
    description: 'Verified logistics provider with enhanced features'
  },
  3: {
    label: 'Tier 3',
    name: 'Corporate Company',
    icon: Crown,
    variant: 'default' as const,
    color: 'text-yellow-600',
    description: 'Full-service logistics company with unlimited access'
  }
};

const SIZE_CONFIG = {
  sm: {
    badge: 'h-6 px-2 text-xs',
    icon: 'h-3 w-3',
    spacing: 'gap-1'
  },
  md: {
    badge: 'h-7 px-3 text-sm',
    icon: 'h-4 w-4',
    spacing: 'gap-1.5'
  },
  lg: {
    badge: 'h-8 px-4 text-base',
    icon: 'h-5 w-5',
    spacing: 'gap-2'
  }
};

export function LogisticsKycTierBadge({
  tier,
  size = 'md',
  showTooltip = true,
  className
}: LogisticsKycTierBadgeProps) {
  const config = TIER_CONFIG[tier as keyof typeof TIER_CONFIG];
  const sizeConfig = SIZE_CONFIG[size];

  if (!config) {
    return (
      <Badge variant="outline" className={cn(sizeConfig.badge, className)}>
        Unknown Tier
      </Badge>
    );
  }

  const Icon = config.icon;

  const badge = (
    <Badge 
      variant={config.variant} 
      className={cn(
        sizeConfig.badge,
        sizeConfig.spacing,
        'flex items-center font-medium',
        className
      )}
    >
      <Icon className={cn(sizeConfig.icon, config.color)} />
      <span>{config.label}</span>
    </Badge>
  );

  if (!showTooltip) {
    return badge;
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          {badge}
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-xs">
          <div className="space-y-1">
            <div className="font-semibold">{config.name}</div>
            <div className="text-sm text-muted-foreground">
{config.description}
            </div>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}