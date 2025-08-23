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
import { 
  Settings,
  Shield,
  Bell,
  BarChart3,
  TrendingUp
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

  return (
    <SidebarProvider>
      <div className="min-h-screen w-full flex bg-background">
        <AppSidebar />
        
        <main className="flex-1 flex flex-col">
          {/* Header */}
          <div className="border-b bg-card sticky top-0 z-30">
            <div className="flex h-16 items-center px-6">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-600">
                  <BarChart3 className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-foreground">Dashboard Overview</h1>
                  <p className="text-sm text-muted-foreground">eHomes Super App Control Center</p>
                </div>
              </div>
              <div className="ml-auto flex items-center gap-4">
                <Badge variant="outline" className="text-emerald-600 border-emerald-600 bg-emerald-50">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full mr-2 animate-pulse"></div>
                  System Online
                </Badge>
                <Button variant="outline" size="sm" className="gap-2">
                  <Bell className="h-4 w-4" />
                  <span className="hidden sm:inline">12 Alerts</span>
                  <Badge variant="destructive" className="text-xs px-1.5 py-0.5">12</Badge>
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
          <div className="flex-1 p-6 space-y-6">
            <AdminMetricsCards />
            <AdminAnalyticsCharts />
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}