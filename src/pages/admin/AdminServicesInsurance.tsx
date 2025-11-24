import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminProvidersManager } from "@/components/admin/insurance/AdminProvidersManager";
import { 
  Shield, 
  FileText, 
  Settings, 
  BarChart3,
  Users,
  DollarSign,
  TrendingUp,
  AlertCircle
} from "lucide-react";

export default function AdminServicesInsurance() {
  // Mock stats - replace with real data when database is connected
  const stats = {
    totalPolicies: 247,
    activePolicies: 189,
    totalPremiums: 12450000,
    pendingClaims: 23,
    approvedClaims: 156,
    totalUsers: 189,
    monthlyGrowth: 15.3
  };

  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Insurance Management</h1>
        <p className="text-muted-foreground">Manage insurance products, providers, claims, and monitor platform performance</p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Policies</p>
                <p className="text-3xl font-bold">{stats.totalPolicies}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {stats.activePolicies} active
                </p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Shield className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Premium Revenue</p>
                <p className="text-3xl font-bold">₦{(stats.totalPremiums / 1000000).toFixed(1)}M</p>
                <div className="flex items-center gap-1 mt-1 text-sm text-success">
                  <TrendingUp className="w-3 h-3" />
                  +{stats.monthlyGrowth}%
                </div>
              </div>
              <div className="w-12 h-12 bg-success/10 rounded-full flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Claims</p>
                <p className="text-3xl font-bold text-warning">{stats.pendingClaims}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {stats.approvedClaims} approved
                </p>
              </div>
              <div className="w-12 h-12 bg-warning/10 rounded-full flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Insured Users</p>
                <p className="text-3xl font-bold">{stats.totalUsers}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Platform-wide
                </p>
              </div>
              <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-accent" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="providers" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="providers" className="gap-2">
            <Shield className="w-4 h-4" />
            Providers & Plans
          </TabsTrigger>
          <TabsTrigger value="claims" className="gap-2">
            <FileText className="w-4 h-4" />
            Claims Management
          </TabsTrigger>
          <TabsTrigger value="analytics" className="gap-2">
            <BarChart3 className="w-4 h-4" />
            Analytics
          </TabsTrigger>
          <TabsTrigger value="settings" className="gap-2">
            <Settings className="w-4 h-4" />
            Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="providers">
          <AdminProvidersManager />
        </TabsContent>

        <TabsContent value="claims">
          <Card>
            <CardHeader>
              <CardTitle>Claims Management</CardTitle>
              <CardDescription>
                Review and process insurance claims from all users
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-center text-muted-foreground py-8">
                Claims management interface will be connected when the database tables are set up.
                This will allow you to approve/reject claims, view claim details, and track processing times.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Insurance Analytics</CardTitle>
                <CardDescription>
                  Platform-wide insurance metrics and insights
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 border rounded-lg">
                      <p className="text-sm text-muted-foreground">Coverage Distribution</p>
                      <p className="text-2xl font-bold mt-2">45% Health</p>
                      <p className="text-sm text-muted-foreground">30% Motor, 15% Home, 10% Life</p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <p className="text-sm text-muted-foreground">Claim Approval Rate</p>
                      <p className="text-2xl font-bold mt-2 text-success">87.2%</p>
                      <p className="text-sm text-muted-foreground">Above industry average</p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <p className="text-sm text-muted-foreground">Avg Processing Time</p>
                      <p className="text-2xl font-bold mt-2">3.5 days</p>
                      <p className="text-sm text-muted-foreground">For claims under ₦100k</p>
                    </div>
                  </div>
                  <p className="text-center text-muted-foreground py-4">
                    Detailed analytics charts and reports will be available when connected to the database.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Insurance Settings</CardTitle>
              <CardDescription>
                Configure insurance platform settings and parameters
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 border rounded-lg">
                  <h4 className="font-semibold mb-2">Fast-Track Claims</h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    Auto-approve claims under a certain threshold
                  </p>
                  <p className="text-sm">Current threshold: <span className="font-semibold">₦100,000</span></p>
                </div>
                <div className="p-4 border rounded-lg">
                  <h4 className="font-semibold mb-2">Commission Rates</h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    Platform commission on insurance premiums
                  </p>
                  <p className="text-sm">Current rate: <span className="font-semibold">8%</span></p>
                </div>
                <div className="p-4 border rounded-lg">
                  <h4 className="font-semibold mb-2">Referral Rewards</h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    Reward amount for successful referrals
                  </p>
                  <p className="text-sm">Current reward: <span className="font-semibold">₦500</span></p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}