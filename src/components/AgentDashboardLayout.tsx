import { Routes, Route, Navigate } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AgentSidebar } from "./AgentSidebar";
import { useCustomAuth } from "@/hooks/useCustomAuth";
import { useIsMobile } from "@/hooks/use-mobile";
import AgentDashboard from '@/pages/AgentDashboard';
import { CRMDashboard } from '@/components/crm/CRMDashboard';
import PropertyForm from '@/pages/PropertyForm';
import PropertyDetails from '@/pages/PropertyDetails';
import InspectionDetails from '@/pages/InspectionDetails';
import { CobrokingMarketplace } from '@/components/crm/CobrokingMarketplace';
import { ProfileHeader } from "./ProfileHeader";
import { FloatingActionButton } from "./FloatingActionButton";
import { useNavigate } from "react-router-dom";

export const AgentDashboardLayout = () => {
  const { user } = useCustomAuth();
  const isMobile = useIsMobile();
  const navigate = useNavigate();

  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'notifications':
        navigate('/dashboard/agent/notifications');
        break;
      case 'messages':
        navigate('/dashboard/agent/messages');
        break;
      case 'wallet':
        navigate('/dashboard/agent/wallet');
        break;
    }
  };

  const handleAddProperty = () => {
    navigate('/dashboard/agent/add-property');
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-gradient-to-br from-background via-background to-primary/3">
        {/* Agent Sidebar for desktop */}
        {!isMobile && <AgentSidebar />}
        
        <div className="flex-1 flex flex-col">
          {/* Modern App Header */}
          <div className="sticky top-0 z-40">
            <ProfileHeader role="agent" onQuickAction={handleQuickAction} />
          </div>

          {/* Main Content */}
          <main className={`flex-1 overflow-auto ${isMobile ? 'pb-20' : ''}`}>
            <div className="container mx-auto p-4 lg:p-6">
              <Routes>
                <Route index element={<AgentDashboard />} />
                <Route path="dashboard" element={<AgentDashboard />} />
                <Route path="crm" element={<CRMDashboard />} />
                <Route path="co-broking" element={<CobrokingMarketplace />} />
                <Route path="listings" element={<AgentDashboard />} />
                <Route path="add-property" element={<PropertyForm />} />
                <Route path="properties/:id" element={<PropertyDetails />} />
                <Route path="properties/edit/:id" element={<PropertyForm />} />
                <Route path="inspections" element={<div className="p-6"><h2 className="text-2xl font-bold">Inspection Management</h2><p className="text-muted-foreground">Manage your property inspections here.</p></div>} />
                <Route path="inspections/:id" element={<InspectionDetails />} />
                <Route path="payments" element={<div className="p-6"><h2 className="text-2xl font-bold">Payments & Earnings</h2><p className="text-muted-foreground">Track your commissions and transactions.</p></div>} />
                <Route path="analytics" element={<div className="p-6"><h2 className="text-2xl font-bold">Performance Analytics</h2><p className="text-muted-foreground">View your property performance metrics.</p></div>} />
                <Route path="wallet" element={<div className="p-6"><h2 className="text-2xl font-bold">Agent Wallet</h2><p className="text-muted-foreground">Manage your funds and withdrawals.</p></div>} />
                <Route path="profile" element={<div className="p-6"><h2 className="text-2xl font-bold">Agent Profile</h2><p className="text-muted-foreground">Update your profile and verification documents.</p></div>} />
                <Route path="notifications" element={<div className="p-6"><h2 className="text-2xl font-bold">Notifications</h2><p className="text-muted-foreground">View your notifications and alerts.</p></div>} />
                <Route path="messages" element={<div className="p-6"><h2 className="text-2xl font-bold">Messages</h2><p className="text-muted-foreground">Chat with potential buyers and clients.</p></div>} />
                <Route path="*" element={<Navigate to="/dashboard/agent" replace />} />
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