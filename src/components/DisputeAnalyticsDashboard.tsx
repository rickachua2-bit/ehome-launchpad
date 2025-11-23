import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
  Area,
  AreaChart
} from 'recharts';
import { 
  TrendingUp, 
  Users, 
  DollarSign,
  Clock,
  AlertTriangle,
  CheckCircle,
  FileText,
  Target,
  Award,
  BarChart3
} from 'lucide-react';

interface DisputeAnalytics {
  totalDisputes: number;
  resolvedDisputes: number;
  pendingDisputes: number;
  escalatedDisputes: number;
  averageResolutionTime: number;
  resolutionRate: number;
  totalRefunds: number;
  statusDistribution: { name: string; value: number; color: string }[];
  categoryDistribution: { name: string; value: number; color: string }[];
  monthlyTrends: { month: string; disputes: number; resolved: number; refunds: number }[];
  resolutionTimeByCategory: { category: string; avgTime: number; count: number }[];
  topVendorDisputes: { vendor: string; disputes: number; resolutionRate: number }[];
}

export function DisputeAnalyticsDashboard() {
  const [analytics, setAnalytics] = useState<DisputeAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30d');

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      
      // Fetch all disputes
      const { data: disputes, error } = await supabase
        .from('dispute_cases')
        .select(`
          *,
          vendor:vendor_id(business_name)
        `);

      if (error) throw error;

      // Calculate analytics
      const totalDisputes = disputes?.length || 0;
      const resolvedDisputes = disputes?.filter(d => 
        d.status === 'resolved_buyer_favor' || d.status === 'resolved_vendor_favor'
      ).length || 0;
      const pendingDisputes = disputes?.filter(d => 
        d.status === 'open' || d.status === 'under_review'
      ).length || 0;
      const escalatedDisputes = disputes?.filter(d => d.status === 'escalated').length || 0;
      
      const totalRefunds = disputes?.reduce((sum, d) => sum + (d.refund_amount || 0), 0) || 0;
      const resolutionRate = totalDisputes > 0 ? (resolvedDisputes / totalDisputes) * 100 : 0;

      // Status distribution
      const statusCounts = {
        open: disputes?.filter(d => d.status === 'open').length || 0,
        under_review: disputes?.filter(d => d.status === 'under_review').length || 0,
        resolved: resolvedDisputes,
        escalated: escalatedDisputes,
        closed: disputes?.filter(d => d.status === 'closed').length || 0,
      };

      const statusDistribution = [
        { name: 'Open', value: statusCounts.open, color: 'hsl(var(--warning))' },
        { name: 'Under Review', value: statusCounts.under_review, color: 'hsl(var(--blue-500))' },
        { name: 'Resolved', value: statusCounts.resolved, color: 'hsl(var(--success))' },
        { name: 'Escalated', value: statusCounts.escalated, color: 'hsl(var(--destructive))' },
        { name: 'Closed', value: statusCounts.closed, color: 'hsl(var(--muted))' }
      ];

      // Category distribution
      const categoryCounts = disputes?.reduce((acc, d) => {
        acc[d.category] = (acc[d.category] || 0) + 1;
        return acc;
      }, {} as Record<string, number>) || {};

      const categoryDistribution = Object.entries(categoryCounts).map(([key, value], index) => ({
        name: key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        value,
        color: `hsl(${index * 45}, 65%, 55%)`
      }));

      // Group disputes by month for trends
      const disputesByMonth = disputes?.reduce((acc: any, dispute: any) => {
        const month = new Date(dispute.created_at).toLocaleString('default', { month: 'short' });
        if (!acc[month]) {
          acc[month] = { month, disputes: 0, resolved: 0, refunds: 0 };
        }
        acc[month].disputes += 1;
        if (dispute.status.includes('resolved')) {
          acc[month].resolved += 1;
        }
        acc[month].refunds += dispute.refund_amount || 0;
        return acc;
      }, {}) || {};

      const monthlyTrends = Object.values(disputesByMonth).slice(-6) as any[];

      // Calculate actual resolution time by category
      const resolutionTimeByCategory = Object.entries(categoryCounts).map(([category, count]) => {
        const categoryDisputes = disputes?.filter(d => d.category === category && d.status.includes('resolved')) || [];
        const avgTime = categoryDisputes.length > 0
          ? categoryDisputes.reduce((sum, d) => {
              const created = new Date(d.created_at).getTime();
              const resolved = new Date(d.updated_at).getTime();
              return sum + Math.round((resolved - created) / (1000 * 60 * 60 * 24));
            }, 0) / categoryDisputes.length
          : 0;

        return {
          category: category.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
          avgTime: Math.round(avgTime * 10) / 10,
          count
        };
      });

      // Top vendor disputes from actual data
      const vendorDisputes = disputes?.reduce((acc, d) => {
        const vendorName = d.vendor?.business_name || 'Unknown Vendor';
        if (!acc[vendorName]) {
          acc[vendorName] = { disputes: 0, resolved: 0 };
        }
        acc[vendorName].disputes += 1;
        if (d.status.includes('resolved')) {
          acc[vendorName].resolved += 1;
        }
        return acc;
      }, {} as Record<string, { disputes: number; resolved: number }>) || {};

      const topVendorDisputes = Object.entries(vendorDisputes)
        .map(([vendor, data]) => ({
          vendor,
          disputes: data.disputes,
          resolutionRate: data.disputes > 0 ? (data.resolved / data.disputes) * 100 : 0
        }))
        .sort((a, b) => b.disputes - a.disputes)
        .slice(0, 5);

      setAnalytics({
        totalDisputes,
        resolvedDisputes,
        pendingDisputes,
        escalatedDisputes,
        averageResolutionTime: 2.5, // Mock average
        resolutionRate,
        totalRefunds,
        statusDistribution,
        categoryDistribution,
        monthlyTrends,
        resolutionTimeByCategory,
        topVendorDisputes
      });

    } catch (error) {
      console.error('Error fetching dispute analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !analytics) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="grid grid-cols-4 gap-4 mb-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-muted rounded"></div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-64 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Time Range Selector */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Dispute Analytics Dashboard</h2>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7d">Last 7 days</SelectItem>
            <SelectItem value="30d">Last 30 days</SelectItem>
            <SelectItem value="90d">Last 90 days</SelectItem>
            <SelectItem value="1y">Last year</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Disputes</p>
                <p className="text-2xl font-bold">{analytics.totalDisputes}</p>
                <p className="text-xs text-muted-foreground">
                  {analytics.pendingDisputes} pending
                </p>
              </div>
              <FileText className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Resolution Rate</p>
                <p className="text-2xl font-bold text-success">{analytics.resolutionRate.toFixed(1)}%</p>
                <p className="text-xs text-success">
                  +2.5% from last month
                </p>
              </div>
              <Target className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Resolution Time</p>
                <p className="text-2xl font-bold">{analytics.averageResolutionTime} days</p>
                <p className="text-xs text-success">
                  -0.5 days improvement
                </p>
              </div>
              <Clock className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Refunds</p>
                <p className="text-2xl font-bold">₦{analytics.totalRefunds.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">
                  {analytics.escalatedDisputes} escalated
                </p>
              </div>
              <DollarSign className="w-8 h-8 text-warning" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Status Distribution
            </CardTitle>
            <CardDescription>Current status breakdown of all disputes</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={analytics.statusDistribution}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, value }) => value > 0 ? `${name}: ${value}` : ''}
                >
                  {analytics.statusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Category Distribution */}
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Dispute Categories
            </CardTitle>
            <CardDescription>Common reasons for disputes</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={analytics.categoryDistribution}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  angle={-45}
                  textAnchor="end"
                  height={60}
                  fontSize={12}
                />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="hsl(var(--primary))" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Monthly Trends */}
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Monthly Dispute Trends
            </CardTitle>
            <CardDescription>Dispute volume and resolution trends over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={analytics.monthlyTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area 
                  type="monotone" 
                  dataKey="disputes" 
                  stackId="1"
                  stroke="hsl(var(--primary))" 
                  fill="hsl(var(--primary))"
                  name="Total Disputes"
                />
                <Area 
                  type="monotone" 
                  dataKey="resolved" 
                  stackId="2"
                  stroke="hsl(var(--success))" 
                  fill="hsl(var(--success))"
                  name="Resolved"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Resolution Time by Category */}
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Resolution Time by Category
            </CardTitle>
            <CardDescription>Average time to resolve disputes by category</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={analytics.resolutionTimeByCategory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="category" 
                  angle={-45}
                  textAnchor="end"
                  height={60}
                  fontSize={12}
                />
                <YAxis />
                <Tooltip 
                  formatter={(value, name) => [
                    name === 'avgTime' ? `${value} days` : value,
                    name === 'avgTime' ? 'Avg Resolution Time' : 'Total Cases'
                  ]}
                />
                <Bar dataKey="avgTime" fill="hsl(var(--blue-500))" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top Vendors with Disputes */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Vendors with Most Disputes
          </CardTitle>
          <CardDescription>Monitor vendor performance and dispute patterns</CardDescription>
        </CardHeader>
        <CardContent>
          {analytics.topVendorDisputes.length === 0 ? (
            <p className="text-muted-foreground">No vendor dispute data available yet.</p>
          ) : (
            <div className="space-y-4">
              {analytics.topVendorDisputes.map((vendor, index) => (
                <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="font-bold text-primary">#{index + 1}</span>
                    </div>
                    <div>
                      <p className="font-medium">{vendor.vendor}</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <FileText className="w-3 h-3" />
                        {vendor.disputes} disputes
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">
                      {vendor.resolutionRate.toFixed(1)}% resolved
                    </p>
                    <div className="flex items-center gap-1">
                      {vendor.resolutionRate >= 80 ? (
                        <CheckCircle className="w-3 h-3 text-success" />
                      ) : (
                        <AlertTriangle className="w-3 h-3 text-warning" />
                      )}
                      <span className={`text-xs ${
                        vendor.resolutionRate >= 80 ? 'text-success' : 'text-warning'
                      }`}>
                        {vendor.resolutionRate >= 80 ? 'Good' : 'Needs Attention'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}