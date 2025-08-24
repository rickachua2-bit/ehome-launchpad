import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin, X } from 'lucide-react';

interface PropertyMapProps {
  isOpen: boolean;
  onClose: () => void;
  searchLocation?: string;
}

const PropertyMap: React.FC<PropertyMapProps> = ({ isOpen, onClose, searchLocation }) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [mapboxToken, setMapboxToken] = useState<string>('');
  const [tokenError, setTokenError] = useState<string>('');

  // Sample property data for Nigeria
  const sampleProperties = [
    {
      id: 1,
      lng: 3.3792,
      lat: 6.5244,
      title: 'Luxury Apartment in Victoria Island',
      price: '₦45M',
      type: 'Apartment'
    },
    {
      id: 2,
      lng: 3.4516,
      lat: 6.4474,
      title: 'Modern Duplex in Lekki',
      price: '₦85M',
      type: 'Duplex'
    },
    {
      id: 3,
      lng: 7.4951,
      lat: 9.0765,
      title: 'Executive Villa in Abuja',
      price: '₦120M',
      type: 'Villa'
    },
    {
      id: 4,
      lng: 3.3947,
      lat: 6.4698,
      title: 'Penthouse in Ikoyi',
      price: '₦200M',
      type: 'Penthouse'
    }
  ];

  useEffect(() => {
    if (!isOpen || !mapContainer.current || !mapboxToken) return;

    try {
      // Set the access token
      mapboxgl.accessToken = mapboxToken;
      
      // Initialize map centered on Nigeria
      map.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: 'mapbox://styles/mapbox/streets-v12',
        center: [8.6753, 9.0820], // Nigeria center
        zoom: 6
      });

      // Add navigation controls
      map.current.addControl(
        new mapboxgl.NavigationControl(),
        'top-right'
      );

      // Add markers for sample properties
      sampleProperties.forEach((property) => {
        if (!map.current) return;

        // Create marker element
        const el = document.createElement('div');
        el.className = 'property-marker';
        el.style.cssText = `
          background: hsl(var(--primary));
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: 3px solid white;
          cursor: pointer;
          box-shadow: 0 4px 8px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
        `;
        
        const icon = document.createElement('div');
        icon.innerHTML = '🏠';
        icon.style.fontSize = '16px';
        el.appendChild(icon);

        // Create popup
        const popup = new mapboxgl.Popup({
          offset: 25,
          className: 'property-popup'
        }).setHTML(`
          <div style="padding: 10px; min-width: 200px;">
            <h3 style="margin: 0 0 8px 0; font-weight: bold; color: hsl(var(--foreground));">
              ${property.title}
            </h3>
            <p style="margin: 0 0 8px 0; font-size: 18px; font-weight: bold; color: hsl(var(--primary));">
              ${property.price}
            </p>
            <p style="margin: 0; color: hsl(var(--muted-foreground)); font-size: 14px;">
              ${property.type}
            </p>
          </div>
        `);

        // Add marker to map
        new mapboxgl.Marker(el)
          .setLngLat([property.lng, property.lat])
          .setPopup(popup)
          .addTo(map.current);
      });

      // If search location is provided, try to geocode it
      if (searchLocation && searchLocation.trim()) {
        // Simple geocoding for major Nigerian cities
        const cityCoordinates: { [key: string]: [number, number] } = {
          'lagos': [3.3792, 6.5244],
          'abuja': [7.4951, 9.0765],
          'kano': [8.5264, 11.9307],
          'ibadan': [3.9470, 7.3775],
          'port harcourt': [7.0134, 4.8156],
          'lekki': [3.4516, 6.4474],
          'victoria island': [3.4240, 6.4281],
          'ikoyi': [3.4405, 6.4596]
        };

        const searchKey = searchLocation.toLowerCase();
        const coords = Object.keys(cityCoordinates).find(city => 
          searchKey.includes(city)
        );

        if (coords) {
          map.current.flyTo({
            center: cityCoordinates[coords],
            zoom: 12
          });
        }
      }

      setTokenError('');
    } catch (error) {
      setTokenError('Invalid Mapbox token. Please check your token and try again.');
    }

    // Cleanup
    return () => {
      map.current?.remove();
    };
  }, [isOpen, mapboxToken, searchLocation]);

  const handleTokenSubmit = () => {
    if (!mapboxToken.trim()) {
      setTokenError('Please enter your Mapbox token');
      return;
    }
    setTokenError('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm">
      <div className="fixed inset-4 md:inset-8 bg-background rounded-lg shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center">
            <MapPin className="w-6 h-6 text-primary mr-3" />
            <h2 className="text-2xl font-bold">Property Map View</h2>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 p-6">
          {!mapboxToken ? (
            <Card className="max-w-md mx-auto mt-20">
              <CardHeader>
                <CardTitle>Mapbox Token Required</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground">
                  To display the map, please enter your Mapbox public token. You can get one free at{' '}
                  <a 
                    href="https://mapbox.com/" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-primary underline"
                  >
                    mapbox.com
                  </a>
                </p>
                <div className="space-y-2">
                  <Input
                    placeholder="Enter your Mapbox public token"
                    value={mapboxToken}
                    onChange={(e) => setMapboxToken(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleTokenSubmit()}
                  />
                  {tokenError && (
                    <p className="text-destructive text-sm">{tokenError}</p>
                  )}
                </div>
                <Button onClick={handleTokenSubmit} className="w-full">
                  Load Map
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="h-full">
              <div ref={mapContainer} className="w-full h-full rounded-lg" />
              {tokenError && (
                <div className="absolute top-20 left-6 right-6">
                  <Card className="bg-destructive/10 border-destructive">
                    <CardContent className="p-4">
                      <p className="text-destructive">{tokenError}</p>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PropertyMap;