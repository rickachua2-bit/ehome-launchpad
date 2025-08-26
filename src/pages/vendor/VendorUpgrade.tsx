import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Crown, 
  Check, 
  X, 
  Shield, 
  Award, 
  Zap, 
  Star, 
  ArrowRight,
  ChevronLeft,
  Globe,
  BarChart3,
  Users,
  MessageSquare,
  Package,
  Sparkles
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useVendorPermissions } from '@/hooks/useVendorPermissions';

interface TierFeature {
  name: string;
  basic: boolean | string;
  verified: boolean | string;
  trusted: boolean | string;
}

const features: TierFeature[] = [
  {
    name: 'Maximum Products',
    basic: '10',
    verified: '100',
    trusted: 'Unlimited'
  },
  {
    name: 'Commission Rate',
    basic: '8%',
    verified: '6%',
    trusted: '4%'
  },
  {
    name: 'Priority Support',
    basic: false,
    verified: true,
    trusted: true
  },
  {
    name: 'Advanced Analytics',
    basic: false,
    verified: true,
    trusted: true
  },
  {
    name: 'Custom Branding',
    basic: false,
    verified: false,
    trusted: true
  },
  {
    name: 'Featured Listings',
    basic: false,
    verified: '5/month',
    trusted: 'Unlimited'
  },
  {
    name: 'Multi-channel Sales',
    basic: false,
    verified: false,
    trusted: true
  },
  {
    name: 'Dedicated Account Manager',
    basic: false,
    verified: false,
    trusted: true
  }
];

const plans = [
  {
    id: 'tier_1_basic',
    name: 'Basic',
    description: 'Perfect for getting started',
    kyc: 'Basic verification',
    icon: Shield,
    color: 'border-muted bg-background',
    badge: null,
    requirements: 'Simple registration',
    features: [
      'Up to 10 products',
      'Basic listing features',
      'Email support',
      'Standard commission rate'
    ]
  },
  {
    id: 'tier_2_verified',
    name: 'Verified',
    description: 'For growing businesses',
    kyc: 'Government ID + Business Docs',
    icon: Award,
    color: 'border-primary bg-primary/5',
    badge: 'Most Popular',
    requirements: 'Upload valid Government ID + optional CAC/Business Permit',
    features: [
      'Up to 100 products',
      'Priority listing placement',
      'Advanced analytics',
      'Priority support',
      'Featured listings (5/month)'
    ]
  },
  {
    id: 'tier_3_trusted',
    name: 'Trusted',
    description: 'For established enterprises',
    kyc: 'Full Business Verification',
    icon: Crown,
    color: 'border-accent bg-accent/5',
    badge: 'Best Value',
    requirements: 'Complete business documentation (CAC, Business Permit, Tax ID)',
    features: [
      'Unlimited products',
      'Custom branding',
      'Dedicated account manager',
      'Multi-channel sales',
      'Unlimited featured listings'
    ]
  }
];

