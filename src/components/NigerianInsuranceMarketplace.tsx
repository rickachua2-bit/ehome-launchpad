import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Shield, Star, Clock, Check } from 'lucide-react';

interface NigerianInsurancePlan {
  id: string;
  name: string;
  category: string;
  coverage_type: string;
  description: string;
  base_premium: number;
  max_coverage_amount: number;
  deductible_amount: number;
  premium_type: string;
  provider: {
    name: string;
    rating: number;
    is_verified: boolean;
  };
  coverage_details: Record<string, any>;
}

// Mock data for Nigerian insurance plans
const mockInsurancePlans: NigerianInsurancePlan[] = [
  {
    id: '1',
    name: 'Comprehensive Home Protection',
    category: 'home',
    coverage_type: 'comprehensive',
    description: 'Complete protection for your home against fire, theft, and natural disasters',
    base_premium: 150000,
    max_coverage_amount: 50000000,
    deductible_amount: 100000,
    premium_type: 'annual',
    provider: {
      name: 'Nigerian International Insurance',
      rating: 4.5,
      is_verified: true
    },
    coverage_details: {}
  },
  {
    id: '2',
    name: 'Motor Vehicle Insurance',
    category: 'auto',
    coverage_type: 'comprehensive',
    description: 'Full coverage for your vehicle including theft and accident protection',
    base_premium: 75000,
    max_coverage_amount: 10000000,
    deductible_amount: 50000,
    premium_type: 'annual',
    provider: {
      name: 'Leadway Assurance',
      rating: 4.3,
      is_verified: true
    },
    coverage_details: {}
  },
  {
    id: '3',
    name: 'Family Health Plan',
    category: 'health',
    coverage_type: 'family',
    description: 'Comprehensive health coverage for you and your family',
    base_premium: 200000,
    max_coverage_amount: 5000000,
    deductible_amount: 25000,
    premium_type: 'annual',
    provider: {
      name: 'AIICO Insurance',
      rating: 4.7,
      is_verified: true
    },
    coverage_details: {}
  }
];

export const NigerianInsuranceMarketplace = () => {
  const [plans, setPlans] = useState<NigerianInsurancePlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = [
    { id: 'all', name: 'All Plans' },
    { id: 'home', name: 'Home Insurance' },
    { id: 'auto', name: 'Auto Insurance' },
    { id: 'health', name: 'Health Insurance' },
    { id: 'life', name: 'Life Insurance' },
  ];

  useEffect(() => {
    fetchInsurancePlans();
  }, [selectedCategory]);

  const fetchInsurancePlans = async () => {
    try {
      setLoading(true);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const filteredPlans = selectedCategory === 'all' 
        ? mockInsurancePlans 
        : mockInsurancePlans.filter(plan => plan.category === selectedCategory);
      
      setPlans(filteredPlans);
    } catch (error) {
      console.error('Error fetching insurance plans:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(amount);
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
                <div className="h-32 bg-muted rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <Card key={plan.id} className="card-elevated hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{plan.name}</CardTitle>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      {plan.provider.name}
                      {plan.provider.is_verified && (
                        <Badge variant="secondary" className="text-xs">
                          <Check className="w-3 h-3 mr-1" />
                          Verified
                        </Badge>
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm">{plan.provider.rating.toFixed(1)}</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {plan.description}
                </p>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Coverage:</span>
                    <span className="font-medium">
                      {formatCurrency(plan.max_coverage_amount)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Premium:</span>
                    <span className="font-medium">
                      {formatCurrency(plan.base_premium)}/{plan.premium_type}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Deductible:</span>
                    <span className="font-medium">
                      {formatCurrency(plan.deductible_amount)}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Badge variant="outline" className="text-xs">
                    {plan.category}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {plan.coverage_type}
                  </Badge>
                </div>

                <div className="space-y-2">
                  <Button className="w-full">
                    Get Quote
                  </Button>
                  <Button variant="outline" size="sm" className="w-full">
                    View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {plans.length === 0 && !loading && (
        <div className="text-center py-12">
          <Shield className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
          <h3 className="text-lg font-semibold mb-2">No Insurance Plans Found</h3>
          <p className="text-muted-foreground">
            Try adjusting your category filter or check back later.
          </p>
        </div>
      )}
    </div>
  );
};