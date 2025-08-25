import { Routes, Route, Navigate } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AgentSidebar } from "./AgentSidebar";
import { useCustomAuth } from "@/hooks/useCustomAuth";
import { useIsMobile } from "@/hooks/use-mobile";
import AgentDashboard from "@/pages/AgentDashboard";
import { KycTierUpgradeWidget } from "./KycTierUpgradeWidget";

export const AgentDashboardLayout = () => {
  const { user } = useCustomAuth();
  const isMobile = useIsMobile();

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        {/* Agent Sidebar for desktop */}
        {!isMobile && <AgentSidebar />}
        
        <div className="flex-1 flex flex-col">
          {/* Agent Header */}
          <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
            <div className="flex h-16 items-center justify-between px-4 lg:px-6">
              <div className="flex items-center space-x-4">
                <div className="flex flex-col">
                  <p className="text-sm font-medium text-foreground">
                    Agent Dashboard
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Manage your properties and grow your business
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <KycTierUpgradeWidget 
                  currentTier="tier_1_basic" 
                  userRole="agent" 
                  userId={user?.id || ''} 
                />
                <div className="hidden sm:flex items-center space-x-1 text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded-full">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                  <span>Agent Active</span>
                </div>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className={`flex-1 overflow-auto ${isMobile ? 'pb-20' : ''}`}>
            <div className="container mx-auto p-4 lg:p-6">
              <Routes>
                <Route index element={<AgentDashboard />} />
                <Route path="dashboard" element={<AgentDashboard />} />
                <Route path="listings" element={<AgentDashboard />} />
                <Route path="inspections" element={<div className="p-6"><h2 className="text-2xl font-bold">Inspection Management</h2><p className="text-muted-foreground">Manage your property inspections here.</p></div>} />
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
        </div>
      </div>
    </SidebarProvider>
  );
};