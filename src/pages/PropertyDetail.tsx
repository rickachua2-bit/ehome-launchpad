import { useParams, useNavigate } from 'react-router-dom';
import { useProperty } from '@/hooks/useProperties';
import { useFavorites } from '@/hooks/useFavorites';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  ArrowLeft,
  Heart,
  Share2,
  MapPin,
  Bed,
  Bath,
  Square,
  Star,
  Phone,
  Mail,
  MessageCircle,
  Video,
  Calendar,
  CreditCard,
  Box,
  Eye,
  AlertTriangle
} from 'lucide-react';
import { useState } from 'react';
import { PropertyStatusBadge } from '@/components/PropertyStatusBadge';
import { ReportPropertyModal } from '@/components/ReportPropertyModal';
import { PropertyListingTypeDetails } from '@/components/PropertyListingTypeDetails';
import PropertyMapDetail from '@/components/PropertyMapDetail';
import { SharePropertyButton } from '@/components/SharePropertyButton';
import { PropertyReviewsSection } from '@/components/PropertyReviewsSection';

// Fix for Cube import cache issue - force rebuild

const PropertyDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { property, loading, error } = useProperty(id!);
  const { addToFavorites, removeFromFavorites, isFavorite } = useFavorites();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-destructive mb-4">Property Not Found</h1>
            <p className="text-muted-foreground mb-4">{error || 'The requested property could not be found.'}</p>
            <Button onClick={() => navigate('/marketplace')}>Back to Marketplace</Button>
          </div>
        </div>
      </div>
    );
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(price);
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
      case 'service_apartment':
        return {
          color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
          text: '🏨 Service Apartment',
          emoji: '🏨'
        };
      default:
        return {
          color: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300',
          text: listingType,
          emoji: '🏠'
        };
    }
  };

  const handleFavoriteClick = async () => {
    if (isFavorite(property.id)) {
      await removeFromFavorites(property.id);
    } else {
      await addToFavorites(property.id);
    }
  };

  const handlePropertyAction = (actionType: string) => {
    console.log(`Action: ${actionType} for property ${property.id}`);
    // Handle different actions based on listing type
    switch (actionType) {
      case 'pay_rent':
      case 'setup_auto_pay':
        navigate(`/dashboard/payments/rent/${property.id}`);
        break;
      case 'buy_now':
        navigate(`/dashboard/escrow/purchase/${property.id}`);
        break;
      case 'mortgage_calculator':
        navigate(`/dashboard/mortgage/calculator?property=${property.id}`);
        break;
      case 'start_rent_to_own':
        navigate(`/dashboard/contracts/rent-to-own/${property.id}`);
        break;
      case 'start_pay_to_own':
        navigate(`/dashboard/contracts/pay-to-own/${property.id}`);
        break;
      default:
        console.log('Unknown action type:', actionType);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => navigate('/marketplace')}
          className="mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Marketplace
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image Gallery */}
            <Card>
              <CardContent className="p-0">
                <div className="relative">
                  <img
                    src={property.images[selectedImageIndex] || '/placeholder.svg'}
                    alt={property.title}
                    className="w-full h-[400px] object-cover rounded-t-lg"
                  />
                  <div className="absolute top-4 left-4 flex flex-col gap-2">
                    <div className="flex gap-2">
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
                        <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300">
                          ✓ Verified
                        </Badge>
                      )}
                    </div>
                    {/* Property Status Badge */}
                    {(property as any).property_status && (property as any).property_status !== 'available' && (
                      <PropertyStatusBadge 
                        status={(property as any).property_status} 
                        size="md"
                      />
                    )}
                  </div>
                  <div className="absolute top-4 right-4 flex gap-2">
                    <ReportPropertyModal 
                      propertyId={property.id}
                      propertyTitle={property.title}
                    />
                    <Button
                      variant="secondary"
                      size="icon"
                      onClick={handleFavoriteClick}
                    >
                      <Heart
                        className={`h-4 w-4 ${
                          isFavorite(property.id) ? 'fill-red-500 text-red-500' : 'text-gray-600'
                        }`}
                      />
                    </Button>
                    <SharePropertyButton
                      propertyId={property.id}
                      propertyTitle={property.title}
                      propertyPrice={property.price}
                      propertyLocation={property.location}
                    />
                  </div>
                </div>
                {property.images.length > 1 && (
                  <div className="p-4 grid grid-cols-6 gap-2">
                    {property.images.slice(0, 6).map((image, index) => (
                      <img
                        key={index}
                        src={image}
                        alt={`${property.title} ${index + 1}`}
                        className={`w-full h-16 object-cover rounded cursor-pointer border-2 ${
                          selectedImageIndex === index ? 'border-primary' : 'border-transparent'
                        }`}
                        onClick={() => setSelectedImageIndex(index)}
                      />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Property Info */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-2xl mb-2">{property.title}</CardTitle>
                    <div className="flex items-center text-muted-foreground mb-4">
                      <MapPin className="h-4 w-4 mr-1" />
                      <span>{property.location}</span>
                    </div>
                  </div>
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
                          priceLabel = 'total';
                          break;
                        case 'rent_to_own':
                          displayPrice = property.rent_to_own_details?.monthly_rent || property.price;
                          priceLabel = '/month';
                          break;
                        case 'pay_to_own':
                          displayPrice = property.price;
                          priceLabel = 'total';
                          break;
                        default:
                          displayPrice = property.price;
                      }
                      
                      return (
                        <>
                          <div className="text-3xl font-bold text-primary">{formatPrice(displayPrice)}</div>
                          {priceLabel && (
                            <div className="text-muted-foreground">{priceLabel}</div>
                          )}
                        </>
                      );
                    })()}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Property Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {property.bedrooms && (
                    <div className="text-center p-4 bg-muted rounded-lg">
                      <Bed className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                      <div className="font-semibold">{property.bedrooms}</div>
                      <div className="text-sm text-muted-foreground">Bedrooms</div>
                    </div>
                  )}
                  {property.bathrooms && (
                    <div className="text-center p-4 bg-muted rounded-lg">
                      <Bath className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                      <div className="font-semibold">{property.bathrooms}</div>
                      <div className="text-sm text-muted-foreground">Bathrooms</div>
                    </div>
                  )}
                  {property.size_sqft && (
                    <div className="text-center p-4 bg-muted rounded-lg">
                      <Square className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                      <div className="font-semibold">{property.size_sqft.toLocaleString()}</div>
                      <div className="text-sm text-muted-foreground">Sq Ft</div>
                    </div>
                  )}
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <Box className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                    <div className="font-semibold capitalize">{property.property_type}</div>
                    <div className="text-sm text-muted-foreground">Type</div>
                  </div>
                </div>

                <Separator />

                {/* Description */}
                <div>
                  <h3 className="font-semibold mb-3">Description</h3>
                  <p className="text-muted-foreground leading-relaxed">{property.description}</p>
                </div>

                {/* Amenities */}
                {property.amenities.length > 0 && (
                  <>
                    <Separator />
                    <div>
                      <h3 className="font-semibold mb-3">Amenities</h3>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {property.amenities.map((amenity, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-primary rounded-full"></div>
                            <span className="text-sm">{amenity}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {/* 3D/VR Tour Placeholder */}
                <Separator />
                <div>
                  <h3 className="font-semibold mb-3">Virtual Tour</h3>
                  <div className="bg-muted rounded-lg p-8 text-center">
                    <Eye className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <h4 className="font-semibold mb-2">3D Virtual Tour</h4>
                    <p className="text-muted-foreground mb-4">Experience this property in immersive 3D</p>
                    <Button>
                      <Box className="h-4 w-4 mr-2" />
                      Launch Virtual Tour
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Property Reviews Section */}
            <PropertyReviewsSection
              propertyId={property.id}
              agentId={property.agent_id}
              propertyTitle={property.title}
              canUserReply={false}
            />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Agent Info */}
            {property.agents && (
              <Card>
                <CardHeader>
                  <CardTitle>Contact Agent</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start gap-4">
                    <Avatar className="h-16 w-16">
                      <AvatarImage src={property.agents.profile_image} />
                      <AvatarFallback>
                        {property.agents.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold">{property.agents.name}</h4>
                        {property.agents.is_verified && (
                          <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300">
                            ✓ Verified
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-1 mb-2">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm">{property.agents.rating}</span>
                        <span className="text-sm text-muted-foreground">
                          ({property.agents.total_reviews} reviews)
                        </span>
                      </div>
                      {property.agents.bio && (
                        <p className="text-sm text-muted-foreground">{property.agents.bio}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Button className="w-full">
                      <Phone className="h-4 w-4 mr-2" />
                      Call Agent
                    </Button>
                    <Button variant="outline" className="w-full">
                      <MessageCircle className="h-4 w-4 mr-2" />
                      Chat Now
                    </Button>
                    <Button variant="outline" className="w-full">
                      <Video className="h-4 w-4 mr-2" />
                      Video Call
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Property Type Specific Actions */}
            <PropertyListingTypeDetails 
              property={property} 
              onAction={handlePropertyAction}
            />

            {/* Schedule Viewing */}
            <Card>
              <CardHeader>
                <CardTitle>Schedule Viewing</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {/* Show warning for unavailable properties */}
                {(property as any).property_status && ['rented', 'sold', 'flagged', 'pending_verification'].includes((property as any).property_status) && (
                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      {(property as any).property_status === 'rented' && 'This property has been rented and is no longer available for viewing.'}
                      {(property as any).property_status === 'sold' && 'This property has been sold and is no longer available.'}
                      {(property as any).property_status === 'flagged' && 'This property is currently under review and not available for booking.'}
                      {(property as any).property_status === 'pending_verification' && 'The status of this property is being verified. Please check back soon.'}
                    </AlertDescription>
                  </Alert>
                )}
                
                <Button 
                  className="w-full"
                  disabled={(property as any).property_status && ['rented', 'sold', 'flagged'].includes((property as any).property_status)}
                  onClick={() => navigate(`/dashboard/inspections/book/${property.id}`)}
                >
                  <Calendar className="h-4 w-4 mr-2" />
                  {(property as any).property_status && ['rented', 'sold', 'flagged'].includes((property as any).property_status)
                    ? 'Unavailable for Viewing'
                    : 'Schedule Viewing'
                  }
                </Button>
              </CardContent>
            </Card>

            {/* Property Map */}
            {property.latitude && property.longitude && (
              <PropertyMapDetail
                latitude={property.latitude}
                longitude={property.longitude}
                title={property.title}
                address={property.location}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetail;