import { useState, useEffect, useRef } from 'react';
import { Loader } from '@googlemaps/js-api-loader';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MapPin } from 'lucide-react';

interface GoogleMapsAddressAutocompleteProps {
  value: string;
  onChange: (address: string) => void;
  onLocationSelect?: (lat: number, lng: number, formattedAddress: string) => void;
  placeholder?: string;
  label?: string;
  required?: boolean;
}

export const GoogleMapsAddressAutocomplete = ({
  value,
  onChange,
  onLocationSelect,
  placeholder = "Enter property address...",
  label = "Property Address",
  required = false
}: GoogleMapsAddressAutocompleteProps) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const autocompleteRef = useRef<HTMLInputElement>(null);
  const autocompleteInstance = useRef<google.maps.places.Autocomplete | null>(null);

  useEffect(() => {
    const initializeGoogleMaps = async () => {
      try {
        const loader = new Loader({
          apiKey: process.env.VITE_GOOGLE_MAPS_API_KEY || 'AIzaSyBr_placeholder', // Replace with actual API key
          version: 'weekly',
          libraries: ['places']
        });

        await loader.load();
        setIsLoaded(true);
      } catch (error) {
        console.error('Error loading Google Maps:', error);
        // If Google Maps fails to load, component still works as regular input
      }
    };

    if (!isLoaded) {
      initializeGoogleMaps();
    }
  }, []);

  useEffect(() => {
    if (isLoaded && autocompleteRef.current && !autocompleteInstance.current) {
      const options = {
        componentRestrictions: { country: 'ng' }, // Restrict to Nigeria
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
          onLocationSelect?.(lat, lng, place.formatted_address);
        }
      });
    }
  }, [isLoaded, onChange, onLocationSelect]);

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <MapPin className="h-4 w-4 text-muted-foreground" />
        <Label htmlFor="address-input">
          {label} {required && <span className="text-destructive">*</span>}
        </Label>
        {isLoaded && (
          <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
            📍 Google Maps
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
        className="w-full"
      />
      {!isLoaded && (
        <p className="text-xs text-muted-foreground">
          Loading address suggestions...
        </p>
      )}
    </div>
  );
};