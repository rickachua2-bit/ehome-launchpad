import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { useNigerianSubscriptions } from '@/hooks/useNigerianSubscriptions';
import { useAuth } from '@/hooks/useAuth';
import { 
  Crown, 
  Star, 
  Shield, 
  Check, 
  AlertTriangle,
  RefreshCw,
  CreditCard,
  Calendar,
  TrendingUp,
  Users,
  Package,
  Truck
} from 'lucide-react';
import { format, addMonths, addDays } from 'date-fns';
import { toast } from 'sonner';

export const NigerianSubscriptionDashboard = () => {
  const { user, profile } = useAuth();
  const {
    subscriptionTiers,
    userSubscription,
    loading,
    subscribeToPlan,
    cancelSubscription,
    changeSubscription,
    getSubscriptionStatus,
    hasActiveSubscription,
    getRemainingDays,
    formatPrice,
    refreshSubscriptions
  } = useNigerianSubscriptions();

  const [showUpgradeDialog, setShowUpgradeDialog] = useState(false);
  const [selectedTier, setSelectedTier] = useState<string>('');
  const [selectedCycle, setSelectedCycle] = useState<'monthly' | 'quarterly' | 'yearly'>('monthly');
  const [subscribing, setSubscribing] = useState(false);

  const roleIcons = {
    agent: Users,
    vendor: Package,
    logistics_provider: Truck,
    end_user: Users
  };

  const tierIcons = {
    basic: Shield,
    pro: Star,
    premium: Crown
  };

  const tierColors = {
    basic: 'text-blue-600',
    pro: 'text-purple-600',
    premium: 'text-amber-600'
  };

  const getRoleDisplayName = (role: string) => {
    switch (role) {
      case 'agent': return 'Property Agent';
      case 'vendor': return 'Service Vendor';
      case 'logistics_provider': return 'Logistics Provider';
      case 'end_user': return 'Property Professional';
      default: return 'Professional';
    }
  };

  const handleSubscribe = async () => {
    if (!selectedTier) {
      toast.error('Please select a subscription plan');
      return;
    }

    try {
      setSubscribing(true);
      
      const selectedTierData = subscriptionTiers.find(t => t.id === selectedTier);
      if (!selectedTierData) {
        toast.error('Invalid subscription plan selected');
        return;
      }

      // Show loading toast
      toast.loading('Processing your subscription...', {
        id: 'subscription-loading'
      });

      const success = await subscribeToPlan(selectedTier, selectedCycle, 'paystack');
      
      // Dismiss loading toast
      toast.dismiss('subscription-loading');
      
      if (success) {
        toast.success(`Successfully subscribed to ${selectedTierData.name}!`);
        setShowUpgradeDialog(false);
        setSelectedTier('');
        
        // Refresh subscription data after successful payment
        setTimeout(() => {
          refreshSubscriptions();
        }, 2000);
      } else {
        toast.error('Subscription failed. Please try again.');
      }
    } catch (error: any) {
      console.error('Subscription error:', error);
      toast.dismiss('subscription-loading');
      toast.error(error.message || 'An error occurred during subscription');
    } finally {
      setSubscribing(false);
    }
  };

  const getFeatureList = (features: Record<string, any>) => {
    const featureList = [];
    
    if (features.priority_support) featureList.push('Priority Support');
    if (features.analytics) featureList.push(`${features.analytics} Analytics`);
    if (features.verification_badge) featureList.push('Verification Badge');
    if (features.featured_placement) featureList.push('Featured Placement');
    if (features.lead_generation) featureList.push('Lead Generation');
    if (features.bulk_upload) featureList.push('Bulk Upload');
    if (features.vehicle_tracking) featureList.push('Vehicle Tracking');
    if (features.route_optimization) featureList.push('Route Optimization');
    if (features.insurance_coverage) featureList.push('Insurance Coverage');
    if (features.commission_rate) featureList.push(`${features.commission_rate} Commission Rate`);
    
    return featureList;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <RefreshCw className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <Crown className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">Login Required</h3>
            <p className="text-muted-foreground">Please login to manage your subscription</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const status = getSubscriptionStatus();
  const remainingDays = getRemainingDays();
  const RoleIcon = roleIcons[profile.primary_role as keyof typeof roleIcons] || Users;

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Subscription Management</h1>
            <p className="text-muted-foreground flex items-center gap-2 mt-1">
              <RoleIcon className="w-4 h-4" />
              {getRoleDisplayName(profile.primary_role)}
            </p>
          </div>
          <Button variant="outline" onClick={refreshSubscriptions}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>

        {/* Current Subscription Status */}
        {hasActiveSubscription() && userSubscription ? (
          <Card className="card-elevated bg-gradient-to-br from-primary/10 via-background to-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {(() => {
                  const Icon = tierIcons[userSubscription.subscription_tier?.tier_level as keyof typeof tierIcons] || Shield;
                  return <Icon className={`w-5 h-5 ${tierColors[userSubscription.subscription_tier?.tier_level as keyof typeof tierColors] || 'text-primary'}`} />;
                })()}
                {userSubscription.subscription_tier?.name}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <Badge variant={status === 'active' ? 'default' : 'destructive'}>
                    {status}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Expires In</p>
                  <p className="font-semibold">{remainingDays} days</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Billing</p>
                  <p className="font-semibold">{userSubscription.billing_cycle}</p>
                </div>
              </div>

              {remainingDays <= 7 && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-yellow-600" />
                    <p className="text-yellow-800 font-medium">
                      Your subscription expires in {remainingDays} days
                    </p>
                  </div>
                  <p className="text-yellow-700 text-sm mt-1">
                    Renew now to avoid service interruption
                  </p>
                </div>
              )}

              {userSubscription.subscription_tier && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm text-muted-foreground">Listings Used</p>
                    <p className="text-sm">
                      {userSubscription.subscription_tier.is_unlimited_listings 
                        ? 'Unlimited' 
                        : `0 / ${userSubscription.subscription_tier.max_listings}`
                      }
                    </p>
                  </div>
                  {!userSubscription.subscription_tier.is_unlimited_listings && (
                    <Progress value={0} className="h-2" />
                  )}
                </div>
              )}

              <div className="flex gap-2">
                <Button onClick={() => setShowUpgradeDialog(true)}>
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Upgrade Plan
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => userSubscription && cancelSubscription(userSubscription.id)}
                >
                  Cancel Subscription
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-dashed border-2">
            <CardContent className="p-6 text-center">
              <Crown className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">No Active Subscription</h3>
              <p className="text-muted-foreground mb-4">
                Choose a plan to unlock premium features for your {getRoleDisplayName(profile.primary_role)} account
              </p>
              <Button 
                onClick={() => {
                  setShowUpgradeDialog(true);
                  // Set default tier to the first available tier
                  if (subscriptionTiers.length > 0) {
                    setSelectedTier(subscriptionTiers[0].id);
                  }
                }}
                disabled={loading}
                className="min-w-32"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Loading...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Crown className="w-4 h-4" />
                    Subscribe Now
                  </div>
                )}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Subscription Plans */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {subscriptionTiers.map((tier) => {
            const TierIcon = tierIcons[tier.tier_level];
            const isCurrentPlan = userSubscription?.tier_id === tier.id;
            const features = getFeatureList(tier.features);

            return (
              <Card 
                key={tier.id} 
                className={`${isCurrentPlan ? 'ring-2 ring-primary' : ''} relative overflow-hidden`}
              >
                {tier.tier_level === 'premium' && (
                  <div className="absolute top-0 right-0 bg-gradient-to-l from-amber-500 to-amber-600 text-white px-3 py-1 text-xs font-medium">
                    MOST POPULAR
                  </div>
                )}
                
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TierIcon className={`w-5 h-5 ${tierColors[tier.tier_level]}`} />
                    {tier.name}
                    {isCurrentPlan && (
                      <Badge variant="outline" className="ml-auto">Current</Badge>
                    )}
                  </CardTitle>
                  <p className="text-muted-foreground text-sm">{tier.description}</p>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <div>
                    <div className="text-3xl font-bold">
                      {formatPrice(tier.price_monthly)}
                      <span className="text-sm font-normal text-muted-foreground">/month</span>
                    </div>
                    {tier.price_yearly && (
                      <p className="text-sm text-muted-foreground">
                        Save {Math.round((1 - (tier.price_yearly / 12) / tier.price_monthly) * 100)}% 
                        with yearly billing
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Listings</span>
                      <span className="font-medium">
                        {tier.is_unlimited_listings ? 'Unlimited' : tier.max_listings}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span>Featured Listings</span>
                      <span className="font-medium">{tier.featured_listings}</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm font-medium">Features</p>
                    <ul className="space-y-1">
                      {features.slice(0, 4).map((feature, index) => (
                        <li key={index} className="flex items-center gap-2 text-sm">
                          <Check className="w-3 h-3 text-success" />
                          {feature}
                        </li>
                      ))}
                      {features.length > 4 && (
                        <li className="text-xs text-muted-foreground">
                          +{features.length - 4} more features
                        </li>
                      )}
                    </ul>
                  </div>

                  <Button 
                    className="w-full" 
                    variant={isCurrentPlan ? "outline" : "default"}
                    disabled={isCurrentPlan}
                    onClick={() => {
                      setSelectedTier(tier.id);
                      setShowUpgradeDialog(true);
                    }}
                  >
                    {isCurrentPlan ? 'Current Plan' : 'Choose Plan'}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Subscription Dialog */}
        <Dialog open={showUpgradeDialog} onOpenChange={setShowUpgradeDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Subscribe to Plan</DialogTitle>
            </DialogHeader>
            
            {selectedTier && (
              <div className="space-y-4">
                {(() => {
                  const tier = subscriptionTiers.find(t => t.id === selectedTier);
                  if (!tier) return null;

                  const prices = {
                    monthly: tier.price_monthly,
                    quarterly: tier.price_quarterly || tier.price_monthly * 3,
                    yearly: tier.price_yearly || tier.price_monthly * 12
                  };

                  return (
                    <>
                      <div className="text-center">
                        <h3 className="text-lg font-semibold">{tier.name}</h3>
                        <p className="text-muted-foreground">{tier.description}</p>
                      </div>

                      <div>
                        <label className="text-sm font-medium">Billing Cycle</label>
                        <Select value={selectedCycle} onValueChange={(value: any) => setSelectedCycle(value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="monthly">
                              Monthly - {formatPrice(prices.monthly)}
                            </SelectItem>
                            <SelectItem value="quarterly">
                              Quarterly - {formatPrice(prices.quarterly)}
                              <span className="text-xs text-success ml-2">
                                (Save {Math.round((1 - prices.quarterly / (prices.monthly * 3)) * 100)}%)
                              </span>
                            </SelectItem>
                            <SelectItem value="yearly">
                              Yearly - {formatPrice(prices.yearly)}
                              <span className="text-xs text-success ml-2">
                                (Save {Math.round((1 - prices.yearly / (prices.monthly * 12)) * 100)}%)
                              </span>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="bg-muted/50 rounded-lg p-4">
                        <div className="flex justify-between items-center">
                          <span>Total Amount</span>
                          <span className="text-lg font-bold">
                            {formatPrice(prices[selectedCycle])}
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button 
                          onClick={handleSubscribe} 
                          disabled={subscribing || !selectedTier}
                          className="flex-1 min-w-32"
                        >
                          {subscribing ? (
                            <div className="flex items-center gap-2">
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              Processing...
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <CreditCard className="w-4 h-4" />
                              Pay with Paystack
                            </div>
                          )}
                        </Button>
                        <Button 
                          variant="outline" 
                          onClick={() => setShowUpgradeDialog(false)}
                          disabled={subscribing}
                        >
                          Cancel
                        </Button>
                      </div>
                    </>
                  );
                })()}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};