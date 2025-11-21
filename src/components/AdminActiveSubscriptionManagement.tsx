import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MoreHorizontal, Search, Users, DollarSign, Calendar, TrendingUp, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface ActiveSubscription {
  id: string;
  user: {
    name: string;
    email: string;
    avatar: string;
  };
  plan: {
    name: string;
    type: 'agent' | 'developer' | 'user';
    tier: 'basic' | 'pro' | 'premium';
  };
  monthlyFee: number;
  startDate: string;
  nextBilling: string;
  daysRemaining: number;
  autoRenew: boolean;
  revenue: number;
}


export function AdminActiveSubscriptionManagement() {
  const [subscriptions, setSubscriptions] = useState<ActiveSubscription[]>([]);
  const [filteredSubscriptions, setFilteredSubscriptions] = useState<ActiveSubscription[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [tierFilter, setTierFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("nextBilling");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => {
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    let filtered = subscriptions.filter(subscription => {
      const matchesSearch = 
        subscription.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        subscription.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        subscription.plan.name.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesType = typeFilter === "all" || subscription.plan.type === typeFilter;
      const matchesTier = tierFilter === "all" || subscription.plan.tier === tierFilter;
      
      return matchesSearch && matchesType && matchesTier;
    });

    // Sort subscriptions
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "nextBilling":
          return a.daysRemaining - b.daysRemaining;
        case "revenue":
          return b.revenue - a.revenue;
        case "startDate":
          return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
        default:
          return 0;
      }
    });

    setFilteredSubscriptions(filtered);
  }, [subscriptions, searchTerm, typeFilter, tierFilter, sortBy]);

  const handleSubscriptionAction = (action: string, subscriptionId: string) => {
    switch (action) {
      case "view":
        toast.success("Viewing subscription details");
        break;
      case "pause":
        toast.success("Subscription paused successfully");
        break;
      case "renew":
        toast.success("Subscription renewed successfully");
        break;
      case "cancel":
        setSubscriptions(prev => prev.filter(sub => sub.id !== subscriptionId));
        toast.success("Subscription cancelled successfully");
        break;
      default:
        break;
    }
  };

  const getTierBadge = (tier: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive"> = {
      basic: "secondary",
      pro: "default",
      premium: "destructive"
    };
    return <Badge variant={variants[tier] || "default"}>{tier.toUpperCase()}</Badge>;
  };

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      agent: "bg-blue-500/10 text-blue-700 hover:bg-blue-500/20",
      developer: "bg-green-500/10 text-green-700 hover:bg-green-500/20",
      user: "bg-purple-500/10 text-purple-700 hover:bg-purple-500/20"
    };
    return (
      <Badge variant="outline" className={colors[type] || ""}>
        {type.charAt(0).toUpperCase() + type.slice(1)}
      </Badge>
    );
  };

  const getRenewalStatusBadge = (daysRemaining: number, autoRenew: boolean) => {
    if (daysRemaining <= 3) {
      return <Badge variant="destructive">Expires Soon</Badge>;
    } else if (daysRemaining <= 7) {
      return <Badge variant="secondary">Expires This Week</Badge>;
    } else if (autoRenew) {
      return <Badge variant="default">Auto-Renew</Badge>;
    } else {
      return <Badge variant="outline">Manual Renew</Badge>;
    }
  };

  const totalActiveSubscriptions = filteredSubscriptions.length;
  const totalMonthlyRevenue = filteredSubscriptions.reduce((sum, sub) => sum + sub.monthlyFee, 0);
  const expiringThisWeek = filteredSubscriptions.filter(sub => sub.daysRemaining <= 7).length;
  const autoRenewCount = filteredSubscriptions.filter(sub => sub.autoRenew).length;

  return (
    <div className="space-y-6">
      {/* Summary Statistics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalActiveSubscriptions}</div>
            <p className="text-xs text-muted-foreground">Currently active</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦{totalMonthlyRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">From active subscriptions</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expiring This Week</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{expiringThisWeek}</div>
            <p className="text-xs text-muted-foreground">Need attention</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Auto-Renew</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{autoRenewCount}</div>
            <p className="text-xs text-muted-foreground">
              {Math.round((autoRenewCount / totalActiveSubscriptions) * 100)}% of active
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="active" className="space-y-4">
        <TabsList>
          <TabsTrigger value="active">Active Subscriptions</TabsTrigger>
          <TabsTrigger value="expiring">Expiring Soon</TabsTrigger>
          <TabsTrigger value="analytics">Revenue Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle>Active Subscriptions Management</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-4 md:flex-row md:items-center">
                <div className="relative flex-1">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name, email, or plan..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8"
                  />
                </div>
                
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-full md:w-[150px]">
                    <SelectValue placeholder="User Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="agent">Agents</SelectItem>
                    <SelectItem value="developer">Developers</SelectItem>
                    <SelectItem value="user">Users</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select value={tierFilter} onValueChange={setTierFilter}>
                  <SelectTrigger className="w-full md:w-[150px]">
                    <SelectValue placeholder="Tier" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Tiers</SelectItem>
                    <SelectItem value="basic">Basic</SelectItem>
                    <SelectItem value="pro">Pro</SelectItem>
                    <SelectItem value="premium">Premium</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-full md:w-[150px]">
                    <SelectValue placeholder="Sort By" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="nextBilling">Next Billing</SelectItem>
                    <SelectItem value="revenue">Revenue</SelectItem>
                    <SelectItem value="startDate">Start Date</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Subscriptions Table */}
          <Card>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Monthly Fee</TableHead>
                    <TableHead>Next Billing</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
                        <p className="text-muted-foreground mt-2">Loading subscriptions...</p>
                      </TableCell>
                    </TableRow>
                  ) : filteredSubscriptions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <p className="text-muted-foreground">No active subscriptions found</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredSubscriptions.map((subscription) => (
                    <TableRow key={subscription.id}>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                            {subscription.user.name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-medium">{subscription.user.name}</div>
                            <div className="text-sm text-muted-foreground">{subscription.user.email}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{subscription.plan.name}</div>
                          <div className="text-sm">{getTierBadge(subscription.plan.tier)}</div>
                        </div>
                      </TableCell>
                      <TableCell>{getTypeBadge(subscription.plan.type)}</TableCell>
                      <TableCell className="font-mono">₦{subscription.monthlyFee.toLocaleString()}</TableCell>
                      <TableCell>
                        <div>
                          <div className="text-sm">{new Date(subscription.nextBilling).toLocaleDateString()}</div>
                          <div className="text-xs text-muted-foreground">
                            {subscription.daysRemaining} days remaining
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {getRenewalStatusBadge(subscription.daysRemaining, subscription.autoRenew)}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleSubscriptionAction("view", subscription.id)}>
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleSubscriptionAction("renew", subscription.id)}>
                              Renew Now
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleSubscriptionAction("pause", subscription.id)}>
                              Pause Subscription
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => handleSubscriptionAction("cancel", subscription.id)}
                              className="text-red-600"
                            >
                              Cancel Subscription
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  )))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="expiring" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Subscriptions Expiring Soon</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead>Days Remaining</TableHead>
                    <TableHead>Auto-Renew</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
                        <p className="text-muted-foreground mt-2">Loading subscriptions...</p>
                      </TableCell>
                    </TableRow>
                  ) : filteredSubscriptions.filter(sub => sub.daysRemaining <= 7).length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8">
                        <p className="text-muted-foreground">No subscriptions expiring soon</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredSubscriptions
                      .filter(sub => sub.daysRemaining <= 7)
                      .map((subscription) => (
                    <TableRow key={subscription.id}>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                            {subscription.user.name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-medium">{subscription.user.name}</div>
                            <div className="text-sm text-muted-foreground">{subscription.user.email}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{subscription.plan.name}</TableCell>
                      <TableCell>
                        <Badge variant={subscription.daysRemaining <= 3 ? "destructive" : "secondary"}>
                          {subscription.daysRemaining} days
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={subscription.autoRenew ? "default" : "outline"}>
                          {subscription.autoRenew ? "Yes" : "No"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button size="sm" variant="outline">
                            Send Reminder
                          </Button>
                          {!subscription.autoRenew && (
                            <Button size="sm">
                              Enable Auto-Renew
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  )))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Revenue by Subscription Type</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Agent Subscriptions</span>
                    <span className="font-mono">
                      ₦{filteredSubscriptions
                        .filter(sub => sub.plan.type === 'agent')
                        .reduce((sum, sub) => sum + sub.monthlyFee, 0)
                        .toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Developer Subscriptions</span>
                    <span className="font-mono">
                      ₦{filteredSubscriptions
                        .filter(sub => sub.plan.type === 'developer')
                        .reduce((sum, sub) => sum + sub.monthlyFee, 0)
                        .toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>User Subscriptions</span>
                    <span className="font-mono">
                      ₦{filteredSubscriptions
                        .filter(sub => sub.plan.type === 'user')
                        .reduce((sum, sub) => sum + sub.monthlyFee, 0)
                        .toLocaleString()}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Revenue Generators</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {filteredSubscriptions
                    .sort((a, b) => b.revenue - a.revenue)
                    .slice(0, 5)
                    .map((subscription, index) => (
                    <div key={subscription.id} className="flex justify-between items-center">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium">#{index + 1}</span>
                        <span className="text-sm">{subscription.user.name}</span>
                      </div>
                      <span className="font-mono text-sm">₦{subscription.revenue.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}