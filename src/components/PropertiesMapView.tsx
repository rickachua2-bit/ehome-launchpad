import { useState, useEffect, useRef } from 'react';
import { Loader } from '@googlemaps/js-api-loader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  MapPin, 
  Navigation, 
  ExternalLink,
  Home,
  Bed,
  Bath
} from 'lucide-react';

interface Property {
  id: string;
  title: string;
  price: number;
  location: string;
  latitude: number;
  longitude: number;
  property_type: string;
  bedrooms?: number;
  bathrooms?: number;
  images?: string[];
  distance_km?: number;
}

interface PropertiesMapViewProps {
  properties: Property[];
  userLocation?: { lat: number; lng: number };
  height?: string;
  onPropertySelect?: (property: Property) => void;
}

export const PropertiesMapView = ({
  properties,
  userLocation,
  height = '400px',
  onPropertySelect
}: PropertiesMapViewProps) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);

  useEffect(() => {
    const initializeMap = async () => {
      try {
        const loader = new Loader({
          apiKey: process.env.VITE_GOOGLE_MAPS_API_KEY || 'AIzaSyBr_placeholder', // Replace with actual API key
          version: 'weekly',
          libraries: ['marker', 'geometry']
        });

        await loader.load();

        if (!mapRef.current) return;

        // Create map centered on user location or first property
        const center = userLocation || 
          (properties.length > 0 ? { lat: properties[0].latitude, lng: properties[0].longitude } : 
          { lat: 6.5244, lng: 3.3792 }); // Lagos as fallback

        const map = new google.maps.Map(mapRef.current, {
          zoom: 12,
          center,
          mapTypeId: google.maps.MapTypeId.ROADMAP,
          styles: [
            {
              featureType: 'poi',
              elementType: 'labels',
              stylers: [{ visibility: 'off' }]
            }
          ],
          streetViewControl: false,
          fullscreenControl: true
        });

        mapInstance.current = map;

        // Clear existing markers
        markersRef.current.forEach(marker => marker.setMap(null));
        markersRef.current = [];

        // Add user location marker if available
        if (userLocation) {
          const userMarker = new google.maps.Marker({
            position: userLocation,
            map,
            title: 'Your Location',
            icon: {
              path: google.maps.SymbolPath.CIRCLE,
              fillColor: '#4285f4',
              fillOpacity: 1,
              strokeColor: '#ffffff',
              strokeWeight: 2,
              scale: 8
            }
          });
          markersRef.current.push(userMarker);
        }

        // Add property markers
        properties.forEach((property, index) => {
          const position = { lat: property.latitude, lng: property.longitude };
          
          const marker = new google.maps.Marker({
            position,
            map,
            title: property.title,
            icon: {
              path: google.maps.SymbolPath.CIRCLE,
              fillColor: '#ef4444',
              fillOpacity: 1,
              strokeColor: '#ffffff',
              strokeWeight: 2,
              scale: 10
            },
            label: {
              text: (index + 1).toString(),
              color: '#ffffff',
              fontSize: '12px',
              fontWeight: 'bold'
            }
          });

          // Create info window
          const infoWindow = new google.maps.InfoWindow({
            content: `
              <div class="p-2 max-w-xs">
                <h3 class="font-semibold text-sm mb-1">${property.title}</h3>
                <p class="text-xs text-gray-600 mb-2">${property.location}</p>
                <p class="text-sm font-bold text-green-600 mb-2">
                  ₦${property.price.toLocaleString()}
                </p>
                <div class="flex items-center gap-2 text-xs text-gray-500 mb-2">
                  ${property.bedrooms ? `<span>${property.bedrooms} bed</span>` : ''}
                  ${property.bathrooms ? `<span>${property.bathrooms} bath</span>` : ''}
                  ${property.distance_km ? `<span>${property.distance_km.toFixed(1)}km away</span>` : ''}
                </div>
                <button 
                  onclick="window.selectProperty('${property.id}')" 
                  class="text-xs bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600"
                >
                  View Details
                </button>
              </div>
            `
          });

          marker.addListener('click', () => {
            infoWindow.open(map, marker);
            setSelectedProperty(property);
          });

          markersRef.current.push(marker);
        });

        // Fit map to show all markers
        if (properties.length > 0) {
          const bounds = new google.maps.LatLngBounds();
          
          if (userLocation) {
            bounds.extend(userLocation);
          }
          
          properties.forEach(property => {
            bounds.extend({ lat: property.latitude, lng: property.longitude });
          });

          map.fitBounds(bounds);
          
          // Ensure minimum zoom level
          const listener = google.maps.event.addListener(map, "idle", () => {
            if (map.getZoom()! > 15) map.setZoom(15);
            google.maps.event.removeListener(listener);
          });
        }

        setIsLoaded(true);
      } catch (err) {
        console.error('Error loading Google Maps:', err);
        setError('Unable to load map');
      }
    };

    if (properties.length > 0) {
      initializeMap();
    }

    // Global function for info window button clicks
    (window as any).selectProperty = (propertyId: string) => {
      const property = properties.find(p => p.id === propertyId);
      if (property && onPropertySelect) {
        onPropertySelect(property);
      }
    };

    return () => {
      // Cleanup markers
      markersRef.current.forEach(marker => marker.setMap(null));
      markersRef.current = [];
      
      // Remove global function
      delete (window as any).selectProperty;
    };
  }, [properties, userLocation, onPropertySelect]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const getDirectionsToProperty = (property: Property) => {
    if (!userLocation) return;
    
    const url = `https://www.google.com/maps/dir/${userLocation.lat},${userLocation.lng}/${property.latitude},${property.longitude}`;
    window.open(url, '_blank');
  };

  if (error) {
    return (
      <Card style={{ height }}>
        <CardContent className="flex items-center justify-center h-full">
          <div className="text-center">
            <MapPin className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">{error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (properties.length === 0) {
    return (
      <Card style={{ height }}>
        <CardContent className="flex items-center justify-center h-full">
          <div className="text-center">
            <Home className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">No properties to display</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card style={{ height }}>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Properties Map
          </div>
          <Badge variant="secondary">
            {properties.length} properties
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="relative" style={{ height: `calc(${height} - 70px)` }}>
          {!isLoaded && (
            <div className="absolute inset-0 flex items-center justify-center bg-muted">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          )}
          <div ref={mapRef} className="w-full h-full rounded-b-lg" />
          
          {/* Selected Property Info */}
          {selectedProperty && (
            <div className="absolute bottom-4 left-4 right-4">
              <Card className="shadow-lg">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold text-sm mb-1">{selectedProperty.title}</h4>
                      <p className="text-xs text-muted-foreground mb-2">{selectedProperty.location}</p>
                      <p className="text-lg font-bold text-primary mb-2">
                        {formatPrice(selectedProperty.price)}
                      </p>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        {selectedProperty.bedrooms && (
                          <div className="flex items-center gap-1">
                            <Bed className="h-3 w-3" />
                            {selectedProperty.bedrooms}
                          </div>
                        )}
                        {selectedProperty.bathrooms && (
                          <div className="flex items-center gap-1">
                            <Bath className="h-3 w-3" />
                            {selectedProperty.bathrooms}
                          </div>
                        )}
                        {selectedProperty.distance_km && (
                          <span>{selectedProperty.distance_km.toFixed(1)}km away</span>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 ml-2">
                      {userLocation && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => getDirectionsToProperty(selectedProperty)}
                        >
                          <Navigation className="h-3 w-3" />
                        </Button>
                      )}
                      <Button
                        size="sm"
                        onClick={() => onPropertySelect?.(selectedProperty)}
                      >
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};