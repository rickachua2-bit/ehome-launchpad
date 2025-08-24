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
  Building2,
  CheckCircle,
  AlertTriangle,
  Shield,
  DollarSign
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

interface DeveloperSubscription {
  id: string;
  developerName: string;
  developerEmail: string;
  companyName: string;
  plan: string;
  tier: 'starter' | 'professional' | 'enterprise' | 'premium';
  status: "active" | "expired" | "cancelled" | "pending" | "trial";
  monthlyFee: number;
  startDate: string;
  nextBilling: string;
  trialEnd?: string;
  features: string[];
  propertiesManaged: number;
  maxProperties: number;
  trustScore: number;
  trustBadge: string;
  monthlyRevenue: number;
  contractsActive: number;
}

const mockDeveloperSubscriptions: DeveloperSubscription[] = [
  {
    id: "1",
    developerName: "Michael Chen",
    developerEmail: "michael@luxurydevs.com",
    companyName: "Luxury Developments Ltd",
    plan: "Premium Developer",
    tier: "premium",
    status: "active",
    monthlyFee: 50000,
    startDate: "2024-01-15",
    nextBilling: "2024-04-15",
    features: ["Unlimited Properties", "Smart Contracts", "Analytics Dashboard", "API Access", "Priority Support"],
    propertiesManaged: 145,
    maxProperties: -1, // unlimited
    trustScore: 94,
    trustBadge: "trusted",
    monthlyRevenue: 2500000,
    contractsActive: 78
  },
  {
    id: "2",
    developerName: "Sarah Williams",
    developerEmail: "sarah@modernhomes.ng",
    companyName: "Modern Homes Nigeria",
    plan: "Professional Developer",
    tier: "professional",
    status: "active",
    monthlyFee: 30000,
    startDate: "2024-02-10",
    nextBilling: "2024-04-10",
    features: ["50 Properties", "Basic Analytics", "Contract Management", "Standard Support"],
    propertiesManaged: 32,
    maxProperties: 50,
    trustScore: 87,
    trustBadge: "gold",
    monthlyRevenue: 850000,
    contractsActive: 23
  },
  {
    id: "3",
    developerName: "David Okafor",
    developerEmail: "david@emeraldprops.com",
    companyName: "Emerald Properties",
    plan: "Enterprise Developer",
    tier: "enterprise",
    status: "trial",
    monthlyFee: 75000,
    startDate: "2024-03-20",
    nextBilling: "2024-04-20",
    trialEnd: "2024-04-05",
    features: ["Unlimited Properties", "Advanced Analytics", "White-label Platform", "Custom Integration", "Dedicated Support"],
    propertiesManaged: 89,
    maxProperties: -1, // unlimited
    trustScore: 91,
    trustBadge: "platinum",
    monthlyRevenue: 1200000,
    contractsActive: 45
  },
  {
    id: "4",
    developerName: "Rachel Adebayo",
    developerEmail: "rachel@affordablehomes.ng",
    companyName: "Affordable Homes Initiative",
    plan: "Starter Developer",
    tier: "starter",
    status: "expired",
    monthlyFee: 15000,
    startDate: "2023-12-01",
    nextBilling: "2024-03-15",
    features: ["10 Properties", "Basic Support", "Standard Templates"],
    propertiesManaged: 8,
    maxProperties: 10,
    trustScore: 72,
    trustBadge: "bronze",
    monthlyRevenue: 320000,
    contractsActive: 5
  }
];

const developerPlans = [
  { 
    name: "Starter Developer", 
    tier: "starter",
    price: 15000, 
    maxProperties: 10,
    features: ["10 Property Management", "Basic Support", "Standard Templates", "Basic Analytics"] 
  },
  { 
    name: "Professional Developer", 
    tier: "professional",
    price: 30000, 
    maxProperties: 50,
    features: ["50 Property Management", "Contract Management", "Advanced Templates", "Analytics Dashboard", "Priority Support"] 
  },
  { 
    name: "Premium Developer", 
    tier: "premium",
    price: 50000, 
    maxProperties: -1, // unlimited
    features: ["Unlimited Properties", "Smart Contract Automation", "Advanced Analytics", "API Access", "Priority Support", "Custom Branding"] 
  },
  { 
    name: "Enterprise Developer", 
    tier: "enterprise",
    price: 75000, 
    maxProperties: -1, // unlimited
    features: ["Everything in Premium", "White-label Platform", "Custom Integration", "Dedicated Support", "Advanced Security", "Multi-tenant Management"] 
  }
];

