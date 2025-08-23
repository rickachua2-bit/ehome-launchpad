import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  BarChart3,
  Users,
  UserCheck,
  Building2,
  CreditCard,
  Calendar,
  AlertTriangle,
  Package,
  Award,
  FileText,
  Settings,
  Shield,
  ChevronDown,
  ChevronRight,
  Home,
  UserPlus,
  CheckCircle2,
  Flag,
  Wallet,
  Receipt,
  RefreshCw,
  TrendingUp,
  Zap,
  ShieldCheck,
  Truck,
  Gift,
  Target,
  Activity,
  MapPin,
  Cog,
  FileSearch,
  Bell,
  Menu,
  X
} from "lucide-react";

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
import { Button } from "@/components/ui/button";

const sidebarMenuItems = [
  {
    title: "Dashboard",
    icon: BarChart3,
    url: "/dashboard/admin",
    badge: null
  },
  {
    title: "User & Role Management",
    icon: Users,
    expandable: true,
    items: [
      { title: "Users (Renters/Buyers)", icon: Users, url: "/dashboard/admin/users", badge: null },
      { title: "Agents & Developers", icon: UserCheck, url: "/dashboard/admin/agents", badge: null },
      { title: "Service Providers", icon: Package, url: "/dashboard/admin/vendors", badge: null },
      { title: "Logistics Partners", icon: Truck, url: "/dashboard/admin/logistics", badge: null },
      { title: "Admin Roles", icon: Shield, url: "/dashboard/admin/admin-roles", badge: null }
    ]
  },
  {
    title: "Property Management",
    icon: Building2,
    expandable: true,
    items: [
      { title: "All Properties", icon: Building2, url: "/dashboard/admin/properties", badge: null },
      { title: "Pending Approvals", icon: CheckCircle2, url: "/dashboard/admin/property-approvals", badge: 5 },
      { title: "Status Management", icon: Activity, url: "/dashboard/admin/property-status", badge: null },
      { title: "Flagged Properties", icon: Flag, url: "/dashboard/admin/property-reports", badge: 3 }
    ]
  },
  {
    title: "Payments & Finance",
    icon: CreditCard,
    expandable: true,
    items: [
      { title: "Escrow Management", icon: Shield, url: "/dashboard/admin/escrow", badge: null },
      { title: "Wallets & Transactions", icon: Wallet, url: "/dashboard/admin/wallets", badge: null },
      { title: "Commissions & Fees", icon: Receipt, url: "/dashboard/admin/commission", badge: null },
      { title: "Refund Management", icon: RefreshCw, url: "/dashboard/admin/refunds", badge: 2 },
      { title: "Revenue Reports", icon: TrendingUp, url: "/dashboard/admin/reports", badge: null }
    ]
  },
  {
    title: "Subscriptions & Plans",
    icon: Calendar,
    expandable: true,
    items: [
      { title: "Manage Subscriptions", icon: Calendar, url: "/dashboard/admin/subscriptions", badge: null },
      { title: "Pricing Plans", icon: Receipt, url: "/dashboard/admin/pricing-plans", badge: null },
      { title: "Active/Expired Plans", icon: Activity, url: "/dashboard/admin/subscription-status", badge: null }
    ]
  },
  {
    title: "Disputes & Support",
    icon: AlertTriangle,
    expandable: true,
    items: [
      { title: "User Complaints", icon: AlertTriangle, url: "/dashboard/admin/complaints", badge: 8 },
      { title: "Dispute Resolution", icon: AlertTriangle, url: "/dashboard/admin/disputes", badge: 12 },
      { title: "Escalated Cases", icon: Flag, url: "/dashboard/admin/escalated", badge: 3 },
      { title: "Support Admin", icon: UserCheck, url: "/dashboard/admin/support", badge: null }
    ]
  },
  {
    title: "Service Ecosystem",
    icon: Package,
    expandable: true,
    items: [
      { title: "Utilities", icon: Zap, url: "/dashboard/admin/utilities", badge: null },
      { title: "Insurance & Security", icon: ShieldCheck, url: "/dashboard/admin/insurance", badge: null },
      { title: "Home Services", icon: Package, url: "/dashboard/admin/services", badge: null },
      { title: "Logistics Providers", icon: Truck, url: "/dashboard/admin/logistics-providers", badge: null }
    ]
  },
  {
    title: "Loyalty & Rewards",
    icon: Award,
    expandable: true,
    items: [
      { title: "Loyalty Points", icon: Award, url: "/dashboard/admin/loyalty", badge: null },
      { title: "Cashback Rules", icon: Gift, url: "/dashboard/admin/cashback", badge: null },
      { title: "Referral Program", icon: Users, url: "/dashboard/admin/referrals", badge: null },
      { title: "Affiliate Program", icon: Target, url: "/dashboard/admin/affiliates", badge: null }
    ]
  },
  {
    title: "Reports & Analytics",
    icon: FileText,
    expandable: true,
    items: [
      { title: "User Growth", icon: TrendingUp, url: "/dashboard/admin/analytics/users", badge: null },
      { title: "Agent Performance", icon: UserCheck, url: "/dashboard/admin/analytics/agents", badge: null },
      { title: "Revenue Analytics", icon: BarChart3, url: "/dashboard/admin/analytics/revenue", badge: null },
      { title: "Disputes Analytics", icon: AlertTriangle, url: "/dashboard/admin/analytics/disputes", badge: null },
      { title: "Demand Heatmap", icon: MapPin, url: "/dashboard/admin/analytics/heatmap", badge: null }
    ]
  },
  {
    title: "Settings",
    icon: Settings,
    expandable: true,
    items: [
      { title: "General Settings", icon: Cog, url: "/dashboard/admin/settings/general", badge: null },
      { title: "Commission Rules", icon: Receipt, url: "/dashboard/admin/settings/commission", badge: null },
      { title: "API Integrations", icon: Settings, url: "/dashboard/admin/settings/api", badge: null },
      { title: "Security Settings", icon: Shield, url: "/dashboard/admin/settings/security", badge: null },
      { title: "Notifications", icon: Bell, url: "/dashboard/admin/settings/notifications", badge: null }
    ]
  },
  {
    title: "Audit & Logs",
    icon: FileSearch,
    expandable: true,
    items: [
      { title: "Admin Audit Trail", icon: FileSearch, url: "/dashboard/admin/audit", badge: null },
      { title: "System Logs", icon: Activity, url: "/dashboard/admin/logs", badge: null },
      { title: "Compliance Reports", icon: FileText, url: "/dashboard/admin/compliance", badge: null }
    ]
  }
];

