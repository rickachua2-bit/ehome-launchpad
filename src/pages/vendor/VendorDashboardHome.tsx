import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useVendorData } from '@/hooks/useVendorData';
import { useVendorPermissions } from '@/hooks/useVendorPermissions';
import { useToast } from '@/hooks/use-toast';
import { formatCurrency } from '@/lib/utils';
import {
  Store,
  ShoppingCart,
  Wallet,
  Star,
  Plus,
  Eye,
  CreditCard,
  TrendingUp,
  Package,
  Clock,
  Award,
  Bell,
  ArrowRight,
  Crown,
  Zap,
  Shield
} from 'lucide-react';

const VendorDashboardHome = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { vendorData, recentActivity, topProducts, loading, error } = useVendorData();
  const { permissions, getRemainingProducts, getUpgradeMessage, getNextTierRequirements } = useVendorPermissions();

  // Show error notification but don't block dashboard
  useEffect(() => {
    if (error && vendorData === null && !loading) {
      toast({
        title: "Dashboard Notice",
        description: "Some data may be incomplete. Your profile is being set up.",
        variant: "default"
      });
    }
  }, [error, vendorData, loading, toast]);

  const getTierIcon = (tier: string) => {
    switch (tier) {
      case 'tier_1_basic': return <Shield className="w-4 h-4" />;
      case 'tier_2_verified': return <Award className="w-4 h-4" />;
      case 'tier_3_trusted': return <Crown className="w-4 h-4" />;
      default: return <Shield className="w-4 h-4" />;
    }
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'tier_1_basic': return 'bg-muted text-muted-foreground';
      case 'tier_2_verified': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'tier_3_trusted': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6 animate-fade-in">
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
            Fetching your dashboard...
          </h1>
          <p className="text-muted-foreground">Setting up your vendor profile</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-muted rounded w-3/4 mb-2" />
                <div className="h-8 bg-muted rounded w-1/2" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Always show dashboard with fallback data if needed
  const fallbackVendorData = vendorData || {
    id: 'temp',
    business_name: 'New Vendor',
    tier: 'tier_1_basic' as const,
    is_verified: false,
    rating: 0,
    total_reviews: 0,
    total_sales: 0,
    wallet_balance: 0,
    escrow_balance: 0,
    products_count: 0,
    pending_orders: 0,
    fulfillment_rate: 0,
    avg_delivery_time: 0,
    customer_satisfaction: 0
  };


  const kpiData = [
    {
      title: 'Total Products',
      value: (fallbackVendorData.products_count || 0).toString(),
      subtext: `${getRemainingProducts() || 'Unlimited'} remaining`,
      icon: Package,
      gradient: 'from-blue-500 to-blue-600'
    },
    {
      title: 'Pending Orders',
      value: (fallbackVendorData.pending_orders || 0).toString(),
      subtext: 'Need attention',
      icon: Clock,
      gradient: 'from-orange-500 to-orange-600'
    },
    {
      title: 'Wallet Balance',
      value: formatCurrency(fallbackVendorData.wallet_balance || 0),
      subtext: 'Available funds',
      icon: Wallet,
      gradient: 'from-green-500 to-green-600'
    },
    {
      title: 'Average Rating',
      value: fallbackVendorData.rating ? fallbackVendorData.rating.toFixed(1) : '0.0',
      subtext: `${fallbackVendorData.total_reviews || 0} reviews`,
      icon: Star,
      gradient: 'from-purple-500 to-purple-600'
    }
  ];

  const quickActions = [
    {
      title: 'Add New Product',
      description: 'List a new item',
      icon: Plus,
      action: () => navigate('/dashboard/vendor/products/new'),
      primary: true
    },
    {
      title: 'View Orders',
      description: 'Manage transactions',
      icon: ShoppingCart,
      action: () => navigate('/dashboard/vendor/orders'),
      primary: false
    },
    {
      title: 'Withdraw Funds',
      description: 'Transfer to bank',
      icon: CreditCard,
      action: () => navigate('/dashboard/vendor/wallet'),
      primary: false
    },
    {
      title: 'Upgrade Tier',
      description: 'Unlock more features',
      icon: TrendingUp,
      action: () => navigate('/dashboard/vendor/upgrade'),
      primary: false
    }
  ];

  const shouldShowUpgrade = fallbackVendorData.tier !== 'tier_3_trusted';

  return (
    <div className="p-4 md:p-6 space-y-6 animate-fade-in">
      {/* Greeting & Profile Summary */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              Hello {fallbackVendorData.business_name}! 👋
            </h1>
            <p className="text-muted-foreground">Welcome back to your vendor dashboard</p>
          </div>
          
          <div className="flex items-center gap-3">
            <Badge className={`${getTierColor(fallbackVendorData.tier)} flex items-center gap-1`}>
              {getTierIcon(fallbackVendorData.tier)}
              {permissions?.label || 'Basic'}
            </Badge>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpiData.map((kpi, index) => (
          <Card key={kpi.title} className="hover-scale group cursor-pointer border-0 shadow-lg bg-gradient-to-br from-background to-muted/30">
            <CardContent className="p-4 md:p-6">
              <div className="flex items-center justify-between mb-2">
                <div className={`p-2 rounded-lg bg-gradient-to-r ${kpi.gradient} text-white shadow-sm`}>
                  <kpi.icon className="w-4 h-4 md:w-5 md:h-5" />
                </div>
              </div>
              <div className="space-y-1">
                <h3 className="text-xs md:text-sm font-medium text-muted-foreground">
                  {kpi.title}
                </h3>
                <p className="text-lg md:text-2xl font-bold text-foreground">
                  {kpi.value}
                </p>
                <p className="text-xs text-muted-foreground">
                  {kpi.subtext}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <Card className="shadow-lg border-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" />
            Quick Actions
          </CardTitle>
          <CardDescription>
            Manage your store efficiently
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {quickActions.map((action) => (
              <Button
                key={action.title}
                onClick={action.action}
                variant={action.primary ? "default" : "outline"}
                className={`h-auto p-4 flex-col items-start text-left hover-scale ${
                  action.primary 
                    ? "bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary" 
                    : "hover:bg-muted/50"
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <action.icon className="w-5 h-5" />
                  <span className="font-semibold">{action.title}</span>
                </div>
                <span className="text-xs opacity-80">
                  {action.description}
                </span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2">
          <Card className="shadow-lg border-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" />
                Recent Activity
              </CardTitle>
              <CardDescription>
                Your latest business updates
              </CardDescription>
            </CardHeader>
            <CardContent>
              {recentActivity.length > 0 ? (
                <div className="space-y-3">
                  {recentActivity.slice(0, 5).map((activity) => (
                    <div
                      key={activity.id}
                      className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                    >
                      <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground">
                          {activity.title}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {activity.description}
                        </p>
                      </div>
                      {activity.amount && (
                        <div className="text-sm font-semibold text-green-600">
                          {formatCurrency(activity.amount)}
                        </div>
                      )}
                    </div>
                  ))}
                  <Button
                    variant="ghost"
                    className="w-full mt-4"
                    onClick={() => navigate('/dashboard/vendor/activity')}
                  >
                    View All Activity
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No recent activity</p>
                  <p className="text-sm text-muted-foreground">
                    Start selling to see your activity here
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Upgrade Prompt */}
          {shouldShowUpgrade && (
            <Card className="shadow-lg border-0 bg-gradient-to-br from-primary/10 to-primary/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-primary">
                  <TrendingUp className="w-5 h-5" />
                  Upgrade Available
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  {getUpgradeMessage()}
                </p>
                <p className="text-xs text-muted-foreground mb-4">
                  {getNextTierRequirements()}
                </p>
                <Button 
                  className="w-full"
                  onClick={() => navigate('/dashboard/vendor/upgrade')}
                >
                  Upgrade Now
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Notifications */}
          <Card className="shadow-lg border-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-primary" />
                Notifications
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {(fallbackVendorData.pending_orders || 0) > 0 && (
                  <div className="p-3 rounded-lg bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800">
                    <p className="text-sm font-medium text-orange-800 dark:text-orange-200">
                      {fallbackVendorData.pending_orders} pending order{fallbackVendorData.pending_orders! > 1 ? 's' : ''}
                    </p>
                    <p className="text-xs text-orange-600 dark:text-orange-300">
                      Check your orders for items awaiting fulfillment
                    </p>
                  </div>
                )}
                
                {(fallbackVendorData.products_count || 0) === 0 && (
                  <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                    <p className="text-sm font-medium text-blue-800 dark:text-blue-200">
                      Add your first product
                    </p>
                    <p className="text-xs text-blue-600 dark:text-blue-300">
                      Start selling by listing your first item
                    </p>
                  </div>
                )}

                <div className="text-center py-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate('/dashboard/vendor/notifications')}
                  >
                    View All
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default VendorDashboardHome;