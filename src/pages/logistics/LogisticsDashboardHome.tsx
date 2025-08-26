import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Truck, Package, DollarSign, Star, ArrowUp, ArrowRight, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLogisticsProfile } from "@/hooks/useLogisticsProfile";

export default function LogisticsDashboardHome() {
  const navigate = useNavigate();
  const { profile, loading, error, getTierBenefits } = useLogisticsProfile();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading your logistics profile...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-destructive mb-2">Profile Error</h2>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  const tierInfo = getTierBenefits();

  // Sample data using real profile data
  const stats = [
    {
      title: "Tier Level",
      value: tierInfo?.name || "Tier 1",
      icon: Star,
      description: "Current access level",
      color: tierInfo?.color || "text-green-600"
    },
    {
      title: "Vehicles Allowed", 
      value: profile?.vehicles_allowed?.toString() || "2",
      icon: Truck,
      description: "Active vehicle limit",
      color: "text-blue-600"
    },
    {
      title: "Completed Jobs",
      value: "0",
      icon: Package,
      description: "Jobs this month",
      color: "text-orange-600"
    },
    {
      title: "Wallet Balance",
      value: `₦${(profile?.wallet_balance || 0).toLocaleString()}`,
      icon: DollarSign,
      description: "Available funds",
      color: "text-green-600"
    }
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Logistics Dashboard</h1>
          <p className="text-muted-foreground">Welcome to your Tier 1 logistics provider dashboard</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            ✅ Account Active
          </Badge>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tier 1 Upgrade Call-to-Action */}
      <Card className="border-dashed border-2 border-primary/20 bg-gradient-to-r from-primary/5 to-primary/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ArrowUp className="h-5 w-5 text-primary" />
            Upgrade to Tier 2 for More Benefits
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            You're currently on Tier 1 with basic access. Upgrade to unlock more vehicles, 
            higher earning potential, and premium features.
          </p>
          
          <div className="grid gap-3 md:grid-cols-2">
            <div className="space-y-2">
              <h4 className="font-medium text-sm">Tier 2 Benefits:</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Up to 5 vehicles</li>
                <li>• Priority job matching</li>
                <li>• Higher commission rates</li>
                <li>• Advanced analytics</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium text-sm">Required Documents:</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Vehicle Papers</li>
                <li>• Driver's License</li>
                <li>• Business Permit</li>
                <li>• Insurance Certificate</li>
              </ul>
            </div>
          </div>
          
          <Button 
            onClick={() => navigate('/logistics/upgrade')} 
            className="w-full md:w-auto"
          >
            Upgrade to Tier 2
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Fleet Management</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Add and manage your vehicles. Tier 1 allows up to 2 vehicles.
            </p>
            <Button 
              variant="outline" 
              onClick={() => navigate('/logistics/fleet')}
              className="w-full"
            >
              <Truck className="h-4 w-4 mr-2" />
              Manage Fleet
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Active Bookings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              View and manage your current delivery jobs and bookings.
            </p>
            <Button 
              variant="outline" 
              onClick={() => navigate('/logistics/bookings')}
              className="w-full"
            >
              <Package className="h-4 w-4 mr-2" />
              View Bookings
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Getting Started Guide */}
      <Card>
        <CardHeader>
          <CardTitle>Getting Started with Tier 1</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-muted-foreground">
              Complete these steps to start receiving delivery jobs:
            </p>
            
            <div className="grid gap-3">
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <div className="h-6 w-6 rounded-full bg-green-500 text-white flex items-center justify-center text-sm font-bold">
                  ✓
                </div>
                <div>
                  <p className="font-medium">Account Verified</p>
                  <p className="text-sm text-muted-foreground">Your account has been successfully verified</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 border-dashed border rounded-lg">
                <div className="h-6 w-6 rounded-full bg-muted text-muted-foreground flex items-center justify-center text-sm font-bold">
                  2
                </div>
                <div>
                  <p className="font-medium">Add Your First Vehicle</p>
                  <p className="text-sm text-muted-foreground">Upload vehicle details to start accepting jobs</p>
                </div>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => navigate('/logistics/fleet')}
                >
                  Add Vehicle
                </Button>
              </div>
              
              <div className="flex items-center gap-3 p-3 border-dashed border rounded-lg">
                <div className="h-6 w-6 rounded-full bg-muted text-muted-foreground flex items-center justify-center text-sm font-bold">
                  3
                </div>
                <div>
                  <p className="font-medium">Complete Profile</p>
                  <p className="text-sm text-muted-foreground">Add business details and service areas</p>
                </div>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => navigate('/logistics/profile')}
                >
                  Update Profile
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}