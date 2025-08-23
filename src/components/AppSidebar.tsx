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
      { title: "Rent Properties", icon: Home, url: "/dashboard/admin/properties/rent", badge: null },
      { title: "Sale Properties", icon: Building2, url: "/dashboard/admin/properties/sale", badge: null },
      { title: "Rent-to-Own", icon: UserPlus, url: "/dashboard/admin/properties/rent-to-own", badge: null },
      { title: "Pay-to-Own", icon: CreditCard, url: "/dashboard/admin/properties/pay-to-own", badge: null },
      { title: "Service Apartments", icon: Package, url: "/dashboard/admin/properties/service-apartments", badge: null },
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
      { title: "Refund Requests", icon: RefreshCw, url: "/dashboard/admin/refunds", badge: 2 },
      { title: "Finance Reports", icon: TrendingUp, url: "/dashboard/admin/reports", badge: null }
    ]
  },
  {
    title: "Subscriptions & Plans",
    icon: Calendar,
    expandable: true,
    items: [
      { title: "Agent/Developer Subscriptions", icon: UserCheck, url: "/dashboard/admin/subscriptions", badge: null },
      { title: "Pricing Plans", icon: Receipt, url: "/dashboard/admin/pricing-plans", badge: null },
      { title: "Active Subscriptions", icon: CheckCircle2, url: "/dashboard/admin/subscription-active", badge: null },
      { title: "Expired Subscriptions", icon: Activity, url: "/dashboard/admin/subscription-expired", badge: null }
    ]
  },
  {
    title: "Disputes & Support",
    icon: AlertTriangle,
    expandable: true,
    items: [
      { title: "User Complaints", icon: AlertTriangle, url: "/dashboard/admin/complaints", badge: 8 },
      { title: "Dispute Resolution Center", icon: AlertTriangle, url: "/dashboard/admin/disputes", badge: 12 },
      { title: "Escalated Cases", icon: Flag, url: "/dashboard/admin/escalated", badge: 3 },
      { title: "Support Admin Monitor", icon: UserCheck, url: "/dashboard/admin/support", badge: null }
    ]
  },
  {
    title: "Services & Integrations",
    icon: Package,
    expandable: true,
    items: [
      { title: "Utilities (Bill Payments)", icon: Zap, url: "/dashboard/admin/utilities", badge: null },
      { title: "Insurance & Security", icon: ShieldCheck, url: "/dashboard/admin/insurance", badge: null },
      { title: "Home Services & Furnishing", icon: Package, url: "/dashboard/admin/services", badge: null },
      { title: "Logistics Providers", icon: Truck, url: "/dashboard/admin/logistics-providers", badge: null },
      { title: "API Integrations", icon: Settings, url: "/dashboard/admin/integrations", badge: null }
    ]
  },
  {
    title: "Loyalty, Rewards & Affiliates",
    icon: Award,
    expandable: true,
    items: [
      { title: "Loyalty Points System", icon: Award, url: "/dashboard/admin/loyalty", badge: null },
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
      { title: "Revenue Reports", icon: TrendingUp, url: "/dashboard/admin/analytics/revenue", badge: null },
      { title: "User Growth Trends", icon: Users, url: "/dashboard/admin/analytics/users", badge: null },
      { title: "Agent/Developer Performance", icon: UserCheck, url: "/dashboard/admin/analytics/agents", badge: null },
      { title: "Disputes & Defaults Analytics", icon: AlertTriangle, url: "/dashboard/admin/analytics/disputes", badge: null },
      { title: "Demand vs Supply Heatmaps", icon: MapPin, url: "/dashboard/admin/analytics/heatmap", badge: null }
    ]
  },
  {
    title: "Settings",
    icon: Settings,
    expandable: true,
    items: [
      { title: "Branding (Logo & Colors)", icon: Cog, url: "/dashboard/admin/settings/branding", badge: null },
      { title: "Security (2FA & Passwords)", icon: Shield, url: "/dashboard/admin/settings/security", badge: null },
      { title: "Commission & Penalty Rules", icon: Receipt, url: "/dashboard/admin/settings/commission", badge: null },
      { title: "Notifications (Email/SMS/Push)", icon: Bell, url: "/dashboard/admin/settings/notifications", badge: null }
    ]
  },
  {
    title: "Audit & Logs",
    icon: FileSearch,
    expandable: true,
    items: [
      { title: "Admin Audit Trail", icon: FileSearch, url: "/dashboard/admin/audit", badge: null },
      { title: "Activity Logs", icon: Activity, url: "/dashboard/admin/logs", badge: null },
      { title: "Exportable Compliance Logs", icon: FileText, url: "/dashboard/admin/compliance", badge: null }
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
          ${isCollapsed ? "w-16" : "w-80"} 
          ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
          fixed lg:relative z-50 transition-all duration-300 ease-in-out
          bg-gradient-to-b from-emerald-900 via-emerald-800 to-emerald-700
          border-r border-emerald-600/30 shadow-2xl
        `}
        collapsible="icon"
      >
        {/* Enhanced Header */}
        <div className="p-4 border-b border-emerald-600/30 bg-gradient-to-r from-emerald-800/50 to-emerald-700/50 backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-white/20 to-white/10 backdrop-blur border border-white/20 shadow-lg">
              <Home className="h-7 w-7 text-white" />
            </div>
            {!isCollapsed && (
              <div>
                <h1 className="text-xl font-bold text-white tracking-tight">eHomes</h1>
                <p className="text-sm text-emerald-100 font-medium">Super Admin Portal</p>
              </div>
            )}
          </div>
          {!isCollapsed && getTotalBadgeCount() > 0 && (
            <div className="mt-4 p-3 bg-white/10 rounded-lg border border-white/10 backdrop-blur">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-emerald-100" />
                <span className="text-sm text-emerald-100 font-medium">
                  {getTotalBadgeCount()} items need attention
                </span>
              </div>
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
                            group w-full justify-between hover:bg-white/15 text-white transition-all duration-200
                            ${hasActiveChild(item.items || []) ? 'bg-white/20 text-white shadow-lg' : ''}
                            rounded-lg border border-white/10 hover:border-white/20 mb-1
                          `}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`p-1.5 rounded-lg ${hasActiveChild(item.items || []) ? 'bg-white/20' : 'bg-white/10'}`}>
                              <item.icon className="h-4 w-4" />
                            </div>
                            {!isCollapsed && <span className="text-sm font-medium">{item.title}</span>}
                          </div>
                          {!isCollapsed && (
                            <div className="flex items-center gap-2">
                              {item.badge && (
                                <Badge variant="secondary" className="bg-red-500/90 hover:bg-red-500 text-white text-xs px-2 py-0.5 shadow-sm">
                                  {item.badge}
                                </Badge>
                              )}
                              <div className={`p-1 rounded transition-transform duration-200 ${isExpanded(item.title) ? 'rotate-180' : ''}`}>
                                <ChevronDown className="h-3 w-3" />
                              </div>
                            </div>
                          )}
                        </SidebarMenuButton>
                        
                        {isExpanded(item.title) && !isCollapsed && (
                          <div className="ml-6 mt-2 space-y-1 border-l border-white/10 pl-4">
                            {item.items?.map((subItem) => (
                              <SidebarMenuButton key={subItem.title} asChild>
                                <NavLink
                                  to={subItem.url}
                                  className={({ isActive }) =>
                                    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-200 hover:bg-white/15 hover:translate-x-1 ${
                                      isActive ? 'bg-white/25 text-white font-medium shadow-lg border border-white/20' : 'text-emerald-100 hover:text-white'
                                    }`
                                  }
                                  onClick={() => setMobileOpen(false)}
                                >
                                  <div className={`p-1 rounded ${isActive ? 'bg-white/20' : 'bg-white/10'}`}>
                                    <subItem.icon className="h-3.5 w-3.5" />
                                  </div>
                                  <span className="text-xs font-medium">{subItem.title}</span>
                                  {subItem.badge && (
                                    <Badge variant="secondary" className="bg-red-500/90 hover:bg-red-500 text-white text-xs px-1.5 py-0.5 ml-auto shadow-sm">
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
                            `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-200 hover:bg-white/15 mb-1 border border-white/10 hover:border-white/20 ${
                              isActive ? 'bg-white/25 text-white font-medium shadow-lg border-white/30' : 'text-emerald-100 hover:text-white'
                            }`
                          }
                          onClick={() => setMobileOpen(false)}
                        >
                          <div className={`p-1.5 rounded-lg ${isActive ? 'bg-white/20' : 'bg-white/10'}`}>
                            <item.icon className="h-4 w-4" />
                          </div>
                          {!isCollapsed && (
                            <>
                              <span className="font-medium">{item.title}</span>
                              {item.badge && (
                                <Badge variant="secondary" className="bg-red-500/90 hover:bg-red-500 text-white text-xs px-2 py-0.5 ml-auto shadow-sm">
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

        {/* Enhanced Collapse Toggle */}
        <div className="p-4 border-t border-emerald-600/30 bg-gradient-to-r from-emerald-800/50 to-emerald-700/50">
          <SidebarTrigger className="w-full justify-center bg-white/15 hover:bg-white/25 text-white border border-white/20 hover:border-white/30 rounded-lg py-2.5 transition-all duration-200 shadow-lg hover:shadow-xl" />
        </div>
      </Sidebar>
    </>
  );
}