import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { DashboardHeader } from "@/components/DashboardHeader";
import Dashboard from "./pages/Dashboard";
import Homepage from "./pages/Homepage";
import Marketplace from "./pages/Marketplace";
import MarketplaceListings from "./pages/MarketplaceListings";
import PropertyDetail from "./pages/PropertyDetail";
import UserFavorites from "./pages/UserFavorites";
import Payments from "./pages/Payments";
import Movers from "./pages/Movers";
import Services from "./pages/Services";
import Utilities from "./pages/Utilities";
import Insurance from "./pages/Insurance";
import AdminDashboard from "./pages/AdminDashboard";
import About from "./pages/About";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";
import { HomeServices } from "./pages/HomeServices";
import { VendorDashboard } from "./pages/VendorDashboard";
import Auth from "./pages/Auth";
import ProtectedRoute from "./components/ProtectedRoute";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Public auth route */}
          <Route path="/auth" element={<Auth />} />
          
          {/* Protected routes */}
          <Route path="/*" element={
            <ProtectedRoute>
              <SidebarProvider>
                <div className="min-h-screen flex w-full bg-background">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <DashboardHeader />
                    <main className="flex-1 p-6 overflow-auto">
                      <Routes>
                        <Route path="/" element={<Homepage />} />
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/marketplace" element={<Marketplace />} />
                        <Route path="/marketplace/listings" element={<MarketplaceListings />} />
                        <Route path="/marketplace/favorites" element={<UserFavorites />} />
                        <Route path="/marketplace/:id" element={<PropertyDetail />} />
                        <Route path="/payments" element={<Payments />} />
                        <Route path="/services" element={<Services />} />
                        <Route path="/home-services" element={<HomeServices />} />
                        <Route path="/utilities" element={<Utilities />} />
                        <Route path="/insurance" element={<Insurance />} />
                        <Route path="/about" element={<About />} />
                        <Route path="/contact" element={<Contact />} />
                        
                        {/* Role-specific routes */}
                        <Route path="/movers" element={
                          <ProtectedRoute allowedRoles={['logistics_provider', 'admin']}>
                            <Movers />
                          </ProtectedRoute>
                        } />
                        <Route path="/vendor-dashboard" element={
                          <ProtectedRoute allowedRoles={['vendor', 'admin']}>
                            <VendorDashboard />
                          </ProtectedRoute>
                        } />
                        <Route path="/admin" element={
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
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
