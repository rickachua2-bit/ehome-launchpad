import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Search, MapPin, Navigation, Filter } from 'lucide-react';
import { PropertyFilters } from '@/hooks/useProperties';

interface PropertySearchWithLocationProps {
  filters: PropertyFilters;
  onFiltersChange: (filters: PropertyFilters) => void;
  onLocationSearch?: (lat: number, lng: number, radius: number) => void;
}

export const PropertySearchWithLocation = ({
  filters,
  onFiltersChange,
  onLocationSearch
}: PropertySearchWithLocationProps) => {
  const [searchRadius, setSearchRadius] = useState(5); // 5km default
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);

  useEffect(() => {
    // Get user's current location on component mount
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setLocationError(null);
        },
        (error) => {
          console.error('Error getting location:', error);
          setLocationError('Location access denied');
        }
      );
    } else {
      setLocationError('Geolocation not supported');
    }
  }, []);

  const handleLocationSearch = () => {
    if (userLocation && onLocationSearch) {
      onLocationSearch(userLocation.lat, userLocation.lng, searchRadius);
    }
  };

  const handleFilterChange = (key: keyof PropertyFilters, value: any) => {
    onFiltersChange({
      ...filters,
      [key]: value
    });
  };

  const clearFilters = () => {
    onFiltersChange({});
  };

  const getActiveFiltersCount = () => {
    return Object.values(filters).filter(value => 
      value !== undefined && value !== '' && value !== null
    ).length;
  };

  return (
    <Card className="mb-6">
      <CardContent className="p-6">
        <div className="space-y-4">
          {/* Search Input */}
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search by location, area, or property name..."
                value={filters.location || ''}
                onChange={(e) => handleFilterChange('location', e.target.value)}
                className="pl-10"
              />
            </div>
            <Button>
              <Search className="h-4 w-4" />
            </Button>
          </div>

          {/* Filters Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            <Select 
              value={filters.propertyType || ''} 
              onValueChange={(value) => handleFilterChange('propertyType', value || undefined)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Property Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="apartment">Apartment</SelectItem>
                <SelectItem value="house">House</SelectItem>
                <SelectItem value="duplex">Duplex</SelectItem>
                <SelectItem value="bungalow">Bungalow</SelectItem>
                <SelectItem value="mansion">Mansion</SelectItem>
              </SelectContent>
            </Select>

            <Select 
              value={filters.availability || ''} 
              onValueChange={(value) => handleFilterChange('availability', value || undefined)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Listing Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Listings</SelectItem>
                <SelectItem value="for_rent">For Rent</SelectItem>
                <SelectItem value="for_sale">For Sale</SelectItem>
                <SelectItem value="rent_to_own">Rent-to-Own</SelectItem>
                <SelectItem value="pay_to_own">Pay-to-Own</SelectItem>
                <SelectItem value="service_apartment">Service Apartment</SelectItem>
              </SelectContent>
            </Select>

            <Select 
              value={filters.bedrooms?.toString() || ''} 
              onValueChange={(value) => handleFilterChange('bedrooms', value ? Number(value) : undefined)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Bedrooms" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any</SelectItem>
                <SelectItem value="1">1+</SelectItem>
                <SelectItem value="2">2+</SelectItem>
                <SelectItem value="3">3+</SelectItem>
                <SelectItem value="4">4+</SelectItem>
                <SelectItem value="5">5+</SelectItem>
              </SelectContent>
            </Select>

            <Input
              type="number"
              placeholder="Min Price (₦)"
              value={filters.minPrice || ''}
              onChange={(e) => handleFilterChange('minPrice', e.target.value ? Number(e.target.value) : undefined)}
            />

            <Input
              type="number"
              placeholder="Max Price (₦)"
              value={filters.maxPrice || ''}
              onChange={(e) => handleFilterChange('maxPrice', e.target.value ? Number(e.target.value) : undefined)}
            />

            <Select 
              value={filters.agentTrustLevel || ''} 
              onValueChange={(value) => handleFilterChange('agentTrustLevel', value || undefined)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Agent Trust" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Agents</SelectItem>
                <SelectItem value="verified">Verified Only</SelectItem>
                <SelectItem value="gold">Gold Agents</SelectItem>
                <SelectItem value="silver">Silver+ Agents</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Near Me Search */}
          <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
            <MapPin className="h-5 w-5 text-primary" />
            <div className="flex-1">
              <p className="font-medium">Search Near Me</p>
              <p className="text-sm text-muted-foreground">
                {locationError ? locationError : 
                 userLocation ? 'Location detected - find properties nearby' : 
                 'Detecting your location...'}
              </p>
            </div>
            <Select 
              value={searchRadius.toString()} 
              onValueChange={(value) => setSearchRadius(Number(value))}
            >
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1 km</SelectItem>
                <SelectItem value="5">5 km</SelectItem>
                <SelectItem value="10">10 km</SelectItem>
                <SelectItem value="25">25 km</SelectItem>
                <SelectItem value="50">50 km</SelectItem>
              </SelectContent>
            </Select>
            <Button 
              onClick={handleLocationSearch}
              disabled={!userLocation}
              variant="outline"
            >
              <Navigation className="h-4 w-4 mr-2" />
              Search Near Me
            </Button>
          </div>

          {/* Active Filters & Clear */}
          {getActiveFiltersCount() > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium">Active filters:</span>
              <Badge variant="secondary">
                <Filter className="h-3 w-3 mr-1" />
                {getActiveFiltersCount()} applied
              </Badge>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={clearFilters}
                className="h-6 px-2"
              >
                Clear All
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};