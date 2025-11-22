import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface DuplicateProperty {
  property_id: string;
  similarity_score: number;
  detection_method: string;
  agent_id: string;
  agent_name: string;
  agent_email: string;
  property: {
    id: string;
    title: string;
    location: string;
    price: number;
    property_type: string;
    bedrooms: number;
    bathrooms: number;
    images: string[];
    availability: string;
  } | null;
}

interface DuplicateCheckResult {
  has_duplicates: boolean;
  duplicate_count: number;
  duplicates: DuplicateProperty[];
  fingerprint: string;
}

export function useDuplicateDetection() {
  const [checking, setChecking] = useState(false);
  const [duplicates, setDuplicates] = useState<DuplicateProperty[]>([]);
  const [showDuplicateDialog, setShowDuplicateDialog] = useState(false);

  const checkForDuplicates = async (propertyData: {
    location: string;
    property_type: string;
    bedrooms: number;
    bathrooms: number;
    latitude?: number | null;
    longitude?: number | null;
    property_id?: string;
  }): Promise<DuplicateCheckResult | null> => {
    setChecking(true);
    try {
      console.log('Checking for duplicates:', propertyData);

      const { data, error } = await supabase.functions.invoke('detect-property-duplicates', {
        body: {
          location: propertyData.location,
          property_type: propertyData.property_type,
          bedrooms: propertyData.bedrooms || 0,
          bathrooms: propertyData.bathrooms || 0,
          latitude: propertyData.latitude,
          longitude: propertyData.longitude,
          property_id: propertyData.property_id
        }
      });

      if (error) {
        console.error('Duplicate check error:', error);
        // Don't block submission on error, just log it
        toast.error('Could not check for duplicates, but you can continue');
        return null;
      }

      console.log('Duplicate check result:', data);

      if (data.has_duplicates && data.duplicates.length > 0) {
        setDuplicates(data.duplicates);
        setShowDuplicateDialog(true);
        return data;
      }

      return data;
    } catch (error) {
      console.error('Error checking for duplicates:', error);
      toast.error('Could not check for duplicates, but you can continue');
      return null;
    } finally {
      setChecking(false);
    }
  };

  const clearDuplicates = () => {
    setDuplicates([]);
    setShowDuplicateDialog(false);
  };

  return {
    checking,
    duplicates,
    showDuplicateDialog,
    setShowDuplicateDialog,
    checkForDuplicates,
    clearDuplicates
  };
}
