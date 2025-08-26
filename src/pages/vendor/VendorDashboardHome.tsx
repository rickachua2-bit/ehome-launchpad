import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Package, 
  DollarSign, 
  ShoppingCart, 
  Wallet, 
  Plus, 
  Eye, 
  CreditCard,
  TrendingUp,
  Clock,
  Star,
  Activity,
  Bell,
  AlertTriangle,
  User,
  Settings,
  BarChart3,
  ArrowUpRight,
  Crown,
  Shield,
  Zap,
  MapPin,
  Phone,
  Upload
} from 'lucide-react';
import { useVendorData } from '@/hooks/useVendorData';
import { useVendorPermissions } from '@/hooks/useVendorPermissions';
import { VendorTierBadge } from '@/components/VendorTierBadge';
import { Link } from 'react-router-dom';
import { formatCurrency } from '@/lib/utils';
import { useCustomAuth } from '@/hooks/useCustomAuth';

export default function VendorDashboardHome() {
  const { vendorData, recentActivity, topProducts, loading } = useVendorData();
  const { permissions, canAddProduct, getRemainingProducts, getUpgradeMessage } = useVendorPermissions();
  const { user } = useCustomAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-background px-4 py-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-12 bg-muted rounded-xl w-1/3"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-36 bg-muted rounded-xl"></div>
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-80 bg-muted rounded-xl"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!vendorData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="text-center p-8 bg-card rounded-2xl shadow-lg max-w-md w-full border">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-xl font-semibold text-foreground mb-2">Complete Your Vendor Setup</h2>
          <p className="text-muted-foreground mb-6">Set up your vendor profile to start selling on eHomes.</p>
          <Link to="/dashboard/vendor/profile">
            <Button className="w-full">Complete Profile</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Get tier badge styling with Nigerian market focus
  const getTierBadge = (tier: string) => {
    switch (tier) {
      case 'tier_1_basic':
        return { 
          label: 'Basic Vendor (Tier 1)', 
          color: 'bg-muted text-muted-foreground', 
          icon: User,
          upgrade: 'Upload CAC to upgrade to Tier 2'
        };
      case 'tier_2_verified':
        return { 
          label: 'Verified Vendor (Tier 2)', 
          color: 'bg-emerald-100 text-emerald-700', 
          icon: Shield,
          upgrade: 'Complete full verification for Tier 3'
        };
      case 'tier_3_trusted':
        return { 
          label: 'Trusted Vendor (Tier 3)', 
          color: 'bg-amber-100 text-amber-700', 
          icon: Crown,
          upgrade: null
        };
      default:
        return { 
          label: 'Basic Vendor (Tier 1)', 
          color: 'bg-muted text-muted-foreground', 
          icon: User,
          upgrade: 'Upload CAC to upgrade to Tier 2'
        };
    }
  };

  const tier = getTierBadge(vendorData.tier);
  const shouldShowUpgrade = vendorData.tier !== 'tier_3_trusted';

  const kpiCards = [
    {
      title: 'Products Listed',
      value: vendorData.products_count?.toString() || '0',
      subtitle: `${vendorData.products_count || 0}/${permissions?.maxProducts === Infinity ? '∞' : permissions?.maxProducts || 20} limit`,
      icon: Package,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      href: '/dashboard/vendor/products',
      canAdd: canAddProduct(),
      remaining: getRemainingProducts()
    },
    {
      title: 'Pending Orders',
      value: vendorData.pending_orders?.toString() || '0',
      subtitle: 'Awaiting processing',
      icon: ShoppingCart,
      color: 'text-amber-600',
      bgColor: 'bg-amber-100',
      href: '/dashboard/vendor/orders',
      urgent: (vendorData.pending_orders || 0) > 5
    },
    {
      title: 'Wallet Balance',
      value: formatCurrency(vendorData.wallet_balance || 0),
      subtitle: `${formatCurrency(vendorData.escrow_balance || 0)} in escrow`,
      icon: Wallet,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-100',
      href: '/dashboard/vendor/wallet'
    },
    {
      title: 'Customer Rating',
      value: (vendorData.rating || 0).toFixed(1),
      subtitle: `${vendorData.total_reviews || 0} reviews`,
      icon: Star,
      color: 'text-amber-600',
      bgColor: 'bg-amber-100',
      rating: true
    },
  ];

  const quickActions = [
    { 
      title: 'Add New Product', 
      icon: Plus, 
      href: '/dashboard/vendor/products/add', 
      color: 'bg-primary text-primary-foreground hover:bg-primary/90',
      disabled: !canAddProduct()
    },
    { 
      title: 'View Orders', 
      icon: ShoppingCart, 
      href: '/dashboard/vendor/orders', 
      color: 'bg-amber-500 text-white hover:bg-amber-600' 
    },
    { 
      title: 'Withdraw Funds', 
      icon: CreditCard, 
      href: '/dashboard/vendor/wallet', 
      color: 'bg-emerald-500 text-white hover:bg-emerald-600' 
    },
    { 
      title: 'Manage Profile', 
      icon: Settings, 
      href: '/dashboard/vendor/profile', 
      color: 'bg-slate-500 text-white hover:bg-slate-600' 
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Header & Greeting - Nigerian Business Focus */}
        <div className="bg-card rounded-2xl p-6 shadow-sm border">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl lg:text-3xl font-bold text-foreground">
                  Hello {vendorData.business_name || 'Vendor'}! 👋
                </h1>
                {vendorData?.tier && (
                  <VendorTierBadge tier={vendorData.tier} size="md" showTooltip />
                )}
              </div>
              <p className="text-muted-foreground mb-4">Here's your business overview for today</p>
              
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <Badge className={tier.color}>
                  <tier.icon className="w-3 h-3 mr-1" />
                  {tier.label}
                </Badge>
                {vendorData.is_verified && (
                  <Badge className="bg-emerald-100 text-emerald-700">
                    <Shield className="w-3 h-3 mr-1" />
                    Verified
                  </Badge>
                )}
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Star className="w-4 h-4 text-amber-500 fill-current" />
                  <span className="font-medium">{(vendorData.rating || 0).toFixed(1)}</span>
                  <span>• {vendorData.total_reviews || 0} reviews</span>
                </div>
              </div>
              
              {/* Tier Upgrade Prompt */}
              {shouldShowUpgrade && tier.upgrade && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <ArrowUpRight className="w-5 h-5 text-amber-600 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-amber-800 mb-1">Upgrade Your Tier</h4>
                      <p className="text-sm text-amber-700">{tier.upgrade}</p>
                      <Link to="/dashboard/vendor/profile">
                        <Button size="sm" className="mt-2 bg-amber-600 hover:bg-amber-700 text-white">
                          Upgrade Now
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            {/* Quick Actions */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:w-auto">
              {quickActions.map((action, index) => (
                <div key={index} className="relative">
                  <Link to={action.href}>
                    <Button 
                      className={`${action.color} h-auto p-4 flex-col gap-2 min-h-[80px] hover:scale-105 transition-transform w-full`}
                      disabled={action.disabled}
                    >
                      <action.icon className="w-5 h-5" />
                      <span className="text-xs font-medium leading-tight text-center">{action.title}</span>
                    </Button>
                  </Link>
                  {action.disabled && (
                    <div className="absolute inset-0 bg-black/20 rounded-lg flex items-center justify-center">
                      <span className="text-xs text-white bg-black/50 px-2 py-1 rounded">
                        Upgrade Tier
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* KPI Cards - Nigerian Business Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {kpiCards.map((card, index) => {
            const cardContent = (
              <Card className={`relative overflow-hidden hover:shadow-md transition-all duration-300 ${card.href ? 'hover:scale-105 cursor-pointer' : ''} ${card.urgent ? 'ring-2 ring-amber-200' : ''}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
                        {card.urgent && <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></span>}
                      </div>
                      
                      <div className="flex items-baseline gap-2 mb-1">
                        <p className="text-2xl lg:text-3xl font-bold text-foreground">{card.value}</p>
                        {card.rating && (
                          <div className="flex items-center">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-4 h-4 ${
                                  star <= Math.floor(vendorData.rating || 0)
                                    ? 'text-amber-500 fill-current'
                                    : 'text-muted'
                                }`}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                      
                      <p className="text-xs text-muted-foreground">{card.subtitle}</p>
                      {card.canAdd === false && (
                        <p className="text-xs text-amber-600 font-medium mt-1">
                          {getUpgradeMessage()}
                        </p>
                      )}
                    </div>
                    
                    <div className={`p-3 rounded-xl ${card.bgColor} shrink-0`}>
                      <card.icon className={`w-6 h-6 ${card.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
            
            return card.href ? (
              <Link key={index} to={card.href} className="block">
                {cardContent}
              </Link>
            ) : (
              <div key={index}>
                {cardContent}
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {/* Wallet Snapshot - Escrow Focus */}
          <Card className="shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Wallet className="w-5 h-5 text-emerald-600" />
                Wallet Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-emerald-700">Available Balance</span>
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                </div>
                <p className="text-2xl font-bold text-emerald-700">{formatCurrency(vendorData.wallet_balance || 0)}</p>
              </div>
              
              <div className="p-4 bg-amber-50 rounded-xl border border-amber-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-amber-700">Escrow Balance</span>
                  <Clock className="w-4 h-4 text-amber-600" />
                </div>
                <p className="text-xl font-bold text-amber-700">{formatCurrency(vendorData.escrow_balance || 0)}</p>
                <p className="text-xs text-amber-600 mt-1">Auto-released after 72h</p>
              </div>
              
              <Link to="/dashboard/vendor/wallet">
                <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                  <CreditCard className="w-4 h-4 mr-2" />
                  Withdraw Funds
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card className="shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Activity className="w-5 h-5 text-primary" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {recentActivity && recentActivity.length > 0 ? (
                recentActivity.slice(0, 3).map((activity) => (
                  <div key={activity.id} className="flex gap-3 p-3 bg-muted/50 rounded-xl">
                    <div className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-primary/10">
                      <Activity className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-foreground">{activity.title}</h4>
                      <p className="text-xs text-muted-foreground mt-1">{activity.description}</p>
                      <p className="text-xs text-muted-foreground mt-1">{new Date(activity.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <Activity className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">No recent activity</p>
                  <p className="text-xs text-muted-foreground mt-1">Start adding products to see activity</p>
                </div>
              )}
              
              <Button variant="outline" className="w-full mt-4">
                <Activity className="w-4 h-4 mr-2" />
                View All Activity
              </Button>
            </CardContent>
          </Card>

          {/* Top Products */}
          <Card className="shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Package className="w-5 h-5 text-primary" />
                Top Products
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {topProducts && topProducts.length > 0 ? (
                topProducts.slice(0, 3).map((product) => (
                  <div key={product.id} className="flex justify-between items-center p-3 bg-muted/50 rounded-xl">
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-foreground">{product.name}</h4>
                      <p className="text-xs text-muted-foreground">
                        {product.total_sold || 0} sold • {formatCurrency(product.revenue || 0)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-emerald-600">{formatCurrency(product.revenue || 0)}</p>
                      <p className="text-xs text-muted-foreground">{product.stock_quantity || 0} left</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <Package className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">No products yet</p>
                  <Link to="/dashboard/vendor/products/add">
                    <Button size="sm" className="mt-2">
                      <Plus className="w-4 h-4 mr-1" />
                      Add Product
                    </Button>
                  </Link>
                </div>
              )}
              
              <Link to="/dashboard/vendor/products">
                <Button variant="outline" className="w-full mt-4">
                  <Package className="w-4 h-4 mr-2" />
                  Manage Products
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}