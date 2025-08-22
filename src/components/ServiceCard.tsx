import { useState } from 'react';
import { Calendar, Clock, MapPin, Star, Phone, Mail } from 'lucide-react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Service } from '@/hooks/useHomeServices';

interface ServiceCardProps {
  service: Service;
  onBookService?: (service: Service) => void;
  onViewProfile?: (service: Service) => void;
}

export const ServiceCard = ({ service, onBookService, onViewProfile }: ServiceCardProps) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleBookService = async () => {
    if (onBookService) {
      setIsLoading(true);
      onBookService(service);
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <Card className="group overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <div className="relative">
        {/* Service Image */}
        <div className="aspect-video overflow-hidden bg-gray-100">
          {service.images && service.images.length > 0 ? (
            <img
              src={service.images[0]}
              alt={service.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/10">
              <div className="text-4xl">🔧</div>
            </div>
          )}
        </div>

        {/* Category Badge */}
        {service.category && (
          <div className="absolute top-2 left-2">
            <Badge className="text-xs px-2 py-1 bg-primary">
              {service.category.name}
            </Badge>
          </div>
        )}
      </div>

      <CardContent className="p-4">
        {/* Service Provider Info */}
        {service.vendor && (
          <div className="flex items-center gap-3 mb-3">
            <Avatar className="w-10 h-10">
              <AvatarImage src="" alt={service.vendor.business_name} />
              <AvatarFallback className="text-xs">
                {service.vendor.business_name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-sm truncate">
                {service.vendor.business_name}
              </h4>
              <div className="flex items-center gap-2">
                {service.vendor.rating > 0 && (
                  <div className="flex items-center gap-1">
                    <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                    <span className="text-xs text-muted-foreground">
                      {service.vendor.rating}
                    </span>
                  </div>
                )}
                <span className="text-xs text-muted-foreground">
                  ({service.total_reviews} reviews)
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Service Name */}
        <h3 className="font-semibold text-base mb-2 line-clamp-1 group-hover:text-primary transition-colors">
          {service.name}
        </h3>

        {/* Description */}
        {service.description && (
          <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
            {service.description}
          </p>
        )}

        {/* Service Details */}
        <div className="space-y-2 mb-4">
          {service.experience_years && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Clock className="w-3 h-3" />
              <span>{service.experience_years} years experience</span>
            </div>
          )}

          {service.service_areas && service.service_areas.length > 0 && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <MapPin className="w-3 h-3" />
              <span>Serves: {service.service_areas.slice(0, 2).join(', ')}</span>
              {service.service_areas.length > 2 && (
                <span>+{service.service_areas.length - 2} more</span>
              )}
            </div>
          )}

          {service.duration_hours && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Calendar className="w-3 h-3" />
              <span>Typical duration: {service.duration_hours}h</span>
            </div>
          )}
        </div>

        {/* Qualifications */}
        {service.qualifications && service.qualifications.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {service.qualifications.slice(0, 3).map((qualification, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                {qualification}
              </Badge>
            ))}
            {service.qualifications.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{service.qualifications.length - 3} more
              </Badge>
            )}
          </div>
        )}

        {/* Pricing */}
        <div className="space-y-1 mb-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Base Price:</span>
            <span className="font-semibold text-primary">
              {formatCurrency(service.base_price)}
            </span>
          </div>
          
          {service.hourly_rate && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Per Hour:</span>
              <span className="font-medium">
                {formatCurrency(service.hourly_rate)}
              </span>
            </div>
          )}

          {service.daily_rate && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Per Day:</span>
              <span className="font-medium">
                {formatCurrency(service.daily_rate)}
              </span>
            </div>
          )}

          {service.category?.hourly_rate_range && (
            <div className="text-xs text-muted-foreground">
              Typical range: {service.category.hourly_rate_range}
            </div>
          )}
        </div>

        {/* Contact Info */}
        {service.vendor && (
          <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
            {service.vendor.phone && (
              <div className="flex items-center gap-1">
                <Phone className="w-3 h-3" />
                <span>{service.vendor.phone}</span>
              </div>
            )}
            {service.vendor.email && (
              <div className="flex items-center gap-1">
                <Mail className="w-3 h-3" />
                <span>{service.vendor.email}</span>
              </div>
            )}
          </div>
        )}
      </CardContent>

      <CardFooter className="p-4 pt-0 space-y-2">
        <Button
          onClick={handleBookService}
          disabled={isLoading || !service.is_available}
          className="w-full"
          size="sm"
        >
          {isLoading ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
              Loading...
            </>
          ) : !service.is_available ? (
            'Currently Unavailable'
          ) : (
            <>
              <Calendar className="w-4 h-4 mr-2" />
              Book Service
            </>
          )}
        </Button>

        {onViewProfile && (
          <Button
            onClick={() => onViewProfile(service)}
            variant="outline"
            size="sm"
            className="w-full"
          >
            View Profile
          </Button>
        )}
      </CardFooter>
    </Card>
  );
};