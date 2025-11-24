import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Shield, Star, Clock, Check, Loader2 } from 'lucide-react';
import { useInsurance } from '@/hooks/useInsurance';
import { InsurancePurchaseModal } from './insurance/InsurancePurchaseModal';

export const NigerianInsuranceMarketplace = () => {
  const { plans, loading, fetchPlans, purchasePolicy } = useInsurance();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState(false);

  const categories = [
    { id: 'all', name: 'All Plans' },
    { id: 'homeowners', name: 'Home Insurance' },
    { id: 'renters', name: 'Renters Insurance' },
    { id: 'disaster', name: 'Disaster Coverage' },
    { id: 'security', name: 'Security Systems' },
  ];

  useEffect(() => {
    if (selectedCategory === 'all') {
      fetchPlans();
    } else {
      fetchPlans(selectedCategory);
    }
  }, [selectedCategory]);

  const filteredPlans = selectedCategory === 'all' 
    ? plans 
    : plans.filter(plan => plan.category === selectedCategory);

  const handlePurchase = (plan: any) => {
    setSelectedPlan(plan);
    setIsPurchaseModalOpen(true);
  };

  const handleCompletePurchase = async (purchaseData: any) => {
    try {
      await purchasePolicy(
        purchaseData.plan_id,
        {
          address: 'N/A', // This should be collected in the modal
          type: 'house',
          value: 1000000,
          size: 2000
        },
        purchaseData.payment_method,
        purchaseData.payment_frequency
      );
      setIsPurchaseModalOpen(false);
      setSelectedPlan(null);
    } catch (error) {
      console.error('Purchase error:', error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(amount / 100);
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Shield className="w-8 h-8 text-primary" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Nigerian Insurance Marketplace</h2>
        <p className="text-muted-foreground">
          Compare and purchase insurance plans from leading Nigerian providers
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2 justify-center">
        {categories.map((category) => (
          <Button
            key={category.id}
            variant={selectedCategory === category.id ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedCategory(category.id)}
          >
            {category.name}
          </Button>
        ))}
      </div>

      {/* Insurance Plans Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="space-y-3">
                  <div className="h-6 bg-muted rounded w-3/4"></div>
                  <div className="h-4 bg-muted rounded w-1/2"></div>
                  <div className="h-20 bg-muted rounded"></div>
                  <div className="h-10 bg-muted rounded"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredPlans.length === 0 ? (
        <div className="text-center py-12">
          <Shield className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
          <h3 className="text-lg font-semibold mb-2">No Insurance Plans Found</h3>
          <p className="text-muted-foreground">
            {selectedCategory === 'all' 
              ? 'No plans available. Admin can add plans from the admin dashboard.'
              : 'No plans in this category. Try selecting a different category.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPlans.map((plan) => (
            <Card key={plan.id} className="card-elevated hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{plan.name}</CardTitle>
                    <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                      {plan.provider?.name || 'Unknown Provider'}
                      {plan.provider?.is_verified && (
                        <Badge variant="secondary" className="text-xs ml-2">
                          <Check className="w-3 h-3 mr-1" />
                          Verified
                        </Badge>
                      )}
                    </p>
                  </div>
                  {plan.provider?.rating && (
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm">{plan.provider.rating.toFixed(1)}</span>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {plan.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {plan.description}
                  </p>
                )}

                <div className="space-y-2">
                  {plan.max_coverage_amount && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Max Coverage:</span>
                      <span className="font-medium">
                        {formatCurrency(plan.max_coverage_amount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Premium:</span>
                    <span className="font-medium">
                      {formatCurrency(plan.base_premium)}/{plan.premium_type || 'monthly'}
                    </span>
                  </div>
                  {plan.deductible_amount && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Deductible:</span>
                      <span className="font-medium">
                        {formatCurrency(plan.deductible_amount)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" className="text-xs">
                    {plan.category}
                  </Badge>
                  {plan.is_popular && (
                    <Badge variant="default" className="text-xs">
                      Popular
                    </Badge>
                  )}
                  {plan.is_micro_insurance && (
                    <Badge variant="secondary" className="text-xs">
                      Micro Insurance
                    </Badge>
                  )}
                </div>

                <div className="space-y-2">
                  <Button 
                    className="w-full"
                    onClick={() => handlePurchase(plan)}
                  >
                    Get Quote
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                    onClick={() => handlePurchase(plan)}
                  >
                    View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Purchase Modal */}
      {selectedPlan && (
        <InsurancePurchaseModal
          open={isPurchaseModalOpen}
          onClose={() => {
            setIsPurchaseModalOpen(false);
            setSelectedPlan(null);
          }}
          plan={selectedPlan}
          onPurchase={handleCompletePurchase}
        />
      )}
    </div>
  );
};
