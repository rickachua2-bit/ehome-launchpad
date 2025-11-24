import { Routes, Route, Navigate } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { DeveloperSidebar } from "./DeveloperSidebar";
import { useCustomAuth } from "@/hooks/useCustomAuth";
import { useIsMobile } from "@/hooks/use-mobile";
import DeveloperDashboard from "@/pages/DeveloperDashboard";
import { ProfileHeader } from "./ProfileHeader";
import { FloatingActionButton } from "./FloatingActionButton";
import { CRMDashboard } from "./crm/CRMDashboard";
import { useNavigate } from "react-router-dom";
import PropertyForm from '@/pages/PropertyForm';
import { AddonMarketplace } from '@/components/addons/AddonMarketplace';
import { EnhancedAddonMarketplace } from '@/components/addons/EnhancedAddonMarketplace';
import Manage360Tours from '@/pages/Manage360Tours';
import Create360Tour from '@/pages/Create360Tour';

export const DeveloperDashboardLayout = () => {
  const { user } = useCustomAuth();
  const isMobile = useIsMobile();
  const navigate = useNavigate();

  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'notifications':
        navigate('/dashboard/developer/notifications');
        break;
      case 'messages':
        navigate('/dashboard/developer/messages');
        break;
      case 'wallet':
        navigate('/dashboard/developer/wallet');
        break;
    }
  };

  const handleAddProperty = () => {
    navigate('/dashboard/developer/add-property');
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-gradient-to-br from-background via-background to-primary/3">
        {/* Developer Sidebar for desktop */}
        {!isMobile && <DeveloperSidebar />}
        
        <div className="flex-1 flex flex-col">
          {/* Modern App Header */}
          <div className="sticky top-0 z-40">
            <ProfileHeader role="developer" onQuickAction={handleQuickAction} />
          </div>

          {/* Main Content */}
          <main className={`flex-1 overflow-auto ${isMobile ? 'pb-20' : ''}`}>
            <div className="container mx-auto p-4 lg:p-6">
              <Routes>
                <Route index element={<DeveloperDashboard />} />
                <Route path="dashboard" element={<DeveloperDashboard />} />
                <Route path="crm" element={<CRMDashboard />} />
                <Route path="add-property" element={<PropertyForm />} />
                <Route path="contracts" element={<DeveloperDashboard />} />
                <Route path="properties" element={<div className="p-6"><h2 className="text-2xl font-bold">Property Management</h2><p className="text-muted-foreground">Manage your rent-to-own and pay-to-own properties.</p></div>} />
                <Route path="payments" element={<div className="p-6"><h2 className="text-2xl font-bold">Payment Tracking</h2><p className="text-muted-foreground">Track all contract payments and escrow releases.</p></div>} />
                <Route path="analytics" element={<div className="p-6"><h2 className="text-2xl font-bold">Developer Analytics</h2><p className="text-muted-foreground">View your portfolio performance and insights.</p></div>} />
                <Route path="wallet" element={<div className="p-6"><h2 className="text-2xl font-bold">Developer Wallet</h2><p className="text-muted-foreground">Manage your funds and withdrawals.</p></div>} />
                <Route path="addons" element={<EnhancedAddonMarketplace userType="developer" />} />
                <Route path="addons/360-tours" element={<Manage360Tours />} />
                <Route path="addons/360-tours/create/:propertyId?" element={<Create360Tour />} />
                <Route path="profile" element={<div className="p-6"><h2 className="text-2xl font-bold">Developer Profile</h2><p className="text-muted-foreground">Update your profile and company verification.</p></div>} />
                <Route path="notifications" element={<div className="p-6"><h2 className="text-2xl font-bold">Notifications</h2><p className="text-muted-foreground">View contract updates and payment alerts.</p></div>} />
                <Route path="messages" element={<div className="p-6"><h2 className="text-2xl font-bold">Messages</h2><p className="text-muted-foreground">Communicate with buyers and tenants.</p></div>} />
                <Route path="*" element={<Navigate to="/dashboard/developer" replace />} />
              </Routes>
            </div>
          </main>
          
          {/* Floating Action Button */}
          <FloatingActionButton onClick={handleAddProperty} label="Add Property" />
        </div>
      </div>
    </SidebarProvider>
  );
};