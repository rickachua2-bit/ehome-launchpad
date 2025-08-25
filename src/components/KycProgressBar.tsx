import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Shield, 
  IdCard, 
  Briefcase, 
  Award, 
  CheckCircle, 
  Clock,
  ArrowRight
} from "lucide-react";
import { cn } from "@/lib/utils";

interface KycTier {
  id: string;
  name: string;
  icon: typeof IdCard;
  status: "completed" | "current" | "locked";
  description: string;
}

interface KycProgressBarProps {
  currentTier?: string;
  onUpgrade?: () => void;
}

export const KycProgressBar = ({ 
  currentTier = "tier_1_basic",
  onUpgrade 
}: KycProgressBarProps) => {
  const tiers: KycTier[] = [
    {
      id: "tier_1_basic",
      name: "Basic Verification",
      icon: IdCard,
      status: "completed",
      description: "Identity & Government ID verified"
    },
    {
      id: "tier_2_verified",
      name: "Professional",
      icon: Briefcase,
      status: currentTier === "tier_1_basic" ? "current" : "completed",
      description: "Business documents & credentials"
    },
    {
      id: "tier_3_premium",
      name: "Premium",
      icon: Award,
      status: currentTier === "tier_3_premium" ? "completed" : "locked",
      description: "Enhanced verification & benefits"
    }
  ];

  const getCurrentTierIndex = () => {
    return tiers.findIndex(tier => tier.id === currentTier);
  };

  const getProgressPercentage = () => {
    const currentIndex = getCurrentTierIndex();
    return ((currentIndex + 1) / tiers.length) * 100;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-5 w-5 text-emerald-600" />;
      case "current":
        return <Clock className="h-5 w-5 text-primary" />;
      default:
        return <Shield className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "current":
        return "bg-primary/10 text-primary border-primary/20";
      default:
        return "bg-muted text-muted-foreground border-muted";
    }
  };

  return (
    <Card className="shadow-soft border-0 bg-gradient-to-br from-primary/3 via-white to-accent/3">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Verification Progress
          </CardTitle>
          <Badge variant="outline" className="bg-white border-primary/20 text-primary">
            Tier {getCurrentTierIndex() + 1} of {tiers.length}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Verification Level</span>
            <span className="font-medium text-primary">{getProgressPercentage().toFixed(0)}% Complete</span>
          </div>
          <Progress value={getProgressPercentage()} className="h-3" />
        </div>

        {/* Tier Steps */}
        <div className="space-y-3">
          {tiers.map((tier, index) => {
            const Icon = tier.icon;
            const isConnected = index < tiers.length - 1;
            
            return (
              <div key={tier.id} className="relative">
                <div className={cn(
                  "flex items-center gap-4 p-4 rounded-xl border-2 transition-all duration-300",
                  tier.status === "completed" && "bg-emerald-50 border-emerald-200 hover:bg-emerald-100",
                  tier.status === "current" && "bg-primary/5 border-primary/30 hover:bg-primary/10",
                  tier.status === "locked" && "bg-muted/30 border-muted"
                )}>
                  <div className={cn(
                    "w-12 h-12 rounded-full flex items-center justify-center border-2",
                    tier.status === "completed" && "bg-emerald-100 border-emerald-300",
                    tier.status === "current" && "bg-primary/10 border-primary/30",
                    tier.status === "locked" && "bg-muted border-muted"
                  )}>
                    {tier.status === "completed" ? (
                      <CheckCircle className="h-6 w-6 text-emerald-600" />
                    ) : (
                      <Icon className={cn(
                        "h-6 w-6",
                        tier.status === "current" ? "text-primary" : "text-muted-foreground"
                      )} />
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className={cn(
                        "font-semibold",
                        tier.status === "completed" && "text-emerald-800",
                        tier.status === "current" && "text-primary",
                        tier.status === "locked" && "text-muted-foreground"
                      )}>
                        {tier.name}
                      </h3>
                      <Badge 
                        variant="outline" 
                        className={cn("text-xs", getStatusColor(tier.status))}
                      >
                        {tier.status === "completed" ? "Completed" : 
                         tier.status === "current" ? "In Progress" : "Locked"}
                      </Badge>
                    </div>
                    <p className={cn(
                      "text-sm",
                      tier.status === "locked" ? "text-muted-foreground" : "text-foreground"
                    )}>
                      {tier.description}
                    </p>
                  </div>
                  
                  {tier.status === "current" && (
                    <Button 
                      onClick={onUpgrade}
                      size="sm" 
                      className="bg-primary hover:bg-primary-dark"
                    >
                      Upgrade
                      <ArrowRight className="h-4 w-4 ml-1" />
                    </Button>
                  )}
                </div>
                
                {/* Connection Line */}
                {isConnected && (
                  <div className="absolute left-[2.75rem] top-[4.5rem] w-0.5 h-4 bg-muted"></div>
                )}
              </div>
            );
          })}
        </div>

        {/* Benefits Summary */}
        <div className="p-4 bg-gradient-to-r from-primary/5 to-accent/5 rounded-xl border border-primary/10">
          <div className="flex items-start gap-3">
            <Shield className="h-5 w-5 text-primary mt-0.5" />
            <div>
              <h4 className="font-medium text-primary mb-1">Current Benefits</h4>
              <p className="text-sm text-muted-foreground">
                {currentTier === "tier_1_basic" && "Basic property listings • Standard support • Profile verification"}
                {currentTier === "tier_2_verified" && "Enhanced listings • Priority support • Business verification • Advanced analytics"}
                {currentTier === "tier_3_premium" && "Premium features • VIP support • White-label options • Advanced tools"}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};