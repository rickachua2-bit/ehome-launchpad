import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Truck, Package, DollarSign, Star, ArrowUp, ArrowRight, Loader2, MessageCircle, Plus, CreditCard, Upload } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLogisticsProfile } from "@/hooks/useLogisticsProfile";
import { useCustomAuth } from "@/hooks/useCustomAuth";

export default function LogisticsDashboardHome() {
  const navigate = useNavigate();
  const { user } = useCustomAuth();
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
        <div className="text-center max-w-md">
          <h2 className="text-xl font-semibold text-destructive mb-2">Profile Setup</h2>
          <p className="text-muted-foreground mb-4">{error}</p>
          <div className="space-y-2">
            <Button onClick={() => window.location.reload()}>
              Retry Loading
            </Button>
            <Button variant="outline" onClick={() => navigate('/auth')}>
              Re-authenticate
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const tierInfo = getTierBenefits() || {
    name: 'Tier 1 (Basic)',
    vehiclesAllowed: 2,
    features: ['Local deliveries', 'Basic wallet', 'Up to 2 vehicles'],
    color: 'text-green-600'
  };

  // Get first name from user name
  const firstName = user?.name?.split(' ')[0] || 'User';

  // Stats data with default values for new users
  const stats = [
    {
      title: "Vehicles",
      value: "0",
      icon: Truck,
      description: "No vehicles added yet",
      color: "text-blue-600",
      isEmpty: true,
      emptyAction: () => navigate('/logistics/fleet'),
      emptyActionText: "Add Vehicle"
    },
    {
      title: "Active Deliveries",
      value: "0",
      icon: Package,
      description: "No active deliveries",
      color: "text-orange-600",
      isEmpty: true,
      emptyAction: () => navigate('/logistics/bookings'),
      emptyActionText: "Create Delivery"
    },
    {
      title: "Wallet Balance",
      value: `₦${(profile?.wallet_balance || 0).toLocaleString()}`,
      icon: DollarSign,
      description: profile?.wallet_balance ? "Available funds" : "Fund your wallet to start",
      color: "text-green-600",
      isEmpty: !profile?.wallet_balance,
      emptyAction: () => navigate('/logistics/wallet'),
      emptyActionText: "Fund Wallet"
    },
    {
      title: "Messages",
      value: "0",
      icon: MessageCircle,
      description: "No messages yet",
      color: "text-purple-600",
      isEmpty: true,
      emptyAction: () => navigate('/logistics/messages'),
      emptyActionText: "View Messages"
    }
  ];

  // Quick actions for new users
  const quickActions = [
    {
      title: "Add Vehicle",
      description: "Add your first vehicle to start receiving delivery jobs",
      icon: Plus,
      color: "bg-blue-500 hover:bg-blue-600",
      action: () => navigate('/logistics/fleet')
    },
    {
      title: "Fund Wallet",
      description: "Add money to your wallet for operational expenses",
      icon: CreditCard,
      color: "bg-green-500 hover:bg-green-600",
      action: () => navigate('/logistics/wallet')
    },
    {
      title: "Upgrade KYC",
      description: "Complete verification to unlock Tier 2 benefits",
      icon: Upload,
      color: "bg-purple-500 hover:bg-purple-600",
      action: () => navigate('/logistics/upgrade')
    }
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-xl p-6 border border-primary/20">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground mb-1">
              Welcome, {firstName} 👋
            </h1>
            <p className="text-muted-foreground">
              Ready to start your logistics journey? Let's get you set up!
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Badge 
              variant="outline" 
              className={`px-3 py-1 font-medium border-2 ${
                tierInfo?.color === 'text-blue-600' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                tierInfo?.color === 'text-purple-600' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                'bg-green-50 text-green-700 border-green-200'
              }`}
            >
              <Star className="h-3 w-3 mr-1" />
              {tierInfo?.name || "Tier 1 (Basic)"}
            </Badge>
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
              ✅ Active
            </Badge>
          </div>
        </div>
        
        {/* Progress Indicator */}
        <div className="mt-4 p-3 bg-white/50 rounded-lg border border-primary/10">
          <div className="flex items-center gap-2 text-sm">
            <div className="h-2 w-2 rounded-full bg-yellow-500"></div>
            <span className="text-muted-foreground">
              Complete KYC verification to unlock Tier 2 features and higher earning potential
            </span>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold mb-1">{stat.value}</div>
              <p className="text-xs text-muted-foreground mb-2">{stat.description}</p>
              {stat.isEmpty && (
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={stat.emptyAction}
                  className="text-xs h-7"
                >
                  {stat.emptyActionText}
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-foreground">Quick Actions</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {quickActions.map((action, index) => (
            <Card key={index} className="hover:shadow-md transition-all cursor-pointer group" onClick={action.action}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-full ${action.color} transition-colors`}>
                    <action.icon className="h-5 w-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-foreground group-hover:text-primary transition-colors">
                      {action.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {action.description}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Getting Started Guide */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5 text-primary" />
            Getting Started with Logistics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-muted-foreground">
              Complete these steps to start receiving delivery jobs and earning money:
            </p>
            
            <div className="grid gap-3">
              <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="h-8 w-8 rounded-full bg-green-500 text-white flex items-center justify-center text-sm font-bold shrink-0">
                  ✓
                </div>
                <div className="flex-1">
                  <p className="font-medium text-green-900">Account Verified & Active</p>
                  <p className="text-sm text-green-700">Your Tier 1 logistics account is ready to use</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-4 border-2 border-dashed border-blue-200 rounded-lg hover:bg-blue-50/50 transition-colors">
                <div className="h-8 w-8 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm font-bold shrink-0">
                  2
                </div>
                <div className="flex-1">
                  <p className="font-medium text-foreground">Add Your First Vehicle</p>
                  <p className="text-sm text-muted-foreground">Upload vehicle details to start accepting delivery jobs</p>
                </div>
                <Button 
                  size="sm" 
                  onClick={() => navigate('/logistics/fleet')}
                  className="shrink-0"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Vehicle
                </Button>
              </div>
              
              <div className="flex items-center gap-3 p-4 border-2 border-dashed border-purple-200 rounded-lg hover:bg-purple-50/50 transition-colors">
                <div className="h-8 w-8 rounded-full bg-purple-500 text-white flex items-center justify-center text-sm font-bold shrink-0">
                  3
                </div>
                <div className="flex-1">
                  <p className="font-medium text-foreground">Fund Your Wallet</p>
                  <p className="text-sm text-muted-foreground">Add money for fuel, maintenance, and other expenses</p>
                </div>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => navigate('/logistics/wallet')}
                  className="shrink-0"
                >
                  <CreditCard className="h-4 w-4 mr-1" />
                  Fund Wallet
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Upgrade Promotion */}
      <Card className="border-dashed border-2 border-primary/20 bg-gradient-to-r from-primary/5 to-primary/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ArrowUp className="h-5 w-5 text-primary" />
            Ready for More? Upgrade to Tier 2
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            Once you're comfortable with Tier 1, upgrade to unlock more vehicles, 
            higher earning potential, and premium features.
          </p>
          
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3">
              <h4 className="font-medium text-sm flex items-center gap-2">
                <Star className="h-4 w-4 text-blue-500" />
                Tier 2 Benefits
              </h4>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li className="flex items-center gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-blue-500"></div>
                  Up to 5 vehicles
                </li>
                <li className="flex items-center gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-blue-500"></div>
                  Priority job matching
                </li>
                <li className="flex items-center gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-blue-500"></div>
                  Higher commission rates
                </li>
                <li className="flex items-center gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-blue-500"></div>
                  Advanced analytics
                </li>
              </ul>
            </div>
            <div className="space-y-3">
              <h4 className="font-medium text-sm flex items-center gap-2">
                <Upload className="h-4 w-4 text-green-500" />
                Simple Requirements
              </h4>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li className="flex items-center gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-green-500"></div>
                  Vehicle registration papers
                </li>
                <li className="flex items-center gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-green-500"></div>
                  Valid driver's license
                </li>
                <li className="flex items-center gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-green-500"></div>
                  Business permit (optional)
                </li>
                <li className="flex items-center gap-2">  
                  <div className="h-1.5 w-1.5 rounded-full bg-green-500"></div>
                  Insurance certificate
                </li>
              </ul>
            </div>
          </div>
          
          <Button 
            onClick={() => navigate('/logistics/upgrade')} 
            className="w-full md:w-auto"
            size="lg"
          >
            Start Upgrade Process
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </CardContent>
      </Card>

    </div>
  );
}