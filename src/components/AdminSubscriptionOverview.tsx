import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  Users, 
  Crown, 
  Star, 
  TrendingUp, 
  DollarSign,
  Calendar,
  MoreHorizontal,
  Plus,
  Settings,
  Loader2
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export function AdminSubscriptionOverview() {
  const [stats, setStats] = useState({
    totalSubscribers: 0,
    activeSubscriptions: 0,
    monthlyRevenue: 0,
    featuredListings: 0
  });
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [subscriptionPlans, setSubscriptionPlans] = useState<any[]>([]);
  const [providerLimits, setProviderLimits] = useState<any[]>([]);
  const [featuredPricing, setFeaturedPricing] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProvider, setSelectedProvider] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const { toast } = useToast();

  // Fetch all subscription related data
  const fetchData = async () => {
    try {
      setLoading(true);

      // Get subscription stats
      const [
        subscriptionsResponse,
        plansResponse,
        limitsResponse,
        pricingResponse,
        featuredResponse
      ] = await Promise.all([
        supabase
          .from('provider_subscriptions')
          .select(`
            *,
            subscription_plans (*)
          `)
          .order('created_at', { ascending: false }),
        supabase
          .from('subscription_plans')
          .select('*')
          .order('provider_type')
          .order('plan_type'),
        supabase
          .from('provider_limits')
          .select('*')
          .eq('is_active', true)
          .order('provider_type'),
        supabase
          .from('featured_pricing')
          .select('*')
          .eq('is_active', true)
          .order('listing_type')
          .order('duration_type'),
        supabase
          .from('featured_listings')
          .select('*')
          .eq('is_active', true)
          .gte('expires_at', new Date().toISOString())
      ]);

      if (subscriptionsResponse.error) throw subscriptionsResponse.error;
      if (plansResponse.error) throw plansResponse.error;
      if (limitsResponse.error) throw limitsResponse.error;
      if (pricingResponse.error) throw pricingResponse.error;
      if (featuredResponse.error) throw featuredResponse.error;

      const subscriptionsData = subscriptionsResponse.data || [];
      setSubscriptions(subscriptionsData);
      setSubscriptionPlans(plansResponse.data || []);
      setProviderLimits(limitsResponse.data || []);
      setFeaturedPricing(pricingResponse.data || []);

      // Calculate stats
      const activeSubscriptions = subscriptionsData.filter(
        sub => sub.status === 'active' && new Date(sub.expires_at) > new Date()
      );
      
      const monthlyRevenue = subscriptionsData
        .filter(sub => {
          const createdAt = new Date(sub.created_at);
          const now = new Date();
          return createdAt.getMonth() === now.getMonth() && 
                 createdAt.getFullYear() === now.getFullYear();
        })
        .reduce((sum, sub) => sum + sub.amount_paid, 0);

      const uniqueSubscribers = new Set(
        activeSubscriptions.map(sub => `${sub.provider_id}-${sub.provider_type}`)
      ).size;

      setStats({
        totalSubscribers: uniqueSubscribers,
        activeSubscriptions: activeSubscriptions.length,
        monthlyRevenue,
        featuredListings: featuredResponse.data?.length || 0
      });

    } catch (error) {
      console.error('Error fetching subscription data:', error);
      toast({
        title: "Error",
        description: "Failed to load subscription data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Update provider limits
  const updateProviderLimits = async (providerType: string, freeLimit: number, expansionBonus: number) => {
    try {
      const { error } = await supabase
        .from('provider_limits')
        .update({
          free_upload_limit: freeLimit,
          expansion_bonus_uploads: expansionBonus,
          updated_at: new Date().toISOString()
        })
        .eq('provider_type', providerType);

      if (error) throw error;

      await fetchData();
      toast({
        title: "Success",
        description: "Provider limits updated successfully"
      });
    } catch (error) {
      console.error('Error updating limits:', error);
      toast({
        title: "Error",
        description: "Failed to update provider limits",
        variant: "destructive"
      });
    }
  };

  // Update featured pricing
  const updateFeaturedPricing = async (id: string, price: number) => {
    try {
      const { error } = await supabase
        .from('featured_pricing')
        .update({
          price,
          updated_at: new Date().toISOString()
        })
        .eq('id', id);

      if (error) throw error;

      await fetchData();
      toast({
        title: "Success",
        description: "Featured pricing updated successfully"
      });
    } catch (error) {
      console.error('Error updating pricing:', error);
      toast({
        title: "Error",
        description: "Failed to update featured pricing",
        variant: "destructive"
      });
    }
  };

  // Cancel subscription
  const cancelSubscription = async (subscriptionId: string) => {
    try {
      const { error } = await supabase
        .from('provider_subscriptions')
        .update({
          status: 'cancelled',
          updated_at: new Date().toISOString()
        })
        .eq('id', subscriptionId);

      if (error) throw error;

      await fetchData();
      toast({
        title: "Success",
        description: "Subscription cancelled successfully"
      });
    } catch (error) {
      console.error('Error cancelling subscription:', error);
      toast({
        title: "Error",
        description: "Failed to cancel subscription",
        variant: "destructive"
      });
    }
  };

  // Filter subscriptions
  const filteredSubscriptions = subscriptions.filter(sub => {
    const providerMatch = selectedProvider === "all" || sub.provider_type === selectedProvider;
    const statusMatch = selectedStatus === "all" || sub.status === selectedStatus;
    return providerMatch && statusMatch;
  });

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        <span className="ml-2 text-muted-foreground">Loading subscription data...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Subscribers</p>
                <p className="text-2xl font-bold">{stats.totalSubscribers}</p>
              </div>
              <Users className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Subscriptions</p>
                <p className="text-2xl font-bold">{stats.activeSubscriptions}</p>
              </div>
              <Crown className="h-8 w-8 text-accent" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Monthly Revenue</p>
                <p className="text-2xl font-bold">₦{stats.monthlyRevenue.toLocaleString()}</p>
              </div>
              <DollarSign className="h-8 w-8 text-success" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Featured Listings</p>
                <p className="text-2xl font-bold">{stats.featuredListings}</p>
              </div>
              <Star className="h-8 w-8 text-accent" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Management Tabs */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Provider Limits Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Provider Upload Limits
            </CardTitle>
            <CardDescription>
              Configure free upload limits and expansion bonuses for each provider type
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {providerLimits.map((limit) => (
                <div key={limit.provider_type} className="grid grid-cols-3 gap-2 items-center">
                  <Label className="capitalize">{limit.provider_type}</Label>
                  <Input
                    type="number"
                    value={limit.free_upload_limit}
                    onChange={(e) => {
                      const newLimits = providerLimits.map(l =>
                        l.provider_type === limit.provider_type
                          ? { ...l, free_upload_limit: parseInt(e.target.value) }
                          : l
                      );
                      setProviderLimits(newLimits);
                    }}
                    placeholder="Free limit"
                  />
                  <Input
                    type="number"
                    value={limit.expansion_bonus_uploads}
                    onChange={(e) => {
                      const newLimits = providerLimits.map(l =>
                        l.provider_type === limit.provider_type
                          ? { ...l, expansion_bonus_uploads: parseInt(e.target.value) }
                          : l
                      );
                      setProviderLimits(newLimits);
                    }}
                    placeholder="Expansion bonus"
                  />
                </div>
              ))}
              <Button 
                onClick={() => {
                  providerLimits.forEach(limit => {
                    updateProviderLimits(
                      limit.provider_type,
                      limit.free_upload_limit,
                      limit.expansion_bonus_uploads
                    );
                  });
                }}
                className="w-full"
              >
                Save All Limits
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Featured Pricing Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5" />
              Featured Listing Pricing
            </CardTitle>
            <CardDescription>
              Set pricing for featured listings by type and duration
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {featuredPricing.map((pricing) => (
                <div key={pricing.id} className="grid grid-cols-3 gap-2 items-center text-sm">
                  <span className="capitalize">{pricing.listing_type} ({pricing.duration_type})</span>
                  <div className="flex items-center">
                    <span className="text-xs mr-1">₦</span>
                    <Input
                      type="number"
                      value={pricing.price}
                      onChange={(e) => {
                        const newPricing = featuredPricing.map(p =>
                          p.id === pricing.id
                            ? { ...p, price: parseFloat(e.target.value) }
                            : p
                        );
                        setFeaturedPricing(newPricing);
                      }}
                      className="h-8"
                    />
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateFeaturedPricing(pricing.id, pricing.price)}
                    className="h-8"
                  >
                    Save
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Subscriptions Management */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Crown className="h-5 w-5" />
            Active Subscriptions
          </CardTitle>
          <CardDescription>
            Manage all provider subscriptions and featured listings
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex gap-4 mb-6">
            <Select value={selectedProvider} onValueChange={setSelectedProvider}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Provider Type" />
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
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Subscriptions Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Provider</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Expires</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSubscriptions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No subscriptions found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredSubscriptions.map((subscription) => (
                    <TableRow key={subscription.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium capitalize">{subscription.provider_type}</div>
                          <div className="text-sm text-muted-foreground">{subscription.provider_id}</div>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">
                        {subscription.subscription_plans?.plan_name || 'Unknown Plan'}
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline" 
                          className={
                            subscription.subscription_plans?.plan_type === 'expansion'
                              ? 'border-primary text-primary'
                              : 'border-accent text-accent'
                          }
                        >
                          {subscription.subscription_plans?.plan_type || 'Unknown'}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">
                        ₦{subscription.amount_paid.toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={
                            subscription.status === 'active' ? 'default' :
                            subscription.status === 'expired' ? 'secondary' : 'destructive'
                          }
                        >
                          {subscription.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">
                        {new Date(subscription.expires_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem>
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {subscription.status === 'active' && (
                              <DropdownMenuItem 
                                onClick={() => cancelSubscription(subscription.id)}
                                className="text-destructive"
                              >
                                Cancel Subscription
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}