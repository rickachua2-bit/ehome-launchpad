import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Logo } from "@/components/Logo";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  Bell, 
  MessageSquare, 
  Plus, 
  Wallet, 
  Shield, 
  Crown, 
  User, 
  Settings, 
  LogOut, 
  ChevronDown,
  Search,
  Menu,
  Star,
  TrendingUp,
  Activity,
  Calendar,
  Home,
  BarChart3
} from "lucide-react";
import { useCustomAuth } from "@/hooks/useCustomAuth";
import { KycTierUpgradeWidget } from "./KycTierUpgradeWidget";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useNotificationCount } from "@/hooks/useNotificationCount";

interface ProfileHeaderProps {
  role: "agent" | "developer";
  onQuickAction?: (action: string) => void;
}

export const ProfileHeader = ({ role, onQuickAction }: ProfileHeaderProps) => {
  const { user, signOut } = useCustomAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { unreadCount } = useNotificationCount();
  
  const getRoleConfig = () => {
    if (role === "agent") {
      return {
        title: "Agent Dashboard",
        subtitle: "Manage properties and grow your business",
        icon: Shield,
        badgeText: "Agent Active",
        primaryAction: "Add Property",
        color: "from-blue-500 to-blue-600"
      };
    }
    return {
      title: "Developer Dashboard", 
      subtitle: "Property financing portfolio",
      icon: Crown,
      badgeText: "Developer Active",
      primaryAction: "Add Property",
      color: "from-purple-500 to-purple-600"
    };
  };

  const config = getRoleConfig();
  const Icon = config.icon;

  const quickActions = [
    { icon: Home, label: 'Dashboard', action: 'dashboard', color: 'text-blue-600' },
    { icon: Plus, label: 'Add Property', action: 'add-property', color: 'text-green-600' },
    { icon: MessageSquare, label: 'Messages', action: 'messages', color: 'text-purple-600' },
    { icon: Calendar, label: 'Inspections', action: 'inspections', color: 'text-orange-600' },
    { icon: BarChart3, label: 'Analytics', action: 'analytics', color: 'text-indigo-600' },
    { icon: Wallet, label: 'Wallet', action: 'wallet', color: 'text-emerald-600' },
  ];

  const menuItems = [
    { icon: User, label: 'Profile Settings', path: `/dashboard/${role}/profile` },
    { icon: Wallet, label: 'Wallet & Earnings', action: 'wallet' },
    { icon: Bell, label: 'Notifications', action: 'notifications' },
    { icon: Activity, label: 'Activity Log', path: `/dashboard/${role}/activity` },
    { icon: Settings, label: 'Account Settings', path: `/dashboard/${role}/settings` },
  ];

  return (
    <div className="sticky top-0 z-50 flex items-center justify-between p-4 bg-background/95 backdrop-blur-md border-b border-border/40 shadow-sm">
      {/* Left Section - Sidebar Toggle + Logo & Title */}
      <div className="flex items-center gap-4">
        {/* Sidebar trigger for mobile and desktop */}
        <SidebarTrigger className="h-10 w-10 hover:bg-primary/10 transition-all" />
        
        <Logo size="sm" showText={false} className="mr-1" />
        
        <div className={`w-10 h-10 bg-gradient-to-br ${config.color} rounded-xl flex items-center justify-center shadow-lg hover-scale`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <div className="hidden sm:block">
          <h1 className="text-xl font-bold text-foreground tracking-tight">{config.title}</h1>
          <p className="text-sm text-muted-foreground">{config.subtitle}</p>
        </div>
      </div>

      {/* Center Section - Quick Actions (Hidden on mobile) */}
      <div className="hidden lg:flex items-center gap-2 bg-muted/30 p-2 rounded-2xl">
        {quickActions.slice(0, 4).map((action, index) => (
          <Button
            key={index}
            variant="ghost"
            size="sm"
            onClick={() => {
              if (action.action === 'dashboard') {
                navigate(`/dashboard/${role}`);
              } else if (action.action === 'add-property') {
                navigate(`/dashboard/${role}/add-property`);
              } else if (action.action === 'messages') {
                navigate(`/dashboard/${role}/messages`);
              } else if (action.action === 'inspections') {
                navigate(`/dashboard/${role}/inspections`);
              } else if (action.action === 'analytics') {
                navigate(`/dashboard/${role}/analytics`);
              } else if (action.action === 'wallet') {
                navigate(`/dashboard/${role}/wallet`);
              } else {
                onQuickAction?.(action.action);
              }
            }}
            className="h-10 px-4 hover:bg-background hover:shadow-sm transition-all duration-200"
          >
            <action.icon className={`h-4 w-4 mr-2 ${action.color}`} />
            <span className="font-medium">{action.label}</span>
          </Button>
        ))}
      </div>

      {/* Right Section - Notifications & Profile */}
      <div className="flex items-center gap-3">
        {/* Notification Button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onQuickAction?.('notifications')}
          className="relative h-10 w-10 rounded-full hover:bg-primary/10 transition-all duration-200 group"
        >
          <Bell className="h-4 w-4 group-hover:scale-110 transition-transform" />
          {unreadCount > 0 && (
            <div className="absolute -top-1 -right-1 min-w-5 h-5 bg-destructive rounded-full text-[10px] text-white flex items-center justify-center font-medium animate-pulse px-1">
              {unreadCount > 99 ? '99+' : unreadCount}
            </div>
          )}
        </Button>

        {/* Mobile Menu Button */}
        <Button
          variant="ghost"
          size="sm"
          className="lg:hidden h-10 w-10 rounded-full"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          <Menu className="h-4 w-4" />
        </Button>

        {/* Profile Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-auto p-2 hover:bg-primary/5 rounded-2xl group">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Avatar className="h-10 w-10 border-2 border-primary/20 shadow-md group-hover:scale-105 transition-transform">
                    <AvatarFallback className={`bg-gradient-to-br ${config.color} text-white text-sm font-bold`}>
                      {user?.name?.charAt(0) || user?.email?.charAt(0) || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-0.5 -right-0.5">
                    <div className="w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                      <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>
                    </div>
                  </div>
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-semibold text-foreground">{user?.name || 'Professional'}</p>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                    <p className="text-xs text-muted-foreground font-medium">{config.badgeText}</p>
                  </div>
                </div>
                <ChevronDown className="h-4 w-4 text-muted-foreground group-hover:rotate-180 transition-transform" />
              </div>
            </Button>
          </DropdownMenuTrigger>
          
          <DropdownMenuContent align="end" className="w-96 p-0 border-0 shadow-2xl">
            {/* Scrollable Profile Info Section */}
            <ScrollArea className="max-h-[80vh]">
              <div className="p-6 bg-gradient-to-br from-primary/10 via-background to-accent/10 border-b animate-fade-in">
                <div className="flex items-start gap-4 mb-6">
                  <div className="relative group">
                    <Avatar className="h-20 w-20 border-4 border-primary/30 shadow-xl transition-all duration-300 group-hover:scale-105">
                      <AvatarFallback className={`bg-gradient-to-br ${config.color} text-white font-bold text-2xl`}>
                        {user?.name?.charAt(0) || user?.email?.charAt(0) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute -bottom-2 -right-2 transition-transform duration-300 group-hover:scale-110">
                      <div className="w-7 h-7 bg-emerald-500 rounded-full flex items-center justify-center border-3 border-white shadow-lg">
                        <Icon className="w-3 h-3 text-white" />
                      </div>
                    </div>
                    <div className="absolute inset-0 rounded-full bg-primary/20 scale-0 group-hover:scale-100 transition-transform duration-300" />
                  </div>
                  
                  <div className="flex-1 space-y-3">
                    <div className="space-y-2">
                      <h3 className="font-bold text-xl text-foreground tracking-tight">
                        {user?.name || 'Professional'}
                      </h3>
                      <div className="flex items-center gap-2">
                        <Badge 
                          variant="outline" 
                          className="bg-emerald-50 text-emerald-700 border-emerald-200 text-xs font-semibold hover-scale"
                        >
                          <Star className="w-3 h-3 mr-1.5 fill-current" />
                          {config.badgeText}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          <TrendingUp className="w-3 h-3 mr-1" />
                          Pro
                        </Badge>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground font-medium">{user?.email}</p>
                    
                    {/* Enhanced Stats Grid */}
                    <div className="grid grid-cols-2 gap-3 pt-3">
                      <Card className="p-3 border-0 bg-blue-50 hover-scale">
                        <div className="text-center">
                          <div className="text-lg font-bold text-blue-600">5</div>
                          <div className="text-xs text-blue-500 font-medium">Properties</div>
                        </div>
                      </Card>
                      <Card className="p-3 border-0 bg-green-50 hover-scale">
                        <div className="text-center">
                          <div className="text-lg font-bold text-green-600">₦2.5M</div>
                          <div className="text-xs text-green-500 font-medium">In Escrow</div>
                        </div>
                      </Card>
                    </div>
                  </div>
                </div>
                
                {/* Modern KYC Widget */}
                <div className="transform transition-all duration-300 hover:scale-[1.02]">
                  <KycTierUpgradeWidget 
                    currentTier="tier_1_basic" 
                    userRole={role} 
                    userId={user?.id || ''} 
                  />
                </div>
              </div>
              
              {/* Quick Actions Grid */}
              <div className="p-4 border-b">
                <h4 className="text-sm font-semibold text-foreground mb-3">Quick Actions</h4>
                <div className="grid grid-cols-3 gap-2">
                  {quickActions.map((action, index) => (
                    <Button
                      key={index}
                      variant="ghost"
                      size="sm"
                      className="h-auto p-3 flex flex-col items-center gap-2 hover:bg-primary/5 transition-all"
                      onClick={() => {
                      if (action.action === 'dashboard') {
                        navigate(`/dashboard/${role}`);
                      } else if (action.action === 'add-property') {
                        navigate(`/dashboard/${role}/add-property`);
                      } else if (action.action === 'messages') {
                        navigate(`/dashboard/${role}/messages`);
                      } else if (action.action === 'inspections') {
                        navigate(`/dashboard/${role}/inspections`);
                      } else if (action.action === 'analytics') {
                        navigate(`/dashboard/${role}/analytics`);
                      } else if (action.action === 'wallet') {
                        navigate(`/dashboard/${role}/wallet`);
                      } else {
                        onQuickAction?.(action.action);
                      }
                      }}
                    >
                      <action.icon className={`h-4 w-4 ${action.color}`} />
                      <span className="text-xs font-medium">{action.label}</span>
                    </Button>
                  ))}
                </div>
              </div>
              
              {/* Menu Items */}
              <div className="p-2">
                {menuItems.map((item, index) => (
                  <DropdownMenuItem 
                    key={index}
                    className="cursor-pointer p-4 rounded-lg m-1 hover:bg-primary/5 transition-all" 
                    onClick={() => {
                      if (item.path) {
                        navigate(item.path);
                      } else if (item.action) {
                        onQuickAction?.(item.action);
                      }
                    }}
                  >
                    <item.icon className="h-5 w-5 mr-4 text-muted-foreground" />
                    <span className="font-medium">{item.label}</span>
                  </DropdownMenuItem>
                ))}
                
                <DropdownMenuSeparator className="my-2" />
                
                <DropdownMenuItem 
                  className="cursor-pointer p-4 rounded-lg m-1 text-destructive focus:text-destructive focus:bg-destructive/5 transition-all" 
                  onClick={async () => {
                    await signOut();
                    navigate('/');
                  }}
                >
                  <LogOut className="h-5 w-5 mr-4" />
                  <span className="font-medium">Sign Out</span>
                </DropdownMenuItem>
              </div>
            </ScrollArea>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Mobile Quick Actions Overlay */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={() => setIsMenuOpen(false)} />
          <div className="absolute top-20 right-4 left-4">
            <Card className="p-4 shadow-2xl border-0 animate-scale-in">
              <div className="grid grid-cols-2 gap-3">
                {quickActions.map((action, index) => (
                  <Button
                    key={index}
                    variant="ghost"
                    className="h-16 flex flex-col items-center gap-2 hover:bg-primary/5"
                    onClick={() => {
                      setIsMenuOpen(false);
                      if (action.action === 'dashboard') {
                        navigate(`/dashboard/${role}`);
                      } else if (action.action === 'add-property') {
                        navigate(`/dashboard/${role}/add-property`);
                      } else if (action.action === 'messages') {
                        navigate(`/dashboard/${role}/messages`);
                      } else if (action.action === 'inspections') {
                        navigate(`/dashboard/${role}/inspections`);
                      } else if (action.action === 'analytics') {
                        navigate(`/dashboard/${role}/analytics`);
                      } else if (action.action === 'wallet') {
                        navigate(`/dashboard/${role}/wallet`);
                      } else {
                        onQuickAction?.(action.action);
                      }
                    }}
                  >
                    <action.icon className={`h-5 w-5 ${action.color}`} />
                    <span className="text-xs font-medium">{action.label}</span>
                  </Button>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};