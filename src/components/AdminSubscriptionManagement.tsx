import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  Calendar, 
  Search, 
  Users, 
  TrendingUp, 
  CreditCard,
  Crown,
  ArrowUp,
  ArrowDown,
  MoreHorizontal
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Subscription {
  id: string;
  user: string;
  userType: "Agent" | "Vendor" | "Logistics Provider";
  plan: string;
  status: "active" | "expired" | "cancelled" | "pending";
  monthlyFee: number;
  startDate: string;
  nextBilling: string;
  features: string[];
}

const mockSubscriptions: Subscription[] = [
  {
    id: "1",
    user: "John Doe Properties",
    userType: "Agent",
    plan: "Premium Agent",
    status: "active",
    monthlyFee: 15000,
    startDate: "2024-01-15",
    nextBilling: "2024-04-15",
    features: ["50 Listings", "Priority Support", "Analytics"]
  },
  {
    id: "2",
    user: "Jane Smith Realty",
    userType: "Agent",
    plan: "Basic Agent",
    status: "active",
    monthlyFee: 8000,
    startDate: "2024-02-10",
    nextBilling: "2024-04-10",
    features: ["10 Listings", "Basic Support"]
  },
  {
    id: "3",
    user: "Home Services Co.",
    userType: "Vendor",
    plan: "Pro Vendor",
    status: "active",
    monthlyFee: 12000,
    startDate: "2024-03-01",
    nextBilling: "2024-04-01",
    features: ["Unlimited Products", "Featured Listings", "Analytics"]
  },
  {
    id: "4",
    user: "Swift Movers Ltd",
    userType: "Logistics Provider",
    plan: "Fleet Premium",
    status: "expired",
    monthlyFee: 20000,
    startDate: "2024-01-01",
    nextBilling: "2024-03-20",
    features: ["10 Vehicles", "Live Tracking", "Priority Bookings"]
  }
];

const subscriptionPlans = {
  "Agent": [
    { name: "Basic Agent", price: 8000, features: ["10 Listings", "Basic Support"] },
    { name: "Premium Agent", price: 15000, features: ["50 Listings", "Priority Support", "Analytics"] },
    { name: "Enterprise Agent", price: 25000, features: ["Unlimited Listings", "Dedicated Support", "Advanced Analytics"] }
  ],
  "Vendor": [
    { name: "Basic Vendor", price: 6000, features: ["20 Products", "Basic Support"] },
    { name: "Pro Vendor", price: 12000, features: ["Unlimited Products", "Featured Listings", "Analytics"] },
    { name: "Enterprise Vendor", price: 20000, features: ["Everything", "Priority Support", "Custom Integration"] }
  ],
  "Logistics Provider": [
    { name: "Starter Fleet", price: 10000, features: ["3 Vehicles", "Basic Tracking"] },
    { name: "Fleet Premium", price: 20000, features: ["10 Vehicles", "Live Tracking", "Priority Bookings"] },
    { name: "Fleet Enterprise", price: 35000, features: ["Unlimited Vehicles", "Advanced Analytics", "API Access"] }
  ]
};

