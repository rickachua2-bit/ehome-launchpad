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
import { cn } from "@/lib/utils";
import {
  Home,
  Building2,
  Plus,
  Calendar,
  BarChart3,
  Wallet,
  MessageSquare,
  User,
  Bell,
  LogOut,
  Shield,
  DollarSign,
  Eye,
  Users,
  Contact,
  Handshake,
  Package,
  Scale,
  Truck,
  Zap,
  Puzzle
} from "lucide-react";

const agentNavigationItems = [
  {
    title: "Dashboard",
    url: "/dashboard/agent",
    icon: Home,
    badge: null
  },
  {
    title: "CRM",
    url: "/dashboard/agent/crm",
    icon: Contact,
    badge: null
  },
  {
    title: "Co-Broking",
    url: "/dashboard/agent/co-broking",
    icon: Handshake,
    badge: "New"
  },
  {
    title: "My Properties",
    url: "/dashboard/agent/listings",
    icon: Building2,
    badge: null
  },
  {
    title: "Add Property",
    url: "/dashboard/agent/add-property",
    icon: Plus,
    badge: null
  },
  {
    title: "Inspections",
    url: "/dashboard/agent/inspections",
    icon: Calendar,
    badge: null
  },
  {
    title: "Analytics",
    url: "/dashboard/agent/analytics",
    icon: BarChart3,
    badge: null
  },
  {
    title: "Payments & Earnings",
    url: "/dashboard/agent/payments",
    icon: DollarSign,
    badge: null
  },
  {
    title: "Wallet",
    url: "/dashboard/agent/wallet",
    icon: Wallet,
    badge: null
  },
  {
    title: "Addons",
    url: "/dashboard/agent/addons",
    icon: Puzzle,
    badge: "New"
  }
];

const platformServicesItems = [
  {
    title: "Marketplace",
    url: "/services/marketplace",
    icon: Package,
    badge: null
  },
  {
    title: "Legal Services",
    url: "/services/legal",
    icon: Scale,
    badge: null
  },
  {
    title: "Logistics & Moving",
    url: "/services/logistics",
    icon: Truck,
    badge: null
  },
  {
    title: "Utilities",
    url: "/services/utilities",
    icon: Zap,
    badge: null
  },
  {
    title: "Insurance",
    url: "/services/insurance",
    icon: Shield,
    badge: null
  }
];

