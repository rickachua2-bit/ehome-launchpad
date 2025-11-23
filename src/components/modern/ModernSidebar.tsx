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
      <SidebarHeader className="border-b border-border/50 bg-gradient-to-r from-primary/5 to-primary/10 backdrop-blur-sm">
        <div className="flex items-center justify-between p-6">
          {!collapsed && (
            <div className="flex items-center space-x-3 min-w-0 flex-1">
              <div className="w-12 h-12 bg-gradient-to-br from-primary via-primary/90 to-primary/70 rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20 transition-transform hover:scale-105">
                <span className="text-primary-foreground font-bold text-base">eH</span>
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-xl font-bold text-foreground truncate">
                  eHomes
                </h2>
                <p className="text-sm text-muted-foreground truncate">Super App Dashboard</p>
              </div>
            </div>
          )}
          <SidebarTrigger className={`transition-transform hover:scale-110 ${!collapsed ? 'ml-2' : 'mx-auto'}`} />
        </div>
      </SidebarHeader>

      <SidebarContent className="p-4">
        {/* Main Menu */}
        <div className="space-y-2">
          {!collapsed && (
            <p className="text-xs font-semibold text-muted-foreground/80 px-4 mb-3 uppercase tracking-wider">
              Main Menu
            </p>
          )}
          <SidebarMenu className="space-y-1">
            {menuItems.map((item) => (
              <SidebarMenuItem key={item.path}>
                <SidebarMenuButton
                  onClick={() => handleNavigate(item.path)}
                  isActive={isActive(item.path)}
                  className={`
                    group relative h-14 rounded-xl transition-all duration-300 overflow-hidden
                    ${isActive(item.path) 
                      ? 'bg-gradient-to-r from-primary/20 via-primary/15 to-primary/10 text-primary font-semibold shadow-md border border-primary/30' 
                      : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground hover:shadow-sm hover:scale-[1.02]'
                    }
                  `}
                  onMouseEnter={() => setHoveredItem(item.path)}
                  onMouseLeave={() => setHoveredItem(null)}
                >
                  <div className="flex items-center w-full gap-3">
                    {/* Icon Container */}
                    <div className={`
                      p-2.5 rounded-xl transition-all duration-300 shrink-0
                      ${isActive(item.path) 
                        ? 'bg-primary/15 shadow-sm' 
                        : 'group-hover:bg-primary/10'
                      }
                      ${collapsed ? 'mx-auto' : ''}
                    `}>
                      <item.icon className={`h-5 w-5 ${isActive(item.path) ? 'text-primary' : ''}`} />
                    </div>
                    
                    {!collapsed && (
                      <div className="flex-1 min-w-0 pr-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-sm truncate leading-tight mb-0.5">
                              {item.label}
                            </p>
                            <p className={`text-xs truncate leading-tight ${
                              isActive(item.path) ? 'text-primary/70' : 'text-muted-foreground'
                            }`}>
                              {item.description}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {item.badge && (
                              <Badge 
                                variant={item.badge === 'New' ? 'default' : 'secondary'} 
                                className="text-[10px] h-5 px-2 font-medium animate-scale-in"
                              >
                                {item.badge}
                              </Badge>
                            )}
                            {hoveredItem === item.path && !isActive(item.path) && (
                              <ChevronRight className="h-4 w-4 animate-slide-in-right transition-transform" />
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {/* Active Indicator */}
                    {isActive(item.path) && (
                      <div className="absolute inset-y-0 left-0 w-1 bg-primary rounded-r-full animate-scale-in" />
                    )}
                  </div>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </div>

        {/* Secondary Menu */}
        <div className="mt-8 pt-6 border-t border-border/50">
          {!collapsed && (
            <p className="text-xs font-semibold text-muted-foreground/80 px-4 mb-3 uppercase tracking-wider">
              Communication
            </p>
          )}
          <SidebarMenu className="space-y-1">
            {secondaryItems.map((item) => {
              const badgeCount = getBadgeCount(item.path);
              const isLogout = (item as any).isAction && item.path === "/logout";
              
              return (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton
                    onClick={() => handleNavigate(item.path, (item as any).isAction)}
                    isActive={isActive(item.path)}
                    className={`
                      group relative h-12 rounded-xl transition-all duration-300 overflow-hidden
                      ${isLogout
                        ? 'text-destructive hover:bg-destructive/10 hover:text-destructive font-medium hover:scale-[1.02]'
                        : isActive(item.path) 
                          ? 'bg-gradient-to-r from-primary/20 via-primary/15 to-primary/10 text-primary font-semibold shadow-md border border-primary/30' 
                          : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground hover:shadow-sm hover:scale-[1.02]'
                      }
                    `}
                  >
                    <div className="flex items-center w-full gap-3">
                      {/* Icon Container */}
                      <div className={`
                        p-2.5 rounded-xl transition-all duration-300 shrink-0
                        ${isLogout
                          ? 'group-hover:bg-destructive/10'
                          : isActive(item.path) 
                            ? 'bg-primary/15 shadow-sm' 
                            : 'group-hover:bg-primary/10'
                        }
                        ${collapsed ? 'mx-auto' : ''}
                      `}>
                        <item.icon className={`h-5 w-5 ${
                          isActive(item.path) ? 'text-primary' : isLogout ? 'text-destructive' : ''
                        }`} />
                      </div>
                      
                      {!collapsed && (
                        <div className="flex items-center justify-between w-full gap-2 min-w-0 pr-2">
                          <span className="font-semibold text-sm truncate flex-1">
                            {item.label}
                          </span>
                          {badgeCount && (
                            <Badge 
                              variant="destructive" 
                              className="text-xs h-6 min-w-[24px] px-2 font-semibold shadow-md animate-scale-in shrink-0"
                            >
                              {badgeCount}
                            </Badge>
                          )}
                        </div>
                      )}
                      
                      {/* Active Indicator */}
                      {isActive(item.path) && !isLogout && (
                        <div className="absolute inset-y-0 left-0 w-1 bg-primary rounded-r-full animate-scale-in" />
                      )}
                    </div>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </div>
      </SidebarContent>
    </Sidebar>
  );
};