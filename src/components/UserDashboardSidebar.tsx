import { Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "@/components/ui/sidebar";
import { useLocation, useNavigate } from "react-router-dom";
import { 
  Home, 
  Building2, 
  FileText, 
  ShoppingCart, 
  Zap, 
  Truck, 
  Shield, 
  Scale, 
  Wallet, 
  User, 
  Bell, 
  MessageSquare, 
  Calendar
} from "lucide-react";

const menuItems = [
  { icon: Home, label: "Dashboard", path: "/dashboard/user" },
  { icon: Building2, label: "Properties", path: "/dashboard/user/properties" },
  { icon: FileText, label: "Rentals & Purchases", path: "/dashboard/user/rentals" },
  { icon: ShoppingCart, label: "Marketplace", path: "/dashboard/user/marketplace" },
  { icon: Zap, label: "Utilities & Bills", path: "/dashboard/user/utilities" },
  { icon: Truck, label: "Logistics & Services", path: "/dashboard/user/logistics" },
  { icon: Shield, label: "Insurance & Security", path: "/dashboard/user/insurance" },
  { icon: Scale, label: "Legal Services", path: "/dashboard/user/legal" },
  { icon: Wallet, label: "Wallet & Transactions", path: "/dashboard/user/wallet" },
  { icon: User, label: "Profile & Security", path: "/dashboard/user/profile" },
  { icon: Bell, label: "Notifications", path: "/dashboard/user/notifications" },
  { icon: MessageSquare, label: "Messages", path: "/dashboard/user/messages" },
  { icon: Calendar, label: "Appointments", path: "/dashboard/user/appointments" },
];

export const UserDashboardSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <Sidebar>
      <SidebarHeader>
        <h2 className="text-lg font-semibold text-primary">eHomes Dashboard</h2>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.path}>
              <SidebarMenuButton
                onClick={() => navigate(item.path)}
                isActive={location.pathname === item.path}
                className="w-full justify-start"
              >
                <item.icon className="mr-3 h-4 w-4" />
                {item.label}
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
};