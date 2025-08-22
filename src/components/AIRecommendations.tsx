import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { PropertyCard } from "@/components/PropertyCard";
import { useRecommendations } from "@/hooks/useRecommendations";
import { useProperties } from "@/hooks/useProperties";
import { 
  Sparkles, 
  TrendingUp, 
  Heart, 
  RefreshCw, 
  Settings, 
  Star,
  MapPin,
  DollarSign
} from "lucide-react";

interface AIRecommendationsProps {
  maxItems?: number;
  showHeader?: boolean;
  recommendationType?: 'personalized' | 'trending' | 'similar' | 'all';
  className?: string;
}

export function AIRecommendations({ 
  maxItems = 6, 
  showHeader = true, 
  recommendationType = 'all',
  className = ""
}: AIRecommendationsProps) {
  const { 
    recommendations, 
    userPreferences, 
    loading: recLoading, 
    error: recError, 
    trackPropertyView,
    getRecommendationsByType,
    refreshRecommendations 
  } = useRecommendations();
  
  const { properties, loading: propLoading } = useProperties();
  const [refreshing, setRefreshing] = useState(false);

  const loading = recLoading || propLoading;

  // Filter recommendations by type
  const filteredRecommendations = recommendationType === 'all' 
    ? recommendations 
    : getRecommendationsByType(recommendationType);

  // Get property details for recommendations
  const recommendedProperties = filteredRecommendations
    .slice(0, maxItems)
    .map(rec => {
      const property = properties.find(p => p.id === rec.property_id);
      return property ? { ...property, confidence_score: rec.confidence_score, recommendation_type: rec.recommendation_type } : null;
    })
    .filter(Boolean);

  const handlePropertyClick = (propertyId: string) => {
    trackPropertyView({
      property_id: propertyId,
      interaction_type: 'view'
    });
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshRecommendations();
    setRefreshing(false);
  };

  const getRecommendationIcon = (type: string) => {
    switch (type) {
      case 'personalized': return <Sparkles className="h-4 w-4" />;
      case 'trending': return <TrendingUp className="h-4 w-4" />;
      case 'similar': return <Heart className="h-4 w-4" />;
      default: return <Star className="h-4 w-4" />;
    }
  };

  const getRecommendationTitle = () => {
    switch (recommendationType) {
      case 'personalized': return 'Recommended for You';
      case 'trending': return 'Trending Properties';
      case 'similar': return 'Similar Properties';
      default: return 'AI Property Recommendations';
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

  if (!recommendedProperties.length) {
    return (
      <Card className={`card-elevated ${className}`}>
        <CardContent className="p-8 text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center">
              <Sparkles className="h-6 w-6 text-muted-foreground" />
            </div>
            <div className="space-y-2">
              <h3 className="font-medium text-foreground">No Recommendations Yet</h3>
              <p className="text-sm text-muted-foreground">
                Browse some properties to get personalized recommendations
              </p>
            </div>
            <Button onClick={handleRefresh} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Generate Recommendations
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`card-elevated ${className}`}>
      {showHeader && (
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {getRecommendationIcon(recommendationType)}
              <CardTitle className="text-xl">{getRecommendationTitle()}</CardTitle>
              {recommendationType === 'personalized' && (
                <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
                  AI Powered
                </Badge>
              )}
            </div>
            <div className="flex gap-2">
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
          <CardDescription>
            {recommendationType === 'personalized' && userPreferences ? (
              <div className="flex items-center gap-4 text-sm">
                {userPreferences.preferred_locations?.length > 0 && (
                  <div className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {userPreferences.preferred_locations.slice(0, 2).join(', ')}
                  </div>
                )}
                {userPreferences.min_price && userPreferences.max_price && (
                  <div className="flex items-center gap-1">
                    <DollarSign className="h-3 w-3" />
                    ₦{(userPreferences.min_price / 1000000).toFixed(1)}M - ₦{(userPreferences.max_price / 1000000).toFixed(1)}M
                  </div>
                )}
              </div>
            ) : (
              "Properties selected based on your preferences and browsing history"
            )}
          </CardDescription>
        </CardHeader>
      )}
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recommendedProperties.map((property: any) => (
            <div key={property.id} className="relative">
              <PropertyCard 
                property={property}
                onPropertyClick={() => handlePropertyClick(property.id)}
              />
              {property.confidence_score && property.confidence_score > 0.8 && (
                <Badge 
                  className="absolute top-3 left-3 bg-success/90 text-success-foreground"
                >
                  <Star className="h-3 w-3 mr-1" />
                  Top Match
                </Badge>
              )}
              <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                <span className="capitalize flex items-center gap-1">
                  {getRecommendationIcon(property.recommendation_type)}
                  {property.recommendation_type}
                </span>
                {property.confidence_score && (
                  <span>{Math.round(property.confidence_score * 100)}% match</span>
                )}
              </div>
            </div>
          ))}
        </div>

        {recommendedProperties.length === maxItems && recommendations.length > maxItems && (
          <div className="mt-6 text-center">
            <Button variant="outline">
              View All Recommendations ({recommendations.length})
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}