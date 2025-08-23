import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useNotifications } from "@/hooks/useNotifications";
import {
  Home,
  Building2,
  CreditCard,
  Truck,
  Wrench,
  Zap,
  Shield,
  Wallet,
  Calendar,
  MessageSquare,
  User,
  Settings,
  Bell,
  Package,
  Users,
  BarChart3,
  FileText,
  Clock,
  LogOut,
  Plus
} from "lucide-react";

// Role-based navigation items
const getNavigationItems = (role: string | undefined) => {
  const commonItems = [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: Home,
      badge: null
    }
  ];

  switch (role) {
    case 'end_user':
      return [
        ...commonItems,
        {
          title: "Property Marketplace",
          url: "/marketplace",
          icon: Building2,
          badge: null
        },
        {
          title: "Rent & Payments",
          url: "/payments",
          icon: CreditCard,
          badge: null
        },
        {
          title: "Logistics & Movers",
          url: "/movers",
          icon: Truck,
          badge: null
        },
        {
          title: "Utilities & Bills",
          url: "/utilities",
          icon: Zap,
          badge: null
        },
        {
          title: "Insurance & Security",
          url: "/insurance",
          icon: Shield,
          badge: null
        },
        {
          title: "Wallet",
          url: "/wallet",
          icon: Wallet,
          badge: null
        }
      ];

    case 'agent':
      return [
        ...commonItems,
        {
          title: "My Properties",
          url: "/dashboard/agent/listings",
          icon: Building2,
          badge: null
        },
        {
          title: "➕ Add Property",
          url: "/dashboard/properties/new",
          icon: Plus,
          badge: null
        },
        {
          title: "Leads & Inquiries",
          url: "/dashboard/agent/leads",
          icon: Users,
          badge: "5"
        },
        {
          title: "Subscriptions",
          url: "/subscriptions",
          icon: Calendar,
          badge: null
        },
        {
          title: "Payments & Earnings",
          url: "/payments",
          icon: CreditCard,
          badge: null
        },
        {
          title: "Analytics",
          url: "/agent/analytics",
          icon: BarChart3,
          badge: null
        },
        {
          title: "Inspections", 
          url: "/dashboard/inspections",
          icon: Calendar,
          badge: null
        }
      ];

    case 'vendor':
      return [
        ...commonItems,
        {
          title: "Products & Services",
          url: "/dashboard/vendor/products",
          icon: Package,
          badge: null
        },
        {
          title: "Orders",
          url: "/dashboard/vendor/orders",
          icon: FileText,
          badge: "3"
        },
        {
          title: "Earnings",
          url: "/vendor/earnings",
          icon: CreditCard,
          badge: null
        },
        {
          title: "Subscriptions",
          url: "/subscriptions",
          icon: Calendar,
          badge: null
        }
      ];

    case 'logistics_provider':
      return [
        ...commonItems,
        {
          title: "Fleet Management",
          url: "/logistics/fleet",
          icon: Truck,
          badge: null
        },
        {
          title: "Active Bookings",
          url: "/logistics/bookings",
          icon: Clock,
          badge: "7"
        },
        {
          title: "Payments",
          url: "/payments",
          icon: CreditCard,
          badge: null
        },
        {
          title: "Subscriptions",
          url: "/subscriptions",
          icon: Calendar,
          badge: null
        }
      ];

    case 'admin':
      return [
        ...commonItems,
        {
          title: "User Management",
          url: "/admin/users",
          icon: Users,
          badge: null
        },
        {
          title: "Properties",
          url: "/admin/properties",
          icon: Building2,
          badge: null
        },
        {
          title: "Vendors & Agents",
          url: "/admin/vendors",
          icon: Package,
          badge: null
        },
        {
          title: "Payments & Disputes",
          url: "/admin/payments",
          icon: CreditCard,
          badge: "12"
        },
        {
          title: "Analytics",
          url: "/admin/analytics",
          icon: BarChart3,
          badge: null
        },
        {
          title: "Settings",
          url: "/admin/settings",
          icon: Settings,
          badge: null
        }
      ];

    default:
      return [
        ...commonItems,
        {
          title: "Property Marketplace",
          url: "/marketplace",
          icon: Building2,
          badge: null
        },
        {
          title: "Payments",
          url: "/payments",
          icon: CreditCard,
          badge: null
        },
        {
          title: "Services",
          url: "/services",
          icon: Wrench,
          badge: null
        }
      ];
  }
};

const getBottomItems = (unreadCount: number) => [
  {
    title: "Messages",
    url: "/dashboard/messages",
    icon: MessageSquare,
    badge: unreadCount > 0 ? unreadCount.toString() : null
  },
  {
    title: "Profile",
    url: "/profile",
    icon: User,
    badge: null
  },
  {
    title: "Notifications",
    url: "/notifications",
    icon: Bell,
    badge: null
  },
  {
    title: "Logout",
    url: "/logout",
    icon: LogOut,
    badge: null
  }
];

export function AppSidebar() {
  const { open } = useSidebar();
  const location = useLocation();
  const currentPath = location.pathname;
  const { profile } = useAuth();
  const { unreadCount } = useNotifications();

  const navigationItems = getNavigationItems(profile?.role);
  const bottomItems = getBottomItems(unreadCount);

  const isActive = (path: string) => {
    if (path === "/dashboard" && currentPath === "/") return true;
    return currentPath === path || currentPath.startsWith(path + "/");
  };

  const getNavCls = ({ isActive }: { isActive: boolean }) =>
    `flex items-center w-full ${
      isActive 
        ? "bg-primary/10 text-primary font-medium border-r-2 border-primary" 
        : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
    }`;

  return (
    <Sidebar
      className="border-r bg-background"
      collapsible="icon"
    >
      <SidebarContent className="flex flex-col h-full">
        {/* Logo Section */}
        <div className="p-4 border-b">
          {open ? (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Home className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h2 className="font-bold text-lg text-primary">eHomes</h2>
                <p className="text-xs text-muted-foreground">Real Estate Super App</p>
              </div>
            </div>
          ) : (
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center mx-auto">
              <Home className="w-5 h-5 text-primary-foreground" />
            </div>
          )}
        </div>

        {/* Main Navigation */}
        <SidebarGroup className="flex-1">
          <SidebarGroupLabel className={!open ? "sr-only" : ""}>
            Main Menu
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigationItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild className="h-12">
                    <NavLink 
                      to={item.url} 
                      className={getNavCls({ isActive: isActive(item.url) })}
                    >
                      <item.icon className="h-5 w-5 min-w-[20px]" />
                      {open && (
                        <>
                          <span className="ml-3 flex-1">{item.title}</span>
                          {item.badge && (
                            <Badge variant="secondary" className="ml-2 h-5 text-xs">
                              {item.badge}
                            </Badge>
                          )}
                        </>
                      )}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Bottom Navigation */}
        <SidebarGroup className="border-t">
          <SidebarGroupContent>
            <SidebarMenu>
              {bottomItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild className="h-12">
                    <NavLink 
                      to={item.url} 
                      className={getNavCls({ isActive: isActive(item.url) })}
                    >
                      <item.icon className="h-5 w-5 min-w-[20px]" />
                      {open && (
                        <>
                          <span className="ml-3 flex-1">{item.title}</span>
                          {item.badge && (
                            <Badge variant="destructive" className="ml-2 h-5 text-xs">
                              {item.badge}
                            </Badge>
                          )}
                        </>
                      )}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Collapse trigger at bottom */}
        <div className="p-2 border-t">
          <SidebarTrigger className="w-full justify-center" />
        </div>
      </SidebarContent>
    </Sidebar>
  );
}