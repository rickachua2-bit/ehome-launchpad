import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  Calendar, 
  Search, 
  Users, 
  TrendingUp, 
  CreditCard,
  Crown,
  ArrowUp,
  ArrowDown,
  MoreHorizontal,
  Star,
  Building,
  CheckCircle,
  AlertTriangle,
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
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface AgentSubscription {
  id: string;
  agentName: string;
  agentEmail: string;
  plan: string;
  tier: 'basic' | 'premium' | 'enterprise';
  status: "active" | "expired" | "cancelled" | "pending" | "trial";
  monthlyFee: number;
  startDate: string;
  nextBilling: string;
  trialEnd?: string;
  features: string[];
  propertiesListed: number;
  maxProperties: number;
  trustBadge: string;
  performanceScore: number;
}

const agentPlans = [
  { 
    name: "Basic Agent", 
    tier: "basic",
    price: 8000, 
    maxProperties: 10,
    features: ["10 Property Listings", "Basic Support", "Standard Analytics"] 
  },
  { 
    name: "Premium Agent", 
    tier: "premium",
    price: 15000, 
    maxProperties: 50,
    features: ["50 Property Listings", "Priority Support", "Advanced Analytics", "Featured Properties", "Lead Generation"] 
  },
  { 
    name: "Enterprise Agent", 
    tier: "enterprise",
    price: 25000, 
    maxProperties: -1, // unlimited
    features: ["Unlimited Listings", "Dedicated Support", "Advanced Analytics", "Custom Branding", "API Access", "White-label Solution"] 
  }
];

