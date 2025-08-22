import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Home, Search, Filter, MapPin } from 'lucide-react';

const Marketplace = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Home className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold mb-4">Property Marketplace</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Browse thousands of verified properties with advanced filters, 3D tours, and VR experiences
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <Card className="card-elevated">
            <CardHeader className="text-center">
              <Search className="w-12 h-12 text-primary mx-auto mb-4" />
              <CardTitle>Advanced Search</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center">
                Powerful search with filters for price, location, size, amenities, and more
              </p>
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardHeader className="text-center">
              <Filter className="w-12 h-12 text-accent mx-auto mb-4" />
              <CardTitle>Smart Filters</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center">
                AI-powered recommendations based on your preferences and search history
              </p>
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardHeader className="text-center">
              <MapPin className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <CardTitle>Interactive Maps</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center">
                Explore neighborhoods with detailed maps, schools, and local amenities
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="text-center">
            <Button 
              className="btn-primary mr-4"
              onClick={() => navigate('/marketplace/listings')}
            >
              Start Browsing Properties
            </Button>
            <Button 
              variant="outline" 
              className="btn-outline-primary"
              onClick={() => navigate('/marketplace/favorites')}
            >
              View Favorites
            </Button>
        </div>
      </div>
    </div>
  );
};

export default Marketplace;