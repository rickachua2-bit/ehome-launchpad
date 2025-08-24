import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  Crown, 
  Zap, 
  Star, 
  ArrowUp, 
  Clock,
  CheckCircle2,
  AlertTriangle
} from "lucide-react";
import { useProviderSubscriptions, SubscriptionPlan } from "@/hooks/useProviderSubscriptions";
import { useToast } from "@/hooks/use-toast";

interface ProviderUpgradePromptProps {
  providerType: string;
  providerId: string;
  currentUploadCount: number;
  onUpgrade?: () => void;
}

export function ProviderUpgradePrompt({ 
  providerType, 
  providerId, 
  currentUploadCount,
  onUpgrade 
}: ProviderUpgradePromptProps) {
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { 
    availablePlans, 
    providerLimits, 
    hasActiveExpansionPlan,
    getExpansionDaysRemaining,
    loading 
  } = useProviderSubscriptions(providerType, providerId);
  const { toast } = useToast();

  const expansionPlans = availablePlans.filter(plan => plan.plan_type === 'expansion');
  const featuredPlans = availablePlans.filter(plan => plan.plan_type === 'featured');
  
  const freeLimit = providerLimits?.free_upload_limit || 20;
  const isAtLimit = currentUploadCount >= freeLimit;
  const hasActivePlan = hasActiveExpansionPlan();
  const daysRemaining = getExpansionDaysRemaining();

  const handleUpgrade = (plan: SubscriptionPlan) => {
    setSelectedPlan(plan);
    // Here you would integrate with payment processor
    toast({
      title: "Upgrade Process",
      description: "This would redirect to payment gateway in production",
    });
    
    if (onUpgrade) {
      onUpgrade();
    }
    setIsDialogOpen(false);
  };

  if (loading) {
    return (
      <Card className="border-accent/20">
        <CardContent className="p-6">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-muted animate-pulse rounded" />
            <span className="text-sm text-muted-foreground">Loading subscription info...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Show current plan status if user has active expansion
  if (hasActivePlan) {
    return (
      <Card className="border-success/20 bg-success/5">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Crown className="h-5 w-5 text-success" />
              <div>
                <p className="font-medium text-success">Expansion Plan Active</p>
                <p className="text-sm text-muted-foreground">
                  {daysRemaining} days remaining • Limit: {freeLimit + (providerLimits?.expansion_bonus_uploads || 50)}
                </p>
              </div>
            </div>
            <Badge className="bg-success/10 text-success border-success/20">
              {currentUploadCount}/{freeLimit + (providerLimits?.expansion_bonus_uploads || 50)}
            </Badge>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Show upgrade prompt when at or near limit
  if (isAtLimit || currentUploadCount >= freeLimit - 5) {
    return (
      <Card className="border-destructive/20 bg-destructive/5">
        <CardHeader className="pb-3">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            <CardTitle className="text-lg text-destructive">
              {isAtLimit ? 'Upload Limit Reached!' : 'Almost at Upload Limit'}
            </CardTitle>
          </div>
          <CardDescription>
            You have used {currentUploadCount} of {freeLimit} free uploads. 
            {isAtLimit ? ' Upgrade now to continue uploading.' : ' Upgrade to avoid interruption.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-3">
            <div className="bg-background rounded-lg p-3 border">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">Current Usage</span>
                <span className="text-sm text-muted-foreground">
                  {currentUploadCount}/{freeLimit}
                </span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all ${
                    isAtLimit ? 'bg-destructive' : 'bg-accent'
                  }`}
                  style={{ width: `${Math.min((currentUploadCount / freeLimit) * 100, 100)}%` }}
                />
              </div>
            </div>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="w-full" size="lg">
                  <ArrowUp className="h-4 w-4 mr-2" />
                  Upgrade Now
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Crown className="h-5 w-5 text-primary" />
                    Upgrade Your Plan
                  </DialogTitle>
                  <DialogDescription>
                    Choose a plan that works best for your {providerType} business
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                  {/* Expansion Plans */}
                  <div>
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <Zap className="h-4 w-4" />
                      Expansion Plans
                    </h4>
                    <div className="grid gap-3">
                      {expansionPlans.map((plan) => (
                        <Card key={plan.id} className="cursor-pointer hover:border-primary transition-colors">
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <h5 className="font-medium">{plan.plan_name}</h5>
                                  <Badge variant="secondary">+{plan.extra_uploads} uploads</Badge>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                  Extends your limit to {freeLimit + (plan.extra_uploads || 0)} total uploads
                                </p>
                                <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                                  <span className="flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    {plan.duration_days} days
                                  </span>
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-2xl font-bold">₦{plan.price.toLocaleString()}</div>
                                <Button 
                                  onClick={() => handleUpgrade(plan)}
                                  className="mt-2"
                                >
                                  Subscribe
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>

                  {/* Featured Plans Info */}
                  {featuredPlans.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <Star className="h-4 w-4" />
                        Featured Listings
                      </h4>
                      <Card>
                        <CardContent className="p-4">
                          <p className="text-sm text-muted-foreground mb-3">
                            Make your listings stand out! Featured listings appear at the top of search results 
                            and on the homepage with a special badge.
                          </p>
                          <Button variant="outline" className="w-full">
                            <Star className="h-4 w-4 mr-2" />
                            Learn About Featured Listings
                          </Button>
                        </CardContent>
                      </Card>
                    </div>
                  )}
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Show upgrade suggestion when getting close to limit
  if (currentUploadCount >= freeLimit * 0.7) {
    return (
      <Card className="border-accent/20">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-full bg-accent/10">
                <ArrowUp className="h-4 w-4 text-accent" />
              </div>
              <div>
                <p className="font-medium">Consider Upgrading</p>
                <p className="text-sm text-muted-foreground">
                  {currentUploadCount}/{freeLimit} uploads used
                </p>
              </div>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  View Plans
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Subscription Plans</DialogTitle>
                  <DialogDescription>
                    Unlock more uploads and premium features for your {providerType} business
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4">
                  {availablePlans.map((plan) => (
                    <Card key={plan.id} className="cursor-pointer hover:border-primary">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-center">
                          <div>
                            <h5 className="font-medium">{plan.plan_name}</h5>
                            <p className="text-sm text-muted-foreground">
                              {plan.plan_type === 'expansion' && `+${plan.extra_uploads} uploads`}
                            </p>
                          </div>
                          <div className="text-right">
                            <div className="font-bold">₦{plan.price.toLocaleString()}</div>
                            <Button size="sm" onClick={() => handleUpgrade(plan)}>
                              Select
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>
    );
  }

  return null;
}