import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { DashboardHeader } from "@/components/DashboardHeader";
import { Routes, Route, Navigate } from "react-router-dom";
import LogisticsDashboardHome from "@/pages/logistics/LogisticsDashboardHome";
import LogisticsFleetManagement from "@/pages/logistics/LogisticsFleetManagement";
import LogisticsBookings from "@/pages/logistics/LogisticsBookings";
import LogisticsProfile from "@/pages/logistics/LogisticsProfile";
import LogisticsWallet from "@/pages/logistics/LogisticsWallet";
import LogisticsUpgrade from "@/pages/logistics/LogisticsUpgrade";
import LogisticsMessages from "@/pages/logistics/LogisticsMessages";

export const LogisticsDashboardLayout = () => {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <DashboardHeader />
          <main className="flex-1 p-6 overflow-auto">
            <Routes>
              <Route index element={<LogisticsDashboardHome />} />
              <Route path="fleet" element={<LogisticsFleetManagement />} />
              <Route path="bookings" element={<LogisticsBookings />} />
              <Route path="profile" element={<LogisticsProfile />} />
              <Route path="wallet" element={<LogisticsWallet />} />
              <Route path="upgrade" element={<LogisticsUpgrade />} />
              <Route path="messages" element={<LogisticsMessages />} />
              <Route path="*" element={<Navigate to="/dashboard/logistics" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};