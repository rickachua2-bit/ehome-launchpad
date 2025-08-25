import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  MapPin, 
  Navigation, 
  Loader2, 
  AlertTriangle,
  Settings,
  Bookmark,
  Filter
} from 'lucide-react';
import { useNearMeSearch } from '@/hooks/useNearMeSearch';
import { useToast } from '@/hooks/use-toast';
import { PropertyCard } from '@/components/PropertyCard';
import { GoogleMapsAddressAutocomplete } from '@/components/GoogleMapsAddressAutocomplete';
import { PROPERTY_TYPE_OPTIONS } from '@/constants/propertyTypes';
import { useSavedSearches } from '@/hooks/useSavedSearches';
import { useCustomAuth } from '@/hooks/useCustomAuth';

interface NearMeSearchWidgetProps {
  onPropertiesFound?: (properties: any[]) => void;
  className?: string;
}

export const NearMeSearchWidget = ({ 
  onPropertiesFound, 
  className = '' 
}: NearMeSearchWidgetProps) => {
  const [radius, setRadius] = useState(10);
  const [filters, setFilters] = useState({
    propertyType: '',
    listingType: '',
    minPrice: '',
    maxPrice: '',
    bedrooms: ''
  });
  const [showFilters, setShowFilters] = useState(false);
  const [searchName, setSearchName] = useState('');

  const {
    properties,
    loading,
    error,
    userLocation,
    locationPermission,
    getCurrentLocation,
    searchNearCurrentLocation
  } = useNearMeSearch();

  const { createSavedSearch } = useSavedSearches();
  const { user } = useCustomAuth();

  const handleSearchNearMe = async () => {
    const searchFilters = {
      propertyType: filters.propertyType || undefined,
      listingType: filters.listingType || undefined,
      minPrice: filters.minPrice ? Number(filters.minPrice) : undefined,
      maxPrice: filters.maxPrice ? Number(filters.maxPrice) : undefined,
      bedrooms: filters.bedrooms ? Number(filters.bedrooms) : undefined
    };

    const results = await searchNearCurrentLocation(radius, searchFilters);
    
    if (onPropertiesFound) {
      onPropertiesFound(results);
    }
  };

  const handleSaveSearch = async () => {
    if (!user) return;

    const name = searchName || `Near Me (${radius}km)`;
    
    await createSavedSearch({
      search_name: name,
      search_filters: filters,
      search_lat: userLocation?.lat,
      search_lng: userLocation?.lng,
      search_radius: radius,
      notification_enabled: true
    });

    setSearchName('');
  };

  const getActiveFiltersCount = () => {
    return Object.values(filters).filter(value => value !== '').length;
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Navigation className="h-5 w-5 text-primary" />
          Search Near Me
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Location Status */}
        <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            <div>
              <p className="text-sm font-medium">Location Status</p>
              <p className="text-xs text-muted-foreground">
                {locationPermission === 'granted' && userLocation
                  ? 'Location detected'
                  : locationPermission === 'denied'
                  ? 'Location access denied'
                  : 'Click to detect location'}
              </p>
            </div>
          </div>
          {locationPermission === 'denied' && (
            <AlertTriangle className="h-4 w-4 text-destructive" />
          )}
        </div>

        {/* Error Display */}
        {error && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Radius Selection */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Search Radius</label>
          <Select value={radius.toString()} onValueChange={(value) => setRadius(Number(value))}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">1 km</SelectItem>
              <SelectItem value="5">5 km</SelectItem>
              <SelectItem value="10">10 km</SelectItem>
              <SelectItem value="20">20 km</SelectItem>
              <SelectItem value="50">50 km</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Filters Toggle */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="h-4 w-4 mr-2" />
            Filters
            {getActiveFiltersCount() > 0 && (
              <Badge variant="secondary" className="ml-2 text-xs">
                {getActiveFiltersCount()}
              </Badge>
            )}
          </Button>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="space-y-3 p-3 border rounded-lg">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium">Property Type</label>
                <Select 
                  value={filters.propertyType} 
                  onValueChange={(value) => setFilters(prev => ({ ...prev, propertyType: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Any Type" />
                  </SelectTrigger>
                  <SelectContent>
                    {PROPERTY_TYPE_OPTIONS.map(type => (
                      <SelectItem key={type.value} value={type.value === 'all' ? 'any' : type.value}>
                        {type.value === 'all' ? 'Any Type' : type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium">Listing Type</label>
                <Select 
                  value={filters.listingType} 
                  onValueChange={(value) => setFilters(prev => ({ ...prev, listingType: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Any Listing" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any Listing</SelectItem>
                    <SelectItem value="for_rent">For Rent</SelectItem>
                    <SelectItem value="for_sale">For Sale</SelectItem>
                    <SelectItem value="service_apartment">Service Apartment</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-sm font-medium">Min Price (₦)</label>
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.minPrice}
                  onChange={(e) => setFilters(prev => ({ ...prev, minPrice: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-md text-sm"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Max Price (₦)</label>
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.maxPrice}
                  onChange={(e) => setFilters(prev => ({ ...prev, maxPrice: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-md text-sm"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Bedrooms</label>
                <Select 
                  value={filters.bedrooms} 
                  onValueChange={(value) => setFilters(prev => ({ ...prev, bedrooms: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Any" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any</SelectItem>
                    <SelectItem value="1">1+</SelectItem>
                    <SelectItem value="2">2+</SelectItem>
                    <SelectItem value="3">3+</SelectItem>
                    <SelectItem value="4">4+</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )}

        {/* Search Button */}
        <Button
          onClick={handleSearchNearMe}
          disabled={loading || locationPermission === 'denied'}
          className="w-full"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Searching...
            </>
          ) : (
            <>
              <Navigation className="h-4 w-4 mr-2" />
              Search Near Me ({radius}km)
            </>
          )}
        </Button>

        {/* Save Search Option */}
        {user && properties.length > 0 && (
          <div className="space-y-2 p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2">
              <Bookmark className="h-4 w-4" />
              <span className="text-sm font-medium">Save this search</span>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Search name (optional)"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                className="flex-1 px-3 py-2 border rounded-md text-sm"
              />
              <Button size="sm" onClick={handleSaveSearch}>
                Save
              </Button>
            </div>
          </div>
        )}

        {/* Results Summary */}
        {properties.length > 0 && (
          <div className="text-center p-3 bg-primary/5 rounded-lg">
            <p className="text-sm font-medium text-primary">
              Found {properties.length} properties within {radius}km
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};