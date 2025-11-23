import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { 
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
  useSidebar
} from "@/components/ui/sidebar";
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
  Calendar,
  ChevronRight,
  LogOut
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useNotifications } from "@/hooks/useNotifications";
import { useChat } from "@/hooks/useChat";
import { useCustomAuth } from "@/hooks/useCustomAuth";

const menuItems = [
  { 
    icon: Home, 
    label: "Dashboard", 
    path: "/dashboard/user",
    description: "Home overview"
  },
  { 
    icon: Building2, 
    label: "Properties", 
    path: "/dashboard/user/properties",
    description: "Browse & manage"
  },
  { 
    icon: FileText, 
    label: "Rentals", 
    path: "/dashboard/user/rentals",
    description: "Active contracts"
  },
  { 
    icon: ShoppingCart, 
    label: "Marketplace", 
    path: "/dashboard/user/marketplace",
    description: "Shop furniture"
  },
  { 
    icon: Zap, 
    label: "Utilities", 
    path: "/dashboard/user/utilities",
    description: "Bills & airtime"
  },
  { 
    icon: Truck, 
    label: "Logistics", 
    path: "/dashboard/user/logistics",
    description: "Moving services"
  },
  { 
    icon: Shield, 
    label: "Insurance", 
    path: "/dashboard/user/insurance",
    description: "Coverage plans"
  },
  { 
    icon: Scale, 
    label: "Legal", 
    path: "/dashboard/user/legal",
    description: "Document services",
    badge: "New"
  },
  { 
    icon: Wallet, 
    label: "Wallet", 
    path: "/dashboard/user/wallet",
    description: "Funds & payments"
  },
  { 
    icon: User, 
    label: "Profile", 
    path: "/dashboard/user/profile",
    description: "Account settings"
  },
];

const secondaryItems = [
  { 
    icon: Bell, 
    label: "Notifications", 
    path: "/dashboard/user/notifications"
  },
  { 
    icon: MessageSquare, 
    label: "Messages", 
    path: "/dashboard/user/messages"
  },
  { 
    icon: Calendar, 
    label: "Appointments", 
    path: "/dashboard/user/appointments"
  },
  { 
    icon: LogOut, 
    label: "Sign Out", 
    path: "/logout",
    isAction: true
  },
];

export const ModernSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { state, isMobile, setOpenMobile } = useSidebar();
  const collapsed = state === "collapsed";
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [unreadMessagesCount, setUnreadMessagesCount] = useState<number>(0);
  
  // Get real notification and message counts
  const { unreadCount: notificationCount } = useNotifications();
  const { getTotalUnreadCount } = useChat();
  const { signOut } = useCustomAuth();

  // Update unread messages count
  useEffect(() => {
    const updateUnreadMessages = async () => {
      const count = await getTotalUnreadCount();
      setUnreadMessagesCount(count);
    };
    updateUnreadMessages();
  }, [getTotalUnreadCount]);

  const isActive = (path: string) => location.pathname === path;

  const getBadgeCount = (path: string) => {
    if (path === "/dashboard/user/notifications") {
      return notificationCount > 0 ? notificationCount.toString() : undefined;
    }
    if (path === "/dashboard/user/messages") {
      return unreadMessagesCount > 0 ? unreadMessagesCount.toString() : undefined;
    }
    return undefined;
  };

  // Close sidebar on mobile when clicking a link
  const handleNavigate = async (path: string, isAction?: boolean) => {
    if (isAction && path === "/logout") {
      await signOut();
      navigate("/");
    } else {
      navigate(path);
    }
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <Sidebar className="w-72 transition-all duration-300 ease-in-out border-r-0 shadow-lg" collapsible="icon">
      <SidebarHeader className="border-b border-border/50 bg-gradient-to-r from-emerald-500/5 to-emerald-600/5">
        <div className="flex items-center justify-between p-4">
          {!collapsed && (
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">eH</span>
              </div>
              <div>
                <h2 className="text-lg font-bold bg-gradient-to-r from-emerald-600 to-emerald-700 bg-clip-text text-transparent">
                  eHomes
                </h2>
                <p className="text-xs text-muted-foreground">Super App</p>
              </div>
            </div>
          )}
          <SidebarTrigger className="ml-auto" />
        </div>
      </SidebarHeader>

      <SidebarContent className="p-2">
        {/* Main Menu */}
        <div className="space-y-1">
          <SidebarMenu>
            {menuItems.map((item) => (
              <SidebarMenuItem key={item.path}>
                <SidebarMenuButton
                  onClick={() => handleNavigate(item.path)}
                  isActive={isActive(item.path)}
                  className={`
                    group relative h-12 rounded-xl transition-all duration-200
                    ${isActive(item.path) 
                      ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-500/25' 
                      : 'hover:bg-emerald-50 hover:scale-105'
                    }
                  `}
                  onMouseEnter={() => setHoveredItem(item.path)}
                  onMouseLeave={() => setHoveredItem(null)}
                >
                  <div className="flex items-center w-full">
                    <item.icon className={`h-5 w-5 ${collapsed ? 'mx-auto' : 'mr-3'}`} />
                    
                    {!collapsed && (
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium truncate">{item.label}</p>
                            <p className={`text-xs truncate ${
                              isActive(item.path) ? 'text-emerald-100' : 'text-muted-foreground'
                            }`}>
                              {item.description}
                            </p>
                          </div>
                          <div className="flex items-center space-x-2">
                            {item.badge && (
                              <Badge variant={item.badge === 'New' ? 'default' : 'secondary'} className="text-xs">
                                {item.badge}
                              </Badge>
                            )}
                            {hoveredItem === item.path && (
                              <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </div>

        {/* Secondary Menu */}
        <div className="mt-8 pt-4 border-t border-border/50">
          {!collapsed && (
            <p className="text-xs font-medium text-muted-foreground mb-2 px-3">
              COMMUNICATION
            </p>
          )}
          <SidebarMenu>
            {secondaryItems.map((item) => (
              <SidebarMenuItem key={item.path}>
                <SidebarMenuButton
                  onClick={() => handleNavigate(item.path, (item as any).isAction)}
                  isActive={isActive(item.path)}
                  className={`
                    h-10 rounded-lg transition-all duration-200
                    ${isActive(item.path) 
                      ? 'bg-emerald-100 text-emerald-700' 
                      : 'hover:bg-muted/50'
                    }
                  `}
                >
                  <div className="flex items-center w-full">
                    <item.icon className={`h-4 w-4 ${collapsed ? 'mx-auto' : 'mr-3'}`} />
                    {!collapsed && (
                      <div className="flex items-center justify-between w-full">
                        <span className="font-medium">{item.label}</span>
                        {getBadgeCount(item.path) && (
                          <Badge variant="destructive" className="text-xs ml-auto">
                            {getBadgeCount(item.path)}
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </div>
      </SidebarContent>
    </Sidebar>
  );
};