export function AppSidebar() {
  const { state } = useSidebar();
  const location = useLocation();
  const currentPath = location.pathname;
  const [expandedSections, setExpandedSections] = useState<string[]>(["User & Role Management"]);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isCollapsed = state === "collapsed";
  const isActive = (path: string) => currentPath === path || currentPath.startsWith(path + '/');
  
  const isExpanded = (title: string) => expandedSections.includes(title);
  
  const toggleExpanded = (title: string) => {
    setExpandedSections(prev => 
      prev.includes(title) 
        ? prev.filter(t => t !== title)
        : [...prev, title]
    );
  };

  const hasActiveChild = (items: any[]) => {
    return items?.some(item => isActive(item.url));
  };

  const getTotalBadgeCount = () => {
    let total = 0;
    sidebarMenuItems.forEach(item => {
      if (item.badge) total += item.badge;
      if (item.items) {
        item.items.forEach(subItem => {
          if (subItem.badge) total += subItem.badge;
        });
      }
    });
    return total;
  };

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden" 
          onClick={() => setMobileOpen(false)}
        />
      )}
      
      {/* Mobile menu trigger */}
      <Button
        variant="ghost"
        size="sm"
        className="fixed top-4 left-4 z-50 lg:hidden"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      <Sidebar
        className={`
          ${isCollapsed ? "w-16" : "w-72"} 
          ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
          fixed lg:relative z-50 transition-all duration-300 ease-in-out
          bg-gradient-to-b from-emerald-900 via-emerald-800 to-emerald-900
          border-r border-emerald-700
        `}
        collapsible="icon"
      >
        {/* Header */}
        <div className="p-4 border-b border-emerald-700">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 backdrop-blur">
              <Home className="h-6 w-6 text-white" />
            </div>
            {!isCollapsed && (
              <div>
                <h1 className="text-lg font-bold text-white">eHomes</h1>
                <p className="text-xs text-emerald-200">Super Admin</p>
              </div>
            )}
          </div>
          {!isCollapsed && getTotalBadgeCount() > 0 && (
            <div className="mt-3 flex items-center gap-2">
              <Bell className="h-4 w-4 text-emerald-200" />
              <span className="text-sm text-emerald-200">
                {getTotalBadgeCount()} pending items
              </span>
            </div>
          )}
        </div>

        <SidebarContent className="bg-transparent">
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu className="space-y-1">
                {sidebarMenuItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    {item.expandable ? (
                      <div>
                        <SidebarMenuButton
                          onClick={() => toggleExpanded(item.title)}
                          className={`
                            group w-full justify-between hover:bg-white/10 text-white
                            ${hasActiveChild(item.items || []) ? 'bg-white/15 text-white' : ''}
                          `}
                        >
                          <div className="flex items-center gap-3">
                            <item.icon className="h-5 w-5" />
                            {!isCollapsed && <span className="text-sm font-medium">{item.title}</span>}
                          </div>
                          {!isCollapsed && (
                            <div className="flex items-center gap-2">
                              {item.badge && (
                                <Badge variant="secondary" className="bg-red-500 text-white text-xs px-1.5 py-0.5">
                                  {item.badge}
                                </Badge>
                              )}
                              {isExpanded(item.title) ? (
                                <ChevronDown className="h-4 w-4" />
                              ) : (
                                <ChevronRight className="h-4 w-4" />
                              )}
                            </div>
                          )}
                        </SidebarMenuButton>
                        
                        {isExpanded(item.title) && !isCollapsed && (
                          <div className="ml-8 mt-1 space-y-1">
                            {item.items?.map((subItem) => (
                              <SidebarMenuButton key={subItem.title} asChild>
                                <NavLink
                                  to={subItem.url}
                                  className={({ isActive }) =>
                                    `flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors hover:bg-white/10 ${
                                      isActive ? 'bg-white/20 text-white font-medium' : 'text-emerald-200'
                                    }`
                                  }
                                  onClick={() => setMobileOpen(false)}
                                >
                                  <subItem.icon className="h-4 w-4" />
                                  <span>{subItem.title}</span>
                                  {subItem.badge && (
                                    <Badge variant="secondary" className="bg-red-500 text-white text-xs px-1.5 py-0.5 ml-auto">
                                      {subItem.badge}
                                    </Badge>
                                  )}
                                </NavLink>
                              </SidebarMenuButton>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <SidebarMenuButton asChild>
                        <NavLink
                          to={item.url}
                          className={({ isActive }) =>
                            `flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors hover:bg-white/10 ${
                              isActive ? 'bg-white/20 text-white font-medium' : 'text-emerald-200'
                            }`
                          }
                          onClick={() => setMobileOpen(false)}
                        >
                          <item.icon className="h-5 w-5" />
                          {!isCollapsed && (
                            <>
                              <span className="font-medium">{item.title}</span>
                              {item.badge && (
                                <Badge variant="secondary" className="bg-red-500 text-white text-xs px-1.5 py-0.5 ml-auto">
                                  {item.badge}
                                </Badge>
                              )}
                            </>
                          )}
                        </NavLink>
                      </SidebarMenuButton>
                    )}
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        {/* Collapse toggle */}
        <div className="p-4 border-t border-emerald-700">
          <SidebarTrigger className="w-full justify-center bg-white/10 hover:bg-white/20 text-white border-emerald-600" />
        </div>
      </Sidebar>
    </>
  );
}