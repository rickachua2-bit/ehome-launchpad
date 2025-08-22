import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  FileText
} from "lucide-react";
import { AdminMetricsCards } from "@/components/AdminMetricsCards";
import { AdminAnalyticsCharts } from "@/components/AdminAnalyticsCharts";
import { AdminUserManagement } from "@/components/AdminUserManagement";
import { AdminPropertyManagement } from "@/components/AdminPropertyManagement";
import { AdminPaymentManagement } from "@/components/AdminPaymentManagement";
import { AdminSubscriptionManagement } from "@/components/AdminSubscriptionManagement";
import { AdminDisputeCenter } from "@/components/AdminDisputeCenter";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");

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
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid grid-cols-7 lg:w-fit">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Users
            </TabsTrigger>
            <TabsTrigger value="properties" className="flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              Properties
            </TabsTrigger>
            <TabsTrigger value="payments" className="flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              Payments
            </TabsTrigger>
            <TabsTrigger value="subscriptions" className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Subscriptions
            </TabsTrigger>
            <TabsTrigger value="disputes" className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Disputes
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Reports
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <AdminMetricsCards />
            <AdminAnalyticsCharts />
          </TabsContent>

          <TabsContent value="users" className="space-y-6">
            <AdminUserManagement />
          </TabsContent>

          <TabsContent value="properties" className="space-y-6">
            <AdminPropertyManagement />
          </TabsContent>

          <TabsContent value="payments" className="space-y-6">
            <AdminPaymentManagement />
          </TabsContent>

          <TabsContent value="subscriptions" className="space-y-6">
            <AdminSubscriptionManagement />
          </TabsContent>

          <TabsContent value="disputes" className="space-y-6">
            <AdminDisputeCenter />
          </TabsContent>

          <TabsContent value="reports" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  System Reports
                </CardTitle>
                <CardDescription>
                  Generate and export comprehensive reports
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <Button variant="outline" className="h-24 flex-col gap-2">
                    <DollarSign className="h-6 w-6" />
                    Financial Report
                  </Button>
                  <Button variant="outline" className="h-24 flex-col gap-2">
                    <Users className="h-6 w-6" />
                    User Analytics
                  </Button>
                  <Button variant="outline" className="h-24 flex-col gap-2">
                    <Building2 className="h-6 w-6" />
                    Property Report
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}