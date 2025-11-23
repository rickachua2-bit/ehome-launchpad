import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Loader2, Users, DollarSign, TrendingUp, Package, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

export const AdminAddonManagement = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    totalSubscriptions: 0,
    activeSubscriptions: 0,
    monthlyRevenue: 0,
    addons: [] as any[]
  });

  const fetchStats = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      // Get all subscriptions with addon details
      const { data: subscriptions, error: subsError } = await supabase
        .from('user_addon_subscriptions')
        .select(`
          *,
          addon:addon_catalog(*)
        `)
        .order('created_at', { ascending: false });

      if (subsError) {
        console.error('Subscriptions error:', subsError);
        throw subsError;
      }

      // Calculate stats
      const active = subscriptions?.filter(s => s.status === 'active') || [];
      const monthlyRevenue = active.reduce((sum, s) => sum + (s.monthly_amount || 0), 0);

      // Get addon breakdown
      const { data: addons, error: addonsError } = await supabase
        .from('addon_catalog')
        .select('*')
        .order('created_at', { ascending: false });

      if (addonsError) {
        console.error('Addons error:', addonsError);
        throw addonsError;
      }

      const addonsWithStats = addons?.map(addon => {
        const addonSubs = active.filter(s => s.addon_id === addon.id);
        return {
          ...addon,
          subscriberCount: addonSubs.length,
          revenue: addonSubs.reduce((sum, s) => sum + (s.monthly_amount || 0), 0)
        };
      }) || [];

      setStats({
        totalSubscriptions: subscriptions?.length || 0,
        activeSubscriptions: active.length,
        monthlyRevenue,
        addons: addonsWithStats
      });

      if (isRefresh) {
        toast.success('Data refreshed successfully');
      }

    } catch (err: any) {
      console.error('Error fetching addon stats:', err);
      toast.error('Failed to load addon statistics: ' + (err.message || 'Unknown error'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();

    // Set up real-time subscription for addon_catalog changes
    const addonChannel = supabase
      .channel('addon-catalog-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'addon_catalog'
        },
        (payload) => {
          console.log('Addon catalog changed:', payload);
          fetchStats(true);
        }
      )
      .subscribe();

    // Set up real-time subscription for user_addon_subscriptions changes
    const subscriptionChannel = supabase
      .channel('addon-subscriptions-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'user_addon_subscriptions'
        },
        (payload) => {
          console.log('Addon subscription changed:', payload);
          fetchStats(true);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(addonChannel);
      supabase.removeChannel(subscriptionChannel);
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Addon Management</h2>
          <p className="text-muted-foreground">Monitor and manage addon subscriptions in real-time</p>
        </div>
        <Button 
          onClick={() => fetchStats(true)} 
          disabled={refreshing}
          variant="outline"
          size="sm"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh Data
        </Button>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Subscriptions</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{stats.totalSubscriptions}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{stats.activeSubscriptions}</div>
            <p className="text-xs text-muted-foreground">Currently active</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              ₦{stats.monthlyRevenue.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">From addons</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {stats.totalSubscriptions > 0 
                ? ((stats.activeSubscriptions / stats.totalSubscriptions) * 100).toFixed(1)
                : 0}%
            </div>
            <p className="text-xs text-muted-foreground">Active rate</p>
          </CardContent>
        </Card>
      </div>

      {/* Addon Breakdown */}
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="addons">Addons</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Addon Performance</CardTitle>
              <CardDescription>Revenue and subscriber breakdown by addon type</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stats.addons.map(addon => (
                  <div key={addon.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium text-foreground">{addon.name}</h4>
                      <p className="text-sm text-muted-foreground mt-1">{addon.description}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <Badge variant="outline">
                          {addon.subscriberCount} subscribers
                        </Badge>
                        <Badge variant={addon.is_active ? 'default' : 'secondary'}>
                          {addon.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-foreground">
                        ₦{addon.revenue.toLocaleString()}
                      </div>
                      <p className="text-sm text-muted-foreground">Monthly revenue</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="addons" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Available Addons</CardTitle>
              <CardDescription>Manage addon catalog and pricing</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stats.addons.map(addon => (
                  <div key={addon.id} className="p-4 border rounded-lg space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-medium text-foreground">{addon.name}</h4>
                        <Badge variant={addon.is_active ? 'default' : 'secondary'} className="mt-2">
                          {addon.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">Agent Price</p>
                        <p className="text-lg font-bold text-foreground">
                          ₦{addon.monthly_price_agent.toLocaleString()}/mo
                        </p>
                        <p className="text-sm text-muted-foreground mt-2">Developer Price</p>
                        <p className="text-lg font-bold text-foreground">
                          ₦{addon.monthly_price_developer.toLocaleString()}/mo
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <span className="text-muted-foreground">Type:</span>
                        <span className="ml-2 font-medium text-foreground">{addon.addon_type}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Subscribers:</span>
                        <span className="ml-2 font-medium text-foreground">{addon.subscriberCount}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
