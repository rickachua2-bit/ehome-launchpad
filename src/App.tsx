import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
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
import About from "./pages/About";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";
import { HomeServices } from "./pages/HomeServices";
import { VendorDashboard } from "./pages/VendorDashboard";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <div className="min-h-screen flex flex-col">
          <Header />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Homepage />} />
              <Route path="/marketplace" element={<Marketplace />} />
              <Route path="/marketplace/listings" element={<MarketplaceListings />} />
              <Route path="/marketplace/favorites" element={<UserFavorites />} />
              <Route path="/marketplace/:id" element={<PropertyDetail />} />
              <Route path="/payments" element={<Payments />} />
              <Route path="/movers" element={<Movers />} />
              <Route path="/services" element={<Services />} />
              <Route path="/home-services" element={<HomeServices />} />
              <Route path="/vendor-dashboard" element={<VendorDashboard />} />
              <Route path="/utilities" element={<Utilities />} />
              <Route path="/insurance" element={<Insurance />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
