import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useState } from 'react';
import { 
  Shield, 
  Home, 
  Key, 
  Flame, 
  Lock, 
  Plus, 
  FileText, 
  AlertTriangle, 
  Star, 
  Settings,
  Search,
  Filter,
  CheckCircle,
  Users,
  TrendingUp,
  Award,
  MapPin,
  ArrowRight,
  Phone,
  Calculator,
  Clock,
  CreditCard,
  Zap,
  Car,
  Heart,
  Briefcase,
  Building
} from 'lucide-react';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { useInsurance, InsurancePlan } from '@/hooks/useInsurance';
import { useClaims } from '@/hooks/useClaims';
import { InsurancePlanCard } from '@/components/InsurancePlanCard';
import { InsurancePurchaseFlow } from '@/components/InsurancePurchaseFlow';
import { NigerianInsuranceMarketplace } from '@/components/NigerianInsuranceMarketplace';
import { SecurityMarketplace } from '@/components/SecurityMarketplace';
import { EnhancedClaimsPortal } from '@/components/EnhancedClaimsPortal';
import { InsuranceAdminControls } from '@/components/InsuranceAdminControls';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const Insurance = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPlan, setSelectedPlan] = useState<InsurancePlan | null>(null);
  const [showPurchaseFlow, setShowPurchaseFlow] = useState(false);
  const [searchQuery, setSearchQuery] = useState('all');
  const [selectedProvider, setSelectedProvider] = useState('all');
  
  const { user } = useCustomAuth();
  const { providers, plans, userPolicies, loading, fetchPlans } = useInsurance();
  const { claims, getClaimStats } = useClaims();

  const claimStats = getClaimStats();

  // Check if user is admin (you can implement your own admin check logic)
  const isAdmin = user?.email?.includes('admin') || false;

  const insuranceCategories = [
    {
      id: 'homeowners',
      name: 'Homeowners Insurance',
      icon: Home,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      description: 'Comprehensive protection for your home and belongings',
      avgPremium: '₦45,000/year',
      coverage: 'Up to ₦50M',
      providers: 15
    },
    {
      id: 'renters',
      name: 'Renters Insurance',
      icon: Key,
      color: 'text-accent',
      bgColor: 'bg-accent/10',
      description: 'Essential coverage for renters personal property',
      avgPremium: '₦18,000/year',
      coverage: 'Up to ₦5M',
      providers: 12
    },
    {
      id: 'auto',
      name: 'Auto Insurance',
      icon: Car,
      color: 'text-warning',
      bgColor: 'bg-warning/10',
      description: 'Comprehensive vehicle insurance and protection',
      avgPremium: '₦85,000/year',
      coverage: 'Up to ₦20M',
      providers: 18
    },
    {
      id: 'health',
      name: 'Health Insurance',
      icon: Heart,
      color: 'text-success',
      bgColor: 'bg-success/10',
      description: 'Medical coverage for you and your family',
      avgPremium: '₦120,000/year',
      coverage: 'Up to ₦10M',
      providers: 25
    },
    {
      id: 'life',
      name: 'Life Insurance',
      icon: Shield,
      color: 'text-info',
      bgColor: 'bg-info/10',
      description: 'Financial security for your loved ones',
      avgPremium: '₦65,000/year',
      coverage: 'Up to ₦100M',
      providers: 20
    },
    {
      id: 'business',
      name: 'Business Insurance',
      icon: Briefcase,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      description: 'Protect your business assets and operations',
      avgPremium: '₦150,000/year',
      coverage: 'Up to ₦500M',
      providers: 10
    },
    {
      id: 'disaster',
      name: 'Disaster Insurance',
      icon: Flame,
      color: 'text-destructive',
      bgColor: 'bg-destructive/10',
      description: 'Protection against natural disasters and emergencies',
      avgPremium: '₦35,000/year',
      coverage: 'Up to ₦25M',
      providers: 8
    },
    {
      id: 'security',
      name: 'Smart Security Cover',
      icon: Lock,
      color: 'text-accent',
      bgColor: 'bg-accent/10',
      description: 'Coverage for smart home security systems and equipment',
      avgPremium: '₦25,000/year',
      coverage: 'Up to ₦2M',
      providers: 6
    }
  ];

  const featuredPlans = [
    {
      id: 1,
      name: 'Essential Home Protection',
      provider: 'Leadway Assurance',
      category: 'homeowners',
      premium: 45000,
      coverage: 25000000,
      rating: 4.8,
      reviews: 1240,
      features: ['Fire & Theft', 'Natural Disasters', '24/7 Support'],
      isPopular: true
    },
    {
      id: 2,
      name: 'Smart Renters Shield',
      provider: 'AIICO Insurance',
      category: 'renters',
      premium: 18000,
      coverage: 5000000,
      rating: 4.6,
      reviews: 856,
      features: ['Personal Property', 'Liability', 'Temporary Living'],
      isPopular: false
    },
    {
      id: 3,
      name: 'Comprehensive Auto Cover',
      provider: 'AXA Mansard',
      category: 'auto',
      premium: 85000,
      coverage: 20000000,
      rating: 4.7,
      reviews: 2100,
      features: ['Collision', 'Theft', 'Third Party'],
      isPopular: false
    }
  ];

  const whyChooseUs = [
    {
      icon: CheckCircle,
      title: 'Verified Providers',
      description: 'All insurance companies are licensed and verified by NAICOM'
    },
    {
      icon: Clock,
      title: 'Instant Coverage',
      description: 'Get coverage activated within 24 hours of payment'
    },
    {
      icon: Calculator,
      title: 'Best Rates',
      description: 'Compare rates from 50+ providers to find the best deal'
    },
    {
      icon: Phone,
      title: '24/7 Claims Support',
      description: 'Round-the-clock support for claims and emergencies'
    }
  ];

  const stats = [
    { label: 'Policies Sold', value: '50K+', icon: TrendingUp },
    { label: 'Happy Customers', value: '35K+', icon: Users },
    { label: 'Insurance Partners', value: '50+', icon: Award },
    { label: 'Claims Processed', value: '15K+', icon: FileText }
  ];

  const topProviders = [
    { name: 'Leadway Assurance', rating: 4.8, policies: 12000, logo: '/api/placeholder/100/40' },
    { name: 'AIICO Insurance', rating: 4.7, policies: 9500, logo: '/api/placeholder/100/40' },
    { name: 'AXA Mansard', rating: 4.6, policies: 8200, logo: '/api/placeholder/100/40' },
    { name: 'NEM Insurance', rating: 4.5, policies: 7100, logo: '/api/placeholder/100/40' }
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

  const formatCurrency = (amount: number) => {
    return `₦${amount.toLocaleString()}`;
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
      <Header />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-primary-dark">
        <div className="absolute inset-0 bg-[url('/api/placeholder/1920/800')] bg-cover bg-center opacity-10" />
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="text-center text-white">
            <Badge className="mb-6 bg-accent/20 text-accent-foreground border-accent/30">
              Insurance & Securities
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 animate-fade-in">
              Protect What
              <span className="block text-accent">Matters Most</span>
            </h1>
            <p className="text-xl sm:text-2xl mb-12 max-w-3xl mx-auto opacity-90">
              Comprehensive insurance coverage from Nigeria's top providers - all in one place
            </p>

            {/* Search Bar */}
            <div className="max-w-4xl mx-auto bg-white/95 backdrop-blur-sm rounded-2xl p-6 shadow-2xl animate-scale-in">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Insurance Type</label>
                  <div className="relative">
                    <Shield className="absolute left-3 top-1/2 transform -translate-y-1/2 text-primary h-5 w-5 z-10 pointer-events-none" />
                    <Select value={searchQuery} onValueChange={setSearchQuery}>
                      <SelectTrigger className="pl-10 h-12 border-0 bg-muted text-foreground">
                        <SelectValue placeholder="Select insurance type..." />
                      </SelectTrigger>
                      <SelectContent className="bg-background border border-border shadow-lg z-50">
                        <SelectItem value="all" className="text-foreground">All Insurance Types</SelectItem>
                        {insuranceCategories.map((category) => (
                          <SelectItem key={category.id} value={category.id} className="text-foreground">
                            <div className="flex items-center gap-2">
                              <category.icon className={`w-4 h-4 ${category.color}`} />
                              <span>{category.name}</span>
                              <span className="text-xs text-muted-foreground ml-auto">({category.providers} providers)</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Provider</label>
                  <div className="relative">
                    <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-primary h-5 w-5 z-10 pointer-events-none" />
                    <Select value={selectedProvider} onValueChange={setSelectedProvider}>
                      <SelectTrigger className="pl-10 h-12 border-0 bg-muted text-foreground">
                        <SelectValue placeholder="Select provider..." />
                      </SelectTrigger>
                      <SelectContent className="bg-background border border-border shadow-lg z-50">
                        <SelectItem value="all" className="text-foreground">All Providers</SelectItem>
                        {providers.map((provider) => (
                          <SelectItem key={provider.id} value={provider.id} className="text-foreground">
                            <div className="flex items-center justify-between w-full">
                              <div className="flex items-center gap-2">
                                <Shield className="w-4 h-4 text-primary" />
                                <span>{provider.name}</span>
                              </div>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <Star className="w-3 h-3 fill-current text-accent" />
                                <span>{provider.rating}</span>
                              </div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <Button 
                  className="btn-hero h-12 bg-primary hover:bg-primary-dark text-white font-semibold"
                  onClick={() => {
                    // Apply filters based on selected criteria
                    fetchPlans(searchQuery === 'all' ? undefined : searchQuery);
                    
                    // Scroll to insurance plans section
                    const plansSection = document.getElementById('insurance-plans');
                    if (plansSection) {
                      plansSection.scrollIntoView({ behavior: 'smooth' });
                    }
                    
                    // Update selected category to match search
                    if (searchQuery !== 'all') {
                      setSelectedCategory(searchQuery);
                    }
                    
                    // Log search activity for analytics
                    console.log('Insurance search:', { 
                      type: searchQuery, 
                      provider: selectedProvider 
                    });
                  }}
                >
                  <Search className="w-5 h-5 mr-2" />
                  Find Insurance
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-secondary/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-8 h-8 text-primary" />
                  </div>
                  <div className="text-3xl font-bold text-foreground mb-1">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Insurance Categories */}
      <section className="section-padding">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              Complete Insurance Coverage
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              From home to health, auto to life - protect everything that matters with trusted Nigerian providers
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {insuranceCategories.map((category) => {
              const Icon = category.icon;
              return (
                <Card 
                  key={category.id} 
                  className="card-elevated group cursor-pointer hover:scale-105 transition-all duration-300"
                  onClick={() => handleCategoryFilter(category.id)}
                >
                  <CardHeader className="text-center pb-2">
                    <div className={`w-16 h-16 ${category.bgColor} rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform`}>
                      <Icon className={`w-8 h-8 ${category.color}`} />
                    </div>
                    <CardTitle className="text-lg">{category.name}</CardTitle>
                    <Badge variant="secondary" className="w-fit mx-auto">
                      {category.providers} providers
                    </Badge>
                  </CardHeader>
                  <CardContent className="text-center">
                    <p className="text-muted-foreground text-sm mb-3">
                      {category.description}
                    </p>
                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground">From:</span>
                        <span className="font-semibold">{category.avgPremium}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground">Coverage:</span>
                        <span className="font-semibold">{category.coverage}</span>
                      </div>
                    </div>
                    <Button 
                      className="w-full btn-primary group-hover:bg-primary-dark"
                      onClick={(e) => {
                        e.stopPropagation(); // Prevent card click
                        handleCategoryFilter(category.id);
                        // Scroll to plans section
                        const plansSection = document.getElementById('insurance-plans');
                        if (plansSection) {
                          plansSection.scrollIntoView({ behavior: 'smooth' });
                        }
                      }}
                    >
                      Get Quote
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Plans */}
      <section id="insurance-plans" className="section-padding bg-secondary/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-3xl lg:text-4xl font-bold mb-4">
                Popular Insurance Plans
              </h2>
              <p className="text-xl text-muted-foreground">
                Most chosen plans by Nigerians
              </p>
            </div>
            <Button variant="outline" className="hidden md:flex">
              <Filter className="w-4 h-4 mr-2" />
              Compare Plans
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredPlans.map((plan) => (
              <Card key={plan.id} className="card-property group">
                <CardHeader className="pb-4">
                  {plan.isPopular && (
                    <Badge className="w-fit mb-2 bg-accent text-accent-foreground">
                      Most Popular
                    </Badge>
                  )}
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          className={`w-4 h-4 ${i < Math.floor(plan.rating) ? 'text-accent fill-current' : 'text-muted-foreground'}`} 
                        />
                      ))}
                      <span className="text-sm text-muted-foreground ml-1">({plan.reviews})</span>
                    </div>
                  </div>
                  <CardTitle className="text-xl group-hover:text-primary transition-colors">
                    {plan.name}
                  </CardTitle>
                  <p className="text-muted-foreground">by {plan.provider}</p>
                </CardHeader>

                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Annual Premium</span>
                      <span className="text-2xl font-bold text-primary">
                        {formatCurrency(plan.premium)}
                      </span>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Coverage</span>
                      <span className="font-semibold">
                        {formatCurrency(plan.coverage)}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <span className="text-sm font-medium">Key Features:</span>
                      <div className="flex flex-wrap gap-1">
                        {plan.features.map((feature, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {feature}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <Button 
                        className="flex-1 btn-primary"
                        onClick={() => {
                          // For featured plans, filter by category and scroll to marketplace
                          handleCategoryFilter(plan.category);
                          
                          // Scroll to the marketplace section
                          const marketplaceSection = document.getElementById('insurance-plans');
                          if (marketplaceSection) {
                            marketplaceSection.scrollIntoView({ behavior: 'smooth' });
                          }
                          
                          // Set search criteria to match this plan type
                          setSearchQuery(plan.category);
                        }}
                      >
                        <CreditCard className="w-4 h-4 mr-2" />
                        Get Quote
                      </Button>
                      <Button variant="outline" size="sm">
                        <Phone className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Dashboard Section */}
      <section className="section-padding">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Sidebar - Stats & Quick Actions */}
            <div className="space-y-6">
              <Card className="card-elevated">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    Your Coverage
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Active Policies</span>
                      <Badge variant="secondary">{activePolicies.length}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Total Coverage</span>
                      <span className="font-semibold">{formatCurrency(totalCoverage)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Monthly Premiums</span>
                      <span className="font-semibold">{formatCurrency(monthlyPremiums)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="card-elevated">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Claims Overview
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Total Claims</span>
                      <span className="font-semibold">{claimStats.totalClaims}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Pending</span>
                      <Badge variant="secondary">{claimStats.pendingClaims}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Approved</span>
                      <Badge variant="default" className="bg-success text-success-foreground">{claimStats.approvedClaims}</Badge>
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
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Award className="w-5 h-5" />
                    Top Providers
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {topProviders.map((provider, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <img 
                          src={provider.logo} 
                          alt={provider.name}
                          className="w-8 h-8 object-contain"
                        />
                        <div>
                          <p className="font-medium text-sm">{provider.name}</p>
                          <div className="flex items-center gap-1">
                            <Star className="w-3 h-3 fill-accent text-accent" />
                            <span className="text-xs text-muted-foreground">{provider.rating}</span>
                          </div>
                        </div>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {provider.policies.toLocaleString()}
                      </Badge>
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
                  {isAdmin && (
                    <TabsTrigger value="admin" className="flex items-center gap-2">
                      <Settings className="w-4 h-4" />
                      Admin
                    </TabsTrigger>
                  )}
                </TabsList>

                <TabsContent value="marketplace" className="space-y-6">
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
                          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <FileText className="w-8 h-8 text-primary" />
                          </div>
                          <h3 className="font-semibold mb-2">No Active Policies</h3>
                          <p className="text-muted-foreground mb-6">
                            Get started by purchasing your first insurance policy
                          </p>
                          <Button onClick={() => handleCategoryFilter('all')} className="btn-primary">
                            Browse Insurance Plans
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {activePolicies.map((policy) => (
                            <div key={policy.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                              <div className="flex items-start justify-between mb-4">
                                <div>
                                  <h4 className="font-semibold">{policy.plan.name}</h4>
                                  <p className="text-sm text-muted-foreground">{policy.provider.name}</p>
                                  <p className="text-sm text-muted-foreground">Policy #: {policy.policy_number}</p>
                                </div>
                                <Badge className="bg-success text-success-foreground">{policy.status}</Badge>
                              </div>
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                <div>
                                  <span className="text-muted-foreground">Coverage</span>
                                  <p className="font-medium">{formatCurrency(policy.coverage_amount)}</p>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Premium</span>
                                  <p className="font-medium">{formatCurrency(policy.premium_amount)}/{policy.payment_frequency}</p>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Expires</span>
                                  <p className="font-medium">{new Date(policy.policy_end_date).toLocaleDateString()}</p>
                                </div>
                                <div className="flex gap-2">
                                  <Button size="sm" variant="outline">View Details</Button>
                                  <Button size="sm" className="btn-primary">Renew</Button>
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
                  <EnhancedClaimsPortal />
                </TabsContent>

                <TabsContent value="security">
                  <SecurityMarketplace />
                </TabsContent>

                {isAdmin && (
                  <TabsContent value="admin">
                    <InsuranceAdminControls />
                  </TabsContent>
                )}
              </Tabs>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="section-padding bg-secondary/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              Why Choose eHomes Insurance?
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Nigeria's most trusted insurance marketplace with competitive rates and excellent service
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {whyChooseUs.map((item, index) => {
              const Icon = item.icon;
              return (
                <div key={index} className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-r from-primary to-accent rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{item.title}</h3>
                  <p className="text-muted-foreground">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary to-primary-dark text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold mb-6">
            Get Protected Today
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto opacity-90">
            Join over 35,000 Nigerians who trust eHomes for their insurance needs
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-white text-primary hover:bg-white/90">
              Get Free Quote
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
              Talk to Expert
            </Button>
          </div>
        </div>
      </section>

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

      <Footer />
    </div>
  );
};

export default Insurance;