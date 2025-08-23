import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { 
  Users, 
  Building2, 
  CreditCard, 
  AlertTriangle, 
  TrendingUp, 
  Calendar,
  Settings,
  Shield,
  DollarSign,
  FileText,
  Package,
  Truck,
  Zap,
  ShieldCheck,
  Receipt,
  Flag
} from "lucide-react";
import { AdminMetricsCards } from "@/components/AdminMetricsCards";
import { AdminAnalyticsCharts } from "@/components/AdminAnalyticsCharts";
import { AdminUserManagement } from "@/components/AdminUserManagement";
import { AdminPropertyManagement } from "@/components/AdminPropertyManagement";
import { AdminPaymentManagement } from "@/components/AdminPaymentManagement";
import { AdminSubscriptionManagement } from "@/components/AdminSubscriptionManagement";
import { AdminDisputeCenter } from "@/components/AdminDisputeCenter";
import { AdminVendorManagement } from "@/components/AdminVendorManagement";
import { AdminLogisticsManagement } from "@/components/AdminLogisticsManagement";
import { AdminUtilitiesManagement } from "@/components/AdminUtilitiesManagement";
import { AdminInsuranceManagement } from "@/components/AdminInsuranceManagement";
import { AdminCommissionSettings } from "@/components/AdminCommissionSettings";
import { CommissionReportsView } from "@/components/CommissionReportsView";
import { AdminPropertyReportsDashboard } from "@/components/AdminPropertyReportsDashboard";
import { AdminTrustManagement } from "@/components/AdminTrustManagement";
import { AdminContractsManagement } from "@/components/AdminContractsManagement";
import { AdminRevenueManagement } from "@/components/AdminRevenueManagement";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [settingsOpen, setSettingsOpen] = useState(false);
  
  // Admin settings state
  const [settings, setSettings] = useState({
    enableNotifications: true,
    autoBackup: true,
    maintenanceMode: false,
    debugMode: false,
    sessionTimeout: "30",
    maxLoginAttempts: "5",
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="flex h-16 items-center px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Shield className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Admin Dashboard</h1>
              <p className="text-sm text-muted-foreground">eHomes Super App Control Center</p>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-4">
            <Badge variant="outline" className="text-success border-success">
              System Online
            </Badge>
            <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Settings className="h-4 w-4 mr-2" />
                  Settings
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Admin Settings</DialogTitle>
                  <DialogDescription>
                    Configure system settings and preferences for the admin dashboard.
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-6 py-4">
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">System Settings</h3>
                    
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="notifications">Enable Notifications</Label>
                        <p className="text-sm text-muted-foreground">Receive system alerts and updates</p>
                      </div>
                      <Switch
                        id="notifications"
                        checked={settings.enableNotifications}
                        onCheckedChange={(checked) => setSettings({...settings, enableNotifications: checked})}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="backup">Auto Backup</Label>
                        <p className="text-sm text-muted-foreground">Automatically backup system data</p>
                      </div>
                      <Switch
                        id="backup"
                        checked={settings.autoBackup}
                        onCheckedChange={(checked) => setSettings({...settings, autoBackup: checked})}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="maintenance">Maintenance Mode</Label>
                        <p className="text-sm text-muted-foreground">Enable maintenance mode for system updates</p>
                      </div>
                      <Switch
                        id="maintenance"
                        checked={settings.maintenanceMode}
                        onCheckedChange={(checked) => setSettings({...settings, maintenanceMode: checked})}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="debug">Debug Mode</Label>
                        <p className="text-sm text-muted-foreground">Enable detailed logging for troubleshooting</p>
                      </div>
                      <Switch
                        id="debug"
                        checked={settings.debugMode}
                        onCheckedChange={(checked) => setSettings({...settings, debugMode: checked})}
                      />
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">Security Settings</h3>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="timeout">Session Timeout (minutes)</Label>
                        <Input
                          id="timeout"
                          type="number"
                          value={settings.sessionTimeout}
                          onChange={(e) => setSettings({...settings, sessionTimeout: e.target.value})}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="attempts">Max Login Attempts</Label>
                        <Input
                          id="attempts"
                          type="number"
                          value={settings.maxLoginAttempts}
                          onChange={(e) => setSettings({...settings, maxLoginAttempts: e.target.value})}
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-end gap-2 pt-4">
                    <Button variant="outline" onClick={() => setSettingsOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={() => {
                      // Here you would typically save the settings to a backend
                      console.log('Saving settings:', settings);
                      setSettingsOpen(false);
                    }}>
                      Save Changes
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid grid-cols-6 lg:grid-cols-12 gap-1">
            <TabsTrigger value="overview" className="text-xs">
              <TrendingUp className="h-3 w-3" />
              <span className="hidden sm:inline ml-1">Overview</span>
            </TabsTrigger>
            <TabsTrigger value="users" className="text-xs">
              <Users className="h-3 w-3" />
              <span className="hidden sm:inline ml-1">Users</span>
            </TabsTrigger>
            <TabsTrigger value="contracts" className="text-xs">
              <FileText className="h-3 w-3" />
              <span className="hidden sm:inline ml-1">Contracts</span>
            </TabsTrigger>
            <TabsTrigger value="properties" className="text-xs">
              <Building2 className="h-3 w-3" />
              <span className="hidden sm:inline ml-1">Properties</span>
            </TabsTrigger>
            <TabsTrigger value="property-reports" className="text-xs">
              <Flag className="h-3 w-3" />
              <span className="hidden sm:inline ml-1">Reports</span>
            </TabsTrigger>
            <TabsTrigger value="payments" className="text-xs">
              <CreditCard className="h-3 w-3" />
              <span className="hidden sm:inline ml-1">Payments</span>
            </TabsTrigger>
            <TabsTrigger value="commission" className="text-xs">
              <DollarSign className="h-3 w-3" />
              <span className="hidden sm:inline ml-1">Commission</span>
            </TabsTrigger>
            <TabsTrigger value="reports" className="text-xs">
              <Receipt className="h-3 w-3" />
              <span className="hidden sm:inline ml-1">Analytics</span>
            </TabsTrigger>
            <TabsTrigger value="subscriptions" className="text-xs">
              <Calendar className="h-3 w-3" />
              <span className="hidden sm:inline ml-1">Subscriptions</span>
            </TabsTrigger>
            <TabsTrigger value="vendors" className="text-xs">
              <Package className="h-3 w-3" />
              <span className="hidden sm:inline ml-1">Vendors</span>
            </TabsTrigger>
            <TabsTrigger value="logistics" className="text-xs">
              <Truck className="h-3 w-3" />
              <span className="hidden sm:inline ml-1">Logistics</span>
            </TabsTrigger>
            <TabsTrigger value="utilities" className="text-xs">
              <Zap className="h-3 w-3" />
              <span className="hidden sm:inline ml-1">Utilities</span>
            </TabsTrigger>
            <TabsTrigger value="insurance" className="text-xs">
              <ShieldCheck className="h-3 w-3" />
              <span className="hidden sm:inline ml-1">Insurance</span>
            </TabsTrigger>
            <TabsTrigger value="disputes" className="text-xs">
              <AlertTriangle className="h-3 w-3" />
              <span className="hidden sm:inline ml-1">Disputes</span>
            </TabsTrigger>
            <TabsTrigger value="trust" className="text-xs">
              <Shield className="h-3 w-3" />
              <span className="hidden sm:inline ml-1">Trust</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <AdminMetricsCards />
            <AdminAnalyticsCharts />
          </TabsContent>

          <TabsContent value="users" className="space-y-6">
            <AdminUserManagement />
          </TabsContent>

          <TabsContent value="contracts" className="space-y-6">
            <AdminContractsManagement />
          </TabsContent>

          <TabsContent value="properties" className="space-y-6">
            <AdminPropertyManagement />
          </TabsContent>

          <TabsContent value="property-reports" className="space-y-6">
            <AdminPropertyReportsDashboard />
          </TabsContent>

          <TabsContent value="payments" className="space-y-6">
            <AdminPaymentManagement />
          </TabsContent>

          <TabsContent value="commission" className="space-y-6">
            <AdminCommissionSettings />
          </TabsContent>

          <TabsContent value="reports" className="space-y-6">
            <CommissionReportsView />
          </TabsContent>

          <TabsContent value="subscriptions" className="space-y-6">
            <AdminSubscriptionManagement />
          </TabsContent>

          <TabsContent value="vendors" className="space-y-6">
            <AdminVendorManagement />
          </TabsContent>

          <TabsContent value="logistics" className="space-y-6">
            <AdminLogisticsManagement />
          </TabsContent>

          <TabsContent value="utilities" className="space-y-6">
            <AdminUtilitiesManagement />
          </TabsContent>

          <TabsContent value="insurance" className="space-y-6">
            <AdminInsuranceManagement />
          </TabsContent>

          <TabsContent value="disputes" className="space-y-6">
            <AdminDisputeCenter />
          </TabsContent>

          <TabsContent value="trust" className="space-y-6">
            <AdminTrustManagement />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}