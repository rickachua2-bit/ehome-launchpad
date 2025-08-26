import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Bell, MessageSquare, Plus, Wallet, Shield, Crown, User, Settings, LogOut, ChevronDown } from "lucide-react";
import { useCustomAuth } from "@/hooks/useCustomAuth";
import { KycTierUpgradeWidget } from "./KycTierUpgradeWidget";
import { useNavigate } from "react-router-dom";

interface ProfileHeaderProps {
  role: "agent" | "developer";
  onQuickAction?: (action: string) => void;
}

export const ProfileHeader = ({ role, onQuickAction }: ProfileHeaderProps) => {
  const { user, signOut } = useCustomAuth();
  const navigate = useNavigate();
  
  const getRoleConfig = () => {
    if (role === "agent") {
      return {
        title: "Agent Dashboard",
        subtitle: "Manage properties and grow your business",
        icon: Shield,
        badgeText: "Agent Active",
        primaryAction: "Add Property"
      };
    }
    return {
      title: "Developer Dashboard", 
      subtitle: "Property financing portfolio",
      icon: Crown,
      badgeText: "Developer Active",
      primaryAction: "Add Property"
    };
  };

  const config = getRoleConfig();
  const Icon = config.icon;

  return (
    <div className="flex items-center justify-between p-4 bg-background/95 backdrop-blur-md border-b border-border/40">
      {/* App Title */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
          <Icon className="w-4 h-4 text-white" />
        </div>
        <h1 className="text-xl font-bold text-foreground">{config.title}</h1>
      </div>

      {/* Right Side - Quick Actions + Profile Menu */}
      <div className="flex items-center gap-3">
        {/* Quick Action Buttons */}
        <div className="hidden sm:flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onQuickAction?.('notifications')}
            className="relative hover:bg-primary/5"
          >
            <Bell className="h-4 w-4" />
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-destructive rounded-full text-[8px] text-white flex items-center justify-center">
              3
            </div>
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onQuickAction?.('messages')}
            className="hover:bg-primary/5"
          >
            <MessageSquare className="h-4 w-4" />
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onQuickAction?.('wallet')}
            className="hover:bg-primary/5"
          >
            <Wallet className="h-4 w-4" />
          </Button>
        </div>

        {/* Profile Dropdown Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-auto p-2 hover:bg-primary/5">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Avatar className="h-8 w-8 border-2 border-primary/20">
                    <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-white text-sm font-semibold">
                      {user?.name?.charAt(0) || user?.email?.charAt(0) || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-0.5 -right-0.5">
                    <div className="w-3 h-3 bg-primary rounded-full flex items-center justify-center border border-white">
                      <div className="w-1 h-1 bg-white rounded-full"></div>
                    </div>
                  </div>
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-medium text-foreground">{user?.name || 'Professional'}</p>
                  <p className="text-xs text-muted-foreground">{config.badgeText}</p>
                </div>
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              </div>
            </Button>
          </DropdownMenuTrigger>
          
          <DropdownMenuContent align="end" className="w-80 p-0">
            {/* Profile Info Section with Modern Design */}
            <div className="p-6 bg-gradient-to-br from-primary/10 via-background to-accent/10 border-b animate-fade-in">
              <div className="flex items-center gap-4 mb-6">
                <div className="relative group">
                  <Avatar className="h-16 w-16 border-3 border-primary/30 shadow-lg transition-all duration-300 group-hover:scale-105">
                    <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-white font-bold text-lg">
                      {user?.name?.charAt(0) || user?.email?.charAt(0) || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-1 -right-1 transition-transform duration-300 group-hover:scale-110">
                    <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                      <Icon className="w-2.5 h-2.5 text-white" />
                    </div>
                  </div>
                  <div className="absolute inset-0 rounded-full bg-primary/20 scale-0 group-hover:scale-100 transition-transform duration-300" />
                </div>
                
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-3">
                    <h3 className="font-bold text-lg text-foreground tracking-tight">
                      {user?.name || 'Professional'}
                    </h3>
                    <Badge 
                      variant="outline" 
                      className="bg-emerald-50 text-emerald-700 border-emerald-200 text-xs font-medium hover-scale"
                    >
                      <div className="w-2 h-2 bg-emerald-500 rounded-full mr-2 animate-pulse"></div>
                      {config.badgeText}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground font-medium">{user?.email}</p>
                  
                  {/* Quick Stats Row */}
                  <div className="flex items-center gap-4 pt-2">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <span className="font-medium">5 Properties</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="font-medium">₦2.5M Escrow</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Modern KYC Widget with Animation */}
              <div className="transform transition-all duration-300 hover:scale-[1.02]">
                <KycTierUpgradeWidget 
                  currentTier="tier_1_basic" 
                  userRole={role} 
                  userId={user?.id || ''} 
                />
              </div>
            </div>
            
            <DropdownMenuSeparator />
            
            {/* Menu Items */}
            <div className="p-2">
              <DropdownMenuItem className="cursor-pointer p-3" onClick={() => navigate(`/dashboard/${role}/profile`)}>
                <User className="h-4 w-4 mr-3" />
                <span>Profile Settings</span>
              </DropdownMenuItem>
              
              <DropdownMenuItem className="cursor-pointer p-3" onClick={() => onQuickAction?.('wallet')}>
                <Wallet className="h-4 w-4 mr-3" />
                <span>Wallet & Earnings</span>
              </DropdownMenuItem>
              
              <DropdownMenuItem className="cursor-pointer p-3" onClick={() => navigate(`/dashboard/${role}/settings`)}>
                <Settings className="h-4 w-4 mr-3" />
                <span>Account Settings</span>
              </DropdownMenuItem>
              
              <DropdownMenuSeparator />
              
              <DropdownMenuItem 
                className="cursor-pointer p-3 text-destructive focus:text-destructive" 
                onClick={async () => {
                  await signOut();
                  navigate('/');
                }}
              >
                <LogOut className="h-4 w-4 mr-3" />
                <span>Sign Out</span>
              </DropdownMenuItem>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
};