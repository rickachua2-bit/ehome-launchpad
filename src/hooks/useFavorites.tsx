import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface UserFavorite {
  id: string;
  user_id: string;
  property_id: string;
  created_at: string;
  properties: {
    id: string;
    title: string;
    price: number;
    location: string;
    images: string[];
    property_type: string;
    availability: string;
  };
}

export const useFavorites = () => {
  const [favorites, setFavorites] = useState<UserFavorite[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('user_favorites')
        .select(`
          *,
          properties (
            id,
            title,
            price,
            location,
            images,
            property_type,
            availability
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setFavorites(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const addToFavorites = async (propertyId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: "Authentication Required",
          description: "Please log in to save favorites.",
          variant: "destructive",
        });
        return false;
      }

      const { error } = await supabase
        .from('user_favorites')
        .insert({ user_id: user.id, property_id: propertyId });

      if (error) throw error;

      toast({
        title: "Added to Favorites",
        description: "Property has been added to your favorites.",
      });

      fetchFavorites();
      return true;
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : 'Failed to add to favorites',
        variant: "destructive",
      });
      return false;
    }
  };

  const removeFromFavorites = async (propertyId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return false;

      const { error } = await supabase
        .from('user_favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('property_id', propertyId);

      if (error) throw error;

      toast({
        title: "Removed from Favorites",
        description: "Property has been removed from your favorites.",
      });

      fetchFavorites();
      return true;
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : 'Failed to remove from favorites',
        variant: "destructive",
      });
      return false;
    }
  };

  const isFavorite = (propertyId: string) => {
    return favorites.some(fav => fav.property_id === propertyId);
  };

  return {
    favorites,
    loading,
    error,
    addToFavorites,
    removeFromFavorites,
    isFavorite,
    refetch: fetchFavorites
  };
};