import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { VendorSidebar } from './VendorSidebar';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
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

export const VendorDashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-card shadow-lg transform transition-transform duration-300 ease-in-out border-r
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:inset-0
      `}>
        <VendorSidebar onClose={() => setSidebarOpen(false)} />
      </div>

      {/* Main content */}
      <div className="lg:pl-64 min-h-screen flex flex-col">
        {/* Mobile menu button */}
        <div className="lg:hidden p-4 border-b bg-card">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>

        {/* Page content */}
        <main className="flex-1 bg-gradient-to-br from-background via-background to-muted/10">
          <div className="container mx-auto max-w-7xl p-6">
            <Routes>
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
              <Route path="profile" element={<VendorProfile />} />
              <Route path="upgrade" element={<VendorUpgrade />} />
              <Route path="notifications" element={<VendorNotifications />} />
              <Route path="crm" element={<VendorCRM />} />
              <Route path="messages" element={<VendorMessages />} />
              <Route path="premium" element={<VendorPremium />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
};