import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Shield, 
  TrendingUp, 
  Star,
  Building,
  CreditCard,
  MapPin,
  Hash,
  ArrowRight,
  CheckCircle,
  Lock,
  Clock,
  AlertCircle,
  Trophy,
  Zap,
  Eye,
  FileText,
  Users,
  Calendar,
  Award,
  Sparkles
} from 'lucide-react';
import { KycDocumentUpload } from './KycDocumentUpload';
import { KycTier } from '@/hooks/useKycTiers';
import { useToast } from '@/hooks/use-toast';

interface KycTierUpgradeWidgetProps {
  currentTier: KycTier;
  userRole: 'agent' | 'developer';
  userId: string;
  propertiesCount?: number;
  maxProperties?: number;
  escrowLimit?: number;
}

interface TierBenefits {
  tier: KycTier;
  name: string;
  badge: string;
  properties: string;
  escrow: string;
  features: string[];
  requirements: string[];
  color: string;
  icon: React.ComponentType<{ className?: string }>;
}

const tierBenefits: TierBenefits[] = [
  {
    tier: 'tier_1_basic',
    name: 'Basic Verification',
    badge: 'Tier 1',
    properties: '5 listings',
    escrow: '₦500k limit',
    features: ['Property listings', 'Basic inspections', 'Client messaging'],
    requirements: ['NIN Number', 'Government ID'],
    color: 'bg-blue-500',
    icon: Shield
  },
  {
    tier: 'tier_2_business_lite',
    name: 'Business Verified',
    badge: 'Tier 2',
    properties: '20 listings',
    escrow: '₦5M limit',
    features: ['Featured listings', 'Priority support', 'Business dashboard', 'Advanced analytics'],
    requirements: ['CAC Certificate', 'Proof of Office Address'],
    color: 'bg-green-500',
    icon: Building
  },
  {
    tier: 'tier_3_verified_business',
    name: 'Fully Verified',
    badge: 'Tier 3',
    properties: 'Unlimited',
    escrow: 'No limit',
    features: ['Premium services', 'Priority placement', 'VIP support', 'API access', 'White-label options'],
    requirements: ['TIN Number', 'Address verification', 'Manual review'],
    color: 'bg-purple-500',
    icon: Star
  }
];

export const KycTierUpgradeWidget: React.FC<KycTierUpgradeWidgetProps> = ({
  currentTier,
  userRole,
  userId,
  propertiesCount = 0,
  maxProperties = 5,
  escrowLimit = 500000
}) => {
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [selectedUpgradeTier, setSelectedUpgradeTier] = useState<KycTier>('tier_2_business_lite');
  const [activeTab, setActiveTab] = useState('overview');
  const [isAnimating, setIsAnimating] = useState(false);
  const { toast } = useToast();

  const getCurrentTierInfo = () => {
    return tierBenefits.find(tier => tier.tier === currentTier) || tierBenefits[0];
  };

  const getNextTierInfo = () => {
    const currentIndex = tierBenefits.findIndex(tier => tier.tier === currentTier);
    return currentIndex < tierBenefits.length - 1 ? tierBenefits[currentIndex + 1] : null;
  };

  const currentTierInfo = getCurrentTierInfo();
  const nextTierInfo = getNextTierInfo();
  const CurrentIcon = currentTierInfo.icon;

  const getProgressPercentage = () => {
    if (currentTier === 'tier_3_verified_business') return 100;
    if (currentTier === 'tier_2_business_lite') return 66;
    return 33;
  };

  const formatCurrency = (amount: number) => {
    if (amount >= 1000000) {
      return `₦${(amount / 1000000).toFixed(1)}M`;
    } else if (amount >= 1000) {
      return `₦${(amount / 1000).toFixed(0)}k`;
    }
    return `₦${amount}`;
  };

  const handleUpgradeClick = (tier: KycTier) => {
    setIsAnimating(true);
    setTimeout(() => {
      setSelectedUpgradeTier(tier);
      setUpgradeModalOpen(true);
      setIsAnimating(false);
    }, 200);
    
    toast({
      title: "Starting KYC Upgrade",
      description: `Preparing documents for ${tierBenefits.find(t => t.tier === tier)?.badge} verification`,
      duration: 3000,
    });
  };

  const getTierComparison = () => {
    const currentIndex = tierBenefits.findIndex(tier => tier.tier === currentTier);
    return tierBenefits.map((tier, index) => ({
      ...tier,
      isCurrent: index === currentIndex,
      isNext: index === currentIndex + 1,
      isAvailable: index <= currentIndex + 1,
      isCompleted: index < currentIndex
    }));
  };

  const renderFeatureList = (features: string[], limit = 3) => (
    <div className="space-y-2">
      {features.slice(0, limit).map((feature, index) => (
        <div key={index} className="flex items-center gap-2 text-sm group">
          <CheckCircle className="w-4 h-4 text-emerald-500 group-hover:scale-110 transition-transform" />
          <span className="group-hover:text-primary transition-colors">{feature}</span>
        </div>
      ))}
      {features.length > limit && (
        <div className="text-sm text-muted-foreground font-medium">
          +{features.length - limit} more features
        </div>
      )}
    </div>
  );

  const renderRequirementsList = (requirements: string[]) => (
    <div className="space-y-2">
      {requirements.map((requirement, index) => (
        <div key={index} className="flex items-center gap-2 text-sm">
          <Clock className="w-4 h-4 text-amber-500" />
          <span>{requirement}</span>
        </div>
      ))}
    </div>
  );

  const renderTierCard = (tier: TierBenefits & { isCurrent: boolean; isNext: boolean; isAvailable: boolean; isCompleted: boolean }) => {
    const TierIcon = tier.icon;
    
    return (
      <Card 
        key={tier.tier}
        className={`
          relative transition-all duration-300 hover:shadow-lg border-2
          ${tier.isCurrent 
            ? 'border-primary bg-gradient-to-br from-primary/10 to-primary/5 shadow-md' 
            : tier.isNext 
              ? 'border-dashed border-primary/50 bg-gradient-to-br from-accent/5 to-accent/10 hover:border-primary hover:shadow-xl cursor-pointer group' 
              : tier.isCompleted
                ? 'border-emerald-500 bg-gradient-to-br from-emerald/10 to-emerald/5'
                : 'border-muted bg-muted/10 opacity-60'
          }
          ${tier.isNext ? 'hover-scale' : ''}
        `}
        onClick={() => tier.isNext && handleUpgradeClick(tier.tier)}
      >
        <CardContent className="p-4">
          {tier.isCurrent && (
            <Badge className="absolute -top-2 left-4 bg-primary text-primary-foreground animate-pulse">
              <Award className="w-3 h-3 mr-1" />
              Current Tier
            </Badge>
          )}
          
          {tier.isCompleted && (
            <Badge className="absolute -top-2 left-4 bg-emerald-500 text-white">
              <CheckCircle className="w-3 h-3 mr-1" />
              Completed
            </Badge>
          )}
          
          <div className="flex items-center gap-3 mb-4">
            <div className={`p-3 rounded-xl ${tier.color} text-white shadow-lg ${tier.isNext ? 'group-hover:scale-110' : ''} transition-transform`}>
              <TierIcon className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-lg">{tier.badge}</h4>
              <p className="text-sm text-muted-foreground">{tier.name}</p>
            </div>
            {tier.isNext && (
              <Sparkles className="w-5 h-5 text-primary animate-pulse" />
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="p-2 bg-muted/50 rounded-lg">
              <div className="text-xs text-muted-foreground mb-1">Properties</div>
              <div className="font-bold text-primary">{tier.properties}</div>
            </div>
            <div className="p-2 bg-muted/50 rounded-lg">
              <div className="text-xs text-muted-foreground mb-1">Escrow</div>
              <div className="font-bold text-emerald-600">{tier.escrow}</div>
            </div>
          </div>

          <Tabs defaultValue="features" className="w-full">
            <TabsList className="grid w-full grid-cols-2 h-8">
              <TabsTrigger value="features" className="text-xs">Features</TabsTrigger>
              <TabsTrigger value="requirements" className="text-xs">Requirements</TabsTrigger>
            </TabsList>
            <TabsContent value="features" className="mt-3">
              {renderFeatureList(tier.features, 4)}
            </TabsContent>
            <TabsContent value="requirements" className="mt-3">
              {renderRequirementsList(tier.requirements)}
            </TabsContent>
          </Tabs>

          {tier.isNext && (
            <Button
              size="sm"
              className="w-full mt-4 bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 transition-all duration-300"
              onClick={(e) => {
                e.stopPropagation();
                handleUpgradeClick(tier.tier);
              }}
              disabled={isAnimating}
            >
              {isAnimating ? (
                <>
                  <Clock className="w-3 h-3 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Shield className="w-3 h-3 mr-2" />
                  Upgrade to {tier.badge}
                  <ArrowRight className="w-3 h-3 ml-2" />
                </>
              )}
            </Button>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <>
      <Card className="w-full overflow-hidden border-0 shadow-sm bg-gradient-to-br from-background to-muted/20">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-3 text-base">
            <div className="p-2 rounded-lg bg-primary/10 animate-pulse">
              <CurrentIcon className="w-4 h-4 text-primary" />
            </div>
            <span className="flex-1">KYC Status</span>
            <Badge 
              variant="outline" 
              className="bg-primary/5 text-primary border-primary/20 hover-scale transition-all duration-200"
            >
              {currentTierInfo.badge}
            </Badge>
          </CardTitle>
        </CardHeader>

        <ScrollArea className="max-h-96 overflow-y-auto">
          <div className="space-y-4 pr-4">
            {/* Enhanced Progress Section */}
            <div className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-accent/5 rounded-xl p-4 border border-primary/20 hover:border-primary/30 transition-all duration-300">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-accent/10 animate-pulse opacity-30" />
              <div className="relative space-y-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-primary/10 rounded-full">
                      <Trophy className="w-4 h-4 text-primary" />
                    </div>
                    <span className="text-sm font-semibold text-foreground">Verification Progress</span>
                  </div>
                  <Badge className="bg-primary/10 text-primary border-primary/20 font-bold px-3 py-1">
                    {getProgressPercentage()}%
                  </Badge>
                </div>
                <div className="relative">
                  <Progress 
                    value={getProgressPercentage()} 
                    className="w-full h-3 bg-muted/50" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/30 to-accent/30 rounded-full animate-pulse opacity-50" />
                </div>
                <div className="flex items-center justify-between text-xs">
                  <p className="text-muted-foreground">
                    {currentTier === 'tier_3_verified_business' 
                      ? '🎉 Fully verified! All premium features unlocked.' 
                      : `📋 ${nextTierInfo?.requirements.length || 0} documents needed for next tier`
                    }
                  </p>
                  {currentTier !== 'tier_3_verified_business' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 px-2 text-xs text-primary hover:bg-primary/10"
                      onClick={() => handleUpgradeClick(nextTierInfo?.tier || 'tier_2_business_lite')}
                    >
                      View Requirements
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Enhanced Quick Stats with Click Actions */}
            <div className="grid grid-cols-2 gap-3">
              <Card 
                className="p-3 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 border-blue-200 dark:border-blue-800 hover-scale transition-all duration-300 group cursor-pointer"
                onClick={() => {
                  toast({
                    title: "Property Listings",
                    description: `You have ${propertiesCount} out of ${maxProperties === -1 ? 'unlimited' : maxProperties} properties listed.`,
                    duration: 3000,
                  });
                }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Building className="w-4 h-4 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform" />
                  <span className="text-xs text-blue-600 dark:text-blue-400 font-semibold">Properties</span>
                </div>
                <div className="text-lg font-bold text-blue-900 dark:text-blue-100">
                  {propertiesCount} / {maxProperties === -1 ? '∞' : maxProperties}
                </div>
                {maxProperties !== -1 && propertiesCount >= maxProperties * 0.8 && (
                  <div className="flex items-center gap-1 text-xs text-amber-600 mt-1 font-medium animate-pulse">
                    <AlertCircle className="w-3 h-3" />
                    Nearly at limit!
                  </div>
                )}
                <div className="text-xs text-blue-500 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  Click for details
                </div>
              </Card>
              
              <Card 
                className="p-3 bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-950 dark:to-emerald-900 border-emerald-200 dark:border-emerald-800 hover-scale transition-all duration-300 group cursor-pointer"
                onClick={() => {
                  toast({
                    title: "Escrow Capacity",
                    description: `Your current escrow limit: ${escrowLimit === -1 ? 'Unlimited' : formatCurrency(escrowLimit)}`,
                    duration: 3000,
                  });
                }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="w-4 h-4 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform" />
                  <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">Escrow Limit</span>
                </div>
                <div className="text-lg font-bold text-emerald-900 dark:text-emerald-100">
                  {escrowLimit === -1 ? 'No Limit' : formatCurrency(escrowLimit)}
                </div>
                <div className="text-xs text-emerald-500 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  Click for details
                </div>
              </Card>
            </div>

            {/* Current Tier Benefits with Expandable Details */}
            <Card className="p-4 bg-gradient-to-br from-muted/30 to-muted/10 border border-muted hover:border-primary/20 transition-all duration-300">
              <div className="flex items-center justify-between mb-3">
                <h5 className="text-sm font-bold text-foreground flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-500" />
                  Your Current Benefits
                </h5>
                <Badge variant="outline" className="text-xs">
                  {currentTierInfo.badge}
                </Badge>
              </div>
              <div className="grid gap-2 max-h-32 overflow-y-auto">
                {currentTierInfo.features.map((feature, index) => (
                  <div 
                    key={index} 
                    className="flex items-center gap-2 text-sm group p-2 rounded-md hover:bg-muted/50 transition-colors cursor-pointer"
                    onClick={() => {
                      toast({
                        title: "Benefit Active",
                        description: `${feature} is included in your ${currentTierInfo.badge} plan.`,
                        duration: 2000,
                      });
                    }}
                  >
                    <div className="w-2 h-2 bg-primary rounded-full group-hover:scale-125 transition-transform flex-shrink-0"></div>
                    <span className="group-hover:text-primary transition-colors">{feature}</span>
                    <Eye className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity ml-auto" />
                  </div>
                ))}
              </div>
            </Card>

            {/* Enhanced Upgrade CTA with Better UX */}
            {nextTierInfo && (
              <div className="relative overflow-hidden bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 border-2 border-primary/30 rounded-xl p-4 animate-fade-in hover:border-primary/50 transition-all duration-300">
                <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-accent/20 animate-pulse opacity-40" />
                <div className="relative">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="p-2 bg-primary/20 rounded-full group-hover:scale-110 transition-transform">
                      <Zap className="w-5 h-5 text-primary animate-pulse" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-foreground mb-1 text-lg">
                        🚀 Ready for {nextTierInfo.badge}?
                      </h4>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        Upload <span className="font-bold text-primary">{nextTierInfo.requirements.join(' & ')}</span> to unlock:
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="flex items-center gap-2 text-sm p-2 bg-background/50 rounded-lg">
                      <Building className="w-4 h-4 text-accent" />
                      <div>
                        <div className="font-semibold text-accent">{nextTierInfo.properties}</div>
                        <div className="text-xs text-muted-foreground">Properties</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm p-2 bg-background/50 rounded-lg">
                      <Shield className="w-4 h-4 text-emerald-600" />
                      <div>
                        <div className="font-semibold text-emerald-600">{nextTierInfo.escrow}</div>
                        <div className="text-xs text-muted-foreground">Escrow</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <Button 
                      variant="outline"
                      size="sm"
                      className="border-primary/30 text-primary hover:bg-primary/10"
                      onClick={() => {
                        toast({
                          title: "Tier Benefits",
                          description: `${nextTierInfo.badge} includes: ${nextTierInfo.features.slice(0, 2).join(', ')} and more.`,
                          duration: 4000,
                        });
                      }}
                    >
                      <Eye className="w-3 h-3 mr-2" />
                      View Benefits
                    </Button>
                    <Button 
                      className="bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-white shadow-lg hover:shadow-xl transition-all duration-300 hover-scale"
                      size="sm"
                      onClick={() => handleUpgradeClick(nextTierInfo.tier)}
                      disabled={isAnimating}
                    >
                      {isAnimating ? (
                        <>
                          <Clock className="w-3 h-3 mr-2 animate-spin" />
                          Loading...
                        </>
                      ) : (
                        <>
                          <Star className="w-3 h-3 mr-2" />
                          Start Upgrade
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Quick Actions Section */}
            <Card className="p-4 bg-gradient-to-br from-background to-muted/20 border border-muted">
              <h5 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                <Zap className="w-4 h-4 text-primary" />
                Quick Actions
              </h5>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto p-3 flex flex-col items-center gap-2 hover:bg-primary/5"
                  onClick={() => {
                    // Navigate to profile/documents section
                    toast({
                      title: "Documents",
                      description: "Opening document upload section...",
                      duration: 2000,
                    });
                  }}
                >
                  <FileText className="w-4 h-4 text-blue-600" />
                  <span className="text-xs font-medium">Upload Docs</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto p-3 flex flex-col items-center gap-2 hover:bg-primary/5"
                  onClick={() => {
                    toast({
                      title: "Benefits Guide",
                      description: "Learn about all KYC tier benefits and requirements.",
                      duration: 2000,
                    });
                  }}
                >
                  <Award className="w-4 h-4 text-green-600" />
                  <span className="text-xs font-medium">View Guide</span>
                </Button>
              </div>
            </Card>
          </div>
        </ScrollArea>
      </Card>

      {/* Enhanced Upgrade Modal with Scrollable Content */}
      <Dialog open={upgradeModalOpen} onOpenChange={setUpgradeModalOpen}>
        <DialogContent className="max-w-6xl max-h-[95vh] p-0 overflow-hidden">
          <DialogHeader className="p-6 pb-4 border-b bg-gradient-to-r from-primary/5 to-accent/5">
            <DialogTitle className="flex items-center gap-3 text-xl">
              <div className="p-2 bg-primary/10 rounded-full">
                <Shield className="w-5 h-5 text-primary" />
              </div>
              Upgrade Your KYC Tier
            </DialogTitle>
            <DialogDescription className="text-base">
              Complete verification for <span className="font-bold text-primary">
                {tierBenefits.find(t => t.tier === selectedUpgradeTier)?.badge}
              </span> to unlock advanced features and higher limits.
            </DialogDescription>
          </DialogHeader>
          
          <ScrollArea className="flex-1 max-h-[75vh]">
            <div className="p-6">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-3 mb-6">
                  <TabsTrigger value="overview" className="flex items-center gap-2">
                    <Eye className="w-4 h-4" />
                    Overview
                  </TabsTrigger>
                  <TabsTrigger value="documents" className="flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Documents
                  </TabsTrigger>
                  <TabsTrigger value="benefits" className="flex items-center gap-2">
                    <Star className="w-4 h-4" />
                    All Benefits
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="overview">
                  <div className="grid gap-4 lg:grid-cols-3">
                    {getTierComparison().map(tier => renderTierCard(tier))}
                  </div>
                </TabsContent>
                
                <TabsContent value="documents">
                  <KycDocumentUpload
                    userRole={userRole}
                    currentTier={selectedUpgradeTier}
                    showOptionalDocuments={true}
                    isSignupFlow={false}
                  />
                </TabsContent>
                
                <TabsContent value="benefits">
                  <div className="space-y-6">
                    {tierBenefits.map((tier, index) => {
                      const TierIcon = tier.icon;
                      return (
                        <Card key={tier.tier} className="p-6">
                          <div className="flex items-center gap-4 mb-4">
                            <div className={`p-3 rounded-xl ${tier.color} text-white`}>
                              <TierIcon className="w-6 h-6" />
                            </div>
                            <div>
                              <h3 className="text-xl font-bold">{tier.badge} - {tier.name}</h3>
                              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                <span>📊 {tier.properties}</span>
                                <span>💰 {tier.escrow}</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="grid md:grid-cols-2 gap-4">
                            <div>
                              <h4 className="font-semibold mb-2 flex items-center gap-2">
                                <CheckCircle className="w-4 h-4 text-emerald-500" />
                                Features & Benefits
                              </h4>
                              {renderFeatureList(tier.features, tier.features.length)}
                            </div>
                            <div>
                              <h4 className="font-semibold mb-2 flex items-center gap-2">
                                <Clock className="w-4 h-4 text-amber-500" />
                                Requirements
                              </h4>
                              {renderRequirementsList(tier.requirements)}
                            </div>
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </>
  );
};