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
  CreditCard,
  Globe,
  BarChart3,
  Users,
  MessageSquare,
  Package,
  Sparkles
} from 'lucide-react';
import { useVendorPermissions } from '@/hooks/useVendorPermissions';
import { useToast } from '@/hooks/use-toast';
import { formatCurrency } from '@/lib/utils';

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
    price: 0,
    period: 'Free',
    icon: Shield,
    color: 'border-muted bg-background',
    badge: null,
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
    price: 15000,
    period: 'month',
    icon: Award,
    color: 'border-primary bg-primary/5',
    badge: 'Most Popular',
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
    price: 35000,
    period: 'month',
    icon: Crown,
    color: 'border-accent bg-accent/5',
    badge: 'Best Value',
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
        title: "Already subscribed",
        description: "You are already on this plan.",
        variant: "default"
      });
      return;
    }

    setIsProcessing(true);
    setSelectedPlan(planId);

    // Simulate payment processing
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast({
        title: "Upgrade Successful!",
        description: "Your account has been upgraded. New features are now available.",
        variant: "default"
      });
      
      // Navigate back to dashboard after successful upgrade
      setTimeout(() => {
        navigate('/dashboard/vendor');
      }, 1500);
    } catch (error) {
      toast({
        title: "Upgrade Failed",
        description: "There was an issue processing your upgrade. Please try again.",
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
    <div className="p-4 md:p-6 space-y-4">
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
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold">
                      {plan.price === 0 ? 'Free' : formatCurrency(plan.price)}
                    </span>
                    {plan.price > 0 && (
                      <span className="text-muted-foreground">/{plan.period}</span>
                    )}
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
                
                <Button
                  className="w-full"
                  variant={isCurrentPlan ? "outline" : "default"}
                  disabled={!isPlanUpgrade || isProcessing}
                  onClick={() => handleUpgrade(plan.id)}
                >
                  {isProcessing && selectedPlan === plan.id ? (
                    <>
                      <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                      Processing...
                    </>
                  ) : isCurrentPlan ? (
                    'Current Plan'
                  ) : !isPlanUpgrade ? (
                    'Downgrade'
                  ) : (
                    <>
                      <CreditCard className="w-4 h-4 mr-2" />
                      Upgrade Now
                    </>
                  )}
                </Button>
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
              <h4 className="font-medium mb-2">Can I change plans anytime?</h4>
              <p className="text-sm text-muted-foreground">
                Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately.
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-2">What happens to my data if I downgrade?</h4>
              <p className="text-sm text-muted-foreground">
                Your data remains safe. However, some features may become unavailable based on your new plan limits.
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-2">Is there a setup fee?</h4>
              <p className="text-sm text-muted-foreground">
                No, there are no setup fees. You only pay the monthly subscription price.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}