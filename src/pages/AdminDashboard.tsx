import { useState } from "react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Settings,
  Shield,
  Bell,
  BarChart3,
  TrendingUp,
  AlertTriangle,
  Clock,
  Users,
  CreditCard,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Activity,
  Zap
} from "lucide-react";
import { AdminMetricsCards } from "@/components/AdminMetricsCards";
import { AdminAnalyticsCharts } from "@/components/AdminAnalyticsCharts";

export default function AdminDashboard() {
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

  // Quick alerts data
  const alerts = [
    {
      id: 1,
      type: "dispute",
      title: "New Dispute Escalated",
      description: "Property payment dispute requires immediate attention",
      time: "2 minutes ago",
      urgent: true,
      link: "/dashboard/admin/disputes"
    },
    {
      id: 2,
      type: "payment",
      title: "Failed Payment Alert",
      description: "₦2.4M in failed transactions detected",
      time: "15 minutes ago",
      urgent: true,
      link: "/dashboard/admin/wallets"
    },
    {
      id: 3,
      type: "approval",
      title: "Properties Pending Approval",
      description: "5 new properties waiting for review",
      time: "1 hour ago",
      urgent: false,
      link: "/dashboard/admin/property-approvals"
    },
    {
      id: 4,
      type: "system",
      title: "System Maintenance Scheduled",
      description: "Backup scheduled for tonight at 2:00 AM",
      time: "3 hours ago",
      urgent: false,
      link: "/dashboard/admin/settings/general"
    }
  ];

  const getAlertIcon = (type: string) => {
    switch (type) {
      case "dispute": return AlertTriangle;
      case "payment": return CreditCard;
      case "approval": return CheckCircle2;
      case "system": return Activity;
      default: return Bell;
    }
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen w-full flex bg-background">
        <AppSidebar />
        
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Enhanced Header */}
          <div className="border-b bg-gradient-to-r from-card via-card to-emerald-50/30 sticky top-0 z-30 backdrop-blur-sm">
            <div className="flex h-20 items-center px-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-emerald-700 shadow-lg">
                  <BarChart3 className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-foreground">eHomes Super Admin</h1>
                  <p className="text-sm text-muted-foreground flex items-center gap-2">
                    <Activity className="h-4 w-4" />
                    Total System Management & Control Center
                  </p>
                </div>
              </div>
              <div className="ml-auto flex items-center gap-4">
                <Badge variant="outline" className="text-emerald-700 border-emerald-600 bg-emerald-50 px-3 py-1">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full mr-2 animate-pulse"></div>
                  All Systems Online
                </Badge>
                <Button variant="outline" size="sm" className="gap-2 hover:bg-red-50 hover:border-red-200">
                  <Bell className="h-4 w-4" />
                  <span className="hidden sm:inline">Alerts</span>
                  <Badge variant="destructive" className="text-xs px-2 py-1">{alerts.filter(a => a.urgent).length}</Badge>
                </Button>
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
          <div className="flex-1 p-6 space-y-8 overflow-y-auto">
            {/* Quick Alerts Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-foreground">Quick Alerts</h2>
                  <p className="text-sm text-muted-foreground">System notifications and urgent items requiring attention</p>
                </div>
                <Button variant="outline" size="sm" className="gap-2">
                  <Clock className="h-4 w-4" />
                  View All
                </Button>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {alerts.map((alert) => {
                  const IconComponent = getAlertIcon(alert.type);
                  return (
                    <Alert key={alert.id} className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                      alert.urgent ? 'border-red-200 bg-red-50/50' : 'hover:bg-muted/50'
                    }`}>
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-lg ${
                          alert.urgent ? 'bg-red-100 text-red-600' : 'bg-primary/10 text-primary'
                        }`}>
                          <IconComponent className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="font-medium text-sm text-foreground">{alert.title}</h4>
                              <AlertDescription className="text-xs text-muted-foreground mt-1">
                                {alert.description}
                              </AlertDescription>
                            </div>
                            <div className="flex items-center gap-2 ml-2">
                              <span className="text-xs text-muted-foreground whitespace-nowrap">{alert.time}</span>
                              <ExternalLink className="h-3 w-3 text-muted-foreground" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </Alert>
                  );
                })}
              </div>
            </div>

            {/* KPI Metrics */}
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-semibold text-foreground">Key Performance Indicators</h2>
                <p className="text-sm text-muted-foreground">Real-time system metrics and performance data</p>
              </div>
              <AdminMetricsCards />
            </div>

            {/* Analytics & Reports */}
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-semibold text-foreground">Analytics Overview</h2>
                <p className="text-sm text-muted-foreground">Revenue trends, module performance, and top performers</p>
              </div>
              <AdminAnalyticsCharts />
            </div>
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}