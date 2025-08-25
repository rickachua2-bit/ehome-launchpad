import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, TrendingUp, Key, Calendar, Search, Home } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useProperties } from "@/hooks/useProperties";
import { AdvancedPropertyFilters } from "@/components/AdvancedPropertyFilters";
import { PropertyFilters } from "@/hooks/useProperties";
import { PropertyRecommendationCarousel } from "@/components/PropertyRecommendationCarousel";

const UserProperties = () => {
  const navigate = useNavigate();
  const [filters, setFilters] = useState<PropertyFilters>({});
  
  const { properties, loading, error } = useProperties(filters);

  const handleFiltersChange = (newFilters: PropertyFilters) => {
    setFilters(newFilters);
  };

  const handleClearFilters = () => {
    setFilters({});
  };

  const propertyCategories = [
    {
      title: "For Rent",
      description: "Find rental properties",
      icon: Home,
      route: "/dashboard/user/properties/rent",
      color: "primary"
    },
    {
      title: "For Sale", 
      description: "Buy your dream property",
      icon: Home,
      route: "/dashboard/user/properties/buy",
      color: "accent"
    },
    {
      title: "Rent-to-Own",
      description: "Gradual ownership path",
      icon: TrendingUp,
      route: "/dashboard/user/properties/rent-to-own", 
      color: "blue-600"
    },
    {
      title: "Pay-to-Own",
      description: "Structured payment plans",
      icon: Key,
      route: "/dashboard/user/properties/pay-to-own",
      color: "green-600"
    },
    {
      title: "Service Apartments",
      description: "Short-term luxury stays",
      icon: Calendar,
      route: "/dashboard/user/properties/service-apartment",
      color: "purple-600"
    }
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  };

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Properties</h1>
            <p className="text-muted-foreground">Search and discover your perfect home</p>
          </div>
        </div>
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-destructive mb-4">Error loading properties: {error}</p>
            <Button onClick={() => window.location.reload()}>Try Again</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Explore Properties</h1>
          <p className="text-muted-foreground">Find your perfect home with advanced filters</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => navigate('/dashboard/user/properties/favorites')}>
            <Heart className="h-4 w-4 mr-2" />
            Favorites
          </Button>
        </div>
      </div>

      {/* Property Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {propertyCategories.map((category, index) => (
          <Card key={index} className="cursor-pointer hover:shadow-lg transition-shadow group" 
                onClick={() => navigate(category.route)}>
            <CardContent className="p-4 text-center">
              <div className={`w-10 h-10 mx-auto mb-3 rounded-lg bg-gradient-to-br from-primary/10 to-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform`}>
                <category.icon className={`w-5 h-5 text-primary`} />
              </div>
              <h3 className="font-semibold text-sm mb-1">{category.title}</h3>
              <p className="text-muted-foreground text-xs">{category.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filters Sidebar */}
        <div className="lg:col-span-1 space-y-4">
          <AdvancedPropertyFilters
            filters={filters}
            onFiltersChange={handleFiltersChange}
            onClearFilters={handleClearFilters}
            propertyCount={properties.length}
          />
        </div>

        {/* Properties Results */}
        <div className="lg:col-span-3">
          {/* Results Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-xl font-semibold">
                {loading ? 'Loading...' : `${properties.length} Properties Found`}
              </h2>
              {Object.keys(filters).length > 0 && (
                <p className="text-muted-foreground text-sm mt-1">
                  Showing filtered results
                </p>
              )}
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-card rounded-lg p-4 animate-pulse">
                  <div className="w-full h-48 bg-muted rounded-lg mb-4"></div>
                  <div className="h-4 bg-muted rounded mb-2"></div>
                  <div className="h-4 bg-muted rounded w-2/3 mb-2"></div>
                  <div className="h-4 bg-muted rounded w-1/3"></div>
                </div>
              ))}
            </div>
          )}

          {/* Properties Grid */}
          {!loading && properties.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {properties.map((property) => (
                <Card key={property.id} className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
                      onClick={() => navigate(`/dashboard/user/properties/detail/${property.id}`)}>
                  <div className="relative">
                    {property.images && property.images.length > 0 ? (
                      <img
                        src={property.images[0]}
                        alt={property.title}
                        className="w-full h-48 object-cover"
                      />
                    ) : (
                      <div className="w-full h-48 bg-muted flex items-center justify-center">
                        <Home className="w-12 h-12 text-muted-foreground" />
                      </div>
                    )}
                    <Button
                      size="sm"
                      variant="secondary"
                      className="absolute top-2 right-2"
                      onClick={(e) => {
                        e.stopPropagation();
                      }}
                    >
                      <Heart className="h-4 w-4" />
                    </Button>
                    <div className="absolute bottom-2 left-2">
                      <span className="bg-primary text-primary-foreground px-2 py-1 rounded text-xs font-medium capitalize">
                        {property.listing_type?.replace('-', ' ')}
                      </span>
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-lg mb-2 line-clamp-2">{property.title}</h3>
                    <div className="flex items-center text-muted-foreground mb-2">
                      <Home className="h-4 w-4 mr-1" />
                      <span className="text-sm">{property.location}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold text-primary">
                        {formatCurrency(property.price)}
                        {property.listing_type === "rent" && <span className="text-sm text-muted-foreground">/year</span>}
                      </span>
                      {property.agents?.is_verified && (
                        <div className="text-xs text-green-600 font-medium">Verified</div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Empty State */}
          {!loading && properties.length === 0 && (
            <Card>
              <CardContent className="text-center py-12">
                <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No properties found</h3>
                <p className="text-muted-foreground mb-4">
                  No properties available with selected filters. Try adjusting your search.
                </p>
                <Button onClick={handleClearFilters} variant="outline">
                  Clear All Filters
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserProperties;