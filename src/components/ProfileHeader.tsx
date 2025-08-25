import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Bell, MessageSquare, Plus, Wallet, Shield, Crown } from "lucide-react";
import { useCustomAuth } from "@/hooks/useCustomAuth";
import { KycTierUpgradeWidget } from "./KycTierUpgradeWidget";

interface ProfileHeaderProps {
  role: "agent" | "developer";
  onQuickAction?: (action: string) => void;
}

export const ProfileHeader = ({ role, onQuickAction }: ProfileHeaderProps) => {
  const { user } = useCustomAuth();
  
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
    <Card className="border-0 bg-gradient-to-r from-primary/5 via-white to-accent/5 shadow-soft">
      <CardContent className="p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          {/* Profile Section */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <Avatar className="h-16 w-16 border-4 border-white shadow-medium">
                <AvatarImage src="" />
                <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-white text-lg font-semibold">
                  {user?.name?.charAt(0) || user?.email?.charAt(0) || 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="absolute -bottom-1 -right-1">
                <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center border-2 border-white">
                  <Icon className="w-3 h-3 text-white" />
                </div>
              </div>
            </div>
            
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-foreground">
                  {user?.name || 'Professional'}
                </h1>
                <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full mr-2"></div>
                  {config.badgeText}
                </Badge>
              </div>
              <p className="text-muted-foreground font-medium">{config.subtitle}</p>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
            </div>
          </div>

          {/* Quick Actions & KYC */}
          <div className="flex items-center gap-3">
            <KycTierUpgradeWidget 
              currentTier="tier_1_basic" 
              userRole={role} 
              userId={user?.id || ''} 
            />
            
            {/* Quick Action Buttons */}
            <div className="hidden sm:flex items-center gap-2">
              <Button
                variant="outline"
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
                variant="outline"
                size="sm"
                onClick={() => onQuickAction?.('messages')}
                className="hover:bg-primary/5"
              >
                <MessageSquare className="h-4 w-4" />
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => onQuickAction?.('wallet')}
                className="hover:bg-primary/5"
              >
                <Wallet className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};