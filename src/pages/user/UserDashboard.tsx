import { Routes, Route, Navigate } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { UserDashboardSidebar } from "@/components/UserDashboardSidebar";
import { DashboardHeader } from "@/components/DashboardHeader";
import UserDashboardHome from "./UserDashboardHome";
import UserProperties from "./UserProperties";
import UserRentals from "./UserRentals";
import UserMarketplace from "./UserMarketplace";
import UserUtilities from "./UserUtilities";
import UserLogistics from "./UserLogistics";
import UserInsurance from "./UserInsurance";
import UserLegalServices from "./UserLegalServices";
import UserWallet from "./UserWallet";
import UserProfile from "./UserProfile";
import UserNotifications from "./UserNotifications";
import UserMessages from "./UserMessages";
import UserAppointments from "./UserAppointments";

const UserDashboard = () => {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <UserDashboardSidebar />
        <div className="flex-1 flex flex-col">
          <DashboardHeader />
          <main className="flex-1 p-6 overflow-auto">
            <Routes>
              <Route index element={<UserDashboardHome />} />
              <Route path="home" element={<UserDashboardHome />} />
              <Route path="properties" element={<UserProperties />} />
              <Route path="rentals" element={<UserRentals />} />
              <Route path="marketplace" element={<UserMarketplace />} />
              <Route path="utilities" element={<UserUtilities />} />
              <Route path="logistics" element={<UserLogistics />} />
              <Route path="insurance" element={<UserInsurance />} />
              <Route path="legal" element={<UserLegalServices />} />
              <Route path="wallet" element={<UserWallet />} />
              <Route path="profile" element={<UserProfile />} />
              <Route path="notifications" element={<UserNotifications />} />
              <Route path="messages" element={<UserMessages />} />
              <Route path="appointments" element={<UserAppointments />} />
              <Route path="*" element={<Navigate to="/dashboard/user" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default UserDashboard;