import "@/styles/print.css";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Routes, Route, Navigate } from "react-router-dom";
import { AdminLayout } from "@/components/AdminLayout";
import CustomAuth from "./pages/CustomAuth";
import ResetPassword from "./pages/ResetPassword";
import CustomProtectedRoute from "./components/CustomProtectedRoute";
import { AdminProtectedRoute } from "@/components/AdminProtectedRoute";
import SuperDashboard from "./pages/SuperDashboard";
import Homepage from "./pages/Homepage";
import MarketplaceShop from "./pages/MarketplaceShop";
import ProductDetailPage from "./pages/ProductDetail";
import VendorStorefront from "./pages/VendorStorefront";
import CartPage from "./pages/Cart";
import OrdersPage from "./pages/Orders";
import AdminDashboard from "./pages/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminAgents from "./pages/admin/AdminAgents";
import AdminProviders from "./pages/admin/AdminProviders";
import AdminLogistics from "./pages/admin/AdminLogistics";
import AdminRoles from "./pages/admin/AdminRoles";
import AdminProperties from "./pages/admin/AdminProperties";
import AdminPropertiesRent from "./pages/admin/AdminPropertiesRent";
import AdminPropertiesSale from "./pages/admin/AdminPropertiesSale";
import AdminPropertiesRentToOwn from "./pages/admin/AdminPropertiesRentToOwn";
import AdminPropertiesPayToOwn from "./pages/admin/AdminPropertiesPayToOwn";
import AdminPropertiesService from "./pages/admin/AdminPropertiesService";
import AdminPropertiesPending from "./pages/admin/AdminPropertiesPending";
import AdminPropertiesStatus from "./pages/admin/AdminPropertiesStatus";
import AdminPropertiesFlagged from "./pages/admin/AdminPropertiesFlagged";
import AdminDuplicateProperties from "./pages/admin/AdminDuplicateProperties";
import AdminEscrow from "./pages/admin/AdminEscrow";
import AdminWallets from "./pages/admin/AdminWallets";
import AdminRefunds from "./pages/admin/AdminRefunds";
import AdminReportsFinance from "./pages/admin/AdminReportsFinance";
import AdminSubscriptionsAgents from "./pages/admin/AdminSubscriptionsAgents";
import AdminSubscriptionsDevelopers from "./pages/admin/AdminSubscriptionsDevelopers";
import AdminSubscriptionsActive from "./pages/admin/AdminSubscriptionsActive";
import AdminPricing from "./pages/admin/AdminPricing";
import { AddonMarketplace } from "./components/addons/AddonMarketplace";
import AdminAddons from "./pages/admin/AdminAddons";
import AdminSupportTickets from "./pages/admin/AdminSupportTickets";
import AdminDisputesEscalated from "./pages/admin/AdminDisputesEscalated";
import AdminSupportOversight from "./pages/admin/AdminSupportOversight";
import AdminServicesUtilities from "./pages/admin/AdminServicesUtilities";
import AdminServicesInsurance from "./pages/admin/AdminServicesInsurance";
import AdminServicesHome from "./pages/admin/AdminServicesHome";
import AdminServicesLogistics from "./pages/admin/AdminServicesLogistics";
import AdminLoyaltyPoints from "./pages/admin/AdminLoyaltyPoints";
import AdminLoyaltyCashback from "./pages/admin/AdminLoyaltyCashback";
import AdminReferrals from "./pages/admin/AdminReferrals";
import AdminAffiliates from "./pages/admin/AdminAffiliates";
import AdminReportsRevenue from "./pages/admin/AdminReportsRevenue";
import AdminAnalyticsUsers from "./pages/admin/AdminAnalyticsUsers";
import AdminAuditTrail from "./pages/admin/AdminAuditTrail";
import AdminAuditActivity from "./pages/admin/AdminAuditActivity";
import AdminAuditCompliance from "./pages/admin/AdminAuditCompliance";
import AdminProfile from "./pages/admin/AdminProfile";
import AdminNotifications from "./pages/admin/AdminNotifications";
import AdminMessages from "./pages/admin/AdminMessages";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminEmailSettings from "./pages/admin/AdminEmailSettings";
import SuperAdminVendors from "./pages/admin/SuperAdminVendors";
import { AdminCommissionSettings } from "@/components/AdminCommissionSettings";
import { DisputeManagementPanel } from "@/components/DisputeManagementPanel";
import UserDashboard from "./pages/user/UserDashboard";
import { ModernDashboardLayout } from "@/components/modern/ModernDashboardLayout";
import { AgentDashboardLayout } from "@/components/AgentDashboardLayout";
import { DeveloperDashboardLayout } from "@/components/DeveloperDashboardLayout";
import { VendorDashboardLayout } from "@/components/VendorDashboardLayout";
import { UniversalServiceLayout } from "@/components/UniversalServiceLayout";
import UserLegalServices from "./pages/user/UserLegalServices";
import UserLogistics from "./pages/user/UserLogistics";
import UserMarketplace from "./pages/user/UserMarketplace";
import UserUtilities from "./pages/user/UserUtilities";
import UserInsurance from "./pages/user/UserInsurance";
import VendorDashboardHome from '@/pages/vendor/VendorDashboardHome';
import VendorProfile from '@/pages/vendor/VendorProfile';
import VendorProductAdd from '@/pages/vendor/VendorProductAdd';
import VendorUpgrade from '@/pages/vendor/VendorUpgrade';
import VendorNotifications from '@/pages/vendor/VendorNotifications';
import VendorProducts from '@/pages/vendor/VendorProducts';
import VendorOrders from '@/pages/vendor/VendorOrders';
import VendorWallet from '@/pages/vendor/VendorWallet';
import VendorReviews from '@/pages/vendor/VendorReviews';
import VendorCustomers from '@/pages/vendor/VendorCustomers';
import VendorMarketing from '@/pages/vendor/VendorMarketing';
import VendorDisputes from '@/pages/vendor/VendorDisputes';
import VendorCampaigns from '@/pages/vendor/VendorCampaigns';
import VendorAnalytics from '@/pages/vendor/VendorAnalytics';
import NotFound from './pages/NotFound';
import SuperAdminLogin from './pages/SuperAdminLogin';
import VerifyOtp from './pages/VerifyOtp';
import Logout from './pages/Logout';
import { OtpGuard } from './components/OtpGuard';
import { CreateSuperAdminButton } from '@/components/CreateSuperAdminButton';
import PropertyForm from './pages/PropertyForm';
import PropertyDetails from './pages/PropertyDetails';
import InspectionDetails from './pages/InspectionDetails';
import Properties from "./pages/Properties";
import PropertiesListing from "./pages/PropertiesListing";
import MarketplaceListings from "./pages/MarketplaceListings";
import AgentSignup from "./pages/AgentSignup";
import Inspections from "./pages/Inspections";
import UserPropertiesByType from "./pages/user/UserPropertiesByType";
import { HomeServices } from "./pages/HomeServices";
import LegalServices from "./pages/LegalServices";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import { LogisticsKycTierReview } from "@/components/admin/LogisticsKycTierReview";
import LogisticsKycUpgrade from "./pages/logistics/LogisticsKycUpgrade";
import { LogisticsDashboardLayout } from "@/components/LogisticsDashboardLayout";
import { FloatingSupportButton } from "@/components/FloatingSupportButton";
import AICallingDemo from "./pages/AICallingDemo";
import AddonsDemo from "./pages/AddonsDemo";
import Create360Tour from "./pages/Create360Tour";
import Manage360Tours from "./pages/Manage360Tours";
import { RoleAccessGuard } from "@/components/RoleAccessGuard";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <FloatingSupportButton />
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Homepage />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/services" element={<HomeServices />} />
        <Route path="/legal-services" element={<LegalServices />} />
        <Route path="/properties" element={<Properties />} />
        <Route path="/properties/browse" element={<PropertiesListing />} />
        <Route path="/marketplace/properties" element={<MarketplaceListings />} />
        <Route path="/agent-signup" element={<AgentSignup />} />
        <Route path="/inspections" element={<Inspections />} />
        <Route path="/marketplace" element={<MarketplaceShop />} />
        <Route path="/product/:id" element={<ProductDetailPage />} />
        <Route path="/vendor/:username" element={<VendorStorefront />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/login" element={<Navigate to="/auth" replace />} />
        <Route path="/signup" element={<Navigate to="/auth" replace />} />
        <Route path="/auth" element={<CustomAuth />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/verify-otp" element={
          <CustomProtectedRoute>
            <VerifyOtp />
          </CustomProtectedRoute>
        } />
        <Route path="/logout" element={<Logout />} />
        <Route path="/super-admin-login" element={<SuperAdminLogin />} />
        <Route path="/property-form" element={<Navigate to="/dashboard/agent/add-property" replace />} />
        <Route path="/dashboard/properties/:id" element={<Navigate to="/dashboard/agent/properties/:id" replace />} />
        <Route path="/dashboard/properties/edit/:id" element={<Navigate to="/dashboard/agent/properties/edit/:id" replace />} />
        <Route path="/create-super-admin" element={
          <div className="min-h-screen bg-background flex items-center justify-center p-4">
            <CreateSuperAdminButton />
          </div>
        } />
        
        <Route path="/logistics/upgrade" element={<LogisticsKycUpgrade />} />
        
        <Route path="/services/legal" element={
          <CustomProtectedRoute>
            <OtpGuard>
              <UniversalServiceLayout>
                <UserLegalServices />
              </UniversalServiceLayout>
            </OtpGuard>
          </CustomProtectedRoute>
        } />
        <Route path="/services/logistics" element={
          <CustomProtectedRoute>
            <OtpGuard>
              <UniversalServiceLayout>
                <UserLogistics />
              </UniversalServiceLayout>
            </OtpGuard>
          </CustomProtectedRoute>
        } />
        <Route path="/services/marketplace" element={
          <CustomProtectedRoute>
            <OtpGuard>
              <UniversalServiceLayout>
                <UserMarketplace />
              </UniversalServiceLayout>
            </OtpGuard>
          </CustomProtectedRoute>
        } />
        <Route path="/services/utilities" element={
          <CustomProtectedRoute>
            <OtpGuard>
              <UniversalServiceLayout>
                <UserUtilities />
              </UniversalServiceLayout>
            </OtpGuard>
          </CustomProtectedRoute>
        } />
        <Route path="/services/insurance" element={
          <CustomProtectedRoute>
            <OtpGuard>
              <UniversalServiceLayout>
                <UserInsurance />
              </UniversalServiceLayout>
            </OtpGuard>
          </CustomProtectedRoute>
        } />

        <Route path="/ai-calling" element={
          <CustomProtectedRoute allowedRoles={['agent', 'developer']}>
            <OtpGuard>
              <AICallingDemo />
            </OtpGuard>
          </CustomProtectedRoute>
        } />

        <Route path="/addons" element={
          <CustomProtectedRoute allowedRoles={['agent', 'developer']}>
            <OtpGuard>
              <AddonsDemo />
            </OtpGuard>
          </CustomProtectedRoute>
        } />

        <Route path="/addons/360-tours" element={
          <CustomProtectedRoute allowedRoles={['agent', 'developer']}>
            <OtpGuard>
              <Manage360Tours />
            </OtpGuard>
          </CustomProtectedRoute>
        } />

        <Route path="/addons/360-tours/create/:propertyId?" element={
          <CustomProtectedRoute allowedRoles={['agent', 'developer']}>
            <OtpGuard>
              <Create360Tour />
            </OtpGuard>
          </CustomProtectedRoute>
        } />


        <Route path="/dashboard" element={
          <CustomProtectedRoute>
            <SuperDashboard />
          </CustomProtectedRoute>
        } />

        <Route path="/dashboard/agent/*" element={
          <CustomProtectedRoute allowedRoles={['agent']}>
            <AgentDashboardLayout />
          </CustomProtectedRoute>
        } />

        <Route path="/dashboard/developer/*" element={
          <CustomProtectedRoute allowedRoles={['developer']}>
            <DeveloperDashboardLayout />
          </CustomProtectedRoute>
        } />

        <Route path="/dashboard/vendor/*" element={
          <CustomProtectedRoute allowedRoles={['vendor']}>
            <VendorDashboardLayout />
          </CustomProtectedRoute>
        }>
          <Route index element={<VendorDashboardHome />} />
          <Route path="products" element={<VendorProducts />} />
          <Route path="products/new" element={<VendorProductAdd />} />
          <Route path="orders" element={<VendorOrders />} />
          <Route path="wallet" element={<VendorWallet />} />
          <Route path="reviews" element={<VendorReviews />} />
          <Route path="customers" element={<VendorCustomers />} />
          <Route path="marketing" element={<VendorMarketing />} />
          <Route path="disputes" element={<VendorDisputes />} />
          <Route path="analytics" element={<VendorAnalytics />} />
          <Route path="campaigns" element={<VendorCampaigns />} />
          <Route path="profile" element={<VendorProfile />} />
          <Route path="upgrade" element={<VendorUpgrade />} />
          <Route path="notifications" element={<VendorNotifications />} />
        </Route>

        <Route path="/dashboard/logistics/*" element={
          <CustomProtectedRoute allowedRoles={['logistics_provider']}>
            <LogisticsDashboardLayout />
          </CustomProtectedRoute>
        } />
        
        <Route path="/dashboard/admin" element={<Navigate to="/admin" replace />} />
        
        {/* Super Admin & Admin routes - All use AdminLayout */}
        <Route path="/admin" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminDashboard />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/settings/*" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminSettings />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/users" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminUsers />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/providers" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminProviders />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/vendors" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <SuperAdminVendors />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/disputes" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <DisputeManagementPanel />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/logistics" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminLogistics />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/logistics-kyc" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <LogisticsKycTierReview />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/agents" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminAgents />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/roles" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminRoles />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/properties" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminProperties />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/properties/rent" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminPropertiesRent />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/properties/sale" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminPropertiesSale />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/properties/rent-to-own" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminPropertiesRentToOwn />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/properties/pay-to-own" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminPropertiesPayToOwn />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/properties/service" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminPropertiesService />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/properties/pending" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminPropertiesPending />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/properties/status" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminPropertiesStatus />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/properties/flagged" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminPropertiesFlagged />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/properties/duplicates" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminDuplicateProperties />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/escrow" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminEscrow />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/wallets" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminWallets />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/commissions" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminCommissionSettings />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/refunds" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminRefunds />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/reports/finance" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminReportsFinance />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/subscriptions/agents" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminSubscriptionsAgents />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/subscriptions/developers" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminSubscriptionsDevelopers />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/subscriptions/active" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminSubscriptionsActive />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/addons" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminAddons />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/pricing" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminPricing />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/support/tickets" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminSupportTickets />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/disputes/escalated" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminDisputesEscalated />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/support/oversight" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminSupportOversight />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/services/utilities" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminServicesUtilities />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/services/insurance" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminServicesInsurance />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/services/home" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminServicesHome />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/services/logistics" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminServicesLogistics />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/loyalty/points" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminLoyaltyPoints />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/loyalty/cashback" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminLoyaltyCashback />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/referrals" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminReferrals />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/affiliates" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminAffiliates />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/reports/revenue" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminReportsRevenue />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/analytics/users" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminAnalyticsUsers />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/audit/trail" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminAuditTrail />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/audit/activity" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminAuditActivity />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/audit/compliance" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminAuditCompliance />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/profile" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminProfile />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/notifications" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminNotifications />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/messages" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminMessages />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        <Route path="/admin/email-settings" element={
          <AdminProtectedRoute allowedRoles={["super_admin"]}>
            <AdminLayout>
              <AdminEmailSettings />
            </AdminLayout>
          </AdminProtectedRoute>
        } />
        
        {/* User Dashboard - Only for end users */}
        <Route path="/dashboard/user/*" element={
          <CustomProtectedRoute allowedRoles={['end_user', 'user']}>
            <UserDashboard />
          </CustomProtectedRoute>
        } />
        
        {/* Legacy redirects for old routes */}
        <Route path="/wallet" element={<Navigate to="/dashboard/user/wallet" replace />} />
        <Route path="/payments" element={<Navigate to="/dashboard/user/wallet" replace />} />
        <Route path="/movers" element={<Navigate to="/dashboard/user/logistics" replace />} />
        <Route path="/insurance" element={<Navigate to="/dashboard/user/insurance" replace />} />
        <Route path="/logistics" element={<Navigate to="/dashboard/user/logistics" replace />} />
        <Route path="/utilities" element={<Navigate to="/dashboard/user/utilities" replace />} />
        <Route path="/dashboard/messages" element={<Navigate to="/dashboard/user/messages" replace />} />
        <Route path="/profile" element={<Navigate to="/dashboard/user/profile" replace />} />
        <Route path="/notifications" element={<Navigate to="/dashboard/user/notifications" replace />} />
        
        <Route path="*" element={<NotFound />} />
      </Routes>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
