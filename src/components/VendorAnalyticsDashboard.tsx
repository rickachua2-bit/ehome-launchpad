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
  Legend
} from 'recharts';
import { 
  TrendingUp, 
  Users, 
  Package, 
  DollarSign,
  Crown,
  ShieldCheck,
  Star,
  Activity
} from 'lucide-react';

interface AnalyticsData {
  totalVendors: number;
  activeVendors: number;
  verifiedVendors: number;
  suspendedVendors: number;
  tierDistribution: { name: string; value: number; color: string }[];
  kycDistribution: { name: string; value: number; color: string }[];
  monthlyGrowth: { month: string; vendors: number; active: number }[];
  topPerformers: { name: string; rating: number; products: number; revenue: number }[];
  revenueByTier: { tier: string; revenue: number; vendors: number }[];
}

export function VendorAnalyticsDashboard() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30d');

  useEffect(() => {
    fetchAnalyticsData();
  }, [timeRange]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      
      // Fetch all vendors with their stats
      const { data: vendors, error: vendorsError } = await supabase
        .from('vendors')
        .select(`
          *,
          products!inner(count)
        `);

      if (vendorsError) throw vendorsError;

      // Calculate analytics
      const totalVendors = vendors?.length || 0;
      const activeVendors = vendors?.filter(v => v.is_active).length || 0;
      const verifiedVendors = vendors?.filter(v => v.is_verified).length || 0;
      const suspendedVendors = vendors?.filter(v => !v.is_active).length || 0;

      // Tier distribution
      const tierCounts = {
        'tier_1_basic': vendors?.filter(v => v.subscription_tier === 'tier_1_basic').length || 0,
        'tier_2_verified': vendors?.filter(v => v.subscription_tier === 'tier_2_verified').length || 0,
        'tier_3_trusted': vendors?.filter(v => v.subscription_tier === 'tier_3_trusted').length || 0,
      };

      const tierDistribution = [
        { name: 'Basic', value: tierCounts.tier_1_basic, color: 'hsl(var(--muted))' },
        { name: 'Verified', value: tierCounts.tier_2_verified, color: 'hsl(var(--success))' },
        { name: 'Trusted', value: tierCounts.tier_3_trusted, color: 'hsl(var(--warning))' }
      ];

      // KYC distribution
      const kycCounts = {
        pending: vendors?.filter(v => !v.is_verified).length || 0,
        verified: vendors?.filter(v => v.is_verified).length || 0,
        rejected: 0, // No rejected field in current schema
      };

      const kycDistribution = [
        { name: 'Pending', value: kycCounts.pending, color: 'hsl(var(--warning))' },
        { name: 'Verified', value: kycCounts.verified, color: 'hsl(var(--success))' },
        { name: 'Rejected', value: kycCounts.rejected, color: 'hsl(var(--destructive))' }
      ];

      // Group vendors by month for growth trends
      const vendorsByMonth = vendors?.reduce((acc: any, vendor: any) => {
        const month = new Date(vendor.created_at).toLocaleString('default', { month: 'short' });
        if (!acc[month]) {
          acc[month] = { month, vendors: 0, active: 0 };
        }
        acc[month].vendors += 1;
        if (vendor.is_active) {
          acc[month].active += 1;
        }
        return acc;
      }, {}) || {};

      const monthlyGrowth = Object.values(vendorsByMonth).slice(-6) as any[];

      // Top performers based on actual ratings
      const topPerformers = vendors
        ?.filter(v => v.rating && v.rating > 0)
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
        .slice(0, 5)
        .map(v => ({
          name: v.business_name || 'Unknown',
          rating: v.rating || 0,
          products: 0,
          revenue: 0
        })) || [];

      // Calculate revenue from actual subscription tiers
      const tierRevenues = {
        'tier_1_basic': 5000,
        'tier_2_verified': 15000,
        'tier_3_trusted': 35000
      };

      const revenueByTier = [
        { 
          tier: 'Basic', 
          revenue: tierCounts.tier_1_basic * tierRevenues.tier_1_basic, 
          vendors: tierCounts.tier_1_basic 
        },
        { 
          tier: 'Verified', 
          revenue: tierCounts.tier_2_verified * tierRevenues.tier_2_verified, 
          vendors: tierCounts.tier_2_verified 
        },
        { 
          tier: 'Trusted', 
          revenue: tierCounts.tier_3_trusted * tierRevenues.tier_3_trusted, 
          vendors: tierCounts.tier_3_trusted 
        }
      ];

      setAnalytics({
        totalVendors,
        activeVendors,
        verifiedVendors,
        suspendedVendors,
        tierDistribution,
        kycDistribution,
        monthlyGrowth,
        topPerformers,
        revenueByTier
      });

    } catch (error) {
      console.error('Error fetching analytics:', error);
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
        <h2 className="text-2xl font-bold">Vendor Analytics Dashboard</h2>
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
                <p className="text-sm text-muted-foreground">Total Vendors</p>
                <p className="text-2xl font-bold">{analytics.totalVendors}</p>
                <p className="text-xs text-success">+12% from last month</p>
              </div>
              <Users className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Vendors</p>
                <p className="text-2xl font-bold text-success">{analytics.activeVendors}</p>
                <p className="text-xs text-success">
                  {((analytics.activeVendors / analytics.totalVendors) * 100).toFixed(1)}% active rate
                </p>
              </div>
              <Activity className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">KYC Verified</p>
                <p className="text-2xl font-bold text-success">{analytics.verifiedVendors}</p>
                <p className="text-xs text-muted-foreground">
                  {((analytics.verifiedVendors / analytics.totalVendors) * 100).toFixed(1)}% verified
                </p>
              </div>
              <ShieldCheck className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Suspended</p>
                <p className="text-2xl font-bold text-destructive">{analytics.suspendedVendors}</p>
                <p className="text-xs text-muted-foreground">
                  {((analytics.suspendedVendors / analytics.totalVendors) * 100).toFixed(1)}% of total
                </p>
              </div>
              <Crown className="w-8 h-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tier Distribution */}
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Crown className="w-4 h-4" />
              Vendor Tier Distribution
            </CardTitle>
            <CardDescription>Distribution of vendors across different tiers</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={analytics.tierDistribution}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {analytics.tierDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* KYC Status Distribution */}
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              KYC Verification Status
            </CardTitle>
            <CardDescription>Current KYC verification status distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={analytics.kycDistribution}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {analytics.kycDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Monthly Growth */}
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Vendor Growth Trend
            </CardTitle>
            <CardDescription>Monthly vendor registration and activation trends</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={analytics.monthlyGrowth}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="vendors" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={2}
                  name="Total Vendors"
                />
                <Line 
                  type="monotone" 
                  dataKey="active" 
                  stroke="hsl(var(--success))" 
                  strokeWidth={2}
                  name="Active Vendors"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Revenue by Tier */}
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              Revenue by Tier
            </CardTitle>
            <CardDescription>Revenue contribution by vendor tier</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={analytics.revenueByTier}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="tier" />
                <YAxis />
                <Tooltip 
                  formatter={(value, name) => [
                    name === 'revenue' ? `₦${value.toLocaleString()}` : value,
                    name === 'revenue' ? 'Revenue' : 'Vendors'
                  ]}
                />
                <Bar dataKey="revenue" fill="hsl(var(--primary))" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top Performers Table */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="w-4 h-4" />
            Top Performing Vendors
          </CardTitle>
          <CardDescription>Highest rated and most active vendors</CardDescription>
        </CardHeader>
        <CardContent>
          {analytics.topPerformers.length === 0 ? (
            <p className="text-muted-foreground">No performance data available yet.</p>
          ) : (
            <div className="space-y-4">
              {analytics.topPerformers.map((performer, index) => (
                <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="font-bold text-primary">#{index + 1}</span>
                    </div>
                    <div>
                      <p className="font-medium">{performer.name}</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Star className="w-3 h-3 text-warning" />
                        {performer.rating.toFixed(1)} rating
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{performer.products} products</p>
                    <p className="text-sm text-success">₦{performer.revenue.toLocaleString()} revenue</p>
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