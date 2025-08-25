import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Bookmark, Bell, Trash2, Search, MapPin } from 'lucide-react';
import { useSavedSearches, SavedSearch } from '@/hooks/useSavedSearches';
import { PropertyFilters } from '@/hooks/useProperties';

interface SavedSearchesProps {
  onApplySearch: (filters: PropertyFilters) => void;
}

export const SavedSearches = ({ onApplySearch }: SavedSearchesProps) => {
  const { savedSearches, loading, deleteSearch, updateNotificationSettings } = useSavedSearches();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (searchId: string) => {
    setDeletingId(searchId);
    try {
      await deleteSearch(searchId);
    } finally {
      setDeletingId(null);
    }
  };

  const handleNotificationToggle = async (searchId: string, enabled: boolean) => {
    await updateNotificationSettings(searchId, enabled);
  };

  const getSearchSummary = (filters: PropertyFilters) => {
    const parts = [];
    
    if (filters.location) parts.push(filters.location);
    if (filters.propertyType) parts.push(filters.propertyType);
    if (Array.isArray(filters.listingType)) {
      parts.push(filters.listingType.join(', '));
    } else if (filters.listingType) {
      parts.push(filters.listingType);
    }
    if (filters.minPrice) parts.push(`₦${(filters.minPrice / 1000000).toFixed(1)}M+`);
    if (filters.maxPrice) parts.push(`₦${(filters.maxPrice / 1000000).toFixed(1)}M-`);
    if (filters.bedrooms) parts.push(`${filters.bedrooms}+ beds`);
    if (filters.bathrooms) parts.push(`${filters.bathrooms}+ baths`);
    if (filters.furnishing) parts.push(filters.furnishing);
    if (filters.isNewlyBuilt) parts.push('newly built');
    
    return parts.length > 0 ? parts.join(' • ') : 'All properties';
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bookmark className="h-5 w-5" />
            Saved Searches
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-card rounded-lg p-4 animate-pulse">
                <div className="h-4 bg-muted rounded mb-2"></div>
                <div className="h-3 bg-muted rounded w-2/3"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (savedSearches.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bookmark className="h-5 w-5" />
            Saved Searches
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Bookmark className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No saved searches</h3>
            <p className="text-muted-foreground">
              Save your favorite property searches to quickly access them later and get notifications for new matches.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bookmark className="h-5 w-5" />
          Saved Searches ({savedSearches.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {savedSearches.map((search) => (
            <div
              key={search.id}
              className="bg-muted/30 rounded-lg p-4 space-y-3 hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="font-semibold text-base mb-1">{search.search_name}</h4>
                  <p className="text-sm text-muted-foreground line-clamp-1">
                    {getSearchSummary(search.filters)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Saved {new Date(search.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    <Bell className="h-3 w-3" />
                    <Switch
                      size="sm"
                      checked={search.notification_enabled}
                      onCheckedChange={(enabled) => handleNotificationToggle(search.id, enabled)}
                    />
                  </div>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete saved search?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will permanently delete "{search.search_name}" and you won't receive notifications for new matches.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(search.id)}
                          disabled={deletingId === search.id}
                        >
                          {deletingId === search.id ? 'Deleting...' : 'Delete'}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {search.filters.location && (
                  <Badge variant="outline" className="text-xs">
                    <MapPin className="h-3 w-3 mr-1" />
                    {search.filters.location}
                  </Badge>
                )}
                {Array.isArray(search.filters.listingType) && search.filters.listingType.map(type => (
                  <Badge key={type} variant="outline" className="text-xs capitalize">
                    {type.replace('-', ' ')}
                  </Badge>
                ))}
                {search.filters.propertyType && (
                  <Badge variant="outline" className="text-xs capitalize">
                    {search.filters.propertyType.replace('_', ' ')}
                  </Badge>
                )}
                {search.filters.bedrooms && (
                  <Badge variant="outline" className="text-xs">
                    {search.filters.bedrooms}+ beds
                  </Badge>
                )}
                {search.filters.furnishing && (
                  <Badge variant="outline" className="text-xs capitalize">
                    {search.filters.furnishing.replace('-', ' ')}
                  </Badge>
                )}
              </div>

              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => onApplySearch(search.filters)}
              >
                <Search className="h-4 w-4 mr-2" />
                Apply This Search
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};