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
  Activity
} from 'lucide-react';
import { useVendorData } from '@/hooks/useVendorData';
import { Link } from 'react-router-dom';
import { formatCurrency } from '@/lib/utils';

export default function VendorDashboardHome() {
  const { vendorData, recentActivity, topProducts, loading, getTierLimits } = useVendorData();

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!vendorData) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Vendor Profile Not Found</h2>
          <p className="text-gray-600 mb-4">Please complete your vendor registration.</p>
          <Link to="/dashboard/vendor/profile">
            <Button>Complete Profile</Button>
          </Link>
        </div>
      </div>
    );
  }

  const tierInfo = getTierLimits(vendorData.tier);

  const kpiCards = [
    {
      title: 'Products Listed',
      value: vendorData.products_count,
      subtitle: `${vendorData.products_count}/${tierInfo.products === Infinity ? '∞' : tierInfo.products} limit`,
      icon: Package,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Total Sales',
      value: formatCurrency(vendorData.total_sales),
      subtitle: `${vendorData.total_reviews} reviews`,
      icon: DollarSign,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Pending Orders',
      value: vendorData.pending_orders,
      subtitle: 'Awaiting processing',
      icon: ShoppingCart,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
    {
      title: 'Wallet Balance',
      value: formatCurrency(vendorData.wallet_balance),
      subtitle: `${formatCurrency(vendorData.escrow_balance)} in escrow`,
      icon: Wallet,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
  ];

  const performanceMetrics = [
    {
      title: 'Fulfillment Rate',
      value: `${vendorData.fulfillment_rate}%`,
      icon: TrendingUp,
      color: vendorData.fulfillment_rate >= 90 ? 'text-green-600' : 'text-orange-600'
    },
    {
      title: 'Avg. Delivery Time',
      value: `${vendorData.avg_delivery_time} days`,
      icon: Clock,
      color: vendorData.avg_delivery_time <= 3 ? 'text-green-600' : 'text-orange-600'
    },
    {
      title: 'Customer Satisfaction',
      value: `${vendorData.customer_satisfaction}%`,
      icon: Star,
      color: vendorData.customer_satisfaction >= 80 ? 'text-green-600' : 'text-orange-600'
    }
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome back, {vendorData.business_name}!</h1>
          <div className="flex items-center space-x-2 mt-1">
            <Badge className={tierInfo.color}>{tierInfo.label}</Badge>
            {vendorData.is_verified && (
              <Badge className="bg-green-100 text-green-800">Verified</Badge>
            )}
            <div className="flex items-center">
              <Star className="w-4 h-4 text-yellow-400 fill-current" />
              <span className="text-sm text-gray-600 ml-1">{vendorData.rating.toFixed(1)}</span>
            </div>
          </div>
        </div>
        <div className="flex space-x-3 mt-4 sm:mt-0">
          <Link to="/dashboard/vendor/products">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Product
            </Button>
          </Link>
          <Link to="/dashboard/vendor/orders">
            <Button variant="outline">
              <Eye className="w-4 h-4 mr-2" />
              View Orders
            </Button>
          </Link>
          <Link to="/dashboard/vendor/wallet">
            <Button variant="outline" className="text-primary border-primary hover:bg-primary hover:text-white">
              <CreditCard className="w-4 h-4 mr-2" />
              Withdraw
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiCards.map((card, index) => (
          <Card key={index} className="border-0 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{card.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{card.value}</p>
                  <p className="text-xs text-gray-500 mt-1">{card.subtitle}</p>
                </div>
                <div className={`p-3 rounded-lg ${card.bgColor}`}>
                  <card.icon className={`w-6 h-6 ${card.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Performance Snapshot */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Activity className="w-5 h-5 mr-2 text-primary" />
              Performance Snapshot
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {performanceMetrics.map((metric, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <metric.icon className={`w-5 h-5 mr-3 ${metric.color}`} />
                  <span className="text-sm font-medium text-gray-900">{metric.title}</span>
                </div>
                <span className={`text-sm font-bold ${metric.color}`}>{metric.value}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Top Products */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <Package className="w-5 h-5 mr-2 text-primary" />
                Top Products
              </div>
              <Link to="/dashboard/vendor/products">
                <Button variant="ghost" size="sm">View All</Button>
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {topProducts.length > 0 ? (
              <div className="space-y-3">
                {topProducts.slice(0, 5).map((product) => (
                  <div key={product.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900 truncate">{product.name}</p>
                      <p className="text-xs text-gray-500">{product.total_sold} sold</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-primary">{formatCurrency(product.revenue)}</p>
                      {product.is_low_stock && (
                        <Badge variant="outline" className="text-xs text-red-600 border-red-200">
                          Low Stock
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <Package className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-sm text-gray-500">No products yet</p>
                <Link to="/dashboard/vendor/products">
                  <Button size="sm" className="mt-2">Add Your First Product</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Activity className="w-5 h-5 mr-2 text-primary" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentActivity.length > 0 ? (
              <div className="space-y-3">
                {recentActivity.slice(0, 6).map((activity, index) => {
                  const getActivityIcon = (type: string) => {
                    switch (type) {
                      case 'sale': return <DollarSign className="w-4 h-4 text-green-600" />;
                      case 'review': return <Star className="w-4 h-4 text-yellow-600" />;
                      case 'order': return <ShoppingCart className="w-4 h-4 text-blue-600" />;
                      case 'payout': return <Wallet className="w-4 h-4 text-purple-600" />;
                      default: return <Activity className="w-4 h-4 text-gray-600" />;
                    }
                  };

                  return (
                    <div key={activity.id} className="flex items-start space-x-3 p-2 hover:bg-gray-50 rounded">
                      <div className="flex-shrink-0 mt-1">
                        {getActivityIcon(activity.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                        <p className="text-xs text-gray-500 truncate">{activity.description}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        {activity.amount && (
                          <p className="text-sm font-bold text-primary">{formatCurrency(activity.amount)}</p>
                        )}
                        <p className="text-xs text-gray-500">
                          {new Date(activity.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-6">
                <Activity className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-sm text-gray-500">No recent activity</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}