import { useState, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { ModernSidebar } from "./ModernSidebar";
import { BottomNavigation } from "./BottomNavigation";
import { FloatingActionButton } from "./FloatingActionButton";
import { useCustomAuth } from "@/hooks/useCustomAuth";
import { useIsMobile } from "@/hooks/use-mobile";
import { AnimatedPageTransition } from "./AnimatedPageTransition";
import { Logo } from "@/components/Logo";
import ModernUserDashboardHome from "@/pages/user/ModernUserDashboardHome";
import UserProperties from "@/pages/user/UserProperties";
import UserPropertiesByType from "@/pages/user/UserPropertiesByType";
import UserRentals from "@/pages/user/UserRentals";
import UserMarketplace from "@/pages/user/UserMarketplace";
import UserUtilities from "@/pages/user/UserUtilities";
import UserLogistics from "@/pages/user/UserLogistics";
import UserInsurance from "@/pages/user/UserInsurance";
import UserLegalServices from "@/pages/user/UserLegalServices";
import UserLegalHistory from "@/pages/user/UserLegalHistory";
import { ModernLegalServicesHub } from "@/components/ModernLegalServicesHub";
import UserWallet from "@/pages/user/UserWallet";
import UserProfile from "@/pages/user/UserProfile";
import UserNotifications from "@/pages/user/UserNotifications";
import UserMessages from "@/pages/user/UserMessages";
import UserAppointments from "@/pages/user/UserAppointments";

export const ModernDashboardLayout = () => {
  const { user } = useCustomAuth();
  const isMobile = useIsMobile();
  const [greeting, setGreeting] = useState("");

  useEffect(() => {
    const getGreeting = () => {
      const hour = new Date().getHours();
      if (hour < 12) return "Good morning";
      if (hour < 17) return "Good afternoon";
      return "Good evening";
    };

    const getEmoji = () => {
      const hour = new Date().getHours();
      if (hour < 12) return "🌅";
      if (hour < 17) return "☀️";
      return "🌙";
    };

    const userName = user?.email?.split('@')[0] || 'there';
    setGreeting(`${getGreeting()}, ${userName} ${getEmoji()}`);
  }, [user]);

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-gradient-to-br from-background to-emerald-50/30">
        {/* Sidebar for both desktop and mobile */}
        <ModernSidebar />
        
        <div className="flex-1 flex flex-col">
          {/* Dynamic Header */}
          <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
            <div className="flex h-16 items-center justify-between px-4 lg:px-6">
              <div className="flex items-center space-x-4">
                <SidebarTrigger className="h-10 w-10 hover:bg-primary/10 transition-all" />
                <Logo size="sm" showText={false} className="mr-2" />
                <div className="flex flex-col">
                  <p className="text-sm font-medium text-foreground">
                    {greeting}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Ready to explore your properties?
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <div className="hidden sm:flex items-center space-x-1 text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded-full">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                  <span>Online</span>
                </div>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className={`flex-1 overflow-auto ${isMobile ? 'pb-20' : ''}`}>
            <div className="container mx-auto p-4 lg:p-6">
              <AnimatedPageTransition>
                <Routes>
                  <Route index element={<ModernUserDashboardHome />} />
                  <Route path="home" element={<ModernUserDashboardHome />} />
                  <Route path="properties" element={<UserProperties />} />
                  <Route path="properties/:type" element={<UserPropertiesByType />} />
                  <Route path="rentals" element={<UserRentals />} />
                  <Route path="marketplace" element={<UserMarketplace />} />
                  <Route path="utilities" element={<UserUtilities />} />
                  <Route path="logistics" element={<UserLogistics />} />
                  <Route path="insurance" element={<UserInsurance />} />
                  <Route path="legal" element={<UserLegalServices />} />
                  <Route path="legal/request" element={<ModernLegalServicesHub />} />
                  <Route path="legal/history" element={<UserLegalHistory />} />
                  <Route path="wallet" element={<UserWallet />} />
                  <Route path="profile" element={<UserProfile />} />
                  <Route path="notifications" element={<UserNotifications />} />
                  <Route path="messages" element={<UserMessages />} />
                  <Route path="appointments" element={<UserAppointments />} />
                  <Route path="*" element={<Navigate to="/dashboard/user" replace />} />
                </Routes>
              </AnimatedPageTransition>
            </div>
          </main>
        </div>

      </div>
    </SidebarProvider>
  );
};