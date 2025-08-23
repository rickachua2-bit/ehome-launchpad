import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Building2, ArrowRight, Heart, MapPin, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useRecommendations } from '@/hooks/useRecommendations';
import { useState, useEffect } from 'react';

interface Property {
  id: string;
  title: string;
  price: number;
  location: string;
  bedrooms: number;
  bathrooms: number;
  match: number;
  image?: string;
  features: string[];
}

export const AIRecommendationsCard = () => {
  const navigate = useNavigate();
  const { recommendations, loading } = useRecommendations();
  const [properties, setProperties] = useState<Property[]>([]);

  // Mock AI-recommended properties for Nigerian market
  const mockProperties: Property[] = [
    {
      id: '1',
      title: '3BR Apartment in Lekki Phase 1',
      price: 500000,
      location: 'Lekki Phase 1, Lagos',
      bedrooms: 3,
      bathrooms: 2,
      match: 95,
      features: ['Swimming Pool', 'Gym', 'Security', 'Parking']
    },
    {
      id: '2',
      title: '2BR Duplex in Ikeja GRA',
      price: 380000,
      location: 'Ikeja GRA, Lagos',
      bedrooms: 2,
      bathrooms: 2,
      match: 87,
      features: ['Generator', 'Water Treatment', 'Garden']
    },
    {
      id: '3',
      title: '4BR House in Victoria Island',
      price: 850000,
      location: 'Victoria Island, Lagos',
      bedrooms: 4,
      bathrooms: 3,
      match: 92,
      features: ['Sea View', 'Elevator', 'Balcony', '24/7 Security']
    }
  ];

  useEffect(() => {
    // In a real app, this would use the recommendations from the hook
    setProperties(mockProperties.slice(0, 2)); // Show top 2 recommendations
  }, [recommendations]);

  const handlePropertyClick = (propertyId: string) => {
    navigate(`/marketplace/property/${propertyId}`);
  };

  const handleViewAll = () => {
    navigate('/marketplace?section=recommendations');
  };

  if (loading) {
    return (
      <Card className="card-elevated">
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="card-elevated">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-accent/10 rounded-full">
              <Star className="w-4 h-4 text-accent" />
            </div>
            Homes You Might Like
          </div>
          <Button variant="ghost" size="sm" onClick={handleViewAll}>
            See All <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {properties.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Building2 className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="text-sm">No recommendations available</p>
            <p className="text-xs">Start browsing properties to get personalized suggestions</p>
          </div>
        ) : (
          properties.map((property) => (
            <div
              key={property.id}
              className="border rounded-lg p-4 hover:border-primary/50 transition-colors cursor-pointer group"
              onClick={() => handlePropertyClick(property.id)}
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="secondary" className="text-xs px-2 py-1 bg-primary/10 text-primary">
                      {property.match}% Match
                    </Badge>
                  </div>
                  <h4 className="font-semibold text-sm group-hover:text-primary transition-colors">
                    {property.title}
                  </h4>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                    <MapPin className="w-3 h-3" />
                    {property.location}
                  </div>
                </div>
                <Heart className="w-4 h-4 text-muted-foreground hover:text-red-500 cursor-pointer" />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <span className="text-lg font-bold text-primary">
                    ₦{property.price.toLocaleString()}
                  </span>
                  <span className="text-xs text-muted-foreground">/month</span>
                  <div className="text-xs text-muted-foreground mt-1">
                    {property.bedrooms}BR • {property.bathrooms}BA
                  </div>
                </div>
                <Button size="sm" variant="outline" className="text-xs">
                  View Details
                </Button>
              </div>

              <div className="flex flex-wrap gap-1 mt-3">
                {property.features.slice(0, 3).map((feature, index) => (
                  <Badge key={index} variant="outline" className="text-xs px-2 py-0.5">
                    {feature}
                  </Badge>
                ))}
                {property.features.length > 3 && (
                  <Badge variant="outline" className="text-xs px-2 py-0.5">
                    +{property.features.length - 3}
                  </Badge>
                )}
              </div>
            </div>
          ))
        )}

        {properties.length > 0 && (
          <Button 
            variant="outline" 
            className="w-full mt-4" 
            onClick={handleViewAll}
          >
            View All Recommendations
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        )}
      </CardContent>
    </Card>
  );
};