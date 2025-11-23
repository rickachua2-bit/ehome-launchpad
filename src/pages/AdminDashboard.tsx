import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";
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
  Flag,
  Scale,
  Trophy,
  Puzzle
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
import { AdminLegalServicesReports } from "@/components/AdminLegalServicesReports";
import { AdminCrossProviderLeaderboard } from "@/components/AdminCrossProviderLeaderboard";
import { AdminAddonManagement } from "@/components/admin/AdminAddonManagement";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="flex h-16 items-center px-6">
          <div className="flex items-center gap-3">
            <Logo size="sm" />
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
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid grid-cols-6 lg:grid-cols-14 gap-1">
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
            <TabsTrigger value="addons" className="text-xs">
              <Puzzle className="h-3 w-3" />
              <span className="hidden sm:inline ml-1">Addons</span>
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
            <TabsTrigger value="legal-reports" className="text-xs">
              <Scale className="h-3 w-3" />
              <span className="hidden sm:inline ml-1">Legal Reports</span>
            </TabsTrigger>
            <TabsTrigger value="disputes" className="text-xs">
              <AlertTriangle className="h-3 w-3" />
              <span className="hidden sm:inline ml-1">Disputes</span>
            </TabsTrigger>
            <TabsTrigger value="trust" className="text-xs">
              <Shield className="h-3 w-3" />
              <span className="hidden sm:inline ml-1">Trust</span>
            </TabsTrigger>
            <TabsTrigger value="leaderboard" className="text-xs">
              <Trophy className="h-3 w-3" />
              <span className="hidden sm:inline ml-1">Leaderboard</span>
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

          <TabsContent value="addons" className="space-y-6">
            <AdminAddonManagement />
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

          <TabsContent value="legal-reports" className="space-y-6">
            <AdminLegalServicesReports />
          </TabsContent>

          <TabsContent value="trust" className="space-y-6">
            <AdminTrustManagement />
          </TabsContent>

          <TabsContent value="leaderboard" className="space-y-6">
            <AdminCrossProviderLeaderboard />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}