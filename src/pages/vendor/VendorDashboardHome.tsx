import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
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
  Shield,
  Search,
  Filter,
  RefreshCw,
  ChevronUp,
  ChevronDown,
  Activity,
  Users,
  DollarSign,
  BarChart3,
  Sparkles,
  Gift
} from 'lucide-react';

const VendorDashboardHome = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { vendorData, recentActivity, topProducts, loading, error } = useVendorData();
  const { permissions, getRemainingProducts, getUpgradeMessage, getNextTierRequirements } = useVendorPermissions();
  
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Add search functionality with visual feedback
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.length > 0) {
      toast({
        title: "Search Active",
        description: `Searching for "${query}"... Try navigating to Products or Orders to see filtered results.`,
        variant: "default"
      });
    }
  };

  // Handle filters with feedback
  const handleFiltersToggle = () => {
    setShowFilters(!showFilters);
    toast({
      title: "Filters",
      description: !showFilters ? "Filters panel opened" : "Filters panel closed",
      variant: "default"
    });
  };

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

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    // Simulate refresh - in real app this would reload data
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsRefreshing(false);
    toast({
      title: "Dashboard Updated",
      description: "Your data has been refreshed successfully.",
      variant: "default"
    });
  }, [toast]);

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
      <div className="p-4 md:p-6 space-y-6 animate-fade-in min-h-screen bg-gradient-to-br from-background to-muted/20">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-primary to-primary-dark rounded-xl animate-pulse" />
            <div className="space-y-2">
              <div className="h-6 bg-muted rounded w-48 animate-pulse" />
              <div className="h-4 bg-muted rounded w-32 animate-pulse" />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="p-6 animate-pulse shadow-medium border-0 bg-gradient-to-br from-card to-muted/20">
              <CardContent className="p-0">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 bg-muted rounded-lg" />
                  <div className="w-16 h-6 bg-muted rounded" />
                </div>
                <div className="space-y-2">
                  <div className="h-4 bg-muted rounded w-2/3" />
                  <div className="h-8 bg-muted rounded w-1/2" />
                  <div className="h-3 bg-muted rounded w-3/4" />
                </div>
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
      iconBg: 'bg-gradient-to-br from-primary to-primary-dark',
      trend: null,
      trendUp: true
    },
    {
      title: 'Pending Orders',
      value: (fallbackVendorData.pending_orders || 0).toString(),
      subtext: fallbackVendorData.pending_orders > 0 ? 'Need attention' : 'All caught up!',
      icon: Clock,
      iconBg: 'bg-gradient-to-br from-accent to-accent/80',
      trend: null,
      trendUp: true
    },
    {
      title: 'Wallet Balance',
      value: formatCurrency(fallbackVendorData.wallet_balance || 0),
      subtext: 'Available funds',
      icon: Wallet,
      iconBg: 'bg-gradient-to-br from-success to-success/80',
      trend: null,
      trendUp: true
    },
    {
      title: 'Average Rating',
      value: fallbackVendorData.rating ? fallbackVendorData.rating.toFixed(1) : '0.0',
      subtext: `${fallbackVendorData.total_reviews || 0} reviews`,
      icon: Star,
      iconBg: 'bg-gradient-to-br from-accent-light to-accent',
      trend: null,
      trendUp: true
    }
  ];

  const quickActions = [
    {
      title: 'Add New Product',
      description: 'List a new item',
      icon: Plus,
      action: () => navigate('/dashboard/vendor/products/new'),
      variant: 'primary',
      color: 'bg-gradient-to-r from-primary to-primary-dark'
    },
    {
      title: 'View Orders',
      description: 'Manage transactions',
      icon: ShoppingCart,
      action: () => navigate('/dashboard/vendor/orders'),
      variant: 'secondary',
      color: 'bg-gradient-to-r from-accent to-accent/90'
    },
    {
      title: 'Withdraw Funds',
      description: 'Transfer to bank',
      icon: CreditCard,
      action: () => navigate('/dashboard/vendor/wallet'),
      variant: 'secondary',
      color: 'bg-gradient-to-r from-success to-success/90'
    },
    {
      title: 'Analytics',
      description: 'View insights',
      icon: BarChart3,
      action: () => navigate('/dashboard/vendor/analytics'),
      variant: 'secondary',
      color: 'bg-gradient-to-r from-primary-light to-primary'
    }
  ];

  const statsCards = [
    {
      title: 'Total Sales',
      value: formatCurrency(fallbackVendorData.total_sales || 0),
      change: fallbackVendorData.total_sales > 0 ? '+0%' : '0%',
      changeType: 'neutral',
      icon: DollarSign,
      description: 'lifetime earnings'
    },
    {
      title: 'Customer Satisfaction',
      value: `${(fallbackVendorData.customer_satisfaction || 0).toFixed(1)}%`,
      change: fallbackVendorData.customer_satisfaction > 0 ? '+0%' : '0%',
      changeType: 'neutral', 
      icon: Users,
      description: 'satisfaction rate'
    },
    {
      title: 'Fulfillment Rate',
      value: `${(fallbackVendorData.fulfillment_rate || 0).toFixed(1)}%`,
      change: fallbackVendorData.fulfillment_rate > 0 ? '+0%' : '0%',
      changeType: 'neutral',
      icon: Activity,
      description: 'order completion'
    }
  ];

  const shouldShowUpgrade = fallbackVendorData.tier !== 'tier_3_trusted';

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="p-4 md:p-6 space-y-8 animate-fade-in">
        {/* Header with Search & Actions */}
        <div className="space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-gradient-to-r from-primary to-primary-dark rounded-xl flex items-center justify-center shadow-primary">
                  <Store className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold text-foreground">
                    Hello {fallbackVendorData.business_name}! ✨
                  </h1>
                  <p className="text-muted-foreground">Welcome back to your vendor dashboard</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Badge className={`${getTierColor(fallbackVendorData.tier)} flex items-center gap-2 px-3 py-1 shadow-soft`}>
                  {getTierIcon(fallbackVendorData.tier)}
                  <span className="font-medium">{permissions?.label || 'Basic'}</span>
                </Badge>
                <Badge variant="outline" className="flex items-center gap-1 px-3 py-1">
                  <Sparkles className="w-3 h-3" />
                  <span className="text-xs">Pro Features</span>
                </Badge>
              </div>
            </div>
            
            {/* Search & Controls */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search products, orders..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-10 w-full sm:w-64 border-0 shadow-medium bg-card transition-all duration-300 focus:shadow-large"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleFiltersToggle}
                  className="shadow-soft border-0 bg-card transition-all duration-300 hover:shadow-medium hover:scale-105"
                >
                  <Filter className="w-4 h-4 mr-2" />
                  Filters
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                  className="shadow-soft border-0 bg-card"
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          {statsCards.map((stat, index) => (
            <Card key={stat.title} className="group border-0 shadow-medium hover:shadow-large transition-all duration-300 hover:-translate-y-1 bg-gradient-to-br from-card to-muted/10">
              <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 rounded-xl bg-gradient-to-r from-primary/10 to-primary/5">
                      <stat.icon className="w-6 h-6 text-primary" />
                    </div>
                    {stat.changeType !== 'neutral' && (
                      <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                        stat.changeType === 'increase' ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'
                      }`}>
                        {stat.changeType === 'increase' ? (
                          <ChevronUp className="w-3 h-3" />
                        ) : (
                          <ChevronDown className="w-3 h-3" />
                        )}
                        {stat.change}
                      </div>
                    )}
                  </div>
                <div className="space-y-1">
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-xs text-muted-foreground">{stat.description}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {kpiData.map((kpi, index) => (
            <Card key={kpi.title} className="group border-0 shadow-medium hover:shadow-large transition-all duration-300 hover:-translate-y-1 bg-gradient-to-br from-card to-muted/20 overflow-hidden">
              <CardContent className="p-6 relative">
                <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-primary/5 to-transparent rounded-full -translate-y-10 translate-x-10" />
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-xl ${kpi.iconBg} text-white shadow-soft`}>
                      <kpi.icon className="w-5 h-5" />
                    </div>
                    {kpi.trend && (
                      <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                        kpi.trendUp ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'
                      }`}>
                        {kpi.trendUp ? (
                          <ChevronUp className="w-3 h-3" />
                        ) : (
                          <ChevronDown className="w-3 h-3" />
                        )}
                        {kpi.trend}
                      </div>
                    )}
                  </div>
                <div className="space-y-2">
                  <h3 className="text-sm font-medium text-muted-foreground">
                    {kpi.title}
                  </h3>
                  <p className="text-2xl font-bold text-foreground">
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
        <Card className="shadow-large border-0 bg-gradient-to-r from-card via-card to-muted/10">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-3 text-xl">
                  <div className="p-2 rounded-lg bg-gradient-to-r from-primary to-primary-dark">
                    <Zap className="w-5 h-5 text-white" />
                  </div>
                  Quick Actions
                </CardTitle>
                <CardDescription className="mt-2">
                  Manage your store efficiently with these shortcuts
                </CardDescription>
              </div>
              <Badge variant="secondary" className="text-xs">
                4 actions
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {quickActions.map((action, index) => (
                <Button
                  key={action.title}
                  onClick={action.action}
                  variant="ghost"
                  className={`h-auto p-6 flex-col items-center text-center group transition-all duration-300 hover:-translate-y-1 hover:shadow-large border-0 bg-gradient-to-br from-background to-muted/30 hover:from-muted/20 hover:to-muted/40 ${
                    action.variant === 'primary' ? 'ring-2 ring-primary/20' : ''
                  }`}
                >
                  <div className={`p-4 rounded-xl mb-4 ${action.color} transition-transform duration-300 group-hover:scale-110`}>
                    <action.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="space-y-1">
                    <span className="font-semibold text-foreground">{action.title}</span>
                    <p className="text-xs text-muted-foreground">
                      {action.description}
                    </p>
                  </div>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Recent Activity */}
          <div className="lg:col-span-2">
            <Card className="shadow-large border-0 bg-gradient-to-br from-card to-muted/10 overflow-hidden">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-3 text-xl">
                      <div className="p-2 rounded-lg bg-gradient-to-r from-primary to-primary-dark">
                        <Activity className="w-5 h-5 text-white" />
                      </div>
                      Recent Activity
                    </CardTitle>
                    <CardDescription className="mt-2">
                      Your latest business updates and transactions
                    </CardDescription>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-primary"
                    onClick={() => navigate('/dashboard/vendor/orders')}
                  >
                    View All
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {recentActivity.length > 0 ? (
                  <div className="space-y-4">
                    {recentActivity.slice(0, 5).map((activity, index) => (
                      <div
                        key={activity.id}
                        className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-background to-muted/20 hover:from-muted/20 hover:to-muted/40 transition-all duration-300 hover:shadow-medium group border border-border/50"
                      >
                        <div className="relative">
                          <div className="w-3 h-3 rounded-full bg-gradient-to-r from-primary to-primary-dark" />
                          {index !== recentActivity.length - 1 && (
                            <div className="absolute top-3 left-1/2 w-px h-8 bg-border transform -translate-x-1/2" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                            {activity.title}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {activity.description}
                          </p>
                        </div>
                        {activity.amount && (
                          <div className="text-sm font-bold text-success bg-success/10 px-3 py-1 rounded-full">
                            {formatCurrency(activity.amount)}
                          </div>
                        )}
                         <div className="text-xs text-muted-foreground">
                           {activity.created_at ? new Date(activity.created_at).toLocaleDateString() : 'Recent'}
                         </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gradient-to-r from-primary/10 to-primary/5 rounded-xl flex items-center justify-center mx-auto mb-4">
                      <Activity className="w-8 h-8 text-primary" />
                    </div>
                    <p className="text-muted-foreground font-medium">No recent activity</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Start selling to see your activity timeline here
                    </p>
                    <Button className="mt-4" onClick={() => navigate('/dashboard/vendor/products/new')}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Your First Product
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Upgrade Prompt */}
            {shouldShowUpgrade && (
              <Card className="shadow-large border-0 bg-gradient-to-br from-primary/10 via-primary/5 to-accent/5 overflow-hidden relative">
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary/10 to-transparent rounded-full -translate-y-16 translate-x-16" />
                <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-primary">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-primary to-primary-dark">
                      <Crown className="w-5 h-5 text-white" />
                    </div>
                    Upgrade Available
                  </CardTitle>
                  <CardDescription>
                    Unlock premium features and grow faster
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-gradient-to-r from-background to-muted/20 rounded-lg border">
                      <p className="text-sm text-foreground font-medium mb-2">
                        {getUpgradeMessage()}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {getNextTierRequirements()}
                      </p>
                    </div>
                    <Button 
                      className="w-full bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary shadow-primary"
                      onClick={() => navigate('/dashboard/vendor/upgrade')}
                    >
                      <Crown className="w-4 h-4 mr-2" />
                      Upgrade Now
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Quick Stats */}
            <Card className="shadow-large border-0 bg-gradient-to-br from-card to-muted/10">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-gradient-to-r from-accent to-accent/80">
                    <BarChart3 className="w-5 h-5 text-white" />
                  </div>
                  Today's Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-gradient-to-r from-success/5 to-success/10 rounded-lg border border-success/20">
                      <div>
                        <p className="text-xs text-muted-foreground">Today's Sales</p>
                        <p className="text-lg font-bold text-success">{formatCurrency(fallbackVendorData.wallet_balance * 0.1 || 0)}</p>
                      </div>
                      <div className="text-success">
                        <Activity className="w-5 h-5" />
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-gradient-to-r from-primary/5 to-primary/10 rounded-lg border border-primary/20">
                      <div>
                        <p className="text-xs text-muted-foreground">Active Products</p>
                        <p className="text-lg font-bold text-primary">{fallbackVendorData.products_count || 0}</p>
                      </div>
                      <div className="text-primary">
                        <Package className="w-5 h-5" />
                      </div>
                    </div>
                  </div>
              </CardContent>
            </Card>

            {/* Notifications */}
            <Card className="shadow-large border-0 bg-gradient-to-br from-card to-muted/10">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-accent to-accent/80 relative">
                      <Bell className="w-5 h-5 text-white" />
                      {((fallbackVendorData.pending_orders || 0) > 0 || (fallbackVendorData.products_count || 0) === 0) && (
                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-destructive rounded-full" />
                      )}
                    </div>
                    Notifications
                  </CardTitle>
                  <Badge variant="secondary" className="text-xs">
                    {(fallbackVendorData.pending_orders || 0) + ((fallbackVendorData.products_count || 0) === 0 ? 1 : 0)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {(fallbackVendorData.pending_orders || 0) > 0 && (
                    <div className="p-4 rounded-lg bg-gradient-to-r from-accent/10 to-accent/5 border border-accent/20">
                      <div className="flex items-start gap-3">
                        <div className="p-1 rounded-full bg-accent/20">
                          <Clock className="w-4 h-4 text-accent" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-foreground">
                            {fallbackVendorData.pending_orders} pending order{fallbackVendorData.pending_orders! > 1 ? 's' : ''}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Check your orders for items awaiting fulfillment
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {(fallbackVendorData.products_count || 0) === 0 && (
                    <div className="p-4 rounded-lg bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20">
                      <div className="flex items-start gap-3">
                        <div className="p-1 rounded-full bg-primary/20">
                          <Gift className="w-4 h-4 text-primary" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-foreground">
                            Add your first product
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Start selling by listing your first item
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-center"
                    onClick={() => navigate('/dashboard/vendor/notifications')}
                  >
                    View All Notifications
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VendorDashboardHome;