import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Crown, 
  Star, 
  Upload, 
  AlertTriangle, 
  CheckCircle, 
  Calendar,
  TrendingUp
} from 'lucide-react';
import { useProviderSubscriptions } from '@/hooks/useProviderSubscriptions';
import { useFeaturedListings } from '@/hooks/useFeaturedListings';
import { ProviderUpgradePrompt } from './ProviderUpgradePrompt';
import { FeaturedListingButton } from './FeaturedListingButton';
import { PaymentMethodManager } from './PaymentMethodManager';
import { AutoRenewalSettings } from './AutoRenewalSettings';
import { SubscriptionNotifications } from './SubscriptionNotifications';

interface ProviderSubscriptionManagementProps {
  providerType: 'agent' | 'developer' | 'vendor' | 'logistics' | 'handyman';
  providerId: string;
  currentUploads?: number;
}

export const ProviderSubscriptionManagement = ({
  providerType,
  providerId,
  currentUploads = 0
}: ProviderSubscriptionManagementProps) => {
  const [showUpgradePrompt, setShowUpgradePrompt] = useState(false);
  
  const {
    subscriptions,
    availablePlans,
    providerLimits,
    loading,
    hasActiveExpansionPlan,
    getExpansionDaysRemaining,
    getUploadLimit
  } = useProviderSubscriptions(providerType, providerId);

  const {
    featuredListings,
    featuredPricing,
    loading: featuredLoading
  } = useFeaturedListings(providerType, providerId);

  const [uploadLimit, setUploadLimit] = useState<number | null>(null);

  // Get current upload limit
  const getCurrentUploadLimit = async () => {
    try {
      const limit = await getUploadLimit(providerId);
      setUploadLimit(limit);
    } catch (error) {
      console.error('Error getting upload limit:', error);
    }
  };

  // Effect to load upload limit
  useState(() => {
    getCurrentUploadLimit();
  });

  const expansionPlan = availablePlans.find(p => p.plan_type === 'expansion');
  const activeExpansion = subscriptions.find(s => 
    s.subscription_plans?.plan_type === 'expansion' && 
    s.status === 'active' &&
    new Date(s.expires_at) > new Date()
  );

  const uploadPercentage = uploadLimit ? (currentUploads / uploadLimit) * 100 : 0;
  const isNearLimit = uploadPercentage >= 80;
  const isAtLimit = currentUploads >= (uploadLimit || 20);

  const getUploadStatusColor = () => {
    if (isAtLimit) return 'text-destructive';
    if (isNearLimit) return 'text-yellow-600';
    return 'text-primary';
  };

  const getUploadIcon = () => {
    if (isAtLimit) return AlertTriangle;
    if (isNearLimit) return AlertTriangle;
    return Upload;
  };

  if (loading || featuredLoading) {
    return (
      <div className="space-y-4">
        <div className="h-32 bg-muted rounded-lg animate-pulse" />
        <div className="h-24 bg-muted rounded-lg animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Upload Limits Card */}
      <Card className={isAtLimit ? 'border-destructive' : isNearLimit ? 'border-yellow-500' : ''}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {(() => {
              const Icon = getUploadIcon();
              return <Icon className={`h-5 w-5 ${getUploadStatusColor()}`} />;
            })()}
            Upload Limits
            {hasActiveExpansionPlan() && (
              <Badge className="bg-gradient-to-r from-purple-500 to-blue-500 text-white">
                Expanded
              </Badge>
            )}
          </CardTitle>
          <CardDescription>
            Track your current usage and upgrade options
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center">
            <span>Current Usage</span>
            <span className={`font-medium ${getUploadStatusColor()}`}>
              {currentUploads} / {uploadLimit || 20} uploads
            </span>
          </div>
          
          <Progress 
            value={uploadPercentage} 
            className={`w-full ${isAtLimit ? '[&>div]:bg-destructive' : isNearLimit ? '[&>div]:bg-yellow-500' : ''}`}
          />

          {isAtLimit && (
            <Alert className="border-destructive bg-destructive/10">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                You've reached your upload limit. Upgrade to add more listings.
              </AlertDescription>
            </Alert>
          )}

          {isNearLimit && !isAtLimit && (
            <Alert className="border-yellow-500 bg-yellow-50">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                You're approaching your upload limit ({uploadPercentage.toFixed(0)}% used).
              </AlertDescription>
            </Alert>
          )}

          {hasActiveExpansionPlan() && (
            <Alert className="border-primary bg-primary/10">
              <CheckCircle className="h-4 w-4" />
              <AlertDescription className="flex items-center justify-between">
                <span>
                  Expansion plan active - {getExpansionDaysRemaining()} days remaining
                </span>
                <Badge variant="outline">
                  +{providerLimits?.expansion_bonus_uploads || 50} uploads
                </Badge>
              </AlertDescription>
            </Alert>
          )}

          {(isAtLimit || isNearLimit) && !hasActiveExpansionPlan() && (
            <Button 
              onClick={() => setShowUpgradePrompt(true)}
              className="w-full"
              variant={isAtLimit ? "default" : "outline"}
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              Upgrade to Expansion Plan
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Active Subscriptions */}
      {subscriptions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-yellow-500" />
              Active Subscriptions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {subscriptions.map((subscription) => (
              <div key={subscription.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="space-y-1">
                  <h4 className="font-medium">{subscription.subscription_plans?.plan_name}</h4>
                  <p className="text-sm text-muted-foreground">
                    Expires: {new Date(subscription.expires_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className="bg-green-100 text-green-800">
                    {subscription.status}
                  </Badge>
                  <span className="font-medium">
                    ₦{subscription.amount_paid.toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Featured Listings */}
      {featuredListings.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-500" />
              Featured Listings
            </CardTitle>
            <CardDescription>
              Your currently featured listings
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {featuredListings.map((featured) => (
              <div key={featured.id} className="flex items-center justify-between p-4 border rounded-lg bg-gradient-to-r from-yellow-50 to-amber-50">
                <div className="space-y-1">
                  <h4 className="font-medium">
                    Featured {featured.listing_type} listing
                  </h4>
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    Expires: {new Date(featured.expires_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className="bg-gradient-to-r from-yellow-500 to-amber-500 text-white">
                    {featured.featured_duration}
                  </Badge>
                  <span className="font-medium">
                    ₦{featured.price_paid.toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {!hasActiveExpansionPlan() && expansionPlan && (
          <Button 
            variant="outline" 
            onClick={() => setShowUpgradePrompt(true)}
            className="h-20 flex-col"
          >
            <TrendingUp className="h-6 w-6 mb-2" />
            <span>Expand Upload Limit</span>
            <span className="text-xs text-muted-foreground">
              ₦{expansionPlan.price.toLocaleString()}/month
            </span>
          </Button>
        )}
      </div>

      {/* Subscription Notifications */}
      <SubscriptionNotifications
        providerType={providerType}
        providerId={providerId}
      />

      {/* Payment Method Management */}
      <PaymentMethodManager
        providerType={providerType}
        providerId={providerId}
        onPaymentMethodAdded={() => {
          // Refresh subscriptions data when payment method is added
          window.location.reload();
        }}
      />

      {/* Auto-Renewal Settings */}
      {subscriptions.length > 0 && (
        <AutoRenewalSettings
          providerType={providerType}
          providerId={providerId}
          subscriptionId={subscriptions[0]?.id}
          type="subscription"
        />
      )}

      {/* Featured Listings Auto-Renewal */}
      {featuredListings.length > 0 && featuredListings.map((listing) => (
        <AutoRenewalSettings
          key={listing.id}
          providerType={providerType}
          providerId={providerId}
          featuredListingId={listing.id}
          type="featured_listing"
        />
      ))}

      {/* Upgrade Prompt Modal */}
      {showUpgradePrompt && (
        <ProviderUpgradePrompt
          providerType={providerType}
          providerId={providerId}
          currentUploadCount={currentUploads}
          onUpgrade={() => setShowUpgradePrompt(false)}
        />
      )}
    </div>
  );
};