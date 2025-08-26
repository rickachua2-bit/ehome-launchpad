import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  Users, 
  Eye, 
  ShoppingCart,
  DollarSign,
  Calendar,
  Download,
  RefreshCw,
  Target,
  Award,
  Clock,
  Package
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export default function VendorAnalytics() {
  const [dateRange, setDateRange] = useState('30d');
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleCreateCampaign = () => {
    toast({
      title: "Campaign Creator",
      description: "Opening campaign creation wizard...",
    });
    // Navigate to campaigns page or open campaign creation modal
    navigate('/dashboard/vendor/campaigns');
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Analytics & Insights</h1>
          <p className="text-muted-foreground">
            Track your business performance and make data-driven decisions
          </p>
        </div>
        
        <div className="flex gap-3">
          <div className="flex gap-2">
            {[
              { label: '7D', value: '7d' },
              { label: '30D', value: '30d' },
              { label: '3M', value: '3m' },
              { label: '1Y', value: '1y' }
            ].map((period) => (
              <Button
                key={period.value}
                variant={dateRange === period.value ? 'default' : 'outline'}
                size="sm"
                onClick={() => setDateRange(period.value)}
              >
                {period.label}
              </Button>
            ))}
          </div>
          <Button variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
              Total Revenue
              <DollarSign className="w-4 h-4" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <span className="text-3xl font-bold">{formatCurrency(0)}</span>
              <div className="flex items-center gap-1 text-sm">
                <TrendingUp className="w-4 h-4 text-success" />
                <span className="text-success">+0%</span>
                <span className="text-muted-foreground">vs last period</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
              Orders
              <ShoppingCart className="w-4 h-4" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <span className="text-3xl font-bold">0</span>
              <div className="flex items-center gap-1 text-sm">
                <TrendingUp className="w-4 h-4 text-success" />
                <span className="text-success">+0%</span>
                <span className="text-muted-foreground">vs last period</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
              Conversion Rate
              <Target className="w-4 h-4" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <span className="text-3xl font-bold">0%</span>
              <div className="flex items-center gap-1 text-sm">
                <TrendingUp className="w-4 h-4 text-success" />
                <span className="text-success">+0%</span>
                <span className="text-muted-foreground">vs last period</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
              Avg Order Value
              <Award className="w-4 h-4" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <span className="text-3xl font-bold">{formatCurrency(0)}</span>
              <div className="flex items-center gap-1 text-sm">
                <TrendingUp className="w-4 h-4 text-success" />
                <span className="text-success">+0%</span>
                <span className="text-muted-foreground">vs last period</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="products">Product Performance</TabsTrigger>
          <TabsTrigger value="customers">Customer Analytics</TabsTrigger>
          <TabsTrigger value="marketing">Marketing Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Revenue Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Revenue Trend
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <BarChart3 className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>Revenue chart will appear here</p>
                  <p className="text-sm">Start making sales to see your revenue trends</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Performance Insights */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                  <p className="text-muted-foreground">No recent activity</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  Top Products
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Package className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                  <p className="text-muted-foreground">Add products to see top performers</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="products" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Product Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">No product data yet</h3>
                <p className="text-muted-foreground mb-6">
                  Add products and start making sales to see detailed product performance analytics.
                </p>
                <Button>Add Your First Product</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="customers" className="space-y-6">
          {/* Customer Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Customers</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <span className="text-3xl font-bold">0</span>
                  <Users className="w-5 h-5 text-primary" />
                </div>
                <p className="text-xs text-muted-foreground mt-1">Unique customers</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Returning Customers</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <span className="text-3xl font-bold">0%</span>
                  <Award className="w-5 h-5 text-success" />
                </div>
                <p className="text-xs text-muted-foreground mt-1">Customer retention rate</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Customer Lifetime Value</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <span className="text-3xl font-bold">{formatCurrency(0)}</span>
                  <DollarSign className="w-5 h-5 text-warning" />
                </div>
                <p className="text-xs text-muted-foreground mt-1">Average CLV</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Customer Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Build your customer base</h3>
                <p className="text-muted-foreground">
                  Start selling to see customer analytics, behavior patterns, and retention metrics.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="marketing" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Marketing Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Target className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Track your campaigns</h3>
                <p className="text-muted-foreground mb-6">
                  Create marketing campaigns to see performance metrics, ROI, and conversion tracking.
                </p>
                <Button onClick={handleCreateCampaign}>Create First Campaign</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}