export function AdminSubscriptionManagement() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>(mockSubscriptions);
  const [filteredSubscriptions, setFilteredSubscriptions] = useState<Subscription[]>(mockSubscriptions);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [userTypeFilter, setUserTypeFilter] = useState("all");

  useEffect(() => {
    let filtered = subscriptions;

    if (searchTerm) {
      filtered = filtered.filter(subscription => 
        subscription.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
        subscription.plan.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter(subscription => subscription.status === statusFilter);
    }

    if (userTypeFilter !== "all") {
      filtered = filtered.filter(subscription => subscription.userType === userTypeFilter);
    }

    setFilteredSubscriptions(filtered);
  }, [searchTerm, statusFilter, userTypeFilter, subscriptions]);

  const handleSubscriptionAction = (subscriptionId: string, action: string, newPlan?: string) => {
    setSubscriptions(prevSubscriptions => 
      prevSubscriptions.map(subscription => {
        if (subscription.id === subscriptionId) {
          switch (action) {
            case "cancel":
              return { ...subscription, status: "cancelled" as const };
            case "reactivate":
              return { ...subscription, status: "active" as const };
            case "upgrade":
              if (newPlan) {
                const plans = subscriptionPlans[subscription.userType];
                const plan = plans.find(p => p.name === newPlan);
                if (plan) {
                  return { 
                    ...subscription, 
                    plan: newPlan,
                    monthlyFee: plan.price,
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
        return <Badge className="bg-success/10 text-success border-success/20">Active</Badge>;
      case "expired":
        return <Badge variant="destructive">Expired</Badge>;
      case "cancelled":
        return <Badge variant="secondary">Cancelled</Badge>;
      case "pending":
        return <Badge className="bg-accent/10 text-accent border-accent/20">Pending</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getUserTypeBadge = (userType: string) => {
    const colors = {
      "Agent": "bg-primary/10 text-primary border-primary/20",
      "Vendor": "bg-accent/10 text-accent border-accent/20",
      "Logistics Provider": "bg-success/10 text-success border-success/20"
    };
    
    return (
      <Badge variant="outline" className={colors[userType as keyof typeof colors]}>
        {userType}
      </Badge>
    );
  };

  const totalRevenue = subscriptions
    .filter(s => s.status === "active")
    .reduce((sum, subscription) => sum + subscription.monthlyFee, 0);

  const activeSubscriptions = subscriptions.filter(s => s.status === "active").length;
  const expiringThisMonth = subscriptions.filter(s => {
    const nextBilling = new Date(s.nextBilling);
    const currentMonth = new Date().getMonth();
    return nextBilling.getMonth() === currentMonth;
  }).length;

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Monthly Revenue</p>
                <p className="text-2xl font-bold">₦{totalRevenue.toLocaleString()}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-success" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Plans</p>
                <p className="text-2xl font-bold">{activeSubscriptions}</p>
              </div>
              <Users className="h-8 w-8 text-primary" />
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
              <Calendar className="h-8 w-8 text-accent" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Conversion Rate</p>
                <p className="text-2xl font-bold">78.5%</p>
              </div>
              <Crown className="h-8 w-8 text-accent" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Subscription Management Table */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Subscription Management
          </CardTitle>
          <CardDescription>
            Manage all subscription plans, upgrades, and renewals
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by user or plan name..."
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
                <SelectItem value="expired">Expired</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
              </SelectContent>
            </Select>
            <Select value={userTypeFilter} onValueChange={setUserTypeFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Agent">Agents</SelectItem>
                <SelectItem value="Vendor">Vendors</SelectItem>
                <SelectItem value="Logistics Provider">Logistics</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Subscriptions Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Monthly Fee</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Next Billing</TableHead>
                  <TableHead>Features</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSubscriptions.map((subscription) => (
                  <TableRow key={subscription.id}>
                    <TableCell className="font-medium">{subscription.user}</TableCell>
                    <TableCell>{getUserTypeBadge(subscription.userType)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Crown className="h-4 w-4 text-accent" />
                        {subscription.plan}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">
                      ₦{subscription.monthlyFee.toLocaleString()}
                    </TableCell>
                    <TableCell>{getStatusBadge(subscription.status)}</TableCell>
                    <TableCell className="text-sm">
                      {new Date(subscription.nextBilling).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {subscription.features.slice(0, 2).map((feature, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {feature}
                          </Badge>
                        ))}
                        {subscription.features.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{subscription.features.length - 2}
                          </Badge>
                        )}
                      </div>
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
                          {subscription.status === "active" ? (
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
                                className="text-destructive"
                              >
                                Cancel Subscription
                              </DropdownMenuItem>
                            </>
                          ) : (
                            <DropdownMenuItem 
                              onClick={() => handleSubscriptionAction(subscription.id, "reactivate")}
                              className="text-success"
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
    </div>
  );
}