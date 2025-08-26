import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Shield, CheckCircle, Star } from "lucide-react";
import { cn } from "@/lib/utils";

export type VendorTier = 'tier_1_basic' | 'tier_2_verified' | 'tier_3_trusted';

interface VendorTierBadgeProps {
  tier: VendorTier;
  size?: 'sm' | 'md' | 'lg';
  showTooltip?: boolean;
  className?: string;
  iconOnly?: boolean;
}

interface TierConfig {
  label: string;
  icon: React.ComponentType<any>;
  bgColor: string;
  textColor: string;
  borderColor: string;
  hoverColor: string;
  description: string;
  features: string[];
}

const tierConfigs: Record<VendorTier, TierConfig> = {
  tier_1_basic: {
    label: 'Basic Vendor',
    icon: Shield,
    bgColor: 'bg-muted',
    textColor: 'text-muted-foreground',
    borderColor: 'border-muted-foreground/20',
    hoverColor: 'hover:bg-muted/80',
    description: 'Starting vendor with basic features',
    features: ['Up to 20 products', 'Basic listing support', 'Escrow protection', 'Standard customer support']
  },
  tier_2_verified: {
    label: 'Verified Vendor',
    icon: CheckCircle,
    bgColor: 'bg-success/10',
    textColor: 'text-success',
    borderColor: 'border-success/20',
    hoverColor: 'hover:bg-success/20',
    description: 'Identity verified vendor with enhanced features',
    features: ['Up to 50 products', 'Promotional campaigns', 'Search highlights', 'Priority support', 'Enhanced visibility']
  },
  tier_3_trusted: {
    label: 'Trusted Vendor',
    icon: Star,
    bgColor: 'bg-warning/10',
    textColor: 'text-warning',
    borderColor: 'border-warning/20',
    hoverColor: 'hover:bg-warning/20',
    description: 'Premium trusted vendor with maximum benefits',
    features: ['Unlimited products', 'Featured placement', 'Top search visibility', 'Premium support', 'Advanced analytics', 'Custom branding']
  }
};

const sizeConfigs = {
  sm: {
    badge: 'text-xs px-2 py-1',
    icon: 'h-3 w-3',
    gap: 'gap-1'
  },
  md: {
    badge: 'text-sm px-2.5 py-1.5',
    icon: 'h-4 w-4',
    gap: 'gap-1.5'
  },
  lg: {
    badge: 'text-base px-3 py-2',
    icon: 'h-5 w-5',
    gap: 'gap-2'
  }
};

export const VendorTierBadge = ({ 
  tier, 
  size = 'md', 
  showTooltip = true, 
  className, 
  iconOnly = false 
}: VendorTierBadgeProps) => {
  const config = tierConfigs[tier];
  const sizeConfig = sizeConfigs[size];
  const Icon = config.icon;

  const badgeContent = (
    <Badge
      className={cn(
        'inline-flex items-center font-medium border transition-colors',
        config.bgColor,
        config.textColor,
        config.borderColor,
        config.hoverColor,
        sizeConfig.badge,
        sizeConfig.gap,
        className
      )}
    >
      <Icon className={cn(sizeConfig.icon, 'flex-shrink-0')} />
      {!iconOnly && <span>{config.label}</span>}
    </Badge>
  );

  if (!showTooltip) {
    return badgeContent;
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          {badgeContent}
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-xs">
          <div className="space-y-2">
            <div className="font-semibold">{config.label}</div>
            <p className="text-sm text-muted-foreground">{config.description}</p>
            <div className="space-y-1">
              <div className="text-xs font-medium">Features:</div>
              <ul className="text-xs text-muted-foreground space-y-0.5">
                {config.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-1">
                    <span className="text-primary mt-0.5">•</span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

// Helper function to get tier info for other components
export const getTierInfo = (tier: VendorTier) => {
  return tierConfigs[tier];
};

// Helper function to check if vendor can upgrade
export const canUpgradeTier = (currentTier: VendorTier): boolean => {
  return currentTier !== 'tier_3_trusted';
};

// Helper function to get next tier
export const getNextTier = (currentTier: VendorTier): VendorTier | null => {
  switch (currentTier) {
    case 'tier_1_basic':
      return 'tier_2_verified';
    case 'tier_2_verified':
      return 'tier_3_trusted';
    default:
      return null;
  }
};