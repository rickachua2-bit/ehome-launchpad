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
import CartPage from "./pages/Cart";
import OrdersPage from "./pages/Orders";
import AdminDashboard from "./pages/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminAgents from "./pages/admin/AdminAgents";
import Wallet from "./pages/Wallet";
import Payments from "./pages/Payments";
import Movers from "./pages/Movers";
import Insurance from "./pages/Insurance";
import Logistics from "./pages/Logistics";
import Utilities from "./pages/Utilities";
import NotFound from "./pages/NotFound";
import { CreateSuperAdminButton } from "@/components/CreateSuperAdminButton";
import SuperAdminLogin from "./pages/SuperAdminLogin";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Homepage />} />
        <Route path="/marketplace" element={<MarketplaceShop />} />
        <Route path="/product/:id" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/login" element={<Navigate to="/auth" replace />} />
        <Route path="/signup" element={<Navigate to="/auth" replace />} />
        <Route path="/auth" element={<CustomAuth />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/super-admin-login" element={<SuperAdminLogin />} />
        <Route path="/create-super-admin" element={
          <div className="min-h-screen bg-background flex items-center justify-center p-4">
            <CreateSuperAdminButton />
          </div>
        } />
        
        {/* Dashboard routes */}
        <Route path="/dashboard" element={
          <CustomProtectedRoute>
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
        
        {/* User pages */}
        <Route path="/wallet" element={
          <CustomProtectedRoute>
            <SidebarProvider>
              <div className="min-h-screen flex w-full bg-background">
                <AppSidebar />
                <div className="flex-1 flex flex-col">
                  <DashboardHeader />
                  <main className="flex-1 p-6 overflow-auto">
                    <Wallet />
                  </main>
                </div>
              </div>
            </SidebarProvider>
          </CustomProtectedRoute>
        } />
        
        <Route path="/payments" element={
          <CustomProtectedRoute>
            <SidebarProvider>
              <div className="min-h-screen flex w-full bg-background">
                <AppSidebar />
                <div className="flex-1 flex flex-col">
                  <DashboardHeader />
                  <main className="flex-1 p-6 overflow-auto">
                    <Payments />
                  </main>
                </div>
              </div>
            </SidebarProvider>
          </CustomProtectedRoute>
        } />
        
        <Route path="/movers" element={
          <CustomProtectedRoute>
            <SidebarProvider>
              <div className="min-h-screen flex w-full bg-background">
                <AppSidebar />
                <div className="flex-1 flex flex-col">
                  <DashboardHeader />
                  <main className="flex-1 p-6 overflow-auto">
                    <Movers />
                  </main>
                </div>
              </div>
            </SidebarProvider>
          </CustomProtectedRoute>
        } />
        
        <Route path="/insurance" element={
          <CustomProtectedRoute>
            <SidebarProvider>
              <div className="min-h-screen flex w-full bg-background">
                <AppSidebar />
                <div className="flex-1 flex flex-col">
                  <DashboardHeader />
                  <main className="flex-1 p-6 overflow-auto">
                    <Insurance />
                  </main>
                </div>
              </div>
            </SidebarProvider>
          </CustomProtectedRoute>
        } />
        
        <Route path="/logistics" element={
          <CustomProtectedRoute>
            <SidebarProvider>
              <div className="min-h-screen flex w-full bg-background">
                <AppSidebar />
                <div className="flex-1 flex flex-col">
                  <DashboardHeader />
                  <main className="flex-1 p-6 overflow-auto">
                    <Logistics />
                  </main>
                </div>
              </div>
            </SidebarProvider>
          </CustomProtectedRoute>
        } />
        
        <Route path="/utilities" element={
          <CustomProtectedRoute>
            <SidebarProvider>
              <div className="min-h-screen flex w-full bg-background">
                <AppSidebar />
                <div className="flex-1 flex flex-col">
                  <DashboardHeader />
                  <main className="flex-1 p-6 overflow-auto">
                    <Utilities />
                  </main>
                </div>  
              </div>
            </SidebarProvider>
          </CustomProtectedRoute>
        } />
        
        <Route path="*" element={<NotFound />} />
      </Routes>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;