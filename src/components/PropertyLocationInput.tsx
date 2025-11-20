import { useState, useEffect, useRef } from 'react';
import { Loader } from '@googlemaps/js-api-loader';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { MapPin, Map as MapIcon } from 'lucide-react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Button } from '@/components/ui/button';

interface PropertyLocationInputProps {
  value: string;
  onChange: (address: string) => void;
  onCoordinatesChange?: (lat: number, lng: number) => void;
  placeholder?: string;
  label?: string;
  required?: boolean;
}

export const PropertyLocationInput = ({
  value,
  onChange,
  onCoordinatesChange,
  placeholder = "Enter property address...",
  label = "Property Address",
  required = false
}: PropertyLocationInputProps) => {
  const [isGoogleLoaded, setIsGoogleLoaded] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [coordinates, setCoordinates] = useState<{ lat: number; lng: number } | null>(null);
  const [mapboxToken, setMapboxToken] = useState<string>('');
  const [tokenError, setTokenError] = useState<string>('');
  
  const autocompleteRef = useRef<HTMLInputElement>(null);
  const autocompleteInstance = useRef<google.maps.places.Autocomplete | null>(null);
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const marker = useRef<mapboxgl.Marker | null>(null);

  // Initialize Google Maps
  useEffect(() => {
    const initializeGoogleMaps = async () => {
      try {
        const loader = new Loader({
          apiKey: 'AIzaSyBr_placeholder', // Will need actual key
          version: 'weekly',
          libraries: ['places']
        });

        await loader.load();
        setIsGoogleLoaded(true);
      } catch (error) {
        console.error('Error loading Google Maps:', error);
      }
    };

    if (!isGoogleLoaded) {
      initializeGoogleMaps();
    }
  }, [isGoogleLoaded]);

  // Set up Google Places Autocomplete
  useEffect(() => {
    if (isGoogleLoaded && autocompleteRef.current && !autocompleteInstance.current) {
      const options = {
        componentRestrictions: { country: 'ng' }, // Nigeria
        fields: ['place_id', 'geometry', 'formatted_address', 'address_components'],
        types: ['address']
      };

      autocompleteInstance.current = new google.maps.places.Autocomplete(
        autocompleteRef.current,
        options
      );

      autocompleteInstance.current.addListener('place_changed', () => {
        const place = autocompleteInstance.current?.getPlace();
        
        if (place?.geometry?.location && place.formatted_address) {
          const lat = place.geometry.location.lat();
          const lng = place.geometry.location.lng();
          
          onChange(place.formatted_address);
          setCoordinates({ lat, lng });
          onCoordinatesChange?.(lat, lng);
          setShowMap(true);
        }
      });
    }
  }, [isGoogleLoaded, onChange, onCoordinatesChange]);

  // Initialize Mapbox Map
  useEffect(() => {
    if (!showMap || !mapContainer.current || !coordinates || !mapboxToken) return;

    try {
      mapboxgl.accessToken = mapboxToken;

      map.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: 'mapbox://styles/mapbox/streets-v12',
        center: [coordinates.lng, coordinates.lat],
        zoom: 15
      });

      map.current.addControl(
        new mapboxgl.NavigationControl(),
        'top-right'
      );

      // Add custom marker
      const el = document.createElement('div');
      el.className = 'w-8 h-8 bg-primary rounded-full border-4 border-white shadow-lg flex items-center justify-center cursor-pointer';
      el.innerHTML = '📍';

      marker.current = new mapboxgl.Marker(el)
        .setLngLat([coordinates.lng, coordinates.lat])
        .setPopup(
          new mapboxgl.Popup({ offset: 25 })
            .setHTML(`<div class="p-2"><p class="font-semibold">${value}</p></div>`)
        )
        .addTo(map.current);

      marker.current.togglePopup();

      setTokenError('');
    } catch (error) {
      console.error('Mapbox error:', error);
      setTokenError('Invalid Mapbox token. Please check your token and try again.');
    }

    return () => {
      map.current?.remove();
    };
  }, [showMap, coordinates, mapboxToken, value]);

  const handleMapboxTokenSubmit = () => {
    if (!mapboxToken.trim()) {
      setTokenError('Please enter your Mapbox token');
      return;
    }
    setShowMap(true);
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-muted-foreground" />
          <Label htmlFor="address-input">
            {label} {required && <span className="text-destructive">*</span>}
          </Label>
          {isGoogleLoaded && (
            <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
              📍 Google Places
            </span>
          )}
        </div>
        <Input
          ref={autocompleteRef}
          id="address-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          className="w-full h-11"
        />
        {!isGoogleLoaded && (
          <p className="text-xs text-muted-foreground">
            Loading address suggestions...
          </p>
        )}
      </div>

      {/* Map Display */}
      {coordinates && (
        <Card className="border-0 shadow-sm overflow-hidden">
          <CardContent className="p-4">
            {!mapboxToken ? (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <MapIcon className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">View on Map</h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  Enter your Mapbox token to see the property location on a map. Get a free token at{' '}
                  <a 
                    href="https://mapbox.com/" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    mapbox.com
                  </a>
                </p>
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter your Mapbox public token"
                    value={mapboxToken}
                    onChange={(e) => {
                      setMapboxToken(e.target.value);
                      setTokenError('');
                    }}
                    className="flex-1"
                  />
                  <Button onClick={handleMapboxTokenSubmit} type="button">
                    Show Map
                  </Button>
                </div>
                {tokenError && (
                  <p className="text-sm text-destructive">{tokenError}</p>
                )}
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <MapIcon className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold">Property Location</h3>
                  </div>
                  <span className="text-xs bg-muted px-2 py-1 rounded">
                    {coordinates.lat.toFixed(6)}, {coordinates.lng.toFixed(6)}
                  </span>
                </div>
                <div 
                  ref={mapContainer} 
                  className="w-full h-64 rounded-lg overflow-hidden border"
                />
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};
