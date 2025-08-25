import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, MapPin, Bed, Bath, Square, Eye } from 'lucide-react';
import { Property } from '@/hooks/useProperties';
import { useFavorites } from '@/hooks/useFavorites';
import { useNavigate } from 'react-router-dom';
import { PropertyStatusBadge } from './PropertyStatusBadge';
import { ReportPropertyModal } from './ReportPropertyModal';
import { AgentTrustBadge } from './AgentTrustBadge';
import { VirtualTourButtons } from './virtual-tours/VirtualTourButtons';

interface PropertyCardProps {
  property: Property;
}

export const PropertyCard = ({ property }: PropertyCardProps) => {
  const { addToFavorites, removeFromFavorites, isFavorite } = useFavorites();
  const navigate = useNavigate();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const handleFavoriteClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isFavorite(property.id)) {
      await removeFromFavorites(property.id);
    } else {
      await addToFavorites(property.id);
    }
  };

  const handleViewDetails = () => {
    navigate(`/marketplace/${property.id}`);
  };

  const getListingTypeDetails = (listingType: string) => {
    switch (listingType) {
      case 'for_rent':
        return {
          color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
          text: '🏠 For Rent',
          emoji: '🏠'
        };
      case 'for_sale':
        return {
          color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
          text: '🏢 For Sale',
          emoji: '🏢'
        };
      case 'rent_to_own':
        return {
          color: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
          text: '🔄 Rent-to-Own',
          emoji: '🔄'
        };
      case 'pay_to_own':
        return {
          color: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
          text: '💳 Pay-to-Own',
          emoji: '💳'
        };
      default:
        return {
          color: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300',
          text: listingType,
          emoji: '🏠'
        };
    }
  };

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 cursor-pointer" onClick={handleViewDetails}>
      <div className="relative overflow-hidden rounded-t-lg">
        <img
          src={property.images[0] || '/placeholder.svg'}
          alt={property.title}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          {(() => {
            const listingType = property.listing_type || property.availability;
            const details = getListingTypeDetails(listingType);
            return (
              <Badge className={details.color}>
                {details.text}
              </Badge>
            );
          })()}
          {property.is_verified && (
            <Badge variant="secondary" className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300">
              ✓ Verified
            </Badge>
          )}
        </div>
        <div className="absolute top-3 right-3 flex gap-2">
          <ReportPropertyModal 
            propertyId={property.id}
            propertyTitle={property.title}
            trigger={
              <Button
                variant="ghost"
                size="sm"
                className="bg-white/80 hover:bg-white text-orange-600 text-xs px-2 py-1"
                onClick={(e) => e.stopPropagation()}
              >
                Report
              </Button>
            }
          />
          <Button
            variant="ghost"
            size="icon"
            className="bg-white/80 hover:bg-white"
            onClick={handleFavoriteClick}
          >
            <Heart
              className={`h-4 w-4 ${
                isFavorite(property.id) ? 'fill-red-500 text-red-500' : 'text-gray-600'
              }`}
            />
          </Button>
        </div>
        {/* Property Status Badge */}
        {(property as any).property_status && (property as any).property_status !== 'available' && (
          <div className="absolute bottom-3 left-3">
            <PropertyStatusBadge 
              status={(property as any).property_status} 
              size="sm"
            />
          </div>
        )}
      </div>
      
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-semibold text-lg leading-tight line-clamp-1">{property.title}</h3>
          <div className="text-right">
            {(() => {
              const listingType = property.listing_type || property.availability;
              let displayPrice = property.price;
              let priceLabel = '';
              
              switch (listingType) {
                case 'for_rent':
                  displayPrice = property.rent_details?.rent_amount || property.price;
                  priceLabel = property.rent_details?.payment_frequency ? `/${property.rent_details.payment_frequency}` : '/month';
                  break;
                case 'for_sale':
                  displayPrice = property.sale_details?.sale_price || property.price;
                  break;
                case 'rent_to_own':
                  displayPrice = property.rent_to_own_details?.monthly_rent || property.price;
                  priceLabel = '/month';
                  break;
                case 'pay_to_own':
                  displayPrice = property.price;
                  break;
                default:
                  displayPrice = property.price;
              }
              
              return (
                <>
                  <p className="text-xl font-bold text-primary">{formatPrice(displayPrice)}</p>
                  {priceLabel && (
                    <p className="text-sm text-muted-foreground">{priceLabel}</p>
                  )}
                </>
              );
            })()}
          </div>
        </div>
        
        <div className="flex items-center text-muted-foreground mb-3">
          <MapPin className="h-4 w-4 mr-1" />
          <span className="text-sm">{property.location}</span>
        </div>

        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
          {property.bedrooms && (
            <div className="flex items-center gap-1">
              <Bed className="h-4 w-4" />
              <span>{property.bedrooms} bed</span>
            </div>
          )}
          {property.bathrooms && (
            <div className="flex items-center gap-1">
              <Bath className="h-4 w-4" />
              <span>{property.bathrooms} bath</span>
            </div>
          )}
          {property.size_sqft && (
            <div className="flex items-center gap-1">
              <Square className="h-4 w-4" />
              <span>{property.size_sqft.toLocaleString()} sqft</span>
            </div>
          )}
        </div>

        <p className="text-sm text-muted-foreground line-clamp-2">
          {property.description}
        </p>

        {/* Agent Trust Badge */}
        {property.agent_id && (
          <div className="mt-3 pt-3 border-t">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Listed by:</span>
              <AgentTrustBadge agentId={property.agent_id} size="sm" />
            </div>
          </div>
        )}
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <div className="w-full space-y-2">
          {/* Show status warning if property is unavailable */}
          {(property as any).property_status && ['rented', 'sold', 'flagged'].includes((property as any).property_status) && (
            <div className="text-center p-2 bg-muted rounded-md">
              <p className="text-sm text-muted-foreground">
                This property is currently {(property as any).property_status === 'flagged' ? 'under review' : (property as any).property_status}
              </p>
            </div>
          )}
          
            <div className="space-y-2">
            <Button 
              className="w-full" 
              onClick={(e) => {
                e.stopPropagation();
                handleViewDetails();
              }}
              disabled={(property as any).property_status && ['rented', 'sold', 'flagged'].includes((property as any).property_status)}
            >
              <Eye className="h-4 w-4 mr-2" />
              {(property as any).property_status && ['rented', 'sold'].includes((property as any).property_status) 
                ? 'View Details (Unavailable)' 
                : (property as any).property_status === 'flagged'
                ? 'Under Review'
                : 'View Details'
              }
            </Button>
            
            {/* Virtual Tour Button */}
            <div onClick={(e) => e.stopPropagation()}>
              <VirtualTourButtons 
                propertyId={property.id}
                propertyTitle={property.title}
                className="w-full"
              />
            </div>
          </div>
        </div>
      </CardFooter>
    </Card>
  );
};