import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useVendorPermissions } from '@/hooks/useVendorPermissions';
import {
  Crown,
  Shield,
  Zap,
  Star,
  TrendingUp,
  Users,
  BarChart3,
  CheckCircle,
  ArrowRight,
  Sparkles,
  Award,
  Target,
  Gift,
  Rocket
} from 'lucide-react';
import { VendorLayout } from '@/components/VendorLayout';

const VendorPremium = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { permissions, vendorData } = useVendorPermissions();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const premiumFeatures = [
    {
      icon: Crown,
      title: 'Priority Listing',
      description: 'Your products appear first in search results',
      tier: 'verified'
    },
    {
      icon: BarChart3,
      title: 'Advanced Analytics',
      description: 'Detailed insights on sales, customers, and performance',
      tier: 'verified'
    },
    {
      icon: Users,
      title: 'Customer Management',
      description: 'Advanced CRM tools to manage customer relationships',
      tier: 'verified'
    },
    {
      icon: TrendingUp,
      title: 'Marketing Tools',
      description: 'Automated promotions and marketing campaigns',
      tier: 'trusted'
    },
    {
      icon: Shield,
      title: 'Premium Support',
      description: '24/7 priority customer support and dedicated account manager',
      tier: 'trusted'
    },
    {
      icon: Zap,
      title: 'API Access',
      description: 'Integrate with external systems and automate workflows',
      tier: 'trusted'
    }
  ];

  const pricingPlans = [
    {
      id: 'verified',
      name: 'Verified Vendor',
      price: '₦15,000',
      period: 'per month',
      description: 'Perfect for growing businesses',
      features: [
        'Up to 100 products',
        'Priority listing placement',
        'Advanced analytics dashboard',
        'Customer management tools',
        'Enhanced product visibility',
        'Monthly performance reports'
      ],
      color: 'from-green-500 to-green-600',
      icon: Award,
      popular: false
    },
    {
      id: 'trusted',
      name: 'Trusted Vendor',
      price: '₦35,000',
      period: 'per month',
      description: 'For established businesses ready to scale',
      features: [
        'Unlimited products',
        'Top priority placement',
        'Full analytics suite',
        'Advanced CRM tools',
        'Marketing automation',
        'API access',
        '24/7 premium support',
        'Dedicated account manager',
        'Custom branding options'
      ],
      color: 'from-yellow-500 to-yellow-600',
      icon: Crown,
      popular: true
    }
  ];

  const handleUpgrade = (planId: string) => {
    setSelectedPlan(planId);
    toast({
      title: "Upgrade Plan Selected",
      description: `You've selected the ${planId} plan. Redirecting to payment...`,
      variant: "default"
    });
    // Navigate to upgrade page with selected plan
    navigate(`/dashboard/vendor/upgrade?plan=${planId}`);
  };

  const currentTier = vendorData?.tier || 'tier_1_basic';
  const isBasic = currentTier === 'tier_1_basic';
  const isVerified = currentTier === 'tier_2_verified';
  const isTrusted = currentTier === 'tier_3_trusted';

  return (
    <VendorLayout
      title="🚀 Premium Features"
      description="Unlock powerful tools to grow your business and boost sales"
    >
      <div className="space-y-8 animate-fade-in">
        
        {/* Current Status Card */}
        <Card className="border-2 border-primary/20 bg-gradient-to-br from-card to-primary/5 shadow-xl">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-full bg-gradient-to-r from-primary to-primary-dark">
                  {isTrusted ? <Crown className="w-6 h-6 text-white" /> : 
                   isVerified ? <Award className="w-6 h-6 text-white" /> : 
                   <Shield className="w-6 h-6 text-white" />}
                </div>
                <div>
                  <CardTitle className="text-xl">Current Plan: {permissions?.label || 'Basic'}</CardTitle>
                  <CardDescription className="text-base">
                    {isTrusted ? 'You have access to all premium features!' :
                     isVerified ? 'You have access to verified vendor features.' :
                     'Upgrade to unlock more powerful business tools.'}
                  </CardDescription>
                </div>
              </div>
              <Badge variant={isTrusted ? "default" : isVerified ? "secondary" : "outline"} className="text-sm px-4 py-2">
                {isTrusted ? 'Trusted' : isVerified ? 'Verified' : 'Basic'}
              </Badge>
            </div>
          </CardHeader>
        </Card>

        {/* Premium Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {premiumFeatures.map((feature, index) => {
            const hasAccess = (feature.tier === 'verified' && (isVerified || isTrusted)) || 
                             (feature.tier === 'trusted' && isTrusted);
            
            return (
              <Card key={feature.title} className={`group transition-all duration-300 hover:-translate-y-2 animate-scale-in ${
                hasAccess ? 'border-green-200 bg-gradient-to-br from-green-50 to-card' : 'hover:shadow-xl'
              }`} style={{animationDelay: `${index * 100}ms`}}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-3 rounded-xl ${hasAccess ? 'bg-green-100' : 'bg-gradient-to-r from-primary/20 to-accent/20'}`}>
                      <feature.icon className={`w-6 h-6 ${hasAccess ? 'text-green-600' : 'text-primary'} group-hover:scale-110 transition-transform`} />
                    </div>
                    {hasAccess && <CheckCircle className="w-5 h-5 text-green-500" />}
                  </div>
                  <h3 className="font-bold text-lg mb-2 text-foreground">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
                  <Badge variant="outline" className="mt-3 text-xs">
                    {feature.tier === 'verified' ? 'Verified+' : 'Trusted+'}
                  </Badge>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Pricing Plans */}
        {!isTrusted && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-3xl font-bold mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Choose Your Growth Plan
              </h2>
              <p className="text-muted-foreground text-lg">
                Unlock powerful features to accelerate your business success
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
              {pricingPlans.map((plan) => {
                const canUpgrade = (plan.id === 'verified' && isBasic) || 
                                  (plan.id === 'trusted' && (isBasic || isVerified));
                
                if (!canUpgrade && plan.id === 'verified' && !isBasic) return null;

                return (
                  <Card key={plan.id} className={`relative transition-all duration-300 hover:-translate-y-2 ${
                    plan.popular ? 'border-2 border-primary shadow-2xl scale-105' : 'hover:shadow-xl'
                  }`}>
                    {plan.popular && (
                      <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                        <Badge className="bg-gradient-to-r from-primary to-accent text-white px-4 py-1 shadow-lg">
                          <Sparkles className="w-4 h-4 mr-1" />
                          Most Popular
                        </Badge>
                      </div>
                    )}
                    
                    <CardHeader className="text-center pb-2">
                      <div className={`mx-auto p-4 rounded-full bg-gradient-to-r ${plan.color} mb-4`}>
                        <plan.icon className="w-8 h-8 text-white" />
                      </div>
                      <CardTitle className="text-2xl font-bold">{plan.name}</CardTitle>
                      <CardDescription className="text-base">{plan.description}</CardDescription>
                      <div className="pt-4">
                        <span className="text-4xl font-black text-foreground">{plan.price}</span>
                        <span className="text-muted-foreground ml-2">{plan.period}</span>
                      </div>
                    </CardHeader>

                    <CardContent className="pt-4">
                      <ul className="space-y-3 mb-8">
                        {plan.features.map((feature, index) => (
                          <li key={index} className="flex items-start gap-3">
                            <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                            <span className="text-sm text-muted-foreground">{feature}</span>
                          </li>
                        ))}
                      </ul>

                      <Button
                        onClick={() => handleUpgrade(plan.id)}
                        className={`w-full h-12 text-base font-semibold transition-all duration-300 ${
                          plan.popular 
                            ? 'bg-gradient-to-r from-primary via-accent to-primary hover:shadow-xl hover:scale-105' 
                            : 'bg-gradient-to-r from-accent to-accent-dark hover:shadow-lg hover:scale-102'
                        }`}
                        disabled={selectedPlan === plan.id}
                      >
                        {selectedPlan === plan.id ? (
                          'Processing...'
                        ) : (
                          <>
                            <Rocket className="w-5 h-5 mr-2" />
                            Upgrade to {plan.name}
                            <ArrowRight className="w-5 h-5 ml-2" />
                          </>
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* Success Message for Trusted Vendors */}
        {isTrusted && (
          <Card className="border-2 border-green-200 bg-gradient-to-br from-green-50 to-card shadow-xl text-center">
            <CardContent className="p-8">
              <div className="mb-6">
                <div className="mx-auto w-20 h-20 bg-gradient-to-r from-green-500 to-green-600 rounded-full flex items-center justify-center mb-4">
                  <Crown className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-3xl font-bold text-foreground mb-2">You're All Set!</h2>
                <p className="text-lg text-muted-foreground">
                  You have access to all premium features. Continue building your successful business!
                </p>
              </div>
              
              <div className="flex justify-center gap-4">
                <Button onClick={() => navigate('/dashboard/vendor/analytics')} variant="outline">
                  <BarChart3 className="w-4 h-4 mr-2" />
                  View Analytics
                </Button>
                <Button onClick={() => navigate('/dashboard/vendor/marketing')}>
                  <Target className="w-4 h-4 mr-2" />
                  Marketing Tools
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </VendorLayout>
  );
};

export default VendorPremium;