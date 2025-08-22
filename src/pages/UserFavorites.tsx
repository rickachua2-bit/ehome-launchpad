import { useFavorites } from '@/hooks/useFavorites';
import { PropertyCard } from '@/components/PropertyCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Heart, Loader2, Home } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const UserFavorites = () => {
  const { favorites, loading, error } = useFavorites();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading your favorites...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-destructive mb-4">Error Loading Favorites</h1>
            <p className="text-muted-foreground">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
              <Heart className="h-8 w-8 text-red-500" />
              Your Favorites
            </h1>
            <p className="text-muted-foreground">
              {favorites.length === 0 
                ? 'You haven\'t saved any properties yet' 
                : `${favorites.length} saved ${favorites.length === 1 ? 'property' : 'properties'}`
              }
            </p>
          </div>
          <Button onClick={() => navigate('/marketplace/listings')}>
            <Home className="h-4 w-4 mr-2" />
            Browse Properties
          </Button>
        </div>

        {favorites.length === 0 ? (
          <Card className="text-center py-16">
            <CardHeader>
              <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="w-10 h-10 text-red-500" />
              </div>
              <CardTitle>No Favorites Yet</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-6">
                Start browsing properties and save the ones you love by clicking the heart icon.
              </p>
              <Button onClick={() => navigate('/marketplace/listings')}>
                Browse Properties
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {favorites.map((favorite) => (
              <PropertyCard 
                key={favorite.id} 
                property={{
                  id: favorite.properties.id,
                  title: favorite.properties.title,
                  description: '',
                  price: favorite.properties.price,
                  property_type: favorite.properties.property_type,
                  availability: favorite.properties.availability,
                  location: favorite.properties.location,
                  images: favorite.properties.images,
                  amenities: [],
                  is_verified: false,
                  created_at: favorite.created_at,
                  updated_at: favorite.created_at
                }} 
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserFavorites;