import { Toaster } from "@/components/ui/toaster";

import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { DashboardHeader } from "@/components/DashboardHeader";
import { AuthWithOTPProvider } from "@/hooks/useAuthWithOTP";
import OTPAuth from "./pages/OTPAuth";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import AgentSignup from "./pages/AgentSignup";
import ProtectedRoute from "./components/ProtectedRoute";
import BuyerDashboard from "./pages/BuyerDashboard";
import Appointments from "./pages/Appointments";
import PropertyForm from "./pages/PropertyForm";
import PropertyDetail from "./pages/PropertyDetail";
import Messages from "./pages/Messages";
import AgentDashboard from "./pages/AgentDashboard";
import AgentLeads from "./pages/AgentLeads";
import AgentAnalytics from "./pages/AgentAnalytics";
import DeveloperDashboard from "./pages/DeveloperDashboard";
import VendorDashboard from "./pages/VendorDashboard";
import LogisticsDashboard from "./pages/LogisticsDashboard";
import SuperDashboard from "./pages/SuperDashboard";
import Homepage from "./pages/Homepage";
import Marketplace from "./pages/Marketplace";
import MarketplaceListings from "./pages/MarketplaceListings";
import MarketplaceShop from "./pages/MarketplaceShop";
import ProductDetailPage from "./pages/ProductDetail";
import CartPage from "./pages/Cart";
import OrdersPage from "./pages/Orders";
import { AgentPropertyListings } from "./pages/AgentPropertyListings";
import UserFavorites from "./pages/UserFavorites";
import Payments from "./pages/Payments";
import Wallet from "./pages/Wallet";
import Subscriptions from "./pages/Subscriptions";
import Movers from "./pages/Movers";
import Services from "./pages/Services";
import Utilities from "./pages/Utilities";
import Insurance from "./pages/Insurance";
import Logistics from "./pages/Logistics";
import AdminDashboard from "./pages/AdminDashboard";
import About from "./pages/About";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";
import Notifications from "./pages/Notifications";
import { HomeServices } from "./pages/HomeServices";
import LogisticsMarketplace from "./pages/LogisticsMarketplace";
import LogisticsTracker from "./pages/LogisticsTracker";
import LogisticsProviderDashboard from "./pages/LogisticsProviderDashboard";
import AgentProfile from "./pages/AgentProfile";
import Profile from "./pages/Profile";
import Inspections from "./pages/Inspections";
import Logout from "./pages/Logout";
import VehicleForm from "./pages/VehicleForm";
import RouteManager from "./pages/RouteManager";
import EarningsManager from "./pages/EarningsManager";
import LogisticsBookings from "./pages/LogisticsBookings";

