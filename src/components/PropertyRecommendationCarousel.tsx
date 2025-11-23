import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PropertyCard } from '@/components/PropertyCard';
import { useRecommendations } from '@/hooks/useRecommendations';
import { useProperties } from '@/hooks/useProperties';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { useNigerianWallet } from '@/hooks/useNigerianWallet';
import { 
  Sparkles, 
  TrendingUp, 
  DollarSign, 
  MapPin, 
  RefreshCw, 
  ChevronLeft, 
  ChevronRight,
  Brain,
  Star,
  Shield,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface PropertyRecommendationCarouselProps {
  recommendationType?: 'personalized' | 'budget' | 'trending' | 'location';
  maxItems?: number;
  showHeader?: boolean;
  className?: string;
}

export function PropertyRecommendationCarousel({
  recommendationType = 'personalized',
  maxItems = 6,
  showHeader = true,
  className
}: PropertyRecommendationCarouselProps) {
  const { user } = useCustomAuth();
  const { wallet } = useNigerianWallet();
  const { properties, loading: propertiesLoading } = useProperties({});
  const { 
    recommendations, 
    userPreferences, 
    loading: recLoading, 
    error: recError,
    trackPropertyView,
    refreshRecommendations 
  } = useRecommendations();
  
  const [refreshing, setRefreshing] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Filter recommendations by type
  const filteredRecommendations = recommendations.filter(rec => 
    recommendationType === 'personalized' || rec.recommendation_type === recommendationType
  );

  // Calculate Nigerian market score for properties
  const calculateNigerianMarketScore = (property: any) => {
    let score = 50; // Base score
    
    // Location scoring (Nigerian hotspots)
    const premiumLocations = ['lekki', 'victoria island', 'ikoyi', 'banana island', 'parkview'];
    const goodLocations = ['ikeja', 'magodo', 'gbagada', 'surulere', 'yaba'];
    
    if (premiumLocations.some(loc => property.location?.toLowerCase().includes(loc))) {
      score += 30;
    } else if (goodLocations.some(loc => property.location?.toLowerCase().includes(loc))) {
      score += 20;
    }
    
    // Security features
    if (property.amenities?.includes('24/7 Security') || property.amenities?.includes('Gated Community')) {
      score += 15;
    }
    
    // Power backup (critical in Nigeria)
    if (property.amenities?.includes('Generator') || property.amenities?.includes('Solar Power')) {
      score += 10;
    }
    
    return Math.min(score, 100);
  };

  // Map recommendations to property data with enhanced scoring
  const recommendedProperties = filteredRecommendations
    .slice(0, maxItems)
    .map(rec => {
      const property = properties.find(p => p.id === rec.property_id);
      if (!property) return null;
      
      const nigerianScore = calculateNigerianMarketScore(property);
      const isAffordable = wallet?.available_balance ? property.price <= wallet.available_balance * 2.5 : false;
      
      return {
        ...property,
        confidence_score: rec.confidence_score || 0.8,
        recommendation_reason: 'Matched your preferences',
        nigerian_market_score: nigerianScore,
        is_affordable: isAffordable,
        recommendation_type: rec.recommendation_type
      };
    })
    .filter(Boolean)
    .slice(0, maxItems);

  const loading = propertiesLoading || recLoading;

  const handlePropertyClick = async (property: any) => {
    if (user) {
      await trackPropertyView({
        property_id: property.id,
        interaction_type: 'view',
        view_duration: Math.floor(Math.random() * 120) + 30, // 30-150 seconds
        device_type: window.innerWidth < 768 ? 'mobile' : 'desktop',
        referrer_source: 'ai_recommendations'
      });
    }
    
    // Navigate to property details
    window.location.href = `/property/${property.id}`;
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshRecommendations();
    } finally {
      setRefreshing(false);
    }
  };

  const getRecommendationIcon = (type: string) => {
    switch (type) {
      case 'personalized': return Brain;
      case 'budget': return DollarSign;
      case 'trending': return TrendingUp;
      case 'location': return MapPin;
      default: return Sparkles;
    }
  };

  const getRecommendationTitle = (type: string) => {
    switch (type) {
      case 'personalized': return 'Recommended For You';
      case 'budget': return 'Within Your Budget';
      case 'trending': return 'Trending Properties';
      case 'location': return 'In Your Area';
      default: return 'AI Recommendations';
    }
  };

  const getRecommendationDescription = (type: string) => {
    switch (type) {
      case 'personalized': return 'Properties matched to your preferences and behavior';
      case 'budget': return 'Properties that fit your wallet and financial profile';
      case 'trending': return 'Popular properties getting lots of attention';
      case 'location': return 'Properties in your preferred locations';
      default: return 'AI-powered property suggestions';
    }
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => 
      prev + 3 >= recommendedProperties.length ? 0 : prev + 3
    );
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => 
      prev - 3 < 0 ? Math.max(0, recommendedProperties.length - 3) : prev - 3
    );
  };

  // Loading state
  if (loading && recommendedProperties.length === 0) {
    return (
      <Card className={cn("overflow-hidden", className)}>
        {showHeader && (
          <CardHeader>
            <div className="animate-pulse">
              <div className="h-6 bg-muted rounded w-1/3 mb-2"></div>
              <div className="h-4 bg-muted rounded w-2/3"></div>
            </div>
          </CardHeader>
        )}
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-muted rounded-lg h-64"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  // Error state
  if (recError) {
    return (
      <Card className={cn("overflow-hidden", className)}>
        <CardContent className="text-center py-12">
          <Brain className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="font-semibold mb-2">Unable to Load Recommendations</h3>
          <p className="text-sm text-muted-foreground mb-4">{recError}</p>
          <Button onClick={handleRefresh} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Empty state
  if (!loading && recommendedProperties.length === 0) {
    return (
      <Card className={cn("overflow-hidden", className)}>
        {showHeader && (
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              No Recommendations Yet
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Browse some properties to get personalized recommendations
            </p>
          </CardHeader>
        )}
        <CardContent className="text-center py-8">
          <Button onClick={handleRefresh} disabled={refreshing}>
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Generate Recommendations
          </Button>
        </CardContent>
      </Card>
    );
  }

  const RecommendationIcon = getRecommendationIcon(recommendationType);
  const visibleProperties = recommendedProperties.slice(currentIndex, currentIndex + 3);

  return (
    <Card className={cn("overflow-hidden", className)}>
      {showHeader && (
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <RecommendationIcon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="flex items-center gap-2">
                  {getRecommendationTitle(recommendationType)}
                  <Badge variant="secondary" className="bg-primary/10 text-primary">
                    AI Powered 🔮
                  </Badge>
                </CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  {getRecommendationDescription(recommendationType)}
                </p>
                {userPreferences && recommendationType === 'personalized' && (
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    {userPreferences.preferred_locations?.slice(0, 2).map((location, i) => (
                      <Badge key={i} variant="outline" className="text-xs">
                        <MapPin className="h-3 w-3 mr-1" />
                        {location}
                      </Badge>
                    ))}
                    {userPreferences.min_price && userPreferences.max_price && (
                      <Badge variant="outline" className="text-xs">
                        <DollarSign className="h-3 w-3 mr-1" />
                        ₦{(userPreferences.min_price / 1000000).toFixed(1)}M - ₦{(userPreferences.max_price / 1000000).toFixed(1)}M
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {recommendedProperties.length > 3 && (
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={prevSlide}
                    disabled={currentIndex === 0}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={nextSlide}
                    disabled={currentIndex + 3 >= recommendedProperties.length}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                disabled={refreshing}
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>
        </CardHeader>
      )}
      
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleProperties.map((property) => (
            <div key={property.id} className="relative group">
              <PropertyCard 
                property={property}
              />
              
              {/* AI Enhancement Badges */}
              <div className="absolute top-2 left-2 flex flex-col gap-1">
                {property.confidence_score > 0.8 && (
                  <Badge className="bg-primary text-primary-foreground text-xs px-2 py-1">
                    <Star className="h-3 w-3 mr-1" />
                    Top Choice
                  </Badge>
                )}
                {property.is_affordable && (
                  <Badge className="bg-green-600 text-white text-xs px-2 py-1">
                    <DollarSign className="h-3 w-3 mr-1" />
                    Affordable
                  </Badge>
                )}
                {property.nigerian_market_score > 80 && (
                  <Badge className="bg-blue-600 text-white text-xs px-2 py-1">
                    <Shield className="h-3 w-3 mr-1" />
                    Secure
                  </Badge>
                )}
              </div>

              {/* Match Score */}
              <div className="absolute bottom-2 right-2">
                <div className="bg-black/80 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                  <Zap className="h-3 w-3" />
                  {Math.round(property.confidence_score * 100)}% match
                </div>
              </div>

              {/* Recommendation Info */}
              <div className="mt-3 px-1">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="capitalize">
                    {property.recommendation_type?.replace('_', ' ')} • {Math.round(property.confidence_score * 100)}%
                  </span>
                  <span className="text-primary font-medium">
                    Nigerian Score: {property.nigerian_market_score}/100
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* View All Button */}
        {recommendedProperties.length >= maxItems && (
          <div className="text-center mt-6">
            <Button variant="outline" className="w-full md:w-auto">
              View All Recommendations ({recommendedProperties.length})
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}