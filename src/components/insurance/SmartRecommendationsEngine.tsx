import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Sparkles,
  TrendingUp,
  Shield,
  DollarSign,
  Target,
  CheckCircle,
  ArrowRight,
  Zap,
  Award,
  Users
} from "lucide-react";
import { useInsurance } from "@/hooks/useInsurance";
import { useClaims } from "@/hooks/useClaims";

interface Recommendation {
  id: string;
  title: string;
  description: string;
  type: 'coverage_gap' | 'price_optimization' | 'bundle_opportunity' | 'upgrade' | 'claim_prevention';
  priority: 'high' | 'medium' | 'low';
  potentialSavings?: number;
  potentialBenefit: string;
  action: string;
  icon: any;
  color: string;
}

export const SmartRecommendationsEngine = () => {
  const { userPolicies, plans } = useInsurance();
  const { claims, getClaimStats } = useClaims();
  const [selectedRecommendation, setSelectedRecommendation] = useState<string | null>(null);

  const activePolicies = userPolicies.filter(p => p.status === 'active');
  const claimStats = getClaimStats();

  // AI-powered recommendation engine
  const recommendations = useMemo((): Recommendation[] => {
    const recs: Recommendation[] = [];

    // Check for coverage gaps
    const hasHomeInsurance = activePolicies.some(p => p.plan.category === 'homeowners');
    const hasRenterInsurance = activePolicies.some(p => p.plan.category === 'renters');
    const hasDisasterInsurance = activePolicies.some(p => p.plan.category === 'disaster');
    const hasSecurityInsurance = activePolicies.some(p => p.plan.category === 'security');

    if (!hasHomeInsurance && !hasRenterInsurance) {
      recs.push({
        id: 'home-coverage',
        title: 'Protect Your Home',
        description: 'You don\'t have home or renters insurance. Your property and belongings are at risk.',
        type: 'coverage_gap',
        priority: 'high',
        potentialBenefit: 'Coverage up to ₦50M',
        action: 'Get Home Insurance',
        icon: Shield,
        color: 'hsl(var(--destructive))'
      });
    }

    if (hasHomeInsurance && !hasDisasterInsurance) {
      recs.push({
        id: 'disaster-coverage',
        title: 'Add Disaster Protection',
        description: 'Complement your home insurance with disaster coverage for floods, earthquakes, and more.',
        type: 'coverage_gap',
        priority: 'medium',
        potentialBenefit: 'Additional ₦25M coverage',
        action: 'Add Disaster Insurance',
        icon: Shield,
        color: 'hsl(var(--warning))'
      });
    }

    // Bundle opportunity
    if (activePolicies.length >= 2) {
      const totalPremium = activePolicies.reduce((sum, p) => sum + p.premium_amount, 0);
      const bundleSavings = totalPremium * 0.15; // 15% potential savings

      recs.push({
        id: 'bundle-policies',
        title: 'Bundle Your Policies',
        description: 'Combine your insurance policies into one bundle to save money and simplify management.',
        type: 'bundle_opportunity',
        priority: 'high',
        potentialSavings: bundleSavings,
        potentialBenefit: `Save ${formatCurrency(bundleSavings)}/month`,
        action: 'Create Bundle',
        icon: DollarSign,
        color: 'hsl(var(--success))'
      });
    }

    // Price optimization - annual vs monthly
    const monthlyPolicies = activePolicies.filter(p => p.payment_frequency === 'monthly');
    if (monthlyPolicies.length > 0) {
      const annualSavings = monthlyPolicies.reduce((sum, p) => {
        return sum + (p.premium_amount * 12 * 0.1); // 10% annual discount
      }, 0);

      recs.push({
        id: 'switch-annual',
        title: 'Switch to Annual Payment',
        description: 'Save money by paying annually instead of monthly for your insurance policies.',
        type: 'price_optimization',
        priority: 'medium',
        potentialSavings: annualSavings,
        potentialBenefit: `Save ${formatCurrency(annualSavings)}/year`,
        action: 'Switch Payment Plan',
        icon: TrendingUp,
        color: 'hsl(var(--primary))'
      });
    }

    // Coverage upgrade based on property value
    activePolicies.forEach(policy => {
      if (policy.property_value && policy.coverage_amount < policy.property_value * 0.8) {
        const recommendedCoverage = policy.property_value * 0.8;
        const gap = recommendedCoverage - policy.coverage_amount;

        recs.push({
          id: `upgrade-${policy.id}`,
          title: 'Increase Coverage Amount',
          description: `Your ${policy.plan.name} coverage is below the recommended 80% of property value.`,
          type: 'upgrade',
          priority: 'medium',
          potentialBenefit: `Add ${formatCurrency(gap)} coverage`,
          action: 'Upgrade Coverage',
          icon: Target,
          color: 'hsl(var(--accent))'
        });
      }
    });

    // Claim prevention recommendations
    if (claimStats.totalClaims > 2) {
      recs.push({
        id: 'claim-prevention',
        title: 'Reduce Future Claims',
        description: 'You\'ve filed multiple claims. Consider preventive measures to reduce risks and lower premiums.',
        type: 'claim_prevention',
        priority: 'medium',
        potentialBenefit: 'Lower future premiums',
        action: 'View Prevention Tips',
        icon: Zap,
        color: 'hsl(var(--info))'
      });
    }

    // Security coverage for smart home owners
    if ((hasHomeInsurance || hasRenterInsurance) && !hasSecurityInsurance) {
      recs.push({
        id: 'security-coverage',
        title: 'Smart Security Coverage',
        description: 'Protect your smart home devices and security systems with specialized coverage.',
        type: 'coverage_gap',
        priority: 'low',
        potentialBenefit: 'Up to ₦2M coverage',
        action: 'Add Security Insurance',
        icon: Shield,
        color: 'hsl(var(--secondary))'
      });
    }

    return recs.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  }, [activePolicies, claimStats]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const totalPotentialSavings = recommendations
    .filter(r => r.potentialSavings)
    .reduce((sum, r) => sum + (r.potentialSavings || 0), 0);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  const implementationScore = useMemo(() => {
    const total = recommendations.length;
    if (total === 0) return 100;
    const highPriority = recommendations.filter(r => r.priority === 'high').length;
    return Math.max(0, 100 - (highPriority * 20));
  }, [recommendations]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold flex items-center gap-2">
            <Sparkles className="w-8 h-8 text-primary" />
            Smart Recommendations
          </h2>
          <p className="text-muted-foreground">
            AI-powered insights to optimize your insurance portfolio
          </p>
        </div>
        <Badge variant="outline" className="gap-2">
          <Target className="w-4 h-4" />
          {recommendations.length} Recommendations
        </Badge>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Award className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Optimization Score</p>
                <p className="text-2xl font-bold">{implementationScore}%</p>
              </div>
            </div>
            <Progress value={implementationScore} className="h-2 mt-3" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <DollarSign className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Potential Savings</p>
                <p className="text-2xl font-bold">{formatCurrency(totalPotentialSavings)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Actions Needed</p>
                <p className="text-2xl font-bold">{recommendations.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recommendations List */}
      {recommendations.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Perfect Portfolio!</h3>
            <p className="text-muted-foreground mb-4">
              Your insurance coverage is optimized. No recommendations at this time.
            </p>
            <Button variant="outline">
              Review Coverage
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {recommendations.map((rec) => {
            const Icon = rec.icon;
            return (
              <Card 
                key={rec.id} 
                className={`transition-all hover:shadow-md cursor-pointer ${
                  selectedRecommendation === rec.id ? 'border-primary' : ''
                }`}
                onClick={() => setSelectedRecommendation(rec.id)}
              >
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row gap-4">
                    <div 
                      className="p-4 rounded-lg shrink-0"
                      style={{ backgroundColor: `${rec.color}15` }}
                    >
                      <Icon className="w-8 h-8" style={{ color: rec.color }} />
                    </div>

                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-semibold text-lg mb-1">{rec.title}</h3>
                          <p className="text-sm text-muted-foreground">{rec.description}</p>
                        </div>
                        <Badge variant={getPriorityColor(rec.priority) as any}>
                          {rec.priority.toUpperCase()} PRIORITY
                        </Badge>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 mt-4">
                        <div className="flex items-center gap-2 text-sm">
                          <Target className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium">{rec.potentialBenefit}</span>
                        </div>
                        
                        {rec.potentialSavings && (
                          <div className="flex items-center gap-2 text-sm text-green-600">
                            <DollarSign className="w-4 h-4" />
                            <span className="font-medium">
                              Save {formatCurrency(rec.potentialSavings)}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex lg:flex-col gap-2 lg:justify-center">
                      <Button size="sm" className="gap-2">
                        {rec.action}
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="ghost">
                        Dismiss
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* AI Insights */}
      <Card className="bg-gradient-to-br from-primary/10 via-accent/5 to-background border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            AI Insights
          </CardTitle>
          <CardDescription>
            Personalized recommendations based on your profile and claims history
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
              <p>
                Your current coverage provides <strong>good protection</strong> for your assets valued at approximately{' '}
                {formatCurrency(activePolicies.reduce((sum, p) => sum + (p.property_value || 0), 0))}.
              </p>
            </div>
            
            {claimStats.totalClaims > 0 && (
              <div className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
                <p>
                  Your claims have a <strong>
                    {((claimStats.approvedClaims + claimStats.paidClaims) / claimStats.totalClaims * 100).toFixed(0)}%
                  </strong> approval rate, indicating good policy management.
                </p>
              </div>
            )}

            {totalPotentialSavings > 0 && (
              <div className="flex items-start gap-2">
                <TrendingUp className="w-4 h-4 text-primary mt-0.5" />
                <p>
                  Implementing our top recommendations could save you <strong>{formatCurrency(totalPotentialSavings)}</strong> annually.
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
