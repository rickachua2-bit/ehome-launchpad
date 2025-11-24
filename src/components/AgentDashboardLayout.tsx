import { Routes, Route, Navigate } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AgentSidebar } from "./AgentSidebar";
import { useCustomAuth } from "@/hooks/useCustomAuth";
import { useIsMobile } from "@/hooks/use-mobile";
import AgentDashboard from '@/pages/AgentDashboard';
import { CRMDashboard } from '@/components/crm/CRMDashboard';
import PropertyForm from '@/pages/PropertyForm';
import PropertyDetails from '@/pages/PropertyDetails';
import AgentAnalytics from '@/pages/AgentAnalytics';
import AgentInspections from '@/pages/AgentInspections';
import AgentPayments from '@/pages/AgentPayments';
import { AgentWallet } from '@/pages/AgentWallet';
import { AgentMessages } from '@/pages/AgentMessages';
import InspectionDetails from '@/pages/InspectionDetails';
import { CobrokingMarketplace } from '@/components/crm/CobrokingMarketplace';
import { ProfileHeader } from "./ProfileHeader";
import { FloatingActionButton } from "./FloatingActionButton";
import { FloatingAIAssistant } from "./FloatingAIAssistant";
import { useNavigate } from "react-router-dom";
import UserAgentProfile from '@/pages/user/AgentProfile';
import AIAssistant from '@/pages/AIAssistant';
import { AddonMarketplace } from '@/components/addons/AddonMarketplace';
import { EnhancedAddonMarketplace } from '@/components/addons/EnhancedAddonMarketplace';
import Manage360Tours from '@/pages/Manage360Tours';
import Create360Tour from '@/pages/Create360Tour';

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
        {/* Agent Sidebar for both desktop and mobile */}
        <AgentSidebar />
        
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
                <Route path="inspections" element={<AgentInspections />} />
                <Route path="inspections/:id" element={<InspectionDetails />} />
                <Route path="payments" element={<AgentPayments />} />
                <Route path="analytics" element={<AgentAnalytics />} />
                <Route path="wallet" element={<AgentWallet />} />
                <Route path="profile" element={<UserAgentProfile />} />
                <Route path="ai-assistant" element={<AIAssistant />} />
                <Route path="addons" element={<EnhancedAddonMarketplace userType="agent" />} />
                <Route path="addons/360-tours" element={<Manage360Tours />} />
                <Route path="addons/360-tours/create/:propertyId?" element={<Create360Tour />} />
                <Route path="notifications" element={<div className="p-6"><h2 className="text-2xl font-bold">Notifications</h2><p className="text-muted-foreground">View your notifications and alerts.</p></div>} />
                <Route path="messages" element={<AgentMessages />} />
                <Route path="*" element={<Navigate to="/dashboard/agent" replace />} />
              </Routes>
            </div>
          </main>
          
          {/* Floating Action Buttons */}
          <FloatingActionButton onClick={handleAddProperty} label="Add Property" />
          <FloatingAIAssistant />
        </div>
      </div>
    </SidebarProvider>
  );
};