import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Shield, Star, Check, AlertCircle } from 'lucide-react';
import { InsurancePlan } from '@/hooks/useInsurance';

interface InsurancePlanCardProps {
  plan: InsurancePlan;
  onSelectPlan: (plan: InsurancePlan) => void;
  isPopular?: boolean;
}

export const InsurancePlanCard = ({ plan, onSelectPlan, isPopular }: InsurancePlanCardProps) => {
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'homeowners':
        return '🏠';
      case 'renters':
        return '🔑';
      case 'disaster':
        return '🌪️';
      case 'security':
        return '🔒';
      default:
        return '📋';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'homeowners':
        return 'bg-blue-100 text-blue-800';
      case 'renters':
        return 'bg-green-100 text-green-800';
      case 'disaster':
        return 'bg-red-100 text-red-800';
      case 'security':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount);
  };

  return (
    <Card className={`relative overflow-hidden transition-all duration-300 hover:shadow-lg ${
      isPopular ? 'ring-2 ring-primary shadow-lg' : ''
    }`}>
      {isPopular && (
        <div className="absolute top-0 right-0 bg-primary text-primary-foreground px-3 py-1 text-sm font-medium">
          Most Popular
        </div>
      )}
      
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center text-2xl">
              {getCategoryIcon(plan.category)}
            </div>
            <div>
              <CardTitle className="text-lg">{plan.name}</CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-sm text-muted-foreground">{plan.provider.name}</span>
                {plan.provider.is_verified && (
                  <Badge variant="secondary" className="text-xs">
                    <Shield className="w-3 h-3 mr-1" />
                    Verified
                  </Badge>
                )}
              </div>
            </div>
          </div>
          <Badge className={getCategoryColor(plan.category)}>
            {plan.category.charAt(0).toUpperCase() + plan.category.slice(1)}
          </Badge>
        </div>

        {plan.provider.rating > 0 && (
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <span className="text-sm font-medium">{plan.provider.rating.toFixed(1)}</span>
            <span className="text-sm text-muted-foreground">
              ({plan.provider.total_policies} policies)
            </span>
          </div>
        )}
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground line-clamp-2">
            {plan.description}
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Premium</span>
            <div className="text-right">
              <div className="text-2xl font-bold">
                {formatCurrency(plan.base_premium)}
              </div>
              <div className="text-sm text-muted-foreground">
                /{plan.premium_type}
              </div>
            </div>
          </div>

          {plan.max_coverage_amount && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Max Coverage</span>
              <span className="font-medium">
                {formatCurrency(plan.max_coverage_amount)}
              </span>
            </div>
          )}

          {plan.deductible_amount && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Deductible</span>
              <span className="font-medium">
                {formatCurrency(plan.deductible_amount)}
              </span>
            </div>
          )}
        </div>

        {/* Key Benefits */}
        {plan.coverage_details && typeof plan.coverage_details === 'object' && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Key Benefits</h4>
            <div className="space-y-1">
              {Object.entries(plan.coverage_details).slice(0, 3).map(([key, value]) => (
                <div key={key} className="flex items-center gap-2 text-sm">
                  <Check className="w-4 h-4 text-green-600" />
                  <span className="capitalize">{key.replace('_', ' ')}: {String(value)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Exclusions Warning */}
        {plan.exclusions && plan.exclusions.length > 0 && (
          <div className="flex items-start gap-2 p-3 bg-amber-50 rounded-lg">
            <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-amber-800">Important Exclusions</p>
              <p className="text-xs text-amber-700">
                {plan.exclusions.slice(0, 2).join(', ')}
                {plan.exclusions.length > 2 && '...'}
              </p>
            </div>
          </div>
        )}

        <Button 
          className="w-full" 
          onClick={() => onSelectPlan(plan)}
        >
          Get Quote & Buy Now
        </Button>
      </CardContent>
    </Card>
  );
};