import MyFinancing from "./pages/MyFinancing";
import SuperAdminLogin from "./pages/SuperAdminLogin";
import { SuperAdminSecurityGuard } from "@/components/SuperAdminSecurityGuard";
import { CreateSuperAdminButton } from "@/components/CreateSuperAdminButton";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminAgents from "./pages/admin/AdminAgents";
import AdminProperties from "./pages/admin/AdminProperties";
import AdminPropertiesRent from "./pages/admin/AdminPropertiesRent";
import AdminPropertiesSale from "./pages/admin/AdminPropertiesSale";
import AdminPropertiesRentToOwn from "./pages/admin/AdminPropertiesRentToOwn";
import AdminPropertiesPayToOwn from "./pages/admin/AdminPropertiesPayToOwn";
import AdminPropertiesService from "./pages/admin/AdminPropertiesService";
import AdminPropertiesPending from "./pages/admin/AdminPropertiesPending";
import AdminPropertiesStatus from "./pages/admin/AdminPropertiesStatus";
import AdminPropertiesFlagged from "./pages/admin/AdminPropertiesFlagged";
import AdminEscrow from "./pages/admin/AdminEscrow";
import AdminPayments from "./pages/admin/AdminPayments";
import AdminWallets from "./pages/admin/AdminWallets";
import AdminCommissions from "./pages/admin/AdminCommissions";
import AdminDisputes from "./pages/admin/AdminDisputes";
import AdminSubscriptions from "./pages/admin/AdminSubscriptions";
import AdminServices from "./pages/admin/AdminServices";
import AdminAnalytics from "./pages/admin/AdminAnalytics";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminProviders from "./pages/admin/AdminProviders";
import AdminLogistics from "./pages/admin/AdminLogistics";
import AdminRoles from "./pages/admin/AdminRoles";
import AdminReportsFinance from "./pages/admin/AdminReportsFinance";
import AdminRefunds from "./pages/admin/AdminRefunds";
import AdminSubscriptionsAgents from "./pages/admin/AdminSubscriptionsAgents";
import AdminSubscriptionsDevelopers from "./pages/admin/AdminSubscriptionsDevelopers";
import AdminSubscriptionsActive from "./pages/admin/AdminSubscriptionsActive";
import AdminSupportTickets from "./pages/admin/AdminSupportTickets";
import AdminDisputesEscalated from "./pages/admin/AdminDisputesEscalated";
import AdminSupportOversight from "./pages/admin/AdminSupportOversight";
import AdminServicesUtilities from "./pages/admin/AdminServicesUtilities";
import AdminServicesInsurance from "./pages/admin/AdminServicesInsurance";
import AdminServicesHome from "./pages/admin/AdminServicesHome";
import AdminServicesLogistics from "./pages/admin/AdminServicesLogistics";
import AdminIntegrations from "./pages/admin/AdminIntegrations";
import AdminLoyaltyPoints from "./pages/admin/AdminLoyaltyPoints";
import AdminLoyaltyCashback from "./pages/admin/AdminLoyaltyCashback";
import AdminReferrals from "./pages/admin/AdminReferrals";
import AdminAffiliates from "./pages/admin/AdminAffiliates";
import AdminReportsRevenue from "./pages/admin/AdminReportsRevenue";
import AdminAnalyticsUsers from "./pages/admin/AdminAnalyticsUsers";
import AdminAnalyticsPerformance from "./pages/admin/AdminAnalyticsPerformance";
import AdminAnalyticsHeatmaps from "./pages/admin/AdminAnalyticsHeatmaps";
import AdminSettingsGeneral from "./pages/admin/AdminSettingsGeneral";
import AdminSettingsSecurity from "./pages/admin/AdminSettingsSecurity";
import AdminSettingsCommission from "./pages/admin/AdminSettingsCommission";
import AdminSettingsNotifications from "./pages/admin/AdminSettingsNotifications";
import AdminAuditTrail from "./pages/admin/AdminAuditTrail";
import AdminAuditActivity from "./pages/admin/AdminAuditActivity";
import AdminAuditCompliance from "./pages/admin/AdminAuditCompliance";
import LegalServices from "./pages/LegalServices";
import { AdminLegalServicesManagement } from "./components/AdminLegalServicesManagement";
import { AdminFraudAlertsDashboard } from "./components/AdminFraudAlertsDashboard";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminEmailSettings from "./pages/admin/AdminEmailSettings";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthWithOTPProvider>
      <TooltipProvider>
        <Toaster />
        <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Homepage />} />
          <Route path="/marketplace" element={<MarketplaceShop />} />
          <Route path="/product/:id" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/agent-signup" element={<AgentSignup />} />
          <Route path="/auth" element={<OTPAuth />} />
          <Route path="/super-admin-login" element={<SuperAdminLogin />} />
          <Route path="/create-super-admin" element={
            <div className="min-h-screen bg-background flex items-center justify-center p-4">
              <CreateSuperAdminButton />
            </div>
          } />
          
          {/* Dashboard routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <SuperDashboard />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/dashboard/messages" element={
            <ProtectedRoute>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <Messages />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          {/* Direct admin routes */}
          {/* Dashboard admin redirect */}
          <Route path="/dashboard/admin" element={<Navigate to="/admin" replace />} />
          
          <Route path="/admin" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminDashboard />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/users" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminUsers />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/agents" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminAgents />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/providers" element={
            <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminProviders />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/logistics" element={
            <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminLogistics />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/properties" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminProperties />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/properties/rent" element={
            <ProtectedRoute allowedRoles={['super_admin', 'property_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminPropertiesRent />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/properties/sale" element={
            <ProtectedRoute allowedRoles={['super_admin', 'property_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminPropertiesSale />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/properties/rent-to-own" element={
            <ProtectedRoute allowedRoles={['super_admin', 'property_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminPropertiesRentToOwn />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/properties/pay-to-own" element={
            <ProtectedRoute allowedRoles={['super_admin', 'property_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminPropertiesPayToOwn />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/properties/service" element={
            <ProtectedRoute allowedRoles={['super_admin', 'property_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminPropertiesService />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/properties/pending" element={
            <ProtectedRoute allowedRoles={['super_admin', 'property_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminPropertiesPending />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/properties/status" element={
            <ProtectedRoute allowedRoles={['super_admin', 'property_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminPropertiesStatus />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/properties/flagged" element={
            <ProtectedRoute allowedRoles={['super_admin', 'property_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminPropertiesFlagged />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/payments" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminPayments />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/wallets" element={
            <ProtectedRoute allowedRoles={['super_admin', 'finance_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminWallets />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/commissions" element={
            <ProtectedRoute allowedRoles={['super_admin', 'finance_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminCommissions />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/disputes" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminDisputes />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/escrow" element={
            <ProtectedRoute allowedRoles={['super_admin', 'finance_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminEscrow />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/subscriptions" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminSubscriptions />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/subscriptions/agents" element={
            <ProtectedRoute allowedRoles={['super_admin', 'finance_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminSubscriptionsAgents />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/subscriptions/developers" element={
            <ProtectedRoute allowedRoles={['super_admin', 'finance_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminSubscriptionsDevelopers />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/subscriptions/active" element={
            <ProtectedRoute allowedRoles={['super_admin', 'finance_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminSubscriptionsActive />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/support/tickets" element={
            <ProtectedRoute allowedRoles={['super_admin', 'support_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminSupportTickets />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/disputes/escalated" element={
            <ProtectedRoute allowedRoles={['super_admin', 'support_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminDisputesEscalated />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/support/oversight" element={
            <ProtectedRoute allowedRoles={['super_admin', 'support_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminSupportOversight />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/services/utilities" element={
            <ProtectedRoute allowedRoles={['super_admin', 'finance_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminServicesUtilities />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/services/insurance" element={
            <ProtectedRoute allowedRoles={['super_admin', 'finance_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminServicesInsurance />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/services/home" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminServicesHome />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/services/logistics" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminServicesLogistics />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/services" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminServices />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/integrations" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminIntegrations />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/loyalty/points" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminLoyaltyPoints />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/loyalty/cashback" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminLoyaltyCashback />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/referrals" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminReferrals />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/affiliates" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminAffiliates />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/analytics" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminAnalytics />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/analytics/users" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminAnalyticsUsers />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/analytics/performance" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminAnalyticsPerformance />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/analytics/heatmaps" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminAnalyticsHeatmaps />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/settings" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminSettings />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/settings/general" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminSettingsGeneral />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/settings/security" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminSettingsSecurity />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/settings/commission" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminSettingsCommission />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/settings/notifications" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminSettingsNotifications />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/settings/email" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminEmailSettings />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/audit/trail" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminAuditTrail />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/audit/activity" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminAuditActivity />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/audit/compliance" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminAuditCompliance />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/roles" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminRoles />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/pricing" element={
            <ProtectedRoute allowedRoles={['super_admin', 'finance_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminServices />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/services/legal" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminLegalServicesManagement />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/services/legal/fraud-alerts" element={
            <ProtectedRoute allowedRoles={['super_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminFraudAlertsDashboard />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/legal-services" element={<LegalServices />} />
          
          {/* Public pages with content */}
          <Route path="/properties" element={<Marketplace />} />
          <Route path="/utilities" element={<Utilities />} />
          <Route path="/logistics" element={<Logistics />} />
          <Route path="/services" element={<Services />} />
          <Route path="/insurance" element={<Insurance />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          
          <Route path="/admin/refunds" element={
            <ProtectedRoute allowedRoles={['super_admin', 'finance_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminRefunds />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/reports/finance" element={
            <ProtectedRoute allowedRoles={['super_admin', 'finance_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminReportsFinance />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/reports/revenue" element={
            <ProtectedRoute allowedRoles={['super_admin', 'finance_admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <AdminReportsRevenue />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />

          <Route path="/notifications" element={
            <ProtectedRoute>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <Notifications />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          <Route path="/logout" element={<Logout />} />
          <Route path="/profile" element={
            <ProtectedRoute>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <Profile />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthWithOTPProvider>
  </QueryClientProvider>
);

export default App;