const bottomItems = [
  {
    title: "Messages",
    url: "/dashboard/agent/messages",
    icon: MessageSquare,
    badge: null
  },
  {
    title: "Profile",
    url: "/dashboard/agent/profile",
    icon: User,
    badge: null
  },
  {
    title: "Notifications",
    url: "/dashboard/agent/notifications",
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

export function AgentSidebar() {
  const { open, isMobile, setOpenMobile } = useSidebar();
  const location = useLocation();
  const currentPath = location.pathname;
  const { user, signOut } = useCustomAuth();

  const isActive = (path: string) => {
    if (path === "/dashboard/agent" && currentPath === "/dashboard/agent") return true;
    return currentPath === path || currentPath.startsWith(path + "/");
  };

  const handleLogout = async () => {
    await signOut();
    window.location.href = "/";
  };

  // Close sidebar on mobile when clicking a link
  const handleMobileClick = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <Sidebar className="border-r-0 bg-white/60 backdrop-blur-md shadow-soft" collapsible="icon">
      <SidebarContent className="flex flex-col h-full bg-transparent">
        {/* Logo Section */}
        <div className="p-6 border-b border-border/30">
          {open ? (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center shadow-soft">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-xl bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  eHomes Agent
                </h2>
                <p className="text-xs text-muted-foreground font-medium">
                  Property Management
                </p>
              </div>
            </div>
          ) : (
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center mx-auto shadow-soft">
              <Shield className="w-6 h-6 text-white" />
            </div>
          )}
        </div>

        {/* Main Navigation */}
        <SidebarGroup className="flex-1 p-4">
          <SidebarGroupLabel className={cn("text-muted-foreground font-semibold text-xs uppercase tracking-wider mb-4", !open && "sr-only")}>
            Agent Tools
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-2">
              {agentNavigationItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild className="p-0">
                    <NavLink 
                      to={item.url}
                      onClick={handleMobileClick}
                      className={({ isActive }) => cn(
                        "flex items-center w-full h-12 px-4 rounded-xl transition-all duration-300 group relative overflow-hidden",
                        isActive 
                          ? "bg-gradient-to-r from-primary/15 to-accent/10 text-primary font-semibold shadow-soft border border-primary/20" 
                          : "text-muted-foreground hover:bg-primary/5 hover:text-primary hover:shadow-soft"
                      )}
                    >
                      <item.icon className="h-5 w-5 min-w-[20px] group-hover:scale-110 transition-transform duration-300" />
                      {open && (
                        <>
                          <span className="ml-4 font-medium">{item.title}</span>
                          {item.badge && (
                            <Badge variant="secondary" className="ml-auto h-5 text-xs px-2">
                              {item.badge}
                            </Badge>
                          )}
                        </>
                      )}
                      {/* Hover effect gradient */}
                      <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/5 to-primary/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl" />
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Platform Services Navigation */}
        <SidebarGroup className="p-4 border-t border-border/30">
          <SidebarGroupLabel className={cn("text-muted-foreground font-semibold text-xs uppercase tracking-wider mb-4", !open && "sr-only")}>
            Platform Services
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-2">
              {platformServicesItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild className="p-0">
                    <NavLink 
                      to={item.url}
                      onClick={handleMobileClick}
                      className={({ isActive }) => cn(
                        "flex items-center w-full h-12 px-4 rounded-xl transition-all duration-300 group relative overflow-hidden",
                        isActive 
                          ? "bg-gradient-to-r from-primary/15 to-accent/10 text-primary font-semibold shadow-soft border border-primary/20" 
                          : "text-muted-foreground hover:bg-primary/5 hover:text-primary hover:shadow-soft"
                      )}
                    >
                      <item.icon className="h-5 w-5 min-w-[20px] group-hover:scale-110 transition-transform duration-300" />
                      {open && (
                        <>
                          <span className="ml-4 font-medium">{item.title}</span>
                          {item.badge && (
                            <Badge variant="secondary" className="ml-auto h-5 text-xs px-2">
                              {item.badge}
                            </Badge>
                          )}
                        </>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/5 to-primary/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl" />
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Bottom Navigation */}
        <SidebarGroup className="border-t border-border/30 p-4">
          <SidebarGroupContent>
            <SidebarMenu className="space-y-2">
              {bottomItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild className="p-0">
                    {item.title === "Logout" ? (
                      <button 
                        onClick={handleLogout}
                        className="flex items-center w-full h-12 px-4 rounded-xl transition-all duration-300 text-muted-foreground hover:bg-destructive/10 hover:text-destructive group"
                      >
                        <item.icon className="h-5 w-5 min-w-[20px] group-hover:scale-110 transition-transform duration-300" />
                        {open && (
                          <span className="ml-4 font-medium">{item.title}</span>
                        )}
                      </button>
                    ) : (
                      <NavLink 
                        to={item.url}
                        onClick={handleMobileClick}
                        className={({ isActive }) => cn(
                          "flex items-center w-full h-12 px-4 rounded-xl transition-all duration-300 group relative overflow-hidden",
                          isActive 
                            ? "bg-gradient-to-r from-primary/15 to-accent/10 text-primary font-semibold shadow-soft border border-primary/20" 
                            : "text-muted-foreground hover:bg-primary/5 hover:text-primary hover:shadow-soft"
                        )}
                      >
                        <item.icon className="h-5 w-5 min-w-[20px] group-hover:scale-110 transition-transform duration-300" />
                        {open && (
                          <>
                            <span className="ml-4 font-medium">{item.title}</span>
                            {item.badge && (
                              <Badge variant="destructive" className="ml-auto h-5 text-xs px-2">
                                {item.badge}
                              </Badge>
                            )}
                          </>
                        )}
                        {/* Hover effect gradient */}
                        <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/5 to-primary/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl" />
                      </NavLink>
                    )}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Collapse trigger at bottom */}
        <div className="p-4 border-t border-border/30">
          <SidebarTrigger className="w-full justify-center h-10 bg-muted/50 hover:bg-primary/10 hover:text-primary rounded-lg transition-all duration-300" />
        </div>
      </SidebarContent>
    </Sidebar>
  );
}