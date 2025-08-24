import { Badge } from '@/components/ui/badge';
import { Shield, Star, Award, Crown } from 'lucide-react';
import { KycTier } from '@/hooks/useKycTiers';

interface KycTierBadgeProps {
  tier: KycTier;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  className?: string;
}

export const KycTierBadge = ({ 
  tier, 
  size = 'md', 
  showIcon = true, 
  className = '' 
}: KycTierBadgeProps) => {
  const tierConfig = {
    tier_1_basic: {
      label: 'Basic',
      icon: Shield,
      colors: 'bg-slate-100 text-slate-700 border-slate-200',
      darkColors: 'dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
    },
    tier_2_business_lite: {
      label: 'Business Lite',
      icon: Star,
      colors: 'bg-blue-100 text-blue-700 border-blue-200',
      darkColors: 'dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700'
    },
    tier_3_verified_business: {
      label: 'Verified Business',
      icon: Award,
      colors: 'bg-emerald-100 text-emerald-700 border-emerald-200',
      darkColors: 'dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-700'
    },
    tier_4_enterprise: {
      label: 'Enterprise',
      icon: Crown,
      colors: 'bg-purple-100 text-purple-700 border-purple-200',
      darkColors: 'dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-700'
    }
  };

  const config = tierConfig[tier];
  const Icon = config.icon;

  const sizeClasses = {
    sm: 'text-xs px-2 py-1 h-5',
    md: 'text-sm px-3 py-1 h-6',
    lg: 'text-base px-4 py-2 h-8'
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5'
  };

  return (
    <Badge
      variant="outline"
      className={`
        font-medium border
        ${config.colors}
        ${config.darkColors}
        ${sizeClasses[size]}
        ${className}
      `}
    >
      {showIcon && (
        <Icon className={`${iconSizes[size]} mr-1.5`} />
      )}
      {config.label}
    </Badge>
  );
};