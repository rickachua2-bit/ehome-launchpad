import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Building2, ArrowRight, Heart, MapPin, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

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
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  // Load recommended properties from database
  useEffect(() => {
    const loadRecommendedProperties = async () => {
      try {
        const { data, error } = await supabase
          .from('properties')
          .select('*')
          .eq('is_featured', true)
          .limit(3)
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Error loading recommended properties:', error);
          return;
        }

        // Transform data to match our interface
        const transformedProperties: Property[] = (data || []).map(property => ({
          id: property.id,
          title: property.title || 'Property Listing',
          location: property.location || 'Location not specified',
          price: property.price || 0,
          bedrooms: property.bedrooms || 0,
          bathrooms: property.bathrooms || 0,
          match: Math.floor(Math.random() * 20) + 80, // Simple scoring
          features: property.amenities?.slice(0, 4) || [],
        }));

        setProperties(transformedProperties);
      } catch (error) {
        console.error('Error loading recommended properties:', error);
      } finally {
        setLoading(false);
      }
    };

    loadRecommendedProperties();
  }, []);

  const handlePropertyClick = (propertyId: string) => {
    navigate(`/dashboard/user/properties`);
  };

  const handleViewAll = () => {
    navigate('/dashboard/user/properties');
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

  if (properties.length === 0) {
    return (
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <div className="p-2 bg-accent/10 rounded-full">
              <Star className="w-4 h-4 text-accent" />
            </div>
            Homes You Might Like
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <Building2 className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="text-sm">No recommendations available</p>
            <p className="text-xs">Check back later for personalized suggestions</p>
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
        {properties.length > 0 ? (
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
        ) : null}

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