export function AdminDeveloperSubscriptionManagement() {
  const [subscriptions, setSubscriptions] = useState<DeveloperSubscription[]>(mockDeveloperSubscriptions);
  const [filteredSubscriptions, setFilteredSubscriptions] = useState<DeveloperSubscription[]>(mockDeveloperSubscriptions);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [tierFilter, setTierFilter] = useState("all");
  const { toast } = useToast();

  useEffect(() => {
    let filtered = subscriptions;

    if (searchTerm) {
      filtered = filtered.filter(subscription => 
        subscription.developerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        subscription.developerEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
        subscription.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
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
                description: `${subscription.companyName}'s subscription has been cancelled.`,
              });
              return { ...subscription, status: "cancelled" as const };
            case "reactivate":
              toast({
                title: "Subscription Reactivated",
                description: `${subscription.companyName}'s subscription has been reactivated.`,
              });
              return { ...subscription, status: "active" as const };
            case "upgrade":
              if (newPlan) {
                const plan = developerPlans.find(p => p.name === newPlan);
                if (plan) {
                  toast({
                    title: "Plan Upgraded",
                    description: `${subscription.companyName} has been upgraded to ${newPlan}.`,
                  });
                  return { 
                    ...subscription, 
                    plan: newPlan,
                    tier: plan.tier as 'starter' | 'professional' | 'enterprise' | 'premium',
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
      "starter": "bg-gray-100 text-gray-800",
      "professional": "bg-blue-100 text-blue-800", 
      "premium": "bg-purple-100 text-purple-800",
      "enterprise": "bg-indigo-100 text-indigo-800"
    };
    
    return (
      <Badge className={colors[tier as keyof typeof colors]}>
        {tier.charAt(0).toUpperCase() + tier.slice(1)}
      </Badge>
    );
  };

  const getTrustBadgeIcon = (badge: string) => {
    switch (badge) {
      case "trusted":
        return <Shield className="h-4 w-4 text-green-600" />;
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

  const getTrustScoreColor = (score: number) => {
    if (score >= 90) return "text-green-600";
    if (score >= 80) return "text-blue-600";
    if (score >= 70) return "text-yellow-600";
    return "text-red-600";
  };

  const totalRevenue = subscriptions
    .filter(s => s.status === "active")
    .reduce((sum, subscription) => sum + subscription.monthlyFee, 0);

  const totalDeveloperRevenue = subscriptions
    .filter(s => s.status === "active")
    .reduce((sum, subscription) => sum + subscription.monthlyRevenue, 0);

  const activeSubscriptions = subscriptions.filter(s => s.status === "active").length;
  const trialSubscriptions = subscriptions.filter(s => s.status === "trial").length;
  const totalActiveContracts = subscriptions
    .filter(s => s.status === "active")
    .reduce((sum, subscription) => sum + subscription.contractsActive, 0);

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Platform Revenue</p>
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
                <p className="text-sm text-muted-foreground">Developer Revenue</p>
                <p className="text-2xl font-bold">₦{totalDeveloperRevenue.toLocaleString()}</p>
              </div>
              <DollarSign className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Developers</p>
                <p className="text-2xl font-bold">{activeSubscriptions}</p>
              </div>
              <Building2 className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Contracts</p>
                <p className="text-2xl font-bold">{totalActiveContracts}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-indigo-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="subscriptions" className="space-y-6">
        <TabsList>
          <TabsTrigger value="subscriptions">Developer Subscriptions</TabsTrigger>
          <TabsTrigger value="plans">Subscription Plans</TabsTrigger>
          <TabsTrigger value="analytics">Revenue Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="subscriptions" className="space-y-6">
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Developer Subscription Management
              </CardTitle>
              <CardDescription>
                Manage developer subscription plans, trust scores, and property management access
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Filters */}
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by developer, company, email, or plan..."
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
                    <SelectItem value="starter">Starter</SelectItem>
                    <SelectItem value="professional">Professional</SelectItem>
                    <SelectItem value="premium">Premium</SelectItem>
                    <SelectItem value="enterprise">Enterprise</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Subscriptions Table */}
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Developer</TableHead>
                      <TableHead>Plan</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Properties</TableHead>
                      <TableHead>Trust Score</TableHead>
                      <TableHead>Revenue</TableHead>
                      <TableHead>Contracts</TableHead>
                      <TableHead>Monthly Fee</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredSubscriptions.map((subscription) => (
                      <TableRow key={subscription.id}>
                        <TableCell className="font-medium">
                          <div>
                            <div className="font-medium">{subscription.developerName}</div>
                            <div className="text-sm text-muted-foreground">{subscription.companyName}</div>
                            <div className="text-xs text-muted-foreground">{subscription.developerEmail}</div>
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
                              {subscription.propertiesManaged} / {subscription.maxProperties === -1 ? '∞' : subscription.maxProperties}
                            </div>
                            <div className="text-muted-foreground">Managed</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getTrustBadgeIcon(subscription.trustBadge)}
                            <div>
                              <div className={`font-medium ${getTrustScoreColor(subscription.trustScore)}`}>
                                {subscription.trustScore}%
                              </div>
                              <div className="text-xs text-muted-foreground capitalize">
                                {subscription.trustBadge}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">
                            ₦{subscription.monthlyRevenue.toLocaleString()}
                          </div>
                          <div className="text-xs text-muted-foreground">Monthly</div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{subscription.contractsActive}</div>
                          <div className="text-xs text-muted-foreground">Active</div>
                        </TableCell>
                        <TableCell className="font-medium">
                          ₦{subscription.monthlyFee.toLocaleString()}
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
                                View Developer Profile
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                View Monthly Statement
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                Manage Properties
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
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="plans" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {developerPlans.map((plan, index) => (
              <Card key={index} className="relative">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-purple-600" />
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
                      <div className="font-medium">Property Management</div>
                      <div className="text-sm text-muted-foreground">
                        {plan.maxProperties === -1 ? 'Unlimited' : `Up to ${plan.maxProperties}`} properties
                      </div>
                    </div>
                    
                    <div>
                      <div className="font-medium mb-2">Features</div>
                      <ul className="space-y-1">
                        {plan.features.map((feature, idx) => (
                          <li key={idx} className="text-sm text-muted-foreground flex items-center gap-2">
                            <CheckCircle className="h-3 w-3 text-green-600 flex-shrink-0" />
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
              <CardTitle>Revenue & Performance Analytics</CardTitle>
              <CardDescription>
                Developer revenue metrics and subscription performance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <h4 className="font-medium mb-4">Top Revenue Generators</h4>
                  <div className="space-y-3">
                    {subscriptions
                      .sort((a, b) => b.monthlyRevenue - a.monthlyRevenue)
                      .slice(0, 5)
                      .map((developer, index) => (
                        <div key={developer.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium">
                              {index + 1}
                            </div>
                            <div>
                              <div className="font-medium">{developer.companyName}</div>
                              <div className="text-sm text-muted-foreground">{developer.plan}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-medium">₦{developer.monthlyRevenue.toLocaleString()}</div>
                            <div className="text-xs text-muted-foreground">{developer.contractsActive} contracts</div>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-4">Plan Distribution</h4>
                  <div className="space-y-3">
                    {developerPlans.map((plan) => {
                      const count = subscriptions.filter(s => s.plan === plan.name).length;
                      const percentage = subscriptions.length > 0 ? (count / subscriptions.length) * 100 : 0;
                      
                      return (
                        <div key={plan.name} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>{plan.name}</span>
                            <span>{count} developers ({percentage.toFixed(1)}%)</span>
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
      </Tabs>
    </div>
  );
}