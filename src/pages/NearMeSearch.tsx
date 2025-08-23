import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PropertyCard } from '@/components/PropertyCard';
import { NearMeSearchWidget } from '@/components/NearMeSearchWidget';
import { PropertiesMapView } from '@/components/PropertiesMapView';
import { PropertySearchWithLocation } from '@/components/PropertySearchWithLocation';
import { 
  ArrowLeft, 
  MapPin, 
  List,
  Map as MapIcon,
  Navigation,
  Filter
} from 'lucide-react';
import { useNearMeSearch } from '@/hooks/useNearMeSearch';

const NearMeSearch = () => {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [properties, setProperties] = useState<any[]>([]);
  const [filters, setFilters] = useState({});
  
  const {
    userLocation,
    locationPermission,
    formatDistance
  } = useNearMeSearch();

  const handlePropertiesFound = (foundProperties: any[]) => {
    setProperties(foundProperties);
  };

  const handlePropertySelect = (property: any) => {
    navigate(`/property/${property.id}`);
  };

  const handleLocationSearch = (lat: number, lng: number, radius: number) => {
    // This would trigger a search using the provided coordinates
    console.log('Location search:', { lat, lng, radius });
  };

  const sortedProperties = [...properties].sort((a, b) => {
    if (a.distance_km && b.distance_km) {
      return a.distance_km - b.distance_km;
    }
    return 0;
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate(-1)}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-2">
                <Navigation className="h-8 w-8 text-primary" />
                Properties Near Me
              </h1>
              <p className="text-muted-foreground mt-1">
                Discover properties within walking distance or a short drive from your location
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <Badge variant={locationPermission === 'granted' ? 'default' : 'secondary'}>
                <MapPin className="h-3 w-3 mr-1" />
                {locationPermission === 'granted' ? 'Location Detected' : 'Location Required'}
              </Badge>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Search Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Near Me Search Widget */}
            <NearMeSearchWidget 
              onPropertiesFound={handlePropertiesFound}
              className="sticky top-4"
            />
            
            {/* Advanced Search Filters */}
            <PropertySearchWithLocation
              filters={filters}
              onFiltersChange={setFilters}
              onLocationSearch={handleLocationSearch}
            />
          </div>

          {/* Results Area */}
          <div className="lg:col-span-3 space-y-6">
            {/* Results Header */}
            {properties.length > 0 && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Filter className="h-5 w-5" />
                        Search Results
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {properties.length} properties found • Sorted by distance
                      </p>
                    </div>
                    
                    {/* View Toggle */}
                    <Tabs value={viewMode} onValueChange={(value: string) => setViewMode(value as 'list' | 'map')}>
                      <TabsList>
                        <TabsTrigger value="list">
                          <List className="h-4 w-4 mr-2" />
                          List
                        </TabsTrigger>
                        <TabsTrigger value="map">
                          <MapIcon className="h-4 w-4 mr-2" />
                          Map
                        </TabsTrigger>
                      </TabsList>
                    </Tabs>
                  </div>
                </CardHeader>
              </Card>
            )}

            {/* Results Content */}
            {viewMode === 'list' ? (
              <div className="space-y-6">
                {properties.length === 0 ? (
                  <Card>
                    <CardContent className="text-center py-12">
                      <Navigation className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                      <h3 className="font-semibold mb-2">Start Your Search</h3>
                      <p className="text-muted-foreground mb-4">
                        Use the "Search Near Me" button to find properties close to your current location.
                      </p>
                      {locationPermission === 'denied' && (
                        <p className="text-sm text-destructive">
                          Please enable location access in your browser to use this feature.
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {sortedProperties.map((property, index) => (
                      <div key={property.id} className="relative">
                        <PropertyCard 
                          property={property}
                          onClick={() => handlePropertySelect(property)}
                        />
                        
                        {/* Distance Badge */}
                        {property.distance_km && (
                          <Badge 
                            className="absolute top-2 right-2 bg-background/90 backdrop-blur-sm border"
                            variant="secondary"
                          >
                            <MapPin className="h-3 w-3 mr-1" />
                            {formatDistance(property.distance_km)}
                          </Badge>
                        )}
                        
                        {/* Ranking Badge */}
                        <Badge 
                          className="absolute top-2 left-2 bg-primary text-primary-foreground"
                          variant="default"
                        >
                          #{index + 1}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {properties.length > 0 ? (
                  <PropertiesMapView
                    properties={sortedProperties}
                    userLocation={userLocation || undefined}
                    height="600px"
                    onPropertySelect={handlePropertySelect}
                  />
                ) : (
                  <Card style={{ height: '600px' }}>
                    <CardContent className="flex items-center justify-center h-full">
                      <div className="text-center">
                        <MapIcon className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                        <h3 className="font-semibold mb-2">No Properties to Display</h3>
                        <p className="text-muted-foreground">
                          Search for properties near your location to see them on the map.
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NearMeSearch;