export function AdminAgentSubscriptionManagement() {
  const [subscriptions, setSubscriptions] = useState<AgentSubscription[]>([]);
  const [filteredSubscriptions, setFilteredSubscriptions] = useState<AgentSubscription[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [tierFilter, setTierFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const fetchSubscriptions = async () => {
    try {
      setLoading(true);
      
      // Fetch agent subscriptions with agent details
      const { data: subsData, error: subsError } = await supabase
        .from('agent_subscriptions')
        .select(`
          *,
          agents (
            id,
            name,
            email,
            performance_score,
            trust_score
          )
        `);

      if (subsError) {
        console.error('Error fetching subscriptions:', subsError);
        toast({
          title: "Error",
          description: "Failed to load subscriptions. Please try again.",
          variant: "destructive",
        });
        return;
      }

      // Fetch agent trust ratings for badges
      const { data: trustData } = await supabase
        .from('agent_trust_ratings')
        .select('agent_id, badge_level');

      const trustMap = new Map(trustData?.map(t => [t.agent_id, t.badge_level]) || []);

      // Fetch property counts per agent
      const { data: propertiesData } = await supabase
        .from('properties')
        .select('agent_id');

      const propertyCountMap = new Map<string, number>();
      propertiesData?.forEach(p => {
        const count = propertyCountMap.get(p.agent_id) || 0;
        propertyCountMap.set(p.agent_id, count + 1);
      });

      // Transform data to match UI interface
      const transformedSubs: AgentSubscription[] = (subsData || []).map(sub => {
        const agent = sub.agents as any;
        const planTier = sub.subscription_tier || 'basic';
        const plan = agentPlans.find(p => p.tier === planTier) || agentPlans[0];
        
        return {
          id: sub.id,
          agentName: agent?.name || 'Unknown Agent',
          agentEmail: agent?.email || '',
          plan: plan.name,
          tier: planTier as 'basic' | 'premium' | 'enterprise',
          status: sub.status as "active" | "expired" | "cancelled" | "pending" | "trial",
          monthlyFee: sub.monthly_amount || plan.price,
          startDate: sub.current_period_start || new Date().toISOString(),
          nextBilling: sub.next_billing_date || new Date().toISOString(),
          features: plan.features,
          propertiesListed: propertyCountMap.get(sub.agent_id) || 0,
          maxProperties: plan.maxProperties,
          trustBadge: trustMap.get(sub.agent_id) || 'bronze',
          performanceScore: agent?.performance_score || 0
        };
      });

      setSubscriptions(transformedSubs);
      setFilteredSubscriptions(transformedSubs);
    } catch (error) {
      console.error('Error loading subscriptions:', error);
      toast({
        title: "Error",
        description: "Failed to load subscription data.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let filtered = subscriptions;

    if (searchTerm) {
      filtered = filtered.filter(subscription => 
        subscription.agentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        subscription.agentEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
        subscription.plan.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter(subscription => subscription.status === statusFilter);
    }

    if (tierFilter !== "all") {
      filtered = filtered.filter(subscription => subscription.tier === tierFilter);
    }

    setFilteredSubscriptions(filtered);
  }, [searchTerm, statusFilter, tierFilter, subscriptions]);

  const handleSubscriptionAction = (subscriptionId: string, action: string, newPlan?: string) => {
    setSubscriptions(prevSubscriptions => 
      prevSubscriptions.map(subscription => {
        if (subscription.id === subscriptionId) {
          switch (action) {
            case "cancel":
              toast({
                title: "Subscription Cancelled",
                description: `${subscription.agentName}'s subscription has been cancelled.`,
              });
              return { ...subscription, status: "cancelled" as const };
            case "reactivate":
              toast({
                title: "Subscription Reactivated",
                description: `${subscription.agentName}'s subscription has been reactivated.`,
              });
              return { ...subscription, status: "active" as const };
            case "upgrade":
              if (newPlan) {
                const plan = agentPlans.find(p => p.name === newPlan);
                if (plan) {
                  toast({
                    title: "Plan Upgraded",
                    description: `${subscription.agentName} has been upgraded to ${newPlan}.`,
                  });
                  return { 
                    ...subscription, 
                    plan: newPlan,
                    tier: plan.tier as 'basic' | 'premium' | 'enterprise',
                    monthlyFee: plan.price,
                    maxProperties: plan.maxProperties,
                    features: plan.features 
                  };
                }
              }
              return subscription;
            default:
              return subscription;
          }
        }
        return subscription;
      })
    );
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-100 text-green-800">Active</Badge>;
      case "trial":
        return <Badge className="bg-blue-100 text-blue-800">Trial</Badge>;
      case "expired":
        return <Badge variant="destructive">Expired</Badge>;
      case "cancelled":
        return <Badge variant="secondary">Cancelled</Badge>;
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getTierBadge = (tier: string) => {
    const colors = {
      "basic": "bg-gray-100 text-gray-800",
      "premium": "bg-blue-100 text-blue-800", 
      "enterprise": "bg-purple-100 text-purple-800"
    };
    
    return (
      <Badge className={colors[tier as keyof typeof colors]}>
        {tier.charAt(0).toUpperCase() + tier.slice(1)}
      </Badge>
    );
  };

  const getTrustBadgeIcon = (badge: string) => {
    switch (badge) {
      case "platinum":
        return <Star className="h-4 w-4 text-purple-600" />;
      case "gold":
        return <Star className="h-4 w-4 text-yellow-600" />;
      case "silver":
        return <Star className="h-4 w-4 text-gray-500" />;
      case "bronze":
        return <Star className="h-4 w-4 text-orange-600" />;
      default:
        return <Star className="h-4 w-4 text-gray-400" />;
    }
  };

  const getPerformanceColor = (score: number) => {
    if (score >= 90) return "text-green-600";
    if (score >= 80) return "text-blue-600";
    if (score >= 70) return "text-yellow-600";
    return "text-red-600";
  };

  const totalRevenue = subscriptions
    .filter(s => s.status === "active")
    .reduce((sum, subscription) => sum + subscription.monthlyFee, 0);

  const activeSubscriptions = subscriptions.filter(s => s.status === "active").length;
  const trialSubscriptions = subscriptions.filter(s => s.status === "trial").length;
  const expiringThisMonth = subscriptions.filter(s => {
    const nextBilling = new Date(s.nextBilling);
    const currentMonth = new Date().getMonth();
    return nextBilling.getMonth() === currentMonth && s.status === "active";
  }).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading subscriptions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">{/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Monthly Revenue</p>
                <p className="text-2xl font-bold">₦{totalRevenue.toLocaleString()}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Agents</p>
                <p className="text-2xl font-bold">{activeSubscriptions}</p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Trial Users</p>
                <p className="text-2xl font-bold">{trialSubscriptions}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Expiring Soon</p>
                <p className="text-2xl font-bold">{expiringThisMonth}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="subscriptions" className="space-y-6">
        <TabsList>
          <TabsTrigger value="subscriptions">Agent Subscriptions</TabsTrigger>
          <TabsTrigger value="plans">Subscription Plans</TabsTrigger>
          <TabsTrigger value="analytics">Performance Analytics</TabsTrigger>
          <TabsTrigger value="addons">Addons</TabsTrigger>
        </TabsList>

        <TabsContent value="subscriptions" className="space-y-6">
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="h-5 w-5" />
                Agent Subscription Management
              </CardTitle>
              <CardDescription>
                Manage agent subscription plans, upgrades, and billing
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Filters */}
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by agent name, email, or plan..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full sm:w-40">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="trial">Trial</SelectItem>
                    <SelectItem value="expired">Expired</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={tierFilter} onValueChange={setTierFilter}>
                  <SelectTrigger className="w-full sm:w-40">
                    <SelectValue placeholder="Filter by tier" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Tiers</SelectItem>
                    <SelectItem value="basic">Basic</SelectItem>
                    <SelectItem value="premium">Premium</SelectItem>
                    <SelectItem value="enterprise">Enterprise</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Subscriptions Table */}
              <div className="border rounded-lg">
                {filteredSubscriptions.length === 0 ? (
                  <div className="text-center py-12">
                    <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No Subscriptions Found</h3>
                    <p className="text-muted-foreground">
                      {searchTerm || statusFilter !== "all" || tierFilter !== "all" 
                        ? "Try adjusting your filters" 
                        : "No agent subscriptions available yet"}
                    </p>
                  </div>
                ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Agent</TableHead>
                      <TableHead>Plan</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Properties</TableHead>
                      <TableHead>Trust Badge</TableHead>
                      <TableHead>Performance</TableHead>
                      <TableHead>Monthly Fee</TableHead>
                      <TableHead>Next Billing</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredSubscriptions.map((subscription) => (
                      <TableRow key={subscription.id}>
                        <TableCell className="font-medium">
                          <div>
                            <div className="font-medium">{subscription.agentName}</div>
                            <div className="text-sm text-muted-foreground">{subscription.agentEmail}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Crown className="h-4 w-4 text-purple-600" />
                            <div>
                              <div className="font-medium">{subscription.plan}</div>
                              {getTierBadge(subscription.tier)}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(subscription.status)}
                          {subscription.status === "trial" && subscription.trialEnd && (
                            <div className="text-xs text-muted-foreground mt-1">
                              Trial ends: {new Date(subscription.trialEnd).toLocaleDateString()}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div className="font-medium">
                              {subscription.propertiesListed} / {subscription.maxProperties === -1 ? '∞' : subscription.maxProperties}
                            </div>
                            <div className="text-muted-foreground">Listed</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getTrustBadgeIcon(subscription.trustBadge)}
                            <span className="capitalize text-sm">{subscription.trustBadge}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className={`font-medium ${getPerformanceColor(subscription.performanceScore)}`}>
                            {subscription.performanceScore}%
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">
                          ₦{subscription.monthlyFee.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-sm">
                          {new Date(subscription.nextBilling).toLocaleDateString()}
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
                                View Agent Profile
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                View Property Listings
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              {subscription.status === "active" || subscription.status === "trial" ? (
                                <>
                                  <DropdownMenuItem>
                                    <ArrowUp className="h-4 w-4 mr-2" />
                                    Upgrade Plan
                                  </DropdownMenuItem>
                                  <DropdownMenuItem>
                                    <ArrowDown className="h-4 w-4 mr-2" />
                                    Downgrade Plan
                                  </DropdownMenuItem>
                                  <DropdownMenuItem 
                                    onClick={() => handleSubscriptionAction(subscription.id, "cancel")}
                                    className="text-red-600"
                                  >
                                    Cancel Subscription
                                  </DropdownMenuItem>
                                </>
                              ) : (
                                <DropdownMenuItem 
                                  onClick={() => handleSubscriptionAction(subscription.id, "reactivate")}
                                  className="text-green-600"
                                >
                                  <CreditCard className="h-4 w-4 mr-2" />
                                  Reactivate
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="plans" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-3">
            {agentPlans.map((plan, index) => (
              <Card key={index} className="relative">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Crown className="h-5 w-5 text-purple-600" />
                    {plan.name}
                  </CardTitle>
                  <CardDescription>
                    <span className="text-2xl font-bold">₦{plan.price.toLocaleString()}</span>
                    <span className="text-muted-foreground">/month</span>
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="font-medium">Property Listings</div>
                      <div className="text-sm text-muted-foreground">
                        {plan.maxProperties === -1 ? 'Unlimited' : `Up to ${plan.maxProperties}`} listings
                      </div>
                    </div>
                    
                    <div>
                      <div className="font-medium mb-2">Features</div>
                      <ul className="space-y-1">
                        {plan.features.map((feature, idx) => (
                          <li key={idx} className="text-sm text-muted-foreground flex items-center gap-2">
                            <CheckCircle className="h-3 w-3 text-green-600" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Performance Analytics</CardTitle>
              <CardDescription>
                Agent performance metrics and subscription analytics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <h4 className="font-medium mb-4">Top Performing Agents</h4>
                  <div className="space-y-3">
                    {subscriptions
                      .sort((a, b) => b.performanceScore - a.performanceScore)
                      .slice(0, 5)
                      .map((agent, index) => (
                        <div key={agent.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium">
                              {index + 1}
                            </div>
                            <div>
                              <div className="font-medium">{agent.agentName}</div>
                              <div className="text-sm text-muted-foreground">{agent.plan}</div>
                            </div>
                          </div>
                          <div className={`font-medium ${getPerformanceColor(agent.performanceScore)}`}>
                            {agent.performanceScore}%
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-4">Subscription Distribution</h4>
                  <div className="space-y-3">
                    {agentPlans.map((plan) => {
                      const count = subscriptions.filter(s => s.plan === plan.name).length;
                      const percentage = subscriptions.length > 0 ? (count / subscriptions.length) * 100 : 0;
                      
                      return (
                        <div key={plan.name} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>{plan.name}</span>
                            <span>{count} agents ({percentage.toFixed(1)}%)</span>
                          </div>
                          <div className="w-full bg-secondary rounded-full h-2">
                            <div 
                              className="bg-primary h-2 rounded-full transition-all duration-500"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="addons" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Agent Addons</CardTitle>
              <CardDescription>View addon subscriptions for agents</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center py-8">
                View detailed addon analytics in the{" "}
                <a href="/admin/addons" className="text-primary hover:underline">
                  Addon Management
                </a>{" "}
                section
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}