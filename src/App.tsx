import { Toaster } from "@/components/ui/toaster";

import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { DashboardHeader } from "@/components/DashboardHeader";
import { AuthProvider } from "@/hooks/useAuth";
import Auth from "./pages/Auth";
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
import AdminPayments from "./pages/admin/AdminPayments";
import AdminDisputes from "./pages/admin/AdminDisputes";
import AdminSubscriptions from "./pages/admin/AdminSubscriptions";
import AdminServices from "./pages/admin/AdminServices";
import AdminAnalytics from "./pages/admin/AdminAnalytics";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminProviders from "./pages/admin/AdminProviders";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Homepage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/agent-signup" element={<AgentSignup />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/super-admin-login" element={<SuperAdminLogin />} />
          <Route path="/create-super-admin" element={
            <div className="min-h-screen bg-background flex items-center justify-center p-4">
              <CreateSuperAdminButton />
            </div>
          } />
          
          {/* Protected dashboard routes */}
          <Route path="/dashboard/*" element={
            <ProtectedRoute>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <SuperAdminSecurityGuard />
                    <main className="flex-1 p-6 overflow-auto">
                      <Routes>
                        <Route path="/" element={<SuperDashboard />} />
                        
                        {/* Role-specific dashboards */}
                        <Route path="/agent" element={
                          <ProtectedRoute allowedRoles={['agent', 'admin']}>
                            <AgentDashboard />
                          </ProtectedRoute>
                        } />
                        <Route path="/vendor" element={
                          <ProtectedRoute allowedRoles={['vendor', 'admin']}>
                            <VendorDashboard />
                          </ProtectedRoute>
                        } />
                         <Route path="logistics" element={
                           <ProtectedRoute allowedRoles={['logistics_provider', 'admin']}>
                             <LogisticsDashboard />
                           </ProtectedRoute>
                         } />
                         <Route path="logistics/vehicles/new" element={
                           <ProtectedRoute allowedRoles={['logistics_provider', 'admin']}>
                             <VehicleForm />
                           </ProtectedRoute>
                         } />
                         <Route path="logistics/routes" element={
                           <ProtectedRoute allowedRoles={['logistics_provider', 'admin']}>
                             <RouteManager />
                           </ProtectedRoute>
                         } />
                         <Route path="logistics/earnings" element={
                           <ProtectedRoute allowedRoles={['logistics_provider', 'admin']}>
                             <EarningsManager />
                           </ProtectedRoute>
                         } />
                         <Route path="logistics/bookings" element={
                           <ProtectedRoute allowedRoles={['logistics_provider', 'admin', 'end_user']}>
                             <LogisticsBookings />
                           </ProtectedRoute>
                         } />
                          <Route path="/admin" element={
                            <ProtectedRoute allowedRoles={['super_admin', 'sub_admin', 'admin']}>
                              <AdminDashboard />
                            </ProtectedRoute>
                          } />
                          
                          {/* Super Admin specific routes */}
                          <Route path="/admin/users" element={
                            <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
                              <AdminUsers />
                            </ProtectedRoute>
                          } />
                          <Route path="/admin/agents" element={
                            <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
                              <AdminAgents />
                            </ProtectedRoute>
                          } />
                          <Route path="/admin/providers" element={
                            <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
                              <AdminProviders />
                            </ProtectedRoute>
                          } />
                          <Route path="/admin/logistics" element={
                            <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
                              <AdminServices />
                            </ProtectedRoute>
                          } />
                          <Route path="/admin/roles" element={
                            <ProtectedRoute allowedRoles={['super_admin']}>
                              <AdminUsers />
                            </ProtectedRoute>
                          } />
                          <Route path="/admin/properties" element={
                            <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
                              <AdminProperties />
                            </ProtectedRoute>
                          } />
                          <Route path="/admin/properties/*" element={
                            <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
                              <AdminProperties />
                            </ProtectedRoute>
                          } />
                          <Route path="/admin/payments" element={
                            <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
                              <AdminPayments />
                            </ProtectedRoute>
                          } />
                          <Route path="/admin/escrow" element={
                            <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
                              <AdminPayments />
                            </ProtectedRoute>
                          } />
                          <Route path="/admin/wallets" element={
                            <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
                              <AdminPayments />
                            </ProtectedRoute>
                          } />
                          <Route path="/admin/commissions" element={
                            <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
                              <AdminPayments />
                            </ProtectedRoute>
                          } />
                          <Route path="/admin/refunds" element={
                            <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
                              <AdminPayments />
                            </ProtectedRoute>
                          } />
                          <Route path="/admin/reports/*" element={
                            <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
                              <AdminAnalytics />
                            </ProtectedRoute>
                          } />
                          <Route path="/admin/subscriptions" element={
                            <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
                              <AdminSubscriptions />
                            </ProtectedRoute>
                          } />
                          <Route path="/admin/subscriptions/*" element={
                            <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
                              <AdminSubscriptions />
                            </ProtectedRoute>
                          } />
                          <Route path="/admin/pricing" element={
                            <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
                              <AdminSubscriptions />
                            </ProtectedRoute>
                          } />
                          <Route path="/admin/disputes" element={
                            <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
                              <AdminDisputes />
                            </ProtectedRoute>
                          } />
                          <Route path="/admin/disputes/*" element={
                            <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
                              <AdminDisputes />
                            </ProtectedRoute>
                          } />
                          <Route path="/admin/support/*" element={
                            <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
                              <AdminDisputes />
                            </ProtectedRoute>
                          } />
                          <Route path="/admin/services" element={
                            <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
                              <AdminServices />
                            </ProtectedRoute>
                          } />
                          <Route path="/admin/services/*" element={
                            <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
                              <AdminServices />
                            </ProtectedRoute>
                          } />
                          <Route path="/admin/integrations" element={
                            <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
                              <AdminServices />
                            </ProtectedRoute>
                          } />
                          <Route path="/admin/loyalty" element={
                            <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
                              <AdminServices />
                            </ProtectedRoute>
                          } />
                          <Route path="/admin/loyalty/*" element={
                            <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
                              <AdminServices />
                            </ProtectedRoute>
                          } />
                          <Route path="/admin/referrals" element={
                            <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
                              <AdminServices />
                            </ProtectedRoute>
                          } />
                          <Route path="/admin/affiliates" element={
                            <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
                              <AdminServices />
                            </ProtectedRoute>
                          } />
                          <Route path="/admin/analytics" element={
                            <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
                              <AdminAnalytics />
                            </ProtectedRoute>
                          } />
                          <Route path="/admin/analytics/*" element={
                            <ProtectedRoute allowedRoles={['super_admin', 'admin']}>
                              <AdminAnalytics />
                            </ProtectedRoute>
                          } />
                           <Route path="/admin/settings" element={
                             <ProtectedRoute allowedRoles={['super_admin']}>
                               <AdminSettings />
                             </ProtectedRoute>
                           } />
                           <Route path="/admin/settings/*" element={
                             <ProtectedRoute allowedRoles={['super_admin']}>
                               <AdminSettings />
                             </ProtectedRoute>
                           } />
                          <Route path="/admin/audit" element={
                            <ProtectedRoute allowedRoles={['super_admin']}>
                              <AdminAnalytics />
                            </ProtectedRoute>
                          } />
                          <Route path="/admin/audit/*" element={
                            <ProtectedRoute allowedRoles={['super_admin']}>
                              <AdminAnalytics />
                            </ProtectedRoute>
                          } />
                        
                        
                        {/* Common protected pages */}
                        <Route path="/marketplace" element={<Marketplace />} />
                        <Route path="/marketplace/listings" element={<MarketplaceListings />} />
                        <Route path="/marketplace/favorites" element={<UserFavorites />} />
                        <Route path="/marketplace/:id" element={<PropertyDetail />} />
                        <Route path="/payments" element={<Payments />} />
                        <Route path="/wallet" element={<Wallet />} />
                        <Route path="/subscriptions" element={<Subscriptions />} />
                        <Route path="/services" element={<Services />} />
                        <Route path="/home-services" element={<HomeServices />} />
                        <Route path="/utilities" element={<Utilities />} />
                        <Route path="/insurance" element={<Insurance />} />
                         <Route path="/logistics-marketplace" element={<LogisticsMarketplace />} />
                         <Route path="/logistics-tracker" element={<LogisticsTracker />} />
                         <Route path="/notifications" element={<Notifications />} />
                        <Route path="/profile" element={<Profile />} />
                        <Route path="/my-financing" element={<MyFinancing />} />
                        <Route path="/logistics-dashboard" element={
                          <ProtectedRoute allowedRoles={['logistics_provider', 'admin']}>
                            <LogisticsProviderDashboard />
                          </ProtectedRoute>
                        } />
                        
                        {/* Role-specific routes with verification */}
                        <Route path="/movers" element={
                          <ProtectedRoute allowedRoles={['logistics_provider', 'admin', 'end_user']}>
                            <Movers />
                          </ProtectedRoute>
                        } />
                        
                        {/* Restricted vendor routes */}
                        <Route path="/vendor-dashboard" element={
                          <ProtectedRoute allowedRoles={['vendor', 'admin']} requiresVerification={true}>
                            <VendorDashboard />
                          </ProtectedRoute>
                        } />
                        <Route path="/vendor/products" element={
                          <ProtectedRoute allowedRoles={['vendor', 'admin']} requiresVerification={true}>
                            <VendorDashboard />
                          </ProtectedRoute>
                        } />
                        <Route path="/vendor/services" element={
                          <ProtectedRoute allowedRoles={['vendor', 'admin']} requiresVerification={true}>
                            <VendorDashboard />
                          </ProtectedRoute>
                        } />
                        <Route path="/vendor/orders" element={
                          <ProtectedRoute allowedRoles={['vendor', 'admin']} requiresVerification={true}>
                            <VendorDashboard />
                          </ProtectedRoute>
                        } />
                        <Route path="/vendor/bookings" element={
                          <ProtectedRoute allowedRoles={['vendor', 'admin']} requiresVerification={true}>
                            <VendorDashboard />
                          </ProtectedRoute>
                        } />
                        
                        {/* Restricted agent routes */}
                        <Route path="/properties/*" element={
                          <ProtectedRoute allowedRoles={['agent', 'admin']} requiresVerification={true}>
                            <AgentDashboard />
                          </ProtectedRoute>
                        } />
                        <Route path="agent/listings" element={
                          <ProtectedRoute allowedRoles={['agent', 'admin']}>
                            <AgentPropertyListings />
                          </ProtectedRoute>
                        } />
                        <Route path="agent/leads" element={
                          <ProtectedRoute allowedRoles={['agent', 'admin']}>
                            <AgentLeads />
                          </ProtectedRoute>
                        } />
                        <Route path="agent/analytics" element={
                          <ProtectedRoute allowedRoles={['agent', 'admin']}>
                            <AgentAnalytics />
                          </ProtectedRoute>
                        } />
                        <Route path="developer" element={
                          <ProtectedRoute allowedRoles={['agent', 'admin']}>
                            <DeveloperDashboard />
                          </ProtectedRoute>
                        } />
                        <Route path="messages" element={<Messages />} />
                        <Route path="properties/new" element={
                          <ProtectedRoute allowedRoles={['agent', 'admin']}>
                            <PropertyForm />
                          </ProtectedRoute>
                        } />
                        <Route path="properties/edit/:id" element={
                          <ProtectedRoute allowedRoles={['agent', 'admin']}>
                            <PropertyForm />
                          </ProtectedRoute>
                        } />
                        <Route path="properties/:id" element={<PropertyDetail />} />
                        <Route path="appointments" element={<Appointments />} />
                        <Route path="inspections/*" element={<Inspections />} />
                        
                         {/* Restricted logistics routes */}
                        <Route path="fleet/*" element={
                          <ProtectedRoute allowedRoles={['logistics_provider', 'admin']} requiresVerification={true}>
                            <LogisticsDashboard />
                          </ProtectedRoute>
                        } />
                        <Route path="bookings" element={
                          <ProtectedRoute allowedRoles={['logistics_provider', 'admin', 'end_user']}>
                            <LogisticsDashboard />
                          </ProtectedRoute>
                        } />
                        
                        {/* Admin only routes */}
                        <Route path="/admin/*" element={
                          <ProtectedRoute allowedRoles={['admin']}>
                            <AdminDashboard />
                          </ProtectedRoute>
                        } />
                        
                        <Route path="*" element={<NotFound />} />
                      </Routes>
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          {/* Logistics routes - specific routes first */}
          <Route path="/logistics/bookings" element={
            <ProtectedRoute allowedRoles={['logistics_provider', 'admin', 'end_user']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <LogisticsBookings />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          <Route path="/logistics/fleet" element={
            <ProtectedRoute allowedRoles={['logistics_provider', 'admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <LogisticsDashboard />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          <Route path="/logistics" element={
            <ProtectedRoute allowedRoles={['logistics_provider', 'admin']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <LogisticsDashboard />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          {/* Redirects for agent and messaging routes */}
          <Route path="/bookings" element={
            <ProtectedRoute allowedRoles={['logistics_provider', 'admin', 'end_user']}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <LogisticsDashboard />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          <Route path="/vendor/products" element={
            <ProtectedRoute allowedRoles={['vendor', 'admin']} requiresVerification={true}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <VendorDashboard />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          <Route path="/vendor/services" element={
            <ProtectedRoute allowedRoles={['vendor', 'admin']} requiresVerification={true}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <VendorDashboard />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          <Route path="/vendor/orders" element={
            <ProtectedRoute allowedRoles={['vendor', 'admin']} requiresVerification={true}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <VendorDashboard />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          <Route path="/vendor/bookings" element={
            <ProtectedRoute allowedRoles={['vendor', 'admin']} requiresVerification={true}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <VendorDashboard />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          <Route path="/vendor/earnings" element={
            <ProtectedRoute allowedRoles={['vendor', 'admin']} requiresVerification={true}>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <VendorDashboard />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          } />
          
          {/* Redirects for agent and messaging routes */}
          <Route path="/agent/listings" element={
            <ProtectedRoute allowedRoles={['agent', 'admin']}>
              <Navigate to="/dashboard/agent/listings" replace />
            </ProtectedRoute>
          } />
          <Route path="/agent/leads" element={
            <ProtectedRoute allowedRoles={['agent', 'admin']}>
              <Navigate to="/dashboard/agent/leads" replace />
            </ProtectedRoute>
          } />
          <Route path="/messages" element={
            <ProtectedRoute>
              <Navigate to="/dashboard/messages" replace />
            </ProtectedRoute>
          } />
          <Route path="/subscriptions" element={
            <ProtectedRoute>
              <Navigate to="/dashboard/subscriptions" replace />
            </ProtectedRoute>
          } />
          <Route path="/payments" element={
            <ProtectedRoute>
              <Navigate to="/dashboard/payments" replace />
            </ProtectedRoute>
          } />
          <Route path="/wallet" element={
            <ProtectedRoute>
              <Navigate to="/dashboard/wallet" replace />
            </ProtectedRoute>
          } />
          <Route path="/agent/analytics" element={
            <ProtectedRoute allowedRoles={['agent', 'admin']}>
              <Navigate to="/dashboard/agent/analytics" replace />
            </ProtectedRoute>
          } />
          <Route path="/notifications" element={
            <ProtectedRoute>
              <Navigate to="/dashboard/notifications" replace />
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute>
              <Navigate to="/dashboard/profile" replace />
            </ProtectedRoute>
          } />
          <Route path="/inspections" element={
            <ProtectedRoute>
              <Navigate to="/dashboard/inspections" replace />
            </ProtectedRoute>
          } />
          
          {/* Public pages */}
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/property/:id" element={<PropertyDetail />} />
          <Route path="/agent/:agentId" element={<AgentProfile />} />
          <Route path="/services" element={<Services />} />
          <Route path="/utilities" element={<Utilities />} />
          <Route path="/insurance" element={<Insurance />} />
          <Route path="/logistics" element={<Logistics />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          
          {/* Direct admin routes (without /dashboard prefix) */}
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
          <Route path="/logout" element={<Logout />} />
          
          <Route path="*" element={<NotFound />} />
        </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;