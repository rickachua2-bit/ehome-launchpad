import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { useToast } from '@/hooks/use-toast';

export interface SavedSearch {
  id: string;
  user_id: string;
  search_name: string;
  filters: any; // Changed from search_filters to match component usage
  search_lat?: number;
  search_lng?: number;
  search_radius?: number;
  is_active: boolean;
  notification_enabled: boolean;
  last_notified_at?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateSavedSearchData {
  search_name: string;
  filters: any; // Changed from search_filters to match component usage
  search_lat?: number;
  search_lng?: number;
  search_radius?: number;
  notification_enabled?: boolean;
}

export const useSavedSearches = () => {
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useCustomAuth();
  const { toast } = useToast();

  // Fetch user's saved searches
  const fetchSavedSearches = async () => {
    if (!user) return;

    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('saved_searches')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;

      // Map search_filters to filters for component compatibility
      const mappedData = (data || []).map(item => ({
        ...item,
        filters: item.search_filters
      }));
      setSavedSearches(mappedData);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch saved searches';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Create a new saved search
  const createSavedSearch = async (searchData: CreateSavedSearchData): Promise<SavedSearch | null> => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to save searches.",
        variant: "destructive"
      });
      return null;
    }

    try {
      setLoading(true);

      const { filters, ...searchFields } = searchData;
      const { data, error: createError } = await supabase
        .from('saved_searches')
        .insert({
          ...searchFields,
          search_filters: filters, // Map filters to search_filters for database
          user_id: user.id
        })
        .select()
        .single();

      if (createError) throw createError;

      const mappedResult = {
        ...data,
        filters: data.search_filters
      };
      setSavedSearches(prev => [mappedResult, ...prev]);
      
      toast({
        title: "Search Saved",
        description: `"${searchData.search_name}" has been saved to your searches.`
      });
      
      return mappedResult;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to save search';
      setError(errorMessage);
      toast({
        title: "Save Failed",
        description: errorMessage,
        variant: "destructive"
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Update a saved search
  const updateSavedSearch = async (
    searchId: string, 
    updates: Partial<CreateSavedSearchData>
  ): Promise<boolean> => {
    if (!user) return false;

    try {
      setLoading(true);

      const { filters, ...searchFields } = updates;
      const databaseUpdates = { ...searchFields, ...(filters !== undefined ? { search_filters: filters } : {}) };
      const { error: updateError } = await supabase
        .from('saved_searches')
        .update(databaseUpdates)
        .eq('id', searchId)
        .eq('user_id', user.id);

      if (updateError) throw updateError;

      setSavedSearches(prev =>
        prev.map(search =>
          search.id === searchId
            ? { ...search, ...updates, updated_at: new Date().toISOString() }
            : search
        )
      );

      toast({
        title: "Search Updated",
        description: "Your saved search has been updated successfully."
      });

      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update search';
      setError(errorMessage);
      toast({
        title: "Update Failed",
        description: errorMessage,
        variant: "destructive"
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Delete a saved search
  const deleteSavedSearch = async (searchId: string): Promise<boolean> => {
    if (!user) return false;

    try {
      setLoading(true);

      const { error: deleteError } = await supabase
        .from('saved_searches')
        .update({ is_active: false })
        .eq('id', searchId)
        .eq('user_id', user.id);

      if (deleteError) throw deleteError;

      setSavedSearches(prev => prev.filter(search => search.id !== searchId));
      
      toast({
        title: "Search Deleted",
        description: "Your saved search has been removed."
      });

      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete search';
      setError(errorMessage);
      toast({
        title: "Delete Failed",
        description: errorMessage,
        variant: "destructive"
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Toggle notifications for a saved search
  const toggleNotifications = async (searchId: string, enabled: boolean): Promise<boolean> => {
    return await updateSavedSearch(searchId, { notification_enabled: enabled });
  };

  // Execute a saved search
  const executeSavedSearch = (search: SavedSearch) => {
    return {
      filters: search.filters,
      location: search.search_lat && search.search_lng ? {
        lat: search.search_lat,
        lng: search.search_lng
      } : null,
      radius: search.search_radius || 10
    };
  };

  // Load saved searches on component mount and user change
  useEffect(() => {
    if (user) {
      fetchSavedSearches();
    } else {
      setSavedSearches([]);
    }
  }, [user]);

  return {
    savedSearches,
    loading,
    error,
    fetchSavedSearches,
    createSavedSearch,
    updateSavedSearch,
    deleteSavedSearch,
    deleteSearch: deleteSavedSearch, // Alias for component compatibility
    toggleNotifications,
    updateNotificationSettings: toggleNotifications, // Alias for component compatibility
    executeSavedSearch
  };
};