import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { KycTierUpgradeCard } from './KycTierUpgradeCard';
import { KycTierBadge } from './KycTierBadge';
import { useKycTiers } from '@/hooks/useKycTiers';
import { Wallet, CreditCard, Building, Star, TrendingUp, Clock, CheckCircle } from 'lucide-react';

export const KycTierDashboard = () => {
  const {
    currentTier,
    tierLimits,
    upgradeRequests,
    loading,
    formatCurrency,
    getCurrentTierInfo
  } = useKycTiers();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-8 bg-muted rounded w-1/2"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const currentTierInfo = getCurrentTierInfo();
  const pendingUpgrade = upgradeRequests.find(req => 
    ['pending', 'under_review'].includes(req.request_status)
  );

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">KYC Verification Status</h2>
          <p className="text-muted-foreground">
            Manage your verification level and access enhanced features
          </p>
        </div>
        <KycTierBadge tier={currentTier} size="lg" />
      </div>

      {/* Current Limits Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <Wallet className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {tierLimits ? formatCurrency(tierLimits.wallet_cap) : '---'}
                </div>
                <div className="text-sm text-muted-foreground">Wallet Limit</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {tierLimits ? formatCurrency(tierLimits.daily_limit) : '---'}
                </div>
                <div className="text-sm text-muted-foreground">Daily Limit</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                <Building className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {tierLimits?.listing_limit || '∞'}
                </div>
                <div className="text-sm text-muted-foreground">Property Listings</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                <Star className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {tierLimits?.featured_ads ? 'Yes' : 'No'}
                </div>
                <div className="text-sm text-muted-foreground">Featured Ads</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pending Upgrade Status */}
      {pendingUpgrade && (
        <Card className="border-blue-200 bg-blue-50/50 dark:border-blue-800 dark:bg-blue-950/30">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-blue-600" />
              <div>
                <CardTitle className="text-lg text-blue-900 dark:text-blue-100">
                  Upgrade in Progress
                </CardTitle>
                <CardDescription className="text-blue-700 dark:text-blue-300">
                  Your tier upgrade request is being reviewed
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <div className="text-sm text-blue-600 dark:text-blue-400">
                  Upgrading to: <KycTierBadge tier={pendingUpgrade.requested_tier} size="sm" />
                </div>
                <div className="text-xs text-blue-500 dark:text-blue-500">
                  Submitted: {new Date(pendingUpgrade.created_at).toLocaleDateString()}
                </div>
              </div>
              <div className="text-sm font-medium text-blue-700 dark:text-blue-300 capitalize">
                {pendingUpgrade.request_status.replace('_', ' ')}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Successful Upgrades */}
      {upgradeRequests.filter(req => req.request_status === 'approved').length > 0 && (
        <Card className="border-green-200 bg-green-50/50 dark:border-green-800 dark:bg-green-950/30">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <div>
                <CardTitle className="text-lg text-green-900 dark:text-green-100">
                  Recent Upgrades
                </CardTitle>
                <CardDescription className="text-green-700 dark:text-green-300">
                  Your tier upgrade history
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {upgradeRequests
                .filter(req => req.request_status === 'approved')
                .slice(0, 3)
                .map((request) => (
                  <div key={request.id} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-green-600 dark:text-green-400">Upgraded to:</span>
                      <KycTierBadge tier={request.requested_tier} size="sm" />
                    </div>
                    <span className="text-green-500 dark:text-green-500 text-xs">
                      {new Date(request.created_at).toLocaleDateString()}
                    </span>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Upgrade Card */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <KycTierUpgradeCard />
        
        {/* Current Tier Benefits */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Current Benefits
            </CardTitle>
            <CardDescription>
              What you can do with {currentTierInfo.display_name}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              {currentTierInfo.requirements.map((requirement, index) => (
                <div key={index} className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-foreground">{requirement}</span>
                </div>
              ))}
            </div>

            {tierLimits && (
              <div className="pt-4 border-t space-y-2">
                <h4 className="text-sm font-semibold text-foreground">Access Level</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Escrow Transactions:</span>
                    <span className={tierLimits.escrow_allowed ? 'text-green-600' : 'text-red-600'}>
                      {tierLimits.escrow_allowed ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Rent-to-Own:</span>
                    <span className={tierLimits.rent_to_own_allowed ? 'text-green-600' : 'text-red-600'}>
                      {tierLimits.rent_to_own_allowed ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Featured Ads:</span>
                    <span className={tierLimits.featured_ads ? 'text-green-600' : 'text-red-600'}>
                      {tierLimits.featured_ads ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};