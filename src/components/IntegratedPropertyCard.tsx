import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, MapPin, Bed, Bath, Square, Eye, Calendar, CreditCard } from 'lucide-react';
import { Property } from '@/hooks/useProperties';
import { PropertyLegalIntegration } from './PropertyLegalIntegration';
import { PropertyStatusBadge } from './PropertyStatusBadge';
import { AgentTrustBadge } from './AgentTrustBadge';
import { useFavorites } from '@/hooks/useFavorites';
import { useNavigate } from 'react-router-dom';

interface IntegratedPropertyCardProps {
  property: Property;
  showActions?: boolean;
}

export const IntegratedPropertyCard = ({ 
  property, 
  showActions = true 
}: IntegratedPropertyCardProps) => {
  const { addToFavorites, removeFromFavorites, isFavorite } = useFavorites();
  const navigate = useNavigate();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const handlePayRent = () => {
    // This would trigger the rent payment notification
    navigate(`/properties/${property.id}/pay-rent`);
  };

  const handleBookInspection = () => {
    // This would trigger the inspection booking notification
    navigate(`/properties/${property.id}/book-inspection`);
  };

  const handleViewProperty = () => {
    navigate(`/properties/${property.id}`);
  };

  return (
    <PropertyLegalIntegration 
      property={property} 
      action="view"
      className="w-full"
    >
      <Card className="property-card hover:shadow-lg transition-all duration-200">
        <div className="relative">
          {property.images && property.images.length > 0 && (
            <img 
              src={property.images[0]} 
              alt={property.title}
              className="w-full h-48 object-cover rounded-t-lg"
            />
          )}
          
          {/* Favorite button */}
          <Button
            variant="ghost"
            size="sm"
            className="absolute top-2 right-2 h-8 w-8 p-0 bg-white/80 hover:bg-white"
            onClick={() => {
              if (isFavorite(property.id)) {
                removeFromFavorites(property.id);
              } else {
                addToFavorites(property.id);
              }
            }}
          >
            <Heart 
              className={`h-4 w-4 ${
                isFavorite(property.id) 
                  ? 'fill-red-500 text-red-500' 
                  : 'text-gray-600'
              }`} 
            />
          </Button>

          {/* Property status badge */}
          <div className="absolute top-2 left-2">
            <PropertyStatusBadge status={(property.availability as any) || 'available'} />
          </div>
        </div>

        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <CardTitle className="text-lg line-clamp-1">{property.title}</CardTitle>
            <AgentTrustBadge agentId={property.agent_id} />
          </div>
          
          <div className="flex items-center text-sm text-muted-foreground">
            <MapPin className="h-4 w-4 mr-1" />
            <span className="line-clamp-1">{property.location}</span>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Property details */}
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-4">
              {property.bedrooms && (
                <div className="flex items-center">
                  <Bed className="h-4 w-4 mr-1" />
                  <span>{property.bedrooms}</span>
                </div>
              )}
              {property.bathrooms && (
                <div className="flex items-center">
                  <Bath className="h-4 w-4 mr-1" />
                  <span>{property.bathrooms}</span>
                </div>
              )}
              {property.size_sqft && (
                <div className="flex items-center">
                  <Square className="h-4 w-4 mr-1" />
                  <span>{property.size_sqft} sqft</span>
                </div>
              )}
            </div>
          </div>

          {/* Price */}
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-primary">
                {formatPrice(property.price)}
              </div>
              <div className="text-sm text-muted-foreground">
                {property.listing_type === 'rent' ? '/month' : 
                 property.listing_type === 'sale' ? 'total' : ''}
              </div>
            </div>
            <Badge variant="secondary">
              {property.listing_type || property.availability}
            </Badge>
          </div>

          {/* Action buttons */}
          {showActions && (
            <div className="flex space-x-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleViewProperty}
                className="flex-1"
              >
                <Eye className="h-4 w-4 mr-2" />
                View
              </Button>

              {(property.listing_type === 'rent' || property.availability === 'rent') && (
                <PropertyLegalIntegration 
                  property={property} 
                  action="rent_payment"
                  amount={property.price}
                >
                  <Button 
                    size="sm" 
                    onClick={handlePayRent}
                    className="flex-1"
                  >
                    <CreditCard className="h-4 w-4 mr-2" />
                    Pay Rent
                  </Button>
                </PropertyLegalIntegration>
              )}

              <PropertyLegalIntegration 
                property={property} 
                action="inspection_booking"
              >
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleBookInspection}
                  className="flex-1"
                >
                  <Calendar className="h-4 w-4 mr-2" />
                  Inspect
                </Button>
              </PropertyLegalIntegration>
            </div>
          )}
        </CardContent>
      </Card>
    </PropertyLegalIntegration>
  );
};