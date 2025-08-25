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
  Users
} from "lucide-react";

const agentNavigationItems = [
  {
    title: "Dashboard",
    url: "/dashboard/agent",
    icon: Home,
    badge: null
  },
  {
    title: "My Properties",
    url: "/dashboard/agent/listings",
    icon: Building2,
    badge: null
  },
  {
    title: "Add Property",
    url: "/property-form",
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
  const { open } = useSidebar();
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

  return (
    <Sidebar className="border-r bg-background" collapsible="icon">
      <SidebarContent className="flex flex-col h-full">
        {/* Logo Section */}
        <div className="p-4 border-b">
          {open ? (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h2 className="font-bold text-lg text-primary">eHomes Agent</h2>
                <p className="text-xs text-muted-foreground">
                  Property Management
                </p>
              </div>
            </div>
          ) : (
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center mx-auto">
              <Shield className="w-5 h-5 text-primary-foreground" />
            </div>
          )}
        </div>

        {/* Main Navigation */}
        <SidebarGroup className="flex-1 p-2">
          <SidebarGroupLabel className={!open ? "sr-only" : ""}>
            Agent Tools
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1">
              {agentNavigationItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild className="p-0">
                    <NavLink 
                      to={item.url} 
                      className={`flex items-center w-full h-12 px-3 rounded-lg transition-all duration-200 ${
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
        <SidebarGroup className="border-t p-2">
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1">
              {bottomItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild className="p-0">
                    {item.title === "Logout" ? (
                      <button 
                        onClick={handleLogout}
                        className="flex items-center w-full h-12 px-3 rounded-lg transition-all duration-200 text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                      >
                        <item.icon className="h-5 w-5 min-w-[20px]" />
                        {open && (
                          <span className="ml-3 flex-1">{item.title}</span>
                        )}
                      </button>
                    ) : (
                      <NavLink 
                        to={item.url} 
                        className={`flex items-center w-full h-12 px-3 rounded-lg transition-all duration-200 ${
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
                              <Badge variant="destructive" className="ml-2 h-5 text-xs">
                                {item.badge}
                              </Badge>
                            )}
                          </>
                        )}
                      </NavLink>
                    )}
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