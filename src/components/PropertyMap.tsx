import { useState, useEffect, useRef } from 'react';
import { Loader } from '@googlemaps/js-api-loader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin, Navigation, ExternalLink } from 'lucide-react';

interface PropertyMapProps {
  latitude: number;
  longitude: number;
  title: string;
  address: string;
}

export const PropertyMap = ({ latitude, longitude, title, address }: PropertyMapProps) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const initializeMap = async () => {
      try {
        const loader = new Loader({
          apiKey: process.env.VITE_GOOGLE_MAPS_API_KEY || 'AIzaSyBr_placeholder', // Replace with actual API key
          version: 'weekly',
          libraries: ['marker']
        });

        await loader.load();

        if (mapRef.current) {
          const position = { lat: latitude, lng: longitude };

          const map = new google.maps.Map(mapRef.current, {
            zoom: 15,
            center: position,
            mapTypeId: google.maps.MapTypeId.ROADMAP,
            styles: [
              {
                featureType: 'poi',
                elementType: 'labels',
                stylers: [{ visibility: 'off' }]
              }
            ]
          });

          const marker = new google.maps.Marker({
            position,
            map,
            title,
            icon: {
              path: google.maps.SymbolPath.CIRCLE,
              fillColor: '#ef4444',
              fillOpacity: 1,
              strokeColor: '#ffffff',
              strokeWeight: 2,
              scale: 8
            }
          });

          const infoWindow = new google.maps.InfoWindow({
            content: `
              <div class="p-2">
                <h3 class="font-semibold mb-1">${title}</h3>
                <p class="text-sm text-gray-600">${address}</p>
              </div>
            `
          });

          marker.addListener('click', () => {
            infoWindow.open(map, marker);
          });
        }

        setIsLoaded(true);
      } catch (err) {
        console.error('Error loading Google Maps:', err);
        setError('Unable to load map');
      }
    };

    if (latitude && longitude) {
      initializeMap();
    }
  }, [latitude, longitude, title, address]);

  const handleGetDirections = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
    window.open(url, '_blank');
  };

  const handleViewOnMaps = () => {
    const url = `https://www.google.com/maps/@${latitude},${longitude},15z`;
    window.open(url, '_blank');
  };

  if (!latitude || !longitude) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          Location
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="w-full h-64 rounded-lg overflow-hidden bg-muted">
          {error ? (
            <div className="h-full flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <MapPin className="h-8 w-8 mx-auto mb-2" />
                <p>{error}</p>
              </div>
            </div>
          ) : !isLoaded ? (
            <div className="h-full flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <div ref={mapRef} className="w-full h-full" />
          )}
        </div>
        
        <div className="flex gap-2">
          <Button 
            onClick={handleGetDirections}
            className="flex-1"
          >
            <Navigation className="h-4 w-4 mr-2" />
            Get Directions
          </Button>
          <Button 
            variant="outline" 
            onClick={handleViewOnMaps}
          >
            <ExternalLink className="h-4 w-4" />
          </Button>
        </div>

        <div className="text-sm text-muted-foreground">
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            {address}
          </p>
        </div>
      </CardContent>
    </Card>
  );
};