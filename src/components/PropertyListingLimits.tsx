import React, { useState, useEffect } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  AlertTriangle, 
  ArrowUp, 
  Lock, 
  Plus,
  CheckCircle
} from 'lucide-react';
import { KycTierBadge } from './KycTierBadge';
import { KycTier } from '@/hooks/useKycTiers';
import { supabase } from '@/integrations/supabase/client';

interface PropertyListingLimitsProps {
  userId?: string;
  onUpgradeClick?: () => void;
  currentPropertyCount?: number;
  className?: string;
}

export const PropertyListingLimits: React.FC<PropertyListingLimitsProps> = ({
  userId,
  onUpgradeClick,
  currentPropertyCount,
  className = ""
}) => {
  const [propertyCount, setPropertyCount] = useState(currentPropertyCount || 0);
  const [loading, setLoading] = useState(!currentPropertyCount);
  const [canAddProperty, setCanAddProperty] = useState(true);
  const [currentTier, setCurrentTier] = useState<KycTier>('tier_1_basic');
  const [maxProperties, setMaxProperties] = useState<number | null>(5);

  useEffect(() => {
    if (!currentPropertyCount) {
      loadPropertyCount();
    }
    loadUserTierInfo();
  }, [currentPropertyCount, userId]);

  useEffect(() => {
    if (propertyCount >= 0 && maxProperties !== null) {
      validatePropertyLimit();
    }
  }, [propertyCount, currentTier]);

  const loadUserTierInfo = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const targetUserId = userId || user?.id;
      
      if (!targetUserId) return;

      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('kyc_tier')
        .eq('id', targetUserId)
        .single();

      if (userError) throw userError;

      const tier = userData?.kyc_tier as KycTier || 'tier_1_basic';
      setCurrentTier(tier);

      // Set max properties based on tier
      const tierLimits = {
        'tier_1_basic': 5,
        'tier_2_business_lite': 20,
        'tier_3_verified_business': null,
        'tier_4_enterprise': null
      };
      
      setMaxProperties(tierLimits[tier]);
    } catch (error) {
      console.error('Error loading tier info:', error);
    }
  };

  const loadPropertyCount = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      const targetUserId = userId || user?.id;
      
      if (!targetUserId) return;

      const { data, error } = await supabase
        .from('properties')
        .select('id')
        .eq('agent_id', targetUserId);

      if (error) throw error;
      
      setPropertyCount(data?.length || 0);
    } catch (error) {
      console.error('Error loading property count:', error);
    } finally {
      setLoading(false);
    }
  };

  const validatePropertyLimit = async () => {
    try {
      const result = await supabase.functions.invoke('kyc-tier-validation', {
        body: {
          user_id: userId,
          validation_type: 'property_listing',
          current_count: propertyCount
        }
      });

      if (result.data) {
        setCanAddProperty(result.data.allowed);
      }
    } catch (error) {
      console.error('Error validating property limit:', error);
    }
  };

  const getMaxProperties = (): number | null => {
    return maxProperties;
  };

  const getProgressPercentage = (): number => {
    const maxProps = getMaxProperties();
    if (maxProps === null) return 0; // Unlimited
    return Math.round((propertyCount / maxProps) * 100);
  };

  const getNextTierBenefit = (tier: KycTier): string => {
    switch (tier) {
      case 'tier_1_basic':
        return 'Upgrade to Tier 2 for 20 property listings';
      case 'tier_2_business_lite':
        return 'Upgrade to Tier 3 for unlimited listings';
      default:
        return '';
    }
  };

  const getTierDisplayName = (tier: KycTier): string => {
    const names = {
      'tier_1_basic': 'Tier 1 - Basic',
      'tier_2_business_lite': 'Tier 2 - Business',
      'tier_3_verified_business': 'Tier 3 - Fully Verified',
      'tier_4_enterprise': 'Tier 4 - Enterprise'
    };
    return names[tier] || tier;
  };

  const getWarningThreshold = (): number => {
    const maxProps = getMaxProperties();
    if (maxProps === null) return Infinity;
    return Math.floor(maxProps * 0.8); // 80% threshold
  };

  if (loading) {
    return (
      <div className={`animate-pulse ${className}`}>
        <div className="h-20 bg-muted rounded-lg"></div>
      </div>
    );
  }

  const maxProps = getMaxProperties();
  const progressPercentage = getProgressPercentage();
  const warningThreshold = getWarningThreshold();
  const nextTierBenefit = getNextTierBenefit(currentTier);

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Current Tier Status */}
      <div className="flex items-center justify-between">
        <KycTierBadge tier={currentTier} />
        {onUpgradeClick && nextTierBenefit && (
          <Button variant="outline" size="sm" onClick={onUpgradeClick}>
            <ArrowUp className="w-4 h-4 mr-1" />
            Upgrade
          </Button>
        )}
      </div>

      {/* Property Listing Progress */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Property Listings</span>
          <span className="text-sm text-muted-foreground">
            {propertyCount}{maxProps !== null ? ` / ${maxProps}` : ' (Unlimited)'}
          </span>
        </div>
        
        {maxProps !== null && (
          <Progress 
            value={progressPercentage} 
            className={`w-full ${progressPercentage >= 90 ? 'progress-danger' : progressPercentage >= 80 ? 'progress-warning' : ''}`}
          />
        )}
      </div>

      {/* Warnings and Notifications */}
      {!canAddProperty && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <div className="space-y-2">
              <p>
                You have reached the maximum {maxProps} property listings allowed for {getTierDisplayName(currentTier)}.
              </p>
              {nextTierBenefit && (
                <p className="text-sm">
                  <strong>Upgrade to unlock more:</strong> {nextTierBenefit}
                </p>
              )}
              {onUpgradeClick && (
                <Button variant="outline" size="sm" onClick={onUpgradeClick} className="mt-2">
                  <ArrowUp className="w-4 h-4 mr-1" />
                  Upgrade Now
                </Button>
              )}
            </div>
          </AlertDescription>
        </Alert>
      )}

      {canAddProperty && propertyCount >= warningThreshold && maxProps !== null && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <div className="space-y-2">
              <p>
                You're approaching your listing limit ({propertyCount}/{maxProps}). 
                {nextTierBenefit && ` ${nextTierBenefit}.`}
              </p>
              {onUpgradeClick && nextTierBenefit && (
                <Button variant="outline" size="sm" onClick={onUpgradeClick} className="mt-2">
                  <ArrowUp className="w-4 h-4 mr-1" />
                  Upgrade Now
                </Button>
              )}
            </div>
          </AlertDescription>
        </Alert>
      )}

      {maxProps === null && (
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>
            <p>🎉 You have unlimited property listings! Create as many listings as you need.</p>
          </AlertDescription>
        </Alert>
      )}

      {/* Quick Action Button */}
      <div className="flex items-center justify-between pt-2 border-t">
        <div className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          <span className="text-sm font-medium">Add New Property</span>
        </div>
        
        {canAddProperty ? (
          <Badge variant="default" className="text-green-600">
            <CheckCircle className="w-3 h-3 mr-1" />
            Available
          </Badge>
        ) : (
          <Badge variant="destructive">
            <Lock className="w-3 h-3 mr-1" />
            Limit Reached
          </Badge>
        )}
      </div>
    </div>
  );
};