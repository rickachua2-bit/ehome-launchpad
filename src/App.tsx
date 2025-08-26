import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Routes, Route, Navigate } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { DashboardHeader } from "@/components/DashboardHeader";
import CustomAuth from "./pages/CustomAuth";
import ResetPassword from "./pages/ResetPassword";
import CustomProtectedRoute from "./components/CustomProtectedRoute";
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
import SuperAdminVendors from "./pages/admin/SuperAdminVendors";
import { DisputeManagementPanel } from "@/components/DisputeManagementPanel";
import UserDashboard from "./pages/user/UserDashboard";
import { ModernDashboardLayout } from "@/components/modern/ModernDashboardLayout";
import { AgentDashboardLayout } from "@/components/AgentDashboardLayout";
import { DeveloperDashboardLayout } from "@/components/DeveloperDashboardLayout";
import { VendorDashboardHome } from '@/pages/vendor/VendorDashboardHome';
import VendorProfile from '@/pages/vendor/VendorProfile';
import VendorProductAdd from '@/pages/vendor/VendorProductAdd';
import VendorUpgrade from '@/pages/vendor/VendorUpgrade';
import VendorNotifications from '@/pages/vendor/VendorNotifications';
import VendorCRM from '@/pages/vendor/VendorCRM';
import VendorMessages from '@/pages/vendor/VendorMessages';
import VendorProducts from '@/pages/vendor/VendorProducts';
import VendorOrders from '@/pages/vendor/VendorOrders';
import VendorWallet from '@/pages/vendor/VendorWallet';
import VendorReviews from '@/pages/vendor/VendorReviews';
import VendorCustomers from '@/pages/vendor/VendorCustomers';
import VendorMarketing from '@/pages/vendor/VendorMarketing';
import VendorDisputes from '@/pages/vendor/VendorDisputes';
import VendorAnalytics from '@/pages/vendor/VendorAnalytics';
import VendorPremium from '@/pages/vendor/VendorPremium';
import NotFound from './pages/NotFound';
import SuperAdminLogin from './pages/SuperAdminLogin';
import { CreateSuperAdminButton } from '@/components/CreateSuperAdminButton';
import PropertyForm from './pages/PropertyForm';
import PropertyDetails from './pages/PropertyDetails';
import InspectionDetails from './pages/InspectionDetails';
import { useCustomAuth } from './hooks/useCustomAuth';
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

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Homepage />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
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
        <Route path="/super-admin-login" element={<SuperAdminLogin />} />
        {/* Redirect old routes to dashboard routes */}
        <Route path="/property-form" element={<Navigate to="/dashboard/agent/add-property" replace />} />
        <Route path="/dashboard/properties/:id" element={<Navigate to="/dashboard/agent/properties/:id" replace />} />
        <Route path="/dashboard/properties/edit/:id" element={<Navigate to="/dashboard/agent/properties/edit/:id" replace />} />
        <Route path="/create-super-admin" element={
          <div className="min-h-screen bg-background flex items-center justify-center p-4">
            <CreateSuperAdminButton />
          </div>
        } />
        
        {/* Dashboard routes - Role-based routing */}
        <Route path="/dashboard" element={
          <CustomProtectedRoute>
            <SuperDashboard />
          </CustomProtectedRoute>
        } />

        {/* Agent Dashboard */}
        <Route path="/dashboard/agent/*" element={
          <CustomProtectedRoute allowedRoles={['agent']}>
            <AgentDashboardLayout />
          </CustomProtectedRoute>
        } />

        {/* Developer Dashboard */}
        <Route path="/dashboard/developer/*" element={
          <CustomProtectedRoute allowedRoles={['developer']}>
            <DeveloperDashboardLayout />
          </CustomProtectedRoute>
        } />

        {/* Vendor Dashboard */}
        <Route path="/dashboard/vendor" element={
          <CustomProtectedRoute allowedRoles={['vendor']}>
            <VendorDashboardHome />
          </CustomProtectedRoute>
        } />
        <Route path="/dashboard/vendor/products" element={
          <CustomProtectedRoute allowedRoles={['vendor']}>
            <VendorProducts />
          </CustomProtectedRoute>
        } />
        <Route path="/dashboard/vendor/products/new" element={
          <CustomProtectedRoute allowedRoles={['vendor']}>
            <VendorProductAdd />
          </CustomProtectedRoute>
        } />
        <Route path="/dashboard/vendor/orders" element={
          <CustomProtectedRoute allowedRoles={['vendor']}>
            <VendorOrders />
          </CustomProtectedRoute>
        } />
        <Route path="/dashboard/vendor/wallet" element={
          <CustomProtectedRoute allowedRoles={['vendor']}>
            <VendorWallet />
          </CustomProtectedRoute>
        } />
        <Route path="/dashboard/vendor/reviews" element={
          <CustomProtectedRoute allowedRoles={['vendor']}>
            <VendorReviews />
          </CustomProtectedRoute>
        } />
        <Route path="/dashboard/vendor/customers" element={
          <CustomProtectedRoute allowedRoles={['vendor']}>
            <VendorCustomers />
          </CustomProtectedRoute>
        } />
        <Route path="/dashboard/vendor/marketing" element={
          <CustomProtectedRoute allowedRoles={['vendor']}>
            <VendorMarketing />
          </CustomProtectedRoute>
        } />
        <Route path="/dashboard/vendor/disputes" element={
          <CustomProtectedRoute allowedRoles={['vendor']}>
            <VendorDisputes />
          </CustomProtectedRoute>
        } />
        <Route path="/dashboard/vendor/analytics" element={
          <CustomProtectedRoute allowedRoles={['vendor']}>
            <VendorAnalytics />
          </CustomProtectedRoute>
        } />
        <Route path="/dashboard/vendor/profile" element={
          <CustomProtectedRoute allowedRoles={['vendor']}>
            <VendorProfile />
          </CustomProtectedRoute>
        } />
        <Route path="/dashboard/vendor/upgrade" element={
          <CustomProtectedRoute allowedRoles={['vendor']}>
            <VendorUpgrade />
          </CustomProtectedRoute>
        } />
        <Route path="/dashboard/vendor/notifications" element={
          <CustomProtectedRoute allowedRoles={['vendor']}>
            <VendorNotifications />
          </CustomProtectedRoute>
        } />
        <Route path="/dashboard/vendor/crm" element={
          <CustomProtectedRoute allowedRoles={['vendor']}>
            <VendorCRM />
          </CustomProtectedRoute>
        } />
        <Route path="/dashboard/vendor/messages" element={
          <CustomProtectedRoute allowedRoles={['vendor']}>
            <VendorMessages />
          </CustomProtectedRoute>
        } />
        <Route path="/dashboard/vendor/premium" element={
          <CustomProtectedRoute allowedRoles={['vendor']}>
            <VendorPremium />
          </CustomProtectedRoute>
        } />
        
        <Route path="/admin" element={
          <CustomProtectedRoute allowedRoles={['super_admin']}>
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
          </CustomProtectedRoute>
        } />
        
        <Route path="/admin/users" element={
          <CustomProtectedRoute allowedRoles={['super_admin']}>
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
          </CustomProtectedRoute>
        } />
        
        <Route path="/admin/vendors" element={
          <CustomProtectedRoute allowedRoles={['super_admin']}>
            <SidebarProvider>
              <div className="min-h-screen flex w-full bg-background">
                <AppSidebar />
                <div className="flex-1 flex flex-col">
                  <DashboardHeader />
                  <main className="flex-1 p-6 overflow-auto">
                    <SuperAdminVendors />
                  </main>
                </div>
              </div>
            </SidebarProvider>
          </CustomProtectedRoute>
        } />
        
        <Route path="/admin/disputes" element={
          <CustomProtectedRoute allowedRoles={['super_admin']}>
            <SidebarProvider>
              <div className="min-h-screen flex w-full bg-background">
                <AppSidebar />
                <div className="flex-1 flex flex-col">
                  <DashboardHeader />
                  <main className="flex-1 p-6 overflow-auto">
                    <DisputeManagementPanel />
                  </main>
                </div>
              </div>
            </SidebarProvider>
          </CustomProtectedRoute>
        } />
        
        <Route path="/admin/agents" element={
          <CustomProtectedRoute allowedRoles={['super_admin']}>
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
          </CustomProtectedRoute>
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
        
        <Route path="*" element={<NotFound />} />
      </Routes>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
