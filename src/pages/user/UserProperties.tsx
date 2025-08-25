import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, Heart, MapPin, Bed, Bath, Home, TrendingUp, Key, Calendar } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useProperties } from "@/hooks/useProperties";
import { NigerianLocationSearch } from "@/components/NigerianLocationSearch";
import { NIGERIAN_PROPERTY_TYPES } from "@/constants/propertyTypes";

const UserProperties = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [propertyType, setPropertyType] = useState("all");
  const [listingType, setListingType] = useState("all");
  const navigate = useNavigate();

  const { properties, loading, error } = useProperties({
    location: searchTerm,
    propertyType: propertyType !== "all" ? propertyType : undefined,
    listingType: listingType !== "all" ? listingType : undefined
  });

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
          <h1 className="text-2xl font-bold">Properties</h1>
          <p className="text-muted-foreground">Search and discover your perfect home</p>
        </div>
        <Button onClick={() => navigate('/dashboard/user/properties/favorites')}>
          <Heart className="h-4 w-4 mr-2" />
          View Favorites
        </Button>
      </div>

      {/* Property Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {propertyCategories.map((category, index) => (
          <Card key={index} className="cursor-pointer hover:shadow-lg transition-shadow" 
                onClick={() => navigate(category.route)}>
            <CardContent className="p-6 text-center">
              <div className={`w-12 h-12 mx-auto mb-4 rounded-lg bg-gradient-to-br from-${category.color}/10 to-${category.color}/20 flex items-center justify-center`}>
                <category.icon className={`w-6 h-6 text-${category.color}`} />
              </div>
              <h3 className="font-semibold text-lg mb-2">{category.title}</h3>
              <p className="text-muted-foreground text-sm">{category.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <NigerianLocationSearch
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="Search by Nigerian state, city, or area..."
                className="w-full"
              />
            </div>
            <Select value={propertyType} onValueChange={setPropertyType}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Property Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {NIGERIAN_PROPERTY_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={listingType} onValueChange={setListingType}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Listing Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Listings</SelectItem>
                <SelectItem value="rent">For Rent</SelectItem>
                <SelectItem value="buy">For Sale</SelectItem>
                <SelectItem value="rent-to-own">Rent-to-Own</SelectItem>
                <SelectItem value="pay-to-own">Pay-to-Own</SelectItem>
                <SelectItem value="service-apartment">Service Apartment</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Loading State */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
        <>
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">{properties.length} Properties Found</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                      // Handle favorite toggle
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
                    <MapPin className="h-4 w-4 mr-1" />
                    <span className="text-sm">{property.location}</span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                    {property.bedrooms && (
                      <div className="flex items-center">
                        <Bed className="h-4 w-4 mr-1" />
                        {property.bedrooms} bed{property.bedrooms > 1 ? 's' : ''}
                      </div>
                    )}
                    {property.bathrooms && (
                      <div className="flex items-center">
                        <Bath className="h-4 w-4 mr-1" />
                        {property.bathrooms} bath{property.bathrooms > 1 ? 's' : ''}
                      </div>
                    )}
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
        </>
      )}

      {/* Empty State */}
      {!loading && properties.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <Home className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No properties found</h3>
            <p className="text-muted-foreground mb-4">
              No listings available yet. Check back soon or try different search criteria.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default UserProperties;