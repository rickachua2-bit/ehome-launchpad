import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PropertyCard } from "@/components/PropertyCard";
import { useRecommendations } from "@/hooks/useRecommendations";
import { useProperties } from "@/hooks/useProperties";
import { useAuth } from "@/hooks/useAuth";
import { useWallet } from "@/hooks/useWallet";
import { 
  Sparkles, 
  TrendingUp, 
  Heart, 
  RefreshCw, 
  Settings, 
  Star,
  MapPin,
  DollarSign,
  Home,
  Filter,
  Target,
  Zap,
  Shield,
  ThumbsUp,
  Eye,
  Calendar
} from "lucide-react";
import { formatNigerianCurrency, getNigerianStates, getLagosAreas } from "@/services/nigerianVerificationService";

interface EnhancedAIRecommendationsProps {
  maxItems?: number;
  showHeader?: boolean;
  showFilters?: boolean;
  recommendationType?: 'personalized' | 'trending' | 'similar' | 'affordable' | 'all';
  className?: string;
}

export function EnhancedAIRecommendations({ 
  maxItems = 6, 
  showHeader = true,
  showFilters = false,
  recommendationType = 'all',
  className = ""
}: EnhancedAIRecommendationsProps) {
  const { profile } = useAuth();
  const { 
    recommendations, 
    userPreferences, 
    loading: recLoading, 
    error: recError, 
    trackPropertyView,
    getRecommendationsByType,
    refreshRecommendations,
    updateUserPreferences
  } = useRecommendations();
  
  const { properties, loading: propLoading } = useProperties();
  const { wallet } = useWallet();
  const [refreshing, setRefreshing] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [preferences, setPreferences] = useState({
    preferred_locations: [] as string[],
    property_types: [] as string[],
    min_price: 0,
    max_price: 50000000, // 50M Naira
    bedrooms: 1,
    lifestyle_tags: [] as string[]
  });

  const loading = recLoading || propLoading;

  // Nigerian-specific property types and lifestyle preferences
  const nigerianPropertyTypes = [
    { value: 'apartment', label: 'Apartment/Flat', popular: true },
    { value: 'duplex', label: 'Duplex', popular: true },
    { value: 'bungalow', label: 'Bungalow', popular: true },
    { value: 'mansion', label: 'Mansion/Villa', popular: false },
    { value: 'penthouse', label: 'Penthouse', popular: false },
    { value: 'studio', label: 'Studio Apartment', popular: true },
    { value: 'terrace', label: 'Terrace/Townhouse', popular: true }
  ];

  const nigerianLifestyleTags = [
    { value: 'family', label: 'Family-Friendly', icon: Home },
    { value: 'young_professional', label: 'Young Professional', icon: Target },
    { value: 'luxury', label: 'Luxury Living', icon: Star },
    { value: 'budget_conscious', label: 'Budget Conscious', icon: DollarSign },
    { value: 'security_focused', label: 'High Security', icon: Shield },
    { value: 'transport_access', label: 'Transport Access', icon: MapPin }
  ];

  const priceRanges = [
    { min: 0, max: 1000000, label: 'Under ₦1M' },
    { min: 1000000, max: 5000000, label: '₦1M - ₦5M' },
    { min: 5000000, max: 15000000, label: '₦5M - ₦15M' },
    { min: 15000000, max: 30000000, label: '₦15M - ₦30M' },
    { min: 30000000, max: 100000000, label: '₦30M+' }
  ];

  // Update preferences from user data
  useEffect(() => {
    if (userPreferences) {
      setPreferences({
        preferred_locations: userPreferences.preferred_locations || [],
        property_types: userPreferences.property_types || [],
        min_price: userPreferences.min_price || 0,
        max_price: userPreferences.max_price || 50000000,
        bedrooms: userPreferences.bedrooms || 1,
        lifestyle_tags: userPreferences.lifestyle_tags || []
      });
    }
  }, [userPreferences]);

  // Filter recommendations by type and affordability
  const filteredRecommendations = () => {
    let filtered = recommendationType === 'all' 
      ? recommendations 
      : getRecommendationsByType(recommendationType);

    // Add affordability filtering based on wallet balance
    if (recommendationType === 'affordable' && wallet?.balance) {
      filtered = recommendations.filter(rec => {
        const property = properties.find(p => p.id === rec.property_id);
        return property && property.price <= (wallet.balance * 12); // Assume monthly rent * 12
      });
    }

    return filtered;
  };

  // Get property details with Nigerian market context
  const recommendedProperties = filteredRecommendations()
    .slice(0, maxItems)
    .map(rec => {
      const property = properties.find(p => p.id === rec.property_id);
      if (!property) return null;

      // Add Nigerian market scoring
      const nigerianScore = calculateNigerianMarketScore(property, rec.confidence_score);
      
      return { 
        ...property, 
        confidence_score: rec.confidence_score,
        nigerian_score: nigerianScore,
        recommendation_type: rec.recommendation_type,
        affordability_score: wallet?.balance ? 
          Math.min(1, (wallet.balance * 12) / property.price) : 0.5
      };
    })
    .filter(Boolean);

  const calculateNigerianMarketScore = (property: any, baseScore: number) => {
    let score = baseScore;

    // Lagos premium locations boost
    const premiumLagosAreas = ['Victoria Island', 'Ikoyi', 'Lekki Phase 1', 'Banana Island'];
    if (premiumLagosAreas.some(area => property.location?.includes(area))) {
      score += 0.1;
    }

    // Security features boost (important in Nigerian market)
    const securityFeatures = ['gated_community', 'security_guard', '24hr_security', 'cctv'];
    const hasSecurityFeatures = property.amenities?.some((amenity: string) => 
      securityFeatures.some(sf => amenity.toLowerCase().includes(sf))
    );
    if (hasSecurityFeatures) score += 0.15;

    // Power/Generator availability boost
    const powerFeatures = ['generator', 'solar', 'inverter', 'ups'];
    const hasPowerBackup = property.amenities?.some((amenity: string) => 
      powerFeatures.some(pf => amenity.toLowerCase().includes(pf))
    );
    if (hasPowerBackup) score += 0.1;

    return Math.min(score, 1.0);
  };

  const handlePropertyClick = (propertyId: string) => {
    trackPropertyView({
      property_id: propertyId,
      interaction_type: 'view',
      view_duration: 0,
      device_type: window.innerWidth < 768 ? 'mobile' : 'desktop'
    });
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshRecommendations();
    setRefreshing(false);
  };

  const handleUpdatePreferences = async () => {
    await updateUserPreferences(preferences);
    setShowPreferences(false);
  };

  const getRecommendationIcon = (type: string) => {
    switch (type) {
      case 'personalized': return <Sparkles className="h-4 w-4" />;
      case 'trending': return <TrendingUp className="h-4 w-4" />;
      case 'similar': return <Heart className="h-4 w-4" />;
      case 'affordable': return <DollarSign className="h-4 w-4" />;
      default: return <Star className="h-4 w-4" />;
    }
  };

  const getRecommendationTitle = () => {
    switch (recommendationType) {
      case 'personalized': return '🏡 Homes You Might Like';
      case 'trending': return '📈 Trending in Nigeria';
      case 'similar': return '🔄 Similar Properties';
      case 'affordable': return '💰 Within Your Budget';
      default: return '🤖 AI Property Recommendations';
    }
  };

  const getRecommendationDescription = () => {
    const walletBalance = wallet?.balance || 0;
    const affordableCount = recommendedProperties.filter(p => 
      p.affordability_score > 0.8
    ).length;

    switch (recommendationType) {
      case 'personalized': 
        return `Based on your preferences and ₦${walletBalance.toLocaleString()} budget`;
      case 'trending': 
        return 'Most viewed properties in Nigerian cities this week';
      case 'affordable': 
        return `${affordableCount} properties within your budget range`;
      default: 
        return 'AI-curated properties matching Nigerian market trends';
    }
  };

  if (loading && !recommendedProperties.length) {
    return (
      <Card className={`card-elevated ${className}`}>
        {showHeader && (
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Skeleton className="h-5 w-5 rounded" />
                <Skeleton className="h-6 w-48" />
              </div>
              <Skeleton className="h-9 w-24" />
            </div>
            <Skeleton className="h-4 w-64" />
          </CardHeader>
        )}
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: maxItems }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="h-48 w-full rounded-lg" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (recError) {
    return (
      <Card className={`card-elevated ${className}`}>
        <CardContent className="p-8 text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center">
              <Sparkles className="h-6 w-6 text-destructive" />
            </div>
            <div className="space-y-2">
              <h3 className="font-medium text-foreground">Unable to Load Recommendations</h3>
              <p className="text-sm text-muted-foreground">{recError}</p>
            </div>
            <Button onClick={handleRefresh} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`card-elevated border-l-4 border-l-primary ${className}`}>
      {showHeader && (
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                {getRecommendationIcon(recommendationType)}
              </div>
              <div>
                <CardTitle className="text-xl">{getRecommendationTitle()}</CardTitle>
                <CardDescription className="text-sm">
                  {getRecommendationDescription()}
                </CardDescription>
              </div>
            </div>
            <div className="flex gap-2">
              {showFilters && (
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setShowPreferences(true)}
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Preferences
                </Button>
              )}
              <Button 
                variant="ghost" 
                size="sm"
                onClick={handleRefresh}
                disabled={refreshing}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </div>

          {/* Nigerian Market Insights */}
          {recommendationType === 'personalized' && wallet?.balance && (
            <div className="flex items-center gap-4 p-3 bg-primary/5 rounded-lg border border-primary/10">
              <Zap className="h-5 w-5 text-primary" />
              <div className="text-sm">
                <p className="font-medium text-primary">Budget Analysis</p>
                <p className="text-muted-foreground">
                  With {formatNigerianCurrency(wallet.balance)} wallet balance, 
                  you can afford {recommendedProperties.filter(p => p.affordability_score > 0.8).length} properties
                </p>
              </div>
            </div>
          )}
        </CardHeader>
      )}
      
      <CardContent>
        {recommendedProperties.length === 0 ? (
          <div className="p-8 text-center">
            <div className="w-16 h-16 bg-muted rounded-full mx-auto mb-4 flex items-center justify-center">
              <Home className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="font-medium text-foreground mb-2">No Properties Found</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Try adjusting your preferences or browse our marketplace
            </p>
            <Button onClick={handleRefresh} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Generate New Recommendations
            </Button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendedProperties.map((property: any) => (
                <div key={property.id} className="relative group cursor-pointer" onClick={() => handlePropertyClick(property.id)}>
                  <PropertyCard 
                    property={property}
                  />
                  
                  {/* Nigerian Market Badges */}
                  <div className="absolute top-3 left-3 flex flex-col gap-1">
                    {property.nigerian_score > 0.85 && (
                      <Badge className="bg-emerald-500/90 text-white text-xs">
                        <Star className="h-3 w-3 mr-1" />
                        Top Choice
                      </Badge>
                    )}
                    
                    {property.affordability_score > 0.8 && (
                      <Badge className="bg-blue-500/90 text-white text-xs">
                        <DollarSign className="h-3 w-3 mr-1" />
                        Affordable
                      </Badge>
                    )}
                    
                    {property.amenities?.some((a: string) => a.toLowerCase().includes('security')) && (
                      <Badge className="bg-orange-500/90 text-white text-xs">
                        <Shield className="h-3 w-3 mr-1" />
                        Secure
                      </Badge>
                    )}
                  </div>

                  {/* Recommendation Metrics */}
                  <div className="mt-3 p-2 bg-muted/30 rounded text-xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        {getRecommendationIcon(property.recommendation_type)}
                        <span className="capitalize text-muted-foreground">
                          {property.recommendation_type}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">Match:</span>
                        <span className="font-medium text-primary">
                          {Math.round(property.confidence_score * 100)}%
                        </span>
                      </div>
                    </div>
                    
                    {property.affordability_score && (
                      <div className="mt-1 flex items-center justify-between">
                        <span className="text-muted-foreground">Affordability:</span>
                        <div className="flex items-center gap-1">
                          <div className="w-12 h-1 bg-muted rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-primary rounded-full"
                              style={{ width: `${property.affordability_score * 100}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium">
                            {Math.round(property.affordability_score * 100)}%
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* View More Properties */}
            {recommendedProperties.length === maxItems && recommendations.length > maxItems && (
              <div className="mt-8 text-center">
                <Button variant="outline" className="w-full md:w-auto">
                  <Eye className="h-4 w-4 mr-2" />
                  View All {recommendations.length} Recommendations
                </Button>
              </div>
            )}
          </>
        )}
      </CardContent>

      {/* Preferences Dialog */}
      {showPreferences && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl max-h-[80vh] overflow-y-auto">
            <CardHeader>
              <CardTitle>Update Your Preferences</CardTitle>
              <CardDescription>
                Help us find better matches for Nigerian properties
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label>Preferred Locations</Label>
                <Select 
                  value={preferences.preferred_locations[0] || ""} 
                  onValueChange={(value) => setPreferences(prev => ({
                    ...prev, 
                    preferred_locations: [value]
                  }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select location" />
                  </SelectTrigger>
                  <SelectContent>
                    {getNigerianStates().map(state => (
                      <SelectItem key={state} value={state}>{state}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Property Type</Label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {nigerianPropertyTypes.map(type => (
                    <Button
                      key={type.value}
                      variant={preferences.property_types.includes(type.value) ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        const current = preferences.property_types;
                        setPreferences(prev => ({
                          ...prev,
                          property_types: current.includes(type.value) 
                            ? current.filter(t => t !== type.value)
                            : [...current, type.value]
                        }));
                      }}
                    >
                      {type.label}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <Label>Budget Range</Label>
                <div className="grid grid-cols-2 gap-4 mt-2">
                  <div>
                    <Label className="text-xs">Min Price</Label>
                    <Input
                      type="number"
                      value={preferences.min_price}
                      onChange={(e) => setPreferences(prev => ({
                        ...prev, 
                        min_price: parseInt(e.target.value) || 0
                      }))}
                      placeholder="Minimum budget"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Max Price</Label>
                    <Input
                      type="number"
                      value={preferences.max_price}
                      onChange={(e) => setPreferences(prev => ({
                        ...prev, 
                        max_price: parseInt(e.target.value) || 50000000
                      }))}
                      placeholder="Maximum budget"
                    />
                  </div>
                </div>
              </div>

              <div>
                <Label>Lifestyle Preferences</Label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {nigerianLifestyleTags.map(tag => (
                    <Button
                      key={tag.value}
                      variant={preferences.lifestyle_tags.includes(tag.value) ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        const current = preferences.lifestyle_tags;
                        setPreferences(prev => ({
                          ...prev,
                          lifestyle_tags: current.includes(tag.value) 
                            ? current.filter(t => t !== tag.value)
                            : [...current, tag.value]
                        }));
                      }}
                    >
                      <tag.icon className="h-3 w-3 mr-1" />
                      {tag.label}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t">
                <Button variant="outline" onClick={() => setShowPreferences(false)}>
                  Cancel
                </Button>
                <Button onClick={handleUpdatePreferences}>
                  Update Preferences
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </Card>
  );
}