import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MapPin, Maximize2 } from 'lucide-react';

interface PropertyMapDetailProps {
  latitude: number;
  longitude: number;
  title: string;
  address: string;
}

const PropertyMapDetail: React.FC<PropertyMapDetailProps> = ({ 
  latitude, 
  longitude, 
  title, 
  address 
}) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [mapboxToken, setMapboxToken] = useState<string>('');
  const [tokenError, setTokenError] = useState<string>('');

  useEffect(() => {
    if (!mapContainer.current || !mapboxToken) return;

    try {
      // Set the access token
      mapboxgl.accessToken = mapboxToken;
      
      // Initialize map
      map.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: 'mapbox://styles/mapbox/streets-v12',
        center: [longitude, latitude],
        zoom: 15
      });

      // Add navigation controls
      map.current.addControl(
        new mapboxgl.NavigationControl(),
        'top-right'
      );

      // Add marker for this property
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
            ${title}
          </h3>
          <p style="margin: 0; color: hsl(var(--muted-foreground)); font-size: 14px;">
            ${address}
          </p>
        </div>
      `);

      // Add marker to map
      new mapboxgl.Marker(el)
        .setLngLat([longitude, latitude])
        .setPopup(popup)
        .addTo(map.current);

      setTokenError('');
    } catch (error) {
      setTokenError('Invalid Mapbox token. Please check your token and try again.');
    }

    // Cleanup
    return () => {
      map.current?.remove();
    };
  }, [mapboxToken, latitude, longitude, title, address]);

  const handleTokenSubmit = () => {
    if (!mapboxToken.trim()) {
      setTokenError('Please enter your Mapbox token');
      return;
    }
    setTokenError('');
  };

  if (!mapboxToken) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <MapPin className="w-5 h-5 mr-2" />
            Location & Map
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground text-sm">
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
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <MapPin className="w-5 h-5 mr-2" />
          Location & Map
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="h-64 relative">
          <div ref={mapContainer} className="w-full h-full" />
          {tokenError && (
            <div className="absolute inset-0 flex items-center justify-center bg-muted/50">
              <div className="bg-destructive/10 border border-destructive rounded-lg p-4">
                <p className="text-destructive text-sm">{tokenError}</p>
              </div>
            </div>
          )}
        </div>
        <div className="p-4 border-t">
          <p className="text-sm text-muted-foreground">{address}</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default PropertyMapDetail;