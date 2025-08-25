import { Routes, Route, Navigate } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { DeveloperSidebar } from "./DeveloperSidebar";
import { useCustomAuth } from "@/hooks/useCustomAuth";
import { useIsMobile } from "@/hooks/use-mobile";
import DeveloperDashboard from "@/pages/DeveloperDashboard";
import { KycTierUpgradeWidget } from "./KycTierUpgradeWidget";

export const DeveloperDashboardLayout = () => {
  const { user } = useCustomAuth();
  const isMobile = useIsMobile();

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        {/* Developer Sidebar for desktop */}
        {!isMobile && <DeveloperSidebar />}
        
        <div className="flex-1 flex flex-col">
          {/* Developer Header */}
          <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
            <div className="flex h-16 items-center justify-between px-4 lg:px-6">
              <div className="flex items-center space-x-4">
                <div className="flex flex-col">
                  <p className="text-sm font-medium text-foreground">
                    Developer Dashboard
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Manage your property financing portfolio
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <KycTierUpgradeWidget 
                  currentTier="tier_1_basic" 
                  userRole="developer" 
                  userId={user?.id || ''} 
                />
                <div className="hidden sm:flex items-center space-x-1 text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded-full">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                  <span>Developer Active</span>
                </div>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className={`flex-1 overflow-auto ${isMobile ? 'pb-20' : ''}`}>
            <div className="container mx-auto p-4 lg:p-6">
              <Routes>
                <Route index element={<DeveloperDashboard />} />
                <Route path="dashboard" element={<DeveloperDashboard />} />
                <Route path="contracts" element={<DeveloperDashboard />} />
                <Route path="properties" element={<div className="p-6"><h2 className="text-2xl font-bold">Property Management</h2><p className="text-muted-foreground">Manage your rent-to-own and pay-to-own properties.</p></div>} />
                <Route path="payments" element={<div className="p-6"><h2 className="text-2xl font-bold">Payment Tracking</h2><p className="text-muted-foreground">Track all contract payments and escrow releases.</p></div>} />
                <Route path="analytics" element={<div className="p-6"><h2 className="text-2xl font-bold">Developer Analytics</h2><p className="text-muted-foreground">View your portfolio performance and insights.</p></div>} />
                <Route path="wallet" element={<div className="p-6"><h2 className="text-2xl font-bold">Developer Wallet</h2><p className="text-muted-foreground">Manage your funds and withdrawals.</p></div>} />
                <Route path="profile" element={<div className="p-6"><h2 className="text-2xl font-bold">Developer Profile</h2><p className="text-muted-foreground">Update your profile and company verification.</p></div>} />
                <Route path="notifications" element={<div className="p-6"><h2 className="text-2xl font-bold">Notifications</h2><p className="text-muted-foreground">View contract updates and payment alerts.</p></div>} />
                <Route path="messages" element={<div className="p-6"><h2 className="text-2xl font-bold">Messages</h2><p className="text-muted-foreground">Communicate with buyers and tenants.</p></div>} />
                <Route path="*" element={<Navigate to="/dashboard/developer" replace />} />
              </Routes>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};