import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Shield, Wallet, ArrowUpRight, Crown } from "lucide-react";
import { useCustomAuth } from "@/hooks/useCustomAuth";
import { useNavigate } from "react-router-dom";

interface DashboardHeaderProps {
  role: "agent" | "developer";
  walletBalance?: number;
  kycTier?: number;
  kycProgress?: number;
}

export const DashboardHeader = ({ 
  role, 
  walletBalance = 125450, 
  kycTier = 1, 
  kycProgress = 33 
}: DashboardHeaderProps) => {
  const { user } = useCustomAuth();
  const navigate = useNavigate();

  const getTierInfo = (tier: number) => {
    switch (tier) {
      case 1:
        return { name: "Tier 1", label: "Basic Verified", color: "text-blue-600", bgColor: "bg-blue-100" };
      case 2:
        return { name: "Tier 2", label: "Advanced Verified", color: "text-green-600", bgColor: "bg-green-100" };
      case 3:
        return { name: "Tier 3", label: "Premium Verified", color: "text-purple-600", bgColor: "bg-purple-100" };
      default:
        return { name: "Tier 1", label: "Basic Verified", color: "text-blue-600", bgColor: "bg-blue-100" };
    }
  };

  const tierInfo = getTierInfo(kycTier);

  return (
    <div className="grid gap-4 lg:grid-cols-12 lg:gap-6 mb-6">
      {/* Profile Greeting - Left */}
      <div className="lg:col-span-5">
        <Card className="border-0 shadow-soft bg-gradient-to-r from-primary/5 via-background to-accent/5 h-full">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="relative">
                <Avatar className="h-14 w-14 border-2 border-primary/20">
                  <AvatarFallback className="bg-primary/10 text-primary font-semibold text-lg">
                    {user?.name?.charAt(0) || (role === 'agent' ? 'A' : 'D')}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute -bottom-1 -right-1">
                  <div className="w-4 h-4 bg-primary rounded-full flex items-center justify-center border border-white">
                    <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                  </div>
                </div>
              </div>
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-gradient mb-1">
                  Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}!
                </h1>
                <p className="text-foreground font-medium text-lg">{user?.name || `${role.charAt(0).toUpperCase() + role.slice(1)}`}</p>
                <div className="flex items-center gap-2 mt-2">
                  <Badge className={`${tierInfo.bgColor} ${tierInfo.color} text-xs border-0`}>
                    <Shield className="w-3 h-3 mr-1" />
                    {tierInfo.name} {role.charAt(0).toUpperCase() + role.slice(1)}
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* KYC Summary - Middle */}
      <div className="lg:col-span-4">
        <Card className="border-0 shadow-soft h-full hover:shadow-medium transition-all duration-300">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-primary/10">
                <Shield className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">{tierInfo.name} Verification</h3>
                <p className="text-sm text-muted-foreground">{tierInfo.label}</p>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Progress</span>
                <span className="font-medium">{kycProgress}%</span>
              </div>
              <Progress value={kycProgress} className="h-2" />
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full hover:bg-primary hover:text-white"
                onClick={() => navigate(`/dashboard/${role}/profile`)}
              >
                <Crown className="w-4 h-4 mr-2" />
                Upgrade Tier
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Wallet Balance - Right */}
      <div className="lg:col-span-3">
        <Card 
          className="border-0 shadow-soft bg-gradient-to-br from-primary/5 to-accent/5 h-full hover:shadow-medium transition-all duration-300 cursor-pointer group"
          onClick={() => navigate(`/dashboard/${role}/wallet`)}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                <Wallet className="h-5 w-5 text-primary" />
              </div>
              <Button variant="ghost" size="sm" className="h-auto p-1">
                <ArrowUpRight className="h-4 w-4" />
              </Button>
            </div>
            <div className="space-y-1">
              <p className="text-2xl font-bold text-primary">₦{walletBalance.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">Available Balance</p>
              <p className="text-xs text-green-600">+12% this month</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};