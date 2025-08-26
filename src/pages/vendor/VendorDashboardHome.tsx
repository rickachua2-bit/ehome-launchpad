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
  Zap
} from 'lucide-react';
import { useVendorData } from '@/hooks/useVendorData';
import { Link } from 'react-router-dom';
import { formatCurrency } from '@/lib/utils';

export default function VendorDashboardHome() {
  const { vendorData, recentActivity, topProducts, loading, getTierLimits } = useVendorData();

  if (loading) {
    return (
      <div className="min-h-screen bg-secondary/30 px-4 py-6">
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
      <div className="min-h-screen bg-secondary/30 flex items-center justify-center px-4">
        <div className="text-center p-8 bg-card rounded-2xl shadow-medium max-w-md w-full">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-xl font-semibold text-foreground mb-2">Complete Your Vendor Setup</h2>
          <p className="text-muted-foreground mb-6">Set up your vendor profile to start selling on eHomes.</p>
          <Link to="/dashboard/vendor/profile">
            <Button className="btn-primary w-full">Complete Profile</Button>
          </Link>
        </div>
      </div>
    );
  }

  const tierInfo = getTierLimits(vendorData.tier);
  
  // Get tier badge styling
  const getTierBadge = (tier: string) => {
    switch (tier) {
      case 'tier_1_basic':
        return { label: 'Basic Vendor (Tier 1)', color: 'bg-muted text-muted-foreground', icon: User };
      case 'tier_2_verified':
        return { label: 'Verified Vendor (Tier 2)', color: 'bg-success/10 text-success', icon: Shield };
      case 'tier_3_trusted':
        return { label: 'Trusted Vendor (Tier 3)', color: 'bg-accent/10 text-accent-foreground', icon: Crown };
      default:
        return { label: 'Basic Vendor (Tier 1)', color: 'bg-muted text-muted-foreground', icon: User };
    }
  };

  const tier = getTierBadge(vendorData.tier);
  const shouldShowUpgrade = vendorData.tier !== 'tier_3_trusted';

  const kpiCards = [
    {
      title: 'Products Listed',
      value: vendorData.products_count.toString(),
      subtitle: `${vendorData.products_count}/${tierInfo.products === Infinity ? '∞' : tierInfo.products} limit`,
      icon: Package,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      href: '/dashboard/vendor/products',
      trend: '+2 this week'
    },
    {
      title: 'Pending Orders',
      value: vendorData.pending_orders.toString(),
      subtitle: 'Awaiting processing',
      icon: ShoppingCart,
      color: 'text-accent',
      bgColor: 'bg-accent/10',
      href: '/dashboard/vendor/orders',
      urgent: vendorData.pending_orders > 5
    },
    {
      title: 'Wallet Balance',
      value: formatCurrency(vendorData.wallet_balance),
      subtitle: `${formatCurrency(vendorData.escrow_balance)} in escrow`,
      icon: Wallet,
      color: 'text-success',
      bgColor: 'bg-success/10',
      href: '/dashboard/vendor/wallet'
    },
    {
      title: 'Customer Rating',
      value: vendorData.rating.toFixed(1),
      subtitle: `${vendorData.total_reviews} reviews`,
      icon: Star,
      color: 'text-accent',
      bgColor: 'bg-accent/10',
      rating: true
    },
  ];

  const performanceMetrics = [
    {
      title: 'Fulfillment Rate',
      value: `${vendorData.fulfillment_rate}%`,
      icon: TrendingUp,
      color: vendorData.fulfillment_rate >= 90 ? 'text-success' : 'text-destructive',
      status: vendorData.fulfillment_rate >= 90 ? 'excellent' : 'needs-improvement'
    },
    {
      title: 'Avg. Delivery Time',
      value: `${vendorData.avg_delivery_time} days`,
      icon: Clock,
      color: vendorData.avg_delivery_time <= 3 ? 'text-success' : 'text-destructive',
      status: vendorData.avg_delivery_time <= 3 ? 'excellent' : 'needs-improvement'
    },
    {
      title: 'Customer Satisfaction',
      value: `${vendorData.customer_satisfaction}%`,
      icon: Star,
      color: vendorData.customer_satisfaction >= 80 ? 'text-success' : 'text-destructive',
      status: vendorData.customer_satisfaction >= 80 ? 'excellent' : 'needs-improvement'
    }
  ];

  // Mock notifications for demo
  const notifications = [
    {
      id: 1,
      type: 'warning',
      title: 'Stock Running Low',
      message: 'Wooden Chair has only 2 items left',
      time: '2 hours ago'
    },
    {
      id: 2,
      type: 'info',
      title: 'New Review',
      message: 'Customer rated your Modern Sofa 5 stars',
      time: '4 hours ago'
    },
    {
      id: 3,
      type: 'success',
      title: 'Payment Received',
      message: 'Order #12345 payment confirmed',
      time: '6 hours ago'
    }
  ];

  const quickActions = [
    { title: 'Add New Product', icon: Plus, href: '/dashboard/vendor/products', color: 'bg-primary text-primary-foreground' },
    { title: 'View Orders', icon: ShoppingCart, href: '/dashboard/vendor/orders', color: 'bg-accent text-accent-foreground' },
    { title: 'Withdraw Funds', icon: CreditCard, href: '/dashboard/vendor/wallet', color: 'bg-success text-success-foreground' },
    { title: 'Manage Profile', icon: Settings, href: '/dashboard/vendor/profile', color: 'bg-muted text-muted-foreground' },
  ];

  return (
    <div className="min-h-screen bg-secondary/30">
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Header & Greeting */}
        <div className="bg-card rounded-2xl p-6 shadow-soft border">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl lg:text-3xl font-bold text-foreground">
                  Hello {vendorData.business_name}! 👋
                </h1>
              </div>
              <p className="text-muted-foreground mb-4">Here's your business overview for today</p>
              
              <div className="flex flex-wrap items-center gap-3">
                <Badge className={tier.color}>
                  <tier.icon className="w-3 h-3 mr-1" />
                  {tier.label} Tier
                </Badge>
                {vendorData.is_verified && (
                  <Badge className="bg-success/10 text-success">
                    <Shield className="w-3 h-3 mr-1" />
                    Verified
                  </Badge>
                )}
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Star className="w-4 h-4 text-accent fill-current" />
                  <span className="font-medium">{vendorData.rating.toFixed(1)}</span>
                  <span>• {vendorData.total_reviews} reviews</span>
                </div>
              </div>
              
              {shouldShowUpgrade && (
                <div className="mt-4 p-3 bg-accent/10 rounded-xl border border-accent/20">
                  <div className="flex items-center gap-2 text-sm">
                    <Zap className="w-4 h-4 text-accent" />
                    <span className="text-accent-foreground font-medium">
                      Upgrade to unlock more features and increase your limits
                    </span>
                    <Button size="sm" className="ml-auto bg-accent text-accent-foreground hover:bg-accent/90">
                      Upgrade Now
                    </Button>
                  </div>
                </div>
              )}
            </div>
            
            {/* Quick Actions */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:w-auto">
              {quickActions.map((action, index) => (
                <Link key={index} to={action.href}>
                  <Button className={`${action.color} h-auto p-4 flex-col gap-2 min-h-[80px] hover:scale-105 transition-transform`}>
                    <action.icon className="w-5 h-5" />
                    <span className="text-xs font-medium leading-tight text-center">{action.title}</span>
                  </Button>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* KPI Cards - Business Snapshot */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {kpiCards.map((card, index) => {
            const cardContent = (
              <Card className={`relative overflow-hidden border-0 shadow-soft hover:shadow-medium transition-all duration-300 ${card.href ? 'hover:scale-105 cursor-pointer' : ''} ${card.urgent ? 'ring-2 ring-destructive/20' : ''}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
                        {card.urgent && <span className="w-2 h-2 bg-destructive rounded-full animate-pulse"></span>}
                      </div>
                      
                      <div className="flex items-baseline gap-2 mb-1">
                        <p className="text-2xl lg:text-3xl font-bold text-foreground">{card.value}</p>
                        {card.rating && (
                          <div className="flex items-center">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-4 h-4 ${
                                  star <= Math.floor(vendorData.rating)
                                    ? 'text-accent fill-current'
                                    : 'text-muted'
                                }`}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                      
                      <p className="text-xs text-muted-foreground">{card.subtitle}</p>
                      {card.trend && (
                        <p className="text-xs text-success font-medium mt-1">{card.trend}</p>
                      )}
                    </div>
                    
                    <div className={`p-3 rounded-xl ${card.bgColor} shrink-0`}>
                      <card.icon className={`w-6 h-6 ${card.color}`} />
                    </div>
                  </div>
                  
                  {card.href && (
                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <ArrowUpRight className="w-4 h-4 text-muted-foreground" />
                    </div>
                  )}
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
          {/* Wallet Snapshot */}
          <Card className="shadow-soft border-0">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Wallet className="w-5 h-5 text-success" />
                Wallet Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-success/10 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-success">Available Balance</span>
                  <DollarSign className="w-4 h-4 text-success" />
                </div>
                <p className="text-2xl font-bold text-success">{formatCurrency(vendorData.wallet_balance)}</p>
              </div>
              
              <div className="p-4 bg-accent/10 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-accent-foreground">Escrow Balance</span>
                  <Clock className="w-4 h-4 text-accent" />
                </div>
                <p className="text-xl font-bold text-accent-foreground">{formatCurrency(vendorData.escrow_balance)}</p>
                <p className="text-xs text-muted-foreground mt-1">Pending release</p>
              </div>
              
              <Link to="/dashboard/vendor/wallet">
                <Button className="w-full bg-success hover:bg-success/90 text-success-foreground">
                  <CreditCard className="w-4 h-4 mr-2" />
                  Withdraw Funds
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Performance Snapshot */}
          <Card className="shadow-soft border-0">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <BarChart3 className="w-5 h-5 text-primary" />
                Performance Metrics
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {performanceMetrics.map((metric, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-secondary/50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${metric.status === 'excellent' ? 'bg-success/20' : 'bg-destructive/20'}`}>
                      <metric.icon className={`w-4 h-4 ${metric.color}`} />
                    </div>
                    <span className="text-sm font-medium text-foreground">{metric.title}</span>
                  </div>
                  <div className="text-right">
                    <span className={`text-sm font-bold ${metric.color}`}>{metric.value}</span>
                    <Badge className={`ml-2 text-xs ${metric.status === 'excellent' ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'}`}>
                      {metric.status === 'excellent' ? 'Great!' : 'Improve'}
                    </Badge>
                  </div>
                </div>
              ))}
              
              <Link to="/dashboard/vendor/analytics">
                <Button variant="outline" className="w-full mt-4">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  View Full Analytics
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Notifications Panel */}
          <Card className="shadow-soft border-0">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-accent" />
                  <span className="text-lg">Notifications</span>
                </div>
                <Badge className="bg-accent/10 text-accent-foreground">
                  {notifications.length}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {notifications.map((notification) => (
                <div key={notification.id} className="flex gap-3 p-3 bg-secondary/30 rounded-xl hover:bg-secondary/50 transition-colors">
                  <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                    notification.type === 'warning' ? 'bg-destructive/20' :
                    notification.type === 'success' ? 'bg-success/20' : 'bg-primary/20'
                  }`}>
                    {notification.type === 'warning' && <AlertTriangle className="w-4 h-4 text-destructive" />}
                    {notification.type === 'success' && <DollarSign className="w-4 h-4 text-success" />}
                    {notification.type === 'info' && <Star className="w-4 h-4 text-primary" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-foreground">{notification.title}</h4>
                    <p className="text-xs text-muted-foreground mt-1">{notification.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">{notification.time}</p>
                  </div>
                </div>
              ))}
              
              <Button variant="outline" className="w-full mt-4">
                <Bell className="w-4 h-4 mr-2" />
                View All Notifications
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity & Top Products */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Activity */}
          <Card className="shadow-soft border-0">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Activity className="w-5 h-5 text-primary" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recentActivity.length > 0 ? (
                <div className="space-y-3">
                  {recentActivity.slice(0, 6).map((activity, index) => {
                    const getActivityIcon = (type: string) => {
                      switch (type) {
                        case 'sale': return <DollarSign className="w-4 h-4 text-success" />;
                        case 'review': return <Star className="w-4 h-4 text-accent" />;
                        case 'order': return <ShoppingCart className="w-4 h-4 text-primary" />;
                        case 'payout': return <Wallet className="w-4 h-4 text-success" />;
                        default: return <Activity className="w-4 h-4 text-muted-foreground" />;
                      }
                    };

                    return (
                      <div key={activity.id} className="flex items-start gap-3 p-3 bg-secondary/30 rounded-xl hover:bg-secondary/50 transition-colors">
                        <div className="shrink-0 w-8 h-8 bg-card rounded-full flex items-center justify-center shadow-soft mt-1">
                          {getActivityIcon(activity.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground">{activity.title}</p>
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{activity.description}</p>
                        </div>
                        <div className="text-right shrink-0">
                          {activity.amount && (
                            <p className="text-sm font-bold text-success">{formatCurrency(activity.amount)}</p>
                          )}
                          <p className="text-xs text-muted-foreground">
                            {new Date(activity.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Activity className="w-8 h-8 text-primary" />
                  </div>
                  <p className="text-sm text-muted-foreground">No recent activity</p>
                  <p className="text-xs text-muted-foreground mt-1">Your business activities will appear here</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Top Products */}
          <Card className="shadow-soft border-0">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Package className="w-5 h-5 text-primary" />
                  <span className="text-lg">Top Products</span>
                </div>
                <Link to="/dashboard/vendor/products">
                  <Button variant="ghost" size="sm" className="text-xs">View All</Button>
                </Link>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {topProducts.length > 0 ? (
                <div className="space-y-3">
                  {topProducts.slice(0, 5).map((product) => (
                    <div key={product.id} className="flex items-center gap-3 p-3 bg-secondary/30 rounded-xl hover:bg-secondary/50 transition-colors">
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
                        <Package className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{product.name}</p>
                        <p className="text-xs text-muted-foreground">{product.total_sold} sold</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-bold text-success">{formatCurrency(product.revenue)}</p>
                        {product.is_low_stock && (
                          <Badge className="bg-destructive/10 text-destructive text-xs">
                            Low Stock
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Package className="w-8 h-8 text-primary" />
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">No products yet</p>
                  <p className="text-xs text-muted-foreground mb-4">Start selling today!</p>
                  <Link to="/dashboard/vendor/products">
                    <Button size="sm" className="btn-primary">Add Your First Product</Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
