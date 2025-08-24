import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  RefreshCw, 
  Search, 
  Calendar, 
  DollarSign, 
  Users, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Settings,
  Download,
  Pause,
  Play
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface RenewalStats {
  total_active_subscriptions: number;
  total_active_featured: number;
  monthly_recurring_revenue: number;
  failed_renewals_today: number;
  upcoming_renewals_7_days: number;
}

interface RenewalRecord {
  id: string;
  provider_type: string;
  provider_name: string;
  auto_renew: boolean;
  next_billing_date: string;
  renewal_attempts: number;
  status: string;
  amount: number;
  plan_name?: string;
  listing_type?: string;
  renewal_failure_reason?: string;
  last_renewal_attempt?: string;
}

export const AdminRenewalManagement = () => {
  const [stats, setStats] = useState<RenewalStats | null>(null);
  const [subscriptions, setSubscriptions] = useState<RenewalRecord[]>([]);
  const [featuredListings, setFeaturedListings] = useState<RenewalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [providerFilter, setProviderFilter] = useState('all');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        fetchRenewalStats(),
        fetchSubscriptions(),
        fetchFeaturedListings()
      ]);
    } catch (error) {
      console.error('Error fetching renewal data:', error);
      toast.error('Failed to load renewal data');
    } finally {
      setLoading(false);
    }
  };

  const fetchRenewalStats = async () => {
    try {
      // Fetch subscription stats
      const { data: subStats } = await supabase
        .from('provider_subscriptions')
        .select('status, auto_renew, subscription_plans(price)')
        .eq('status', 'active');

      // Fetch featured listing stats  
      const { data: featStats } = await supabase
        .from('featured_listings')
        .select('is_active, auto_renew, price_paid')
        .eq('is_active', true);

      // Fetch failed renewals today
      const today = new Date().toISOString().split('T')[0];
      const { count: failedCount } = await supabase
        .from('billing_history')
        .select('*', { count: 'exact' })
        .eq('status', 'failed')
        .gte('transaction_date', today);

      // Fetch upcoming renewals (next 7 days)
      const nextWeek = new Date();
      nextWeek.setDate(nextWeek.getDate() + 7);
      
      const { count: upcomingCount } = await supabase
        .from('provider_subscriptions')
        .select('*', { count: 'exact' })
        .eq('auto_renew', true)
        .lte('next_billing_date', nextWeek.toISOString().split('T')[0]);

      const totalActiveSubscriptions = subStats?.length || 0;
      const totalActiveFeatured = featStats?.length || 0;
      const monthlyRecurringRevenue = subStats?.reduce((sum, sub) => 
        sum + (sub.subscription_plans?.price || 0), 0
      ) || 0;

      setStats({
        total_active_subscriptions: totalActiveSubscriptions,
        total_active_featured: totalActiveFeatured,
        monthly_recurring_revenue: monthlyRecurringRevenue,
        failed_renewals_today: failedCount || 0,
        upcoming_renewals_7_days: upcomingCount || 0
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchSubscriptions = async () => {
    try {
      const { data, error } = await supabase
        .from('provider_subscriptions')
        .select(`
          id,
          provider_type,
          provider_id,
          auto_renew,
          next_billing_date,
          renewal_attempts,
          status,
          renewal_failure_reason,
          last_renewal_attempt,
          subscription_plans(plan_name, price)
        `)
        .order('next_billing_date', { ascending: true });

      if (error) throw error;

      // Get provider names
      const enrichedData = await Promise.all((data || []).map(async (sub) => {
        let providerName = 'Unknown';
        
        try {
          if (sub.provider_type === 'agent') {
            const { data: agent } = await supabase
              .from('agents')
              .select('name')
              .eq('id', sub.provider_id)
              .single();
            providerName = agent?.name || 'Unknown Agent';
          } else if (sub.provider_type === 'developer') {
            const { data: dev } = await supabase
              .from('developers')
              .select('company_name')
              .eq('id', sub.provider_id)
              .single();
            providerName = dev?.company_name || 'Unknown Developer';
          }
          // Add other provider types as needed
        } catch (err) {
          console.error('Error fetching provider name:', err);
        }

        return {
          ...sub,
          provider_name: providerName,
          amount: sub.subscription_plans?.price || 0,
          plan_name: sub.subscription_plans?.plan_name
        };
      }));

      setSubscriptions(enrichedData);
    } catch (error) {
      console.error('Error fetching subscriptions:', error);
    }
  };

  const fetchFeaturedListings = async () => {
    try {
      const { data, error } = await supabase
        .from('featured_listings')
        .select(`
          id,
          provider_type,
          provider_id,
          listing_type,
          auto_renew,
          next_billing_date,
          renewal_attempts,
          is_active,
          renewal_failure_reason,
          last_renewal_attempt,
          price_paid
        `)
        .order('next_billing_date', { ascending: true });

      if (error) throw error;

      // Get provider names (similar to subscriptions)
      const enrichedData = await Promise.all((data || []).map(async (listing) => {
        let providerName = 'Unknown';
        
        try {
          if (listing.provider_type === 'agent') {
            const { data: agent } = await supabase
              .from('agents')
              .select('name')
              .eq('id', listing.provider_id)
              .single();
            providerName = agent?.name || 'Unknown Agent';
          }
          // Add other provider types as needed
        } catch (err) {
          console.error('Error fetching provider name:', err);
        }

        return {
          ...listing,
          provider_name: providerName,
          amount: listing.price_paid || 0,
          status: listing.is_active ? 'active' : 'inactive'
        };
      }));

      setFeaturedListings(enrichedData);
    } catch (error) {
      console.error('Error fetching featured listings:', error);
    }
  };

  const toggleAutoRenewal = async (recordId: string, type: 'subscription' | 'featured', currentValue: boolean) => {
    try {
      const table = type === 'subscription' ? 'provider_subscriptions' : 'featured_listings';
      
      const { error } = await supabase
        .from(table)
        .update({ auto_renew: !currentValue })
        .eq('id', recordId);

      if (error) throw error;

      // Update local state
      if (type === 'subscription') {
        setSubscriptions(subs => 
          subs.map(sub => 
            sub.id === recordId ? { ...sub, auto_renew: !currentValue } : sub
          )
        );
      } else {
        setFeaturedListings(listings => 
          listings.map(listing => 
            listing.id === recordId ? { ...listing, auto_renew: !currentValue } : listing
          )
        );
      }

      toast.success(`Auto-renewal ${!currentValue ? 'enabled' : 'disabled'}`);
    } catch (error) {
      console.error('Error toggling auto-renewal:', error);
      toast.error('Failed to update auto-renewal setting');
    }
  };

  const forceRenewal = async (recordId: string, type: 'subscription' | 'featured') => {
    try {
      const { error } = await supabase.functions.invoke('auto-renewal-processor', {
        body: {
          force_retry: true,
          reference_id: recordId,
          reference_type: type
        }
      });

      if (error) throw error;
      
      toast.success('Renewal processing initiated');
      await fetchData();
    } catch (error) {
      console.error('Error forcing renewal:', error);
      toast.error('Failed to process renewal');
    }
  };

  const exportRenewalData = () => {
    // Implementation for exporting renewal data to CSV
    const allData = [
      ...subscriptions.map(sub => ({ ...sub, type: 'subscription' })),
      ...featuredListings.map(listing => ({ ...listing, type: 'featured_listing' }))
    ];

    const csv = [
      'Type,Provider,Provider Type,Auto Renew,Next Billing,Amount,Status,Attempts,Last Attempt',
      ...allData.map(record => 
        `${record.type},${record.provider_name},${record.provider_type},${record.auto_renew},${record.next_billing_date},${record.amount},${record.status},${record.renewal_attempts},${record.last_renewal_attempt || 'N/A'}`
      )
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `renewal-data-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const getStatusBadge = (record: RenewalRecord) => {
    if (record.renewal_attempts > 0) {
      return <Badge variant="destructive">Failed</Badge>;
    }
    if (record.auto_renew) {
      return <Badge className="bg-green-100 text-green-800">Auto-Renew</Badge>;
    }
    if (record.status === 'active') {
      return <Badge>Active</Badge>;
    }
    return <Badge variant="secondary">Manual</Badge>;
  };

  const filterRecords = (records: RenewalRecord[]) => {
    return records.filter(record => {
      const matchesSearch = record.provider_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          record.plan_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          record.listing_type?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || 
                          (statusFilter === 'auto_renew' && record.auto_renew) ||
                          (statusFilter === 'manual' && !record.auto_renew) ||
                          (statusFilter === 'failed' && record.renewal_attempts > 0);
      
      const matchesProvider = providerFilter === 'all' || record.provider_type === providerFilter;
      
      return matchesSearch && matchesStatus && matchesProvider;
    });
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse space-y-3">
                  <div className="h-4 bg-muted rounded w-3/4" />
                  <div className="h-8 bg-muted rounded w-1/2" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4 text-blue-500" />
              <div className="text-sm font-medium">Active Subscriptions</div>
            </div>
            <div className="text-2xl font-bold mt-2">
              {stats?.total_active_subscriptions || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-purple-500" />
              <div className="text-sm font-medium">Featured Listings</div>
            </div>
            <div className="text-2xl font-bold mt-2">
              {stats?.total_active_featured || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-green-500" />
              <div className="text-sm font-medium">Monthly Revenue</div>
            </div>
            <div className="text-2xl font-bold mt-2">
              ₦{(stats?.monthly_recurring_revenue || 0).toLocaleString()}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-500" />
              <div className="text-sm font-medium">Failed Today</div>
            </div>
            <div className="text-2xl font-bold mt-2">
              {stats?.failed_renewals_today || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-orange-500" />
              <div className="text-sm font-medium">Due This Week</div>
            </div>
            <div className="text-2xl font-bold mt-2">
              {stats?.upcoming_renewals_7_days || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Renewal Management</CardTitle>
          <CardDescription>
            Monitor and manage all subscription and featured listing renewals
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1">
              <Input
                placeholder="Search providers, plans, or listings..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="auto_renew">Auto-Renewal</SelectItem>
                <SelectItem value="manual">Manual</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>

            <Select value={providerFilter} onValueChange={setProviderFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by provider" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Providers</SelectItem>
                <SelectItem value="agent">Agents</SelectItem>
                <SelectItem value="developer">Developers</SelectItem>
                <SelectItem value="vendor">Vendors</SelectItem>
                <SelectItem value="logistics">Logistics</SelectItem>
                <SelectItem value="handyman">Handymen</SelectItem>
              </SelectContent>
            </Select>

            <Button onClick={exportRenewalData} variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>

          <Tabs defaultValue="subscriptions" className="w-full">
            <TabsList>
              <TabsTrigger value="subscriptions">Subscriptions</TabsTrigger>
              <TabsTrigger value="featured">Featured Listings</TabsTrigger>
            </TabsList>

            <TabsContent value="subscriptions" className="space-y-4">
              <div className="rounded-md border">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left p-4">Provider</th>
                        <th className="text-left p-4">Plan</th>
                        <th className="text-left p-4">Status</th>
                        <th className="text-left p-4">Next Billing</th>
                        <th className="text-left p-4">Amount</th>
                        <th className="text-left p-4">Attempts</th>
                        <th className="text-left p-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filterRecords(subscriptions).map((sub) => (
                        <tr key={sub.id} className="border-b">
                          <td className="p-4">
                            <div>
                              <div className="font-medium">{sub.provider_name}</div>
                              <div className="text-muted-foreground text-xs">
                                {sub.provider_type}
                              </div>
                            </div>
                          </td>
                          <td className="p-4">{sub.plan_name}</td>
                          <td className="p-4">{getStatusBadge(sub)}</td>
                          <td className="p-4">
                            {new Date(sub.next_billing_date).toLocaleDateString()}
                          </td>
                          <td className="p-4">₦{sub.amount.toLocaleString()}</td>
                          <td className="p-4">
                            {sub.renewal_attempts > 0 ? (
                              <Badge variant="destructive">{sub.renewal_attempts}/3</Badge>
                            ) : (
                              <span className="text-muted-foreground">0</span>
                            )}
                          </td>
                          <td className="p-4">
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => toggleAutoRenewal(sub.id, 'subscription', sub.auto_renew)}
                              >
                                {sub.auto_renew ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                              </Button>
                              {sub.renewal_attempts > 0 && (
                                <Button
                                  size="sm"
                                  onClick={() => forceRenewal(sub.id, 'subscription')}
                                >
                                  <RefreshCw className="h-3 w-3" />
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="featured" className="space-y-4">
              <div className="rounded-md border">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left p-4">Provider</th>
                        <th className="text-left p-4">Listing Type</th>
                        <th className="text-left p-4">Status</th>
                        <th className="text-left p-4">Next Billing</th>
                        <th className="text-left p-4">Amount</th>
                        <th className="text-left p-4">Attempts</th>
                        <th className="text-left p-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filterRecords(featuredListings).map((listing) => (
                        <tr key={listing.id} className="border-b">
                          <td className="p-4">
                            <div>
                              <div className="font-medium">{listing.provider_name}</div>
                              <div className="text-muted-foreground text-xs">
                                {listing.provider_type}
                              </div>
                            </div>
                          </td>
                          <td className="p-4">{listing.listing_type}</td>
                          <td className="p-4">{getStatusBadge(listing)}</td>
                          <td className="p-4">
                            {listing.next_billing_date ? 
                              new Date(listing.next_billing_date).toLocaleDateString() : 
                              'N/A'
                            }
                          </td>
                          <td className="p-4">₦{listing.amount.toLocaleString()}</td>
                          <td className="p-4">
                            {listing.renewal_attempts > 0 ? (
                              <Badge variant="destructive">{listing.renewal_attempts}/3</Badge>
                            ) : (
                              <span className="text-muted-foreground">0</span>
                            )}
                          </td>
                          <td className="p-4">
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => toggleAutoRenewal(listing.id, 'featured', listing.auto_renew)}
                              >
                                {listing.auto_renew ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                              </Button>
                              {listing.renewal_attempts > 0 && (
                                <Button
                                  size="sm"
                                  onClick={() => forceRenewal(listing.id, 'featured')}
                                >
                                  <RefreshCw className="h-3 w-3" />
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};