export default function VendorUpgrade() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { vendorData, permissions } = useVendorPermissions();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const currentTier = vendorData?.tier || 'tier_1_basic';

  const handleUpgrade = async (planId: string) => {
    if (planId === currentTier) {
      toast({
        title: "Already verified",
        description: "You are already on this tier.",
        variant: "default"
      });
      return;
    }

    setIsProcessing(true);
    setSelectedPlan(planId);

    // Navigate to KYC verification process
    try {
      toast({
        title: "KYC Verification Required",
        description: "Complete your document upload to upgrade to this tier.",
        variant: "default"
      });
      
      // Here we would open a KYC modal or navigate to KYC page
      // For now, simulate the process
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: "Verification Pending",
        description: "Your documents will be reviewed by our team within 24-48 hours.",
        variant: "default"
      });
      
    } catch (error) {
      toast({
        title: "Verification Failed",
        description: "There was an issue starting your verification. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
      setSelectedPlan(null);
    }
  };

  const renderFeatureValue = (value: boolean | string) => {
    if (typeof value === 'boolean') {
      return value ? (
        <Check className="w-4 h-4 text-success" />
      ) : (
        <X className="w-4 h-4 text-muted-foreground" />
      );
    }
    return <span className="text-sm font-medium">{value}</span>;
  };

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => navigate('/dashboard/vendor')}
          className="p-2"
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-r from-primary to-primary-dark">
              <Crown className="w-6 h-6 text-white" />
            </div>
            Upgrade Your Plan
          </h1>
          <p className="text-muted-foreground mt-2">
            Choose the perfect plan to grow your business and unlock premium features
          </p>
        </div>
      </div>

      {/* Current Plan */}
      <Card className="border-primary bg-primary/5">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary text-white">
                {permissions?.label === 'Basic' && <Shield className="w-5 h-5" />}
                {permissions?.label === 'Verified' && <Award className="w-5 h-5" />}
                {permissions?.label === 'Trusted' && <Crown className="w-5 h-5" />}
              </div>
              <div>
                <p className="font-semibold text-foreground">Current Plan: {permissions?.label}</p>
                <p className="text-sm text-muted-foreground">
                  {permissions?.maxProducts === -1 ? 'Unlimited' : permissions?.maxProducts} products allowed
                </p>
              </div>
            </div>
            <Badge variant="secondary">Active</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Pricing Plans */}
      <div className="grid md:grid-cols-3 gap-6">
        {plans.map((plan) => {
          const Icon = plan.icon;
          const isCurrentPlan = plan.id === currentTier;
          const isPlanUpgrade = plan.id > currentTier;
          
          return (
            <Card 
              key={plan.id} 
              className={`relative overflow-hidden transition-all hover:shadow-lg ${plan.color} ${
                isCurrentPlan ? 'ring-2 ring-primary' : ''
              }`}
            >
              {plan.badge && (
                <div className="absolute top-4 right-4">
                  <Badge className="bg-primary text-white">
                    {plan.badge}
                  </Badge>
                </div>
              )}
              
              <CardHeader>
                <div className="flex items-center gap-3 mb-4">
                  <div className={`p-3 rounded-xl ${
                    plan.id === 'tier_1_basic' ? 'bg-muted' :
                    plan.id === 'tier_2_verified' ? 'bg-primary text-white' :
                    'bg-accent text-white'
                  }`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">{plan.name}</CardTitle>
                    <p className="text-sm text-muted-foreground">{plan.description}</p>
                  </div>
                </div>
                
                <div className="mb-6">
                  <div className="space-y-2">
                    <div className="text-3xl font-bold text-primary">
                      Free Upgrade
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {plan.kyc}
                    </div>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-success flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
                
                <div className="space-y-3">
                  <div className="text-xs text-muted-foreground p-2 bg-muted/50 rounded">
                    {plan.requirements}
                  </div>
                  <Button
                    className="w-full"
                    variant={isCurrentPlan ? "outline" : "default"}
                    disabled={!isPlanUpgrade || isProcessing}
                    onClick={() => handleUpgrade(plan.id)}
                  >
                    {isProcessing && selectedPlan === plan.id ? (
                      <>
                        <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                        Starting Verification...
                      </>
                    ) : isCurrentPlan ? (
                      'Current Tier'
                    ) : !isPlanUpgrade ? (
                      'Cannot Downgrade'
                    ) : (
                      <>
                        <Shield className="w-4 h-4 mr-2" />
                        Complete KYC to Upgrade
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Feature Comparison */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <BarChart3 className="w-5 h-5" />
            Feature Comparison
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 font-medium">Feature</th>
                  <th className="text-center py-3 font-medium">Basic</th>
                  <th className="text-center py-3 font-medium">Verified</th>
                  <th className="text-center py-3 font-medium">Trusted</th>
                </tr>
              </thead>
              <tbody>
                {features.map((feature, index) => (
                  <tr key={index} className="border-b">
                    <td className="py-3 font-medium">{feature.name}</td>
                    <td className="text-center py-3">
                      {renderFeatureValue(feature.basic)}
                    </td>
                    <td className="text-center py-3">
                      {renderFeatureValue(feature.verified)}
                    </td>
                    <td className="text-center py-3">
                      {renderFeatureValue(feature.trusted)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* FAQ */}
      <Card>
        <CardHeader>
          <CardTitle>Frequently Asked Questions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-medium mb-2">How do I upgrade my tier?</h4>
              <p className="text-sm text-muted-foreground">
                Upgrades are free and based on KYC verification. Upload the required documents and wait for admin approval.
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-2">How long does verification take?</h4>
              <p className="text-sm text-muted-foreground">
                Tier 2 upgrades are instant with basic verification. Tier 3 requires full business documentation and takes 24-48 hours.
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-2">Are there any fees?</h4>
              <p className="text-sm text-muted-foreground">
                No upgrade fees! eHomes earns through commission on your sales, so upgrades are completely free.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}