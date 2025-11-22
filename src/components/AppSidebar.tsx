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
import { useCustomAuth } from "@/hooks/useCustomAuth";
import { useAuthWithOTP } from "@/hooks/useAuthWithOTP";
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
  Plus,
  Crown,
  UserCheck,
  Building,
  DollarSign,
  RefreshCw,
  AlertTriangle,
  Headphones,
  Plug,
  Gift,
  TrendingUp,
  Eye,
  FileSearch,
  ChevronDown,
  ChevronRight,
  Monitor,
  MapPin,
  Receipt,
  Star,
  Handshake,
  Target,
  Scale,
  Copy,
  Mail
} from "lucide-react";

// Super Admin navigation groups
const getSuperAdminNavigation = () => [
  {
    title: "Dashboard",
    url: "/admin",
    icon: Monitor,
    badge: null
  },
  {
    title: "User & Role Management",
    url: "/admin/users",
    icon: Users,
    badge: null,
    subItems: [
      { title: "Users (Renters/Buyers)", url: "/admin/users", icon: User },
      { title: "Agents & Developers", url: "/admin/agents", icon: UserCheck },
      { title: "Service Providers", url: "/admin/providers", icon: Wrench },
      { title: "Logistics Partners", url: "/admin/logistics", icon: Truck },
      { title: "Admin Roles", url: "/admin/roles", icon: Crown }
    ]
  },
  {
    title: "Property Management",
    url: "/admin/properties",
    icon: Building2,
    badge: null,
    subItems: [
      { title: "All Properties", url: "/admin/properties", icon: Building },
      { title: "Rent Properties", url: "/admin/properties/rent", icon: Building2 },
      { title: "Sale Properties", url: "/admin/properties/sale", icon: Building },
      { title: "Rent-to-Own", url: "/admin/properties/rent-to-own", icon: RefreshCw },
      { title: "Pay-to-Own", url: "/admin/properties/pay-to-own", icon: DollarSign },
      { title: "Service Apartments", url: "/admin/properties/service", icon: Building2 },
      { title: "Pending Approvals", url: "/admin/properties/pending", icon: Clock },
      { title: "Status Management", url: "/admin/properties/status", icon: Eye },
      { title: "Flagged Listings", url: "/admin/properties/flagged", icon: AlertTriangle },
      { title: "Duplicate Detection", url: "/admin/properties/duplicates", icon: Copy }
    ]
  },
  {
    title: "Payments & Finance",
    url: "/admin/payments",
    icon: CreditCard,
    badge: "12",
    subItems: [
      { title: "Escrow Management", url: "/admin/escrow", icon: Shield },
      { title: "Wallets & Transactions", url: "/admin/wallets", icon: Wallet },
      { title: "Commissions & Fees", url: "/admin/commissions", icon: DollarSign },
      { title: "Refund Requests", url: "/admin/refunds", icon: RefreshCw },
      { title: "Financial Reports", url: "/admin/reports/finance", icon: FileText }
    ]
  },
  {
    title: "Subscriptions & Plans",
    url: "/admin/subscriptions",
    icon: Calendar,
    badge: null,
    subItems: [
      { title: "Agent Subscriptions", url: "/admin/subscriptions/agents", icon: UserCheck },
      { title: "Developer Subscriptions", url: "/admin/subscriptions/developers", icon: Building },
      { title: "Pricing Plans", url: "/admin/pricing", icon: DollarSign },
      { title: "Active Subscriptions", url: "/admin/subscriptions/active", icon: Calendar },
      { title: "Expired Subscriptions", url: "/admin/subscriptions/expired", icon: Clock }
    ]
  },
  {
    title: "Disputes & Support",
    url: "/admin/disputes",
    icon: Headphones,
    badge: "8",
    subItems: [
      { title: "Complaints & Tickets", url: "/admin/support/tickets", icon: MessageSquare },
      { title: "Dispute Resolution", url: "/admin/disputes", icon: AlertTriangle },
      { title: "Escalated Cases", url: "/admin/disputes/escalated", icon: TrendingUp },
      { title: "Support Admin Oversight", url: "/admin/support/oversight", icon: Eye }
    ]
  },
  {
    title: "Services & Integrations",
    url: "/admin/services",
    icon: Plug,
    badge: null,
    subItems: [
      { title: "Utilities & Bills", url: "/admin/services/utilities", icon: Zap },
      { title: "Insurance & Security", url: "/admin/services/insurance", icon: Shield },
      { title: "Home Services", url: "/admin/services/home", icon: Wrench },
      { title: "Logistics Providers", url: "/admin/services/logistics", icon: Truck },
      { title: "Legal Services", url: "/admin/services/legal", icon: Scale }
    ]
  },
  {
    title: "Loyalty, Rewards & Affiliates",
    url: "/admin/loyalty",
    icon: Gift,
    badge: null,
    subItems: [
      { title: "Loyalty Points", url: "/admin/loyalty/points", icon: Star },
      { title: "Cashback Rules", url: "/admin/loyalty/cashback", icon: DollarSign },
      { title: "Referral Program", url: "/admin/referrals", icon: Users },
      { title: "Affiliate Program", url: "/admin/affiliates", icon: Handshake }
    ]
  },
  {
    title: "Reports & Analytics",
    url: "/admin/analytics",
    icon: BarChart3,
    badge: null,
    subItems: [
      { title: "Revenue Reports", url: "/admin/reports/revenue", icon: TrendingUp },
      { title: "User Growth Trends", url: "/admin/analytics/users", icon: Users },
      { title: "Agent/Developer Performance", url: "/admin/analytics/performance", icon: Target },
      { title: "Property Demand Heatmaps", url: "/admin/analytics/heatmaps", icon: MapPin }
    ]
  },
    {
      title: "Settings",
      url: "/admin/settings",
      icon: Settings,
      badge: null,
      subItems: [
        { title: "General App Settings", url: "/admin/settings/general", icon: Settings },
        { title: "Security Settings", url: "/admin/settings/security", icon: Shield },
        { title: "Email Settings", url: "/admin/email-settings", icon: Mail },
        { title: "Commission & Penalty Rules", url: "/admin/commissions", icon: Receipt },
        { title: "Notifications", url: "/admin/settings/notifications", icon: Bell }
      ]
    },
  {
    title: "Audit & Logs",
    url: "/admin/audit",
    icon: FileSearch,
    badge: null,
    subItems: [
      { title: "Admin Audit Trail", url: "/admin/audit/trail", icon: FileSearch },
      { title: "Activity Logs", url: "/admin/audit/activity", icon: Eye },
      { title: "Compliance Reports", url: "/admin/audit/compliance", icon: FileText }
    ]
  }
];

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
    case 'super_admin':
      return getSuperAdminNavigation();
    
    case 'admin':
      return getSuperAdminNavigation(); // Use same comprehensive navigation for admin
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
          url: "/vendor/products",
          icon: Package,
          badge: null
        },
        {
          title: "Orders",
          url: "/vendor/orders",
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
          badge: null,
          subItems: [
            { title: "Home Services", url: "/services", icon: Wrench },
            { title: "Utilities", url: "/utilities", icon: Zap },
            { title: "Insurance & Security", url: "/insurance", icon: Shield },
            { title: "Logistics", url: "/logistics", icon: Truck },
            { title: "Legal Services", url: "/legal-services", icon: Scale }
          ]
        }
      ];
  }
};

const getBottomItems = (unreadCount: number, isAdminContext: boolean) => [
  {
    title: "Messages",
    url: isAdminContext ? "/admin/messages" : "/dashboard/messages",
    icon: MessageSquare,
    badge: unreadCount > 0 ? unreadCount.toString() : null
  },
  {
    title: "Profile",
    url: isAdminContext ? "/admin/profile" : "/profile",
    icon: User,
    badge: null
  },
  {
    title: "Notifications",
    url: isAdminContext ? "/admin/notifications" : "/notifications",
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
  const [collapsedGroups, setCollapsedGroups] = useState<{ [key: string]: boolean }>({});
  const location = useLocation();
  const currentPath = location.pathname;
  const { user: customUser } = useCustomAuth();
  const { user: otpUser, userRole } = useAuthWithOTP();
  const { unreadCount } = useNotifications();

  const isAdminRoute = currentPath.startsWith("/admin");
  const effectiveRole = isAdminRoute ? userRole ?? customUser?.role : customUser?.role;

  const navigationItems = getNavigationItems(effectiveRole);
  const bottomItems = getBottomItems(unreadCount, isAdminRoute);

  const isActive = (path: string) => {
    if (path === "/dashboard" && currentPath === "/") return true;
    return currentPath === path || currentPath.startsWith(path + "/");
  };

  const toggleGroup = (title: string) => {
    setCollapsedGroups(prev => ({
      ...prev,
      [title]: !prev[title]
    }));
  };

  const hasActiveSubItem = (subItems: any[] = []) => {
    return subItems.some(subItem => isActive(subItem.url));
  };

  const getSuperAdminNavCls = ({ isActive, hasSubItems }: { isActive: boolean; hasSubItems?: boolean }) =>
    `flex items-center w-full h-12 px-3 rounded-lg transition-all duration-200 ${
      isActive 
        ? "bg-white/20 text-white font-medium shadow-sm" 
        : "text-white/80 hover:bg-white/10 hover:text-white"
    }`;

  const getSubItemNavCls = ({ isActive }: { isActive: boolean }) =>
    `flex items-center w-full h-10 px-6 rounded-md transition-all duration-200 ${
      isActive 
        ? "bg-white/20 text-white font-medium" 
        : "text-white/70 hover:bg-white/10 hover:text-white/90"
    }`;

  // Check if this is super admin or admin for special styling
  const isSuperAdmin = effectiveRole === 'super_admin' || effectiveRole === 'admin';

  return (
    <Sidebar
      className={`border-r ${isSuperAdmin ? 'bg-primary' : 'bg-background'}`}
      collapsible="icon"
    >
      <SidebarContent className="flex flex-col h-full">
        {/* Logo Section */}
        <div className={`p-4 border-b ${isSuperAdmin ? 'border-white/20' : ''}`}>
          {open ? (
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                isSuperAdmin ? 'bg-white/20' : 'bg-primary'
              }`}>
                <Home className={`w-5 h-5 ${
                  isSuperAdmin ? 'text-white' : 'text-primary-foreground'
                }`} />
              </div>
              <div>
                <h2 className={`font-bold text-lg ${
                  isSuperAdmin ? 'text-white' : 'text-primary'
                }`}>eHomes</h2>
                <p className={`text-xs ${
                  isSuperAdmin ? 'text-white/70' : 'text-muted-foreground'
                }`}>
                  {isSuperAdmin ? 'Super Admin Panel' : 'Real Estate Super App'}
                </p>
              </div>
            </div>
          ) : (
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center mx-auto ${
              isSuperAdmin ? 'bg-white/20' : 'bg-primary'
            }`}>
              <Home className={`w-5 h-5 ${
                isSuperAdmin ? 'text-white' : 'text-primary-foreground'
              }`} />
            </div>
          )}
        </div>

        {/* Main Navigation */}
        <SidebarGroup className="flex-1 p-2">
          <SidebarGroupLabel className={`${!open ? "sr-only" : ""} ${
            isSuperAdmin ? 'text-white/60 text-xs font-medium mb-2' : ''
          }`}>
            {isSuperAdmin ? 'System Management' : 'Main Menu'}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1">
              {navigationItems.map((item: any) => (
                <SidebarMenuItem key={item.title} className="space-y-1">
                  <SidebarMenuButton asChild className="p-0">
                    {item.subItems && open ? (
                      <button
                        onClick={() => toggleGroup(item.title)}
                        className={getSuperAdminNavCls({ 
                          isActive: isActive(item.url) || hasActiveSubItem(item.subItems), 
                          hasSubItems: true 
                        })}
                      >
                        <item.icon className="h-5 w-5 min-w-[20px]" />
                        <span className="ml-3 flex-1 text-left">{item.title}</span>
                        {item.badge && (
                          <Badge variant="secondary" className="ml-2 h-5 text-xs bg-white/20 text-white border-white/20">
                            {item.badge}
                          </Badge>
                        )}
                        {collapsedGroups[item.title] ? (
                          <ChevronDown className="h-4 w-4 ml-1" />
                        ) : (
                          <ChevronRight className="h-4 w-4 ml-1" />
                        )}
                      </button>
                    ) : (
                      <NavLink 
                        to={item.url} 
                        className={isSuperAdmin ? getSuperAdminNavCls({ isActive: isActive(item.url) }) : `flex items-center w-full ${
                          isActive(item.url) 
                            ? "bg-primary/10 text-primary font-medium border-r-2 border-primary" 
                            : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                        }`}
                      >
                        <item.icon className="h-5 w-5 min-w-[20px]" />
                        {open && (
                          <>
                            <span className="ml-3 flex-1">{item.title}</span>
                            {item.badge && (
                              <Badge variant={isSuperAdmin ? "secondary" : "secondary"} 
                                className={`ml-2 h-5 text-xs ${
                                  isSuperAdmin ? 'bg-white/20 text-white border-white/20' : ''
                                }`}>
                                {item.badge}
                              </Badge>
                            )}
                          </>
                        )}
                      </NavLink>
                    )}
                  </SidebarMenuButton>
                  
                  {/* Sub Items */}
                  {item.subItems && open && collapsedGroups[item.title] && (
                    <div className="ml-2 space-y-1 border-l border-white/20 pl-2">
                      {item.subItems.map((subItem: any) => (
                        <NavLink
                          key={subItem.title}
                          to={subItem.url}
                          className={getSubItemNavCls({ isActive: isActive(subItem.url) })}
                        >
                          <subItem.icon className="h-4 w-4 min-w-[16px]" />
                          <span className="ml-2 text-sm">{subItem.title}</span>
                        </NavLink>
                      ))}
                    </div>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Bottom Navigation */}
        <SidebarGroup className={`border-t p-2 ${isSuperAdmin ? 'border-white/20' : ''}`}>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1">
              {bottomItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild className="p-0">
                    <NavLink 
                      to={item.url} 
                      className={isSuperAdmin ? getSuperAdminNavCls({ isActive: isActive(item.url) }) : `flex items-center w-full ${
                        isActive(item.url) 
                          ? "bg-primary/10 text-primary font-medium border-r-2 border-primary" 
                          : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                      }`}
                    >
                      <item.icon className="h-5 w-5 min-w-[20px]" />
                      {open && (
                        <>
                          <span className="ml-3 flex-1">{item.title}</span>
                          {item.badge && (
                            <Badge variant="destructive" className={`ml-2 h-5 text-xs ${
                              isSuperAdmin ? 'bg-red-500/20 text-red-200 border-red-500/20' : ''
                            }`}>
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
        <div className={`p-2 border-t ${isSuperAdmin ? 'border-white/20' : ''}`}>
          <SidebarTrigger className={`w-full justify-center ${
            isSuperAdmin ? 'text-white hover:bg-white/10' : ''
          }`} />
        </div>
      </SidebarContent>
    </Sidebar>
  );
}