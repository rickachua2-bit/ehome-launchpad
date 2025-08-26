
import { useVendor } from '@/hooks/useVendor';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Package, 
  ShoppingCart, 
  TrendingUp, 
  Users, 
  Star, 
  Eye,
  Crown,
  ArrowUpRight,
  Plus,
  AlertCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const VendorDashboardHome = () => {
  const { user } = useCustomAuth();
  const { vendorData, loading } = useVendor();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded w-64 mb-2"></div>
          <div className="h-4 bg-muted rounded w-96"></div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-16 bg-muted rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const isPremium = vendorData?.tier === 'tier_3_trusted';
  const isVerified = vendorData?.is_verified || false;

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-foreground">
            Welcome back, {user?.name || 'Vendor'}! 👋
          </h1>
          <p className="text-muted-foreground mt-1">
            Here's what's happening with your business today
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          {!isVerified && (
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => navigate('/dashboard/vendor/verification')}
              className="text-orange-600 border-orange-200 hover:bg-orange-50"
            >
              <AlertCircle className="w-4 h-4 mr-2" />
              Complete Verification
            </Button>
          )}
          
          {!isPremium && (
            <Button 
              size="sm" 
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white border-0"
              onClick={() => navigate('/dashboard/vendor/premium')}
            >
              <Crown className="w-4 h-4 mr-2" />
              Upgrade to Premium
            </Button>
          )}
          
          {isPremium && (
            <Badge className="bg-gradient-to-r from-purple-600 to-blue-600 text-white border-0 px-3 py-1">
              <Crown className="w-3 h-3 mr-1" />
              Premium Member
            </Badge>
          )}
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="card-elevated hover:shadow-md transition-all cursor-pointer" onClick={() => navigate('/dashboard/vendor/products')}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Total Products</p>
                <p className="text-2xl font-bold text-foreground">0</p>
                <p className="text-xs text-muted-foreground mt-1">
                  No products added yet
                </p>
              </div>
              <div className="p-3 bg-primary/10 rounded-full">
                <Package className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated hover:shadow-md transition-all cursor-pointer" onClick={() => navigate('/dashboard/vendor/orders')}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Total Orders</p>
                <p className="text-2xl font-bold text-foreground">0</p>
                <p className="text-xs text-muted-foreground mt-1">
                  No orders received
                </p>
              </div>
              <div className="p-3 bg-emerald-100 rounded-full">
                <ShoppingCart className="w-6 h-6 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated hover:shadow-md transition-all cursor-pointer" onClick={() => navigate('/dashboard/vendor/analytics')}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Monthly Revenue</p>
                <p className="text-2xl font-bold text-foreground">₦0</p>
                <p className="text-xs text-muted-foreground mt-1">
                  No sales yet
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <TrendingUp className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated hover:shadow-md transition-all cursor-pointer" onClick={() => navigate('/dashboard/vendor/customers')}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Customers</p>
                <p className="text-2xl font-bold text-foreground">0</p>
                <p className="text-xs text-muted-foreground mt-1">
                  No customers yet
                </p>
              </div>
              <div className="p-3 bg-orange-100 rounded-full">
                <Users className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Getting Started Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Actions */}
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5 text-primary" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button 
              className="w-full justify-start" 
              variant="outline"
              onClick={() => navigate('/dashboard/vendor/products/add')}
            >
              <Package className="w-4 h-4 mr-2" />
              Add Your First Product
            </Button>
            
            <Button 
              className="w-full justify-start" 
              variant="outline"
              onClick={() => navigate('/dashboard/vendor/profile')}
            >
              <Users className="w-4 h-4 mr-2" />
              Complete Your Profile
            </Button>
            
            {!isVerified && (
              <Button 
                className="w-full justify-start" 
                variant="outline"
                onClick={() => navigate('/dashboard/vendor/verification')}
              >
                <AlertCircle className="w-4 h-4 mr-2" />
                Verify Your Business
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Business Status */}
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="w-5 h-5 text-primary" />
              Business Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Profile Complete</span>
                <Badge variant="secondary" className="text-xs">
                  {vendorData?.business_name ? '60%' : '20%'}
                </Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Verification Status</span>
                <Badge variant={isVerified ? "default" : "secondary"} className="text-xs">
                  {isVerified ? 'Verified' : 'Pending'}
                </Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Plan Type</span>
                <Badge variant={isPremium ? "default" : "outline"} className="text-xs">
                  {vendorData?.tier?.replace('tier_', '').replace('_', ' ').toUpperCase() || 'Basic'}
                </Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Products Listed</span>
                <Badge variant="secondary" className="text-xs">
                  0
                </Badge>
              </div>
            </div>
            
            {(!isVerified || !vendorData?.business_name) && (
              <div className="mt-4 pt-4 border-t">
                <p className="text-xs text-muted-foreground mb-2">
                  Complete these steps to improve your visibility:
                </p>
                <div className="space-y-1">
                  {!vendorData?.business_name && (
                    <p className="text-xs text-orange-600">• Complete business profile</p>
                  )}
                  {!isVerified && (
                    <p className="text-xs text-orange-600">• Verify your business</p>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Empty State for Recent Activity */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5 text-primary" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Eye className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
            <h3 className="font-semibold text-muted-foreground mb-2">No Recent Activity</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Start by adding products to see customer interactions and order activity here.
            </p>
            <Button 
              onClick={() => navigate('/dashboard/vendor/products/add')}
              size="sm"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Product
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
