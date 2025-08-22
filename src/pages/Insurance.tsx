import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useState } from 'react';
import { Shield, Home, Key, Flame, Lock, Plus, FileText, AlertTriangle, Star } from 'lucide-react';
import { useInsurance, InsurancePlan } from '@/hooks/useInsurance';
import { useClaims } from '@/hooks/useClaims';
import { InsurancePlanCard } from '@/components/InsurancePlanCard';
import { InsurancePurchaseFlow } from '@/components/InsurancePurchaseFlow';
import { NigerianInsuranceMarketplace } from '@/components/NigerianInsuranceMarketplace';

const Insurance = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPlan, setSelectedPlan] = useState<InsurancePlan | null>(null);
  const [showPurchaseFlow, setShowPurchaseFlow] = useState(false);
  
  const { providers, plans, userPolicies, loading, fetchPlans } = useInsurance();
  const { claims, getClaimStats } = useClaims();

  const claimStats = getClaimStats();

  const categories = [
    {
      id: 'homeowners',
      name: 'Homeowners Insurance',
      icon: Home,
      color: 'text-blue-600',
      bgColor: 'bg-blue-600/10',
      description: 'Comprehensive protection for your home and belongings'
    },
    {
      id: 'renters',
      name: 'Renters Insurance',
      icon: Key,
      color: 'text-green-600',
      bgColor: 'bg-green-600/10',
      description: 'Essential coverage for renters personal property'
    },
    {
      id: 'disaster',
      name: 'Fire/Flood/Disaster Insurance',
      icon: Flame,
      color: 'text-red-600',
      bgColor: 'bg-red-600/10',
      description: 'Protection against natural disasters and emergencies'
    },
    {
      id: 'security',
      name: 'Smart Security Cover',
      icon: Lock,
      color: 'text-purple-600',
      bgColor: 'bg-purple-600/10',
      description: 'Coverage for smart home security systems and equipment'
    }
  ];

  const handleCategoryFilter = (category: string) => {
    setSelectedCategory(category);
    if (category === 'all') {
      fetchPlans();
    } else {
      fetchPlans(category);
    }
  };

  const handleSelectPlan = (plan: InsurancePlan) => {
    setSelectedPlan(plan);
    setShowPurchaseFlow(true);
  };

  const filteredPlans = selectedCategory === 'all' 
    ? plans 
    : plans.filter(plan => plan.category === selectedCategory);

  const activePolicies = userPolicies.filter(p => p.status === 'active');
  const totalCoverage = activePolicies.reduce((sum, policy) => sum + policy.coverage_amount, 0);
  const monthlyPremiums = activePolicies.reduce((sum, policy) => 
    sum + (policy.payment_frequency === 'monthly' ? policy.premium_amount : policy.premium_amount / 12), 0
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Shield className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold mb-4">Insurance & Security</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Protect your property and peace of mind with comprehensive insurance coverage
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Sidebar - Stats & Quick Actions */}
          <div className="space-y-6">
            <Card className="card-elevated">
              <CardHeader>
                <CardTitle className="text-lg">Your Coverage</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Active Policies</span>
                    <Badge variant="secondary">{activePolicies.length}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Total Coverage</span>
                    <span className="font-semibold">₦{totalCoverage.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Monthly Premiums</span>
                    <span className="font-semibold">₦{monthlyPremiums.toFixed(2)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="card-elevated">
              <CardHeader>
                <CardTitle className="text-lg">Claims Overview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Total Claims</span>
                    <span className="font-semibold">{claimStats.total}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Pending</span>
                    <Badge variant="secondary">{claimStats.pending}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Approved</span>
                    <Badge variant="default">{claimStats.approved}</Badge>
                  </div>
                </div>
                {activePolicies.length > 0 && (
                  <Button variant="outline" size="sm" className="w-full">
                    <Plus className="w-4 h-4 mr-2" />
                    File New Claim
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Top Providers */}
            <Card className="card-elevated">
              <CardHeader>
                <CardTitle className="text-lg">Top Providers</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {providers.slice(0, 3).map((provider) => (
                  <div key={provider.id} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{provider.name}</p>
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                        <span className="text-xs text-muted-foreground">{provider.rating.toFixed(1)}</span>
                      </div>
                    </div>
                    {provider.is_verified && (
                      <Badge variant="secondary" className="text-xs">
                        <Shield className="w-3 h-3 mr-1" />
                        Verified
                      </Badge>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            <Tabs defaultValue="marketplace" className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="marketplace" className="flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  Marketplace
                </TabsTrigger>
                <TabsTrigger value="nigerian-market" className="flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  Nigerian Market
                </TabsTrigger>
                <TabsTrigger value="policies" className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  My Policies
                </TabsTrigger>
                <TabsTrigger value="claims" className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  Claims
                </TabsTrigger>
                <TabsTrigger value="security" className="flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  Security Store
                </TabsTrigger>
              </TabsList>

              <TabsContent value="marketplace" className="space-y-6">
                {/* Category Filter */}
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant={selectedCategory === 'all' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handleCategoryFilter('all')}
                  >
                    All Insurance
                  </Button>
                  {categories.map((category) => (
                    <Button
                      key={category.id}
                      variant={selectedCategory === category.id ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => handleCategoryFilter(category.id)}
                    >
                      {category.name}
                    </Button>
                  ))}
                </div>

                {/* Insurance Plans Grid */}
                {loading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[1, 2, 3, 4].map((i) => (
                      <Card key={i} className="animate-pulse">
                        <CardContent className="p-6">
                          <div className="h-32 bg-muted rounded"></div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {filteredPlans.map((plan, index) => (
                      <InsurancePlanCard
                        key={plan.id}
                        plan={plan}
                        onSelectPlan={handleSelectPlan}
                        isPopular={index === 0 && selectedCategory === 'all'}
                      />
                    ))}
                  </div>
                )}

                {filteredPlans.length === 0 && !loading && (
                  <div className="text-center py-12">
                    <Shield className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
                    <h3 className="text-lg font-semibold mb-2">No Insurance Plans Found</h3>
                    <p className="text-muted-foreground mb-4">
                      Try adjusting your category filter or check back later.
                    </p>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="nigerian-market">
                <NigerianInsuranceMarketplace />
              </TabsContent>

              <TabsContent value="policies">
                <Card className="card-elevated">
                  <CardHeader>
                    <CardTitle>My Insurance Policies</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {activePolicies.length === 0 ? (
                      <div className="text-center py-8">
                        <FileText className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                        <h3 className="font-medium mb-2">No Active Policies</h3>
                        <p className="text-muted-foreground mb-4">
                          Get started by purchasing your first insurance policy
                        </p>
                        <Button onClick={() => handleCategoryFilter('all')}>
                          Browse Insurance Plans
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {activePolicies.map((policy) => (
                          <div key={policy.id} className="border rounded-lg p-4">
                            <div className="flex items-start justify-between">
                              <div>
                                <h4 className="font-semibold">{policy.plan.name}</h4>
                                <p className="text-sm text-muted-foreground">{policy.provider.name}</p>
                                <p className="text-sm text-muted-foreground">Policy #: {policy.policy_number}</p>
                              </div>
                              <Badge>{policy.status}</Badge>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
                              <div>
                                <span className="text-muted-foreground">Coverage</span>
                                <p className="font-medium">₦{policy.coverage_amount.toLocaleString()}</p>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Premium</span>
                                <p className="font-medium">₦{policy.premium_amount}/{policy.payment_frequency}</p>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Expires</span>
                                <p className="font-medium">{new Date(policy.policy_end_date).toLocaleDateString()}</p>
                              </div>
                              <div className="flex gap-2">
                                <Button size="sm" variant="outline">View Details</Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="claims">
                <Card className="card-elevated">
                  <CardHeader>
                    <CardTitle>Insurance Claims</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-8">
                      <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                      <h3 className="font-medium mb-2">Claims Portal</h3>
                      <p className="text-muted-foreground mb-4">
                        File and track your insurance claims
                      </p>
                      <Button>
                        <Plus className="w-4 h-4 mr-2" />
                        File New Claim
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="security">
                <Card className="card-elevated">
                  <CardHeader>
                    <CardTitle>Smart Security Marketplace</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-8">
                      <Lock className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                      <h3 className="font-medium mb-2">Security Products</h3>
                      <p className="text-muted-foreground mb-4">
                        Browse smart home security devices and equipment
                      </p>
                      <Button>
                        Browse Security Products
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {/* Purchase Flow Dialog */}
        <Dialog open={showPurchaseFlow} onOpenChange={setShowPurchaseFlow}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            {selectedPlan && (
              <InsurancePurchaseFlow 
                plan={selectedPlan} 
                onClose={() => {
                  setShowPurchaseFlow(false);
                  setSelectedPlan(null);
                }} 
              />
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default Insurance;