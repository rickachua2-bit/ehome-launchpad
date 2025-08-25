import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, Heart, MapPin, Bed, Bath, Home, ArrowLeft } from "lucide-react";
import { useState } from "react";
import { useProperties } from "@/hooks/useProperties";
import { NigerianLocationSearch } from "@/components/NigerianLocationSearch";
import { NIGERIAN_PROPERTY_TYPES } from "@/constants/propertyTypes";

const UserPropertiesByType = () => {
  const { type } = useParams();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [propertyType, setPropertyType] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [bedrooms, setBedrooms] = useState("");

  // Map URL params to listing types
  const listingTypeMap: { [key: string]: string } = {
    'rent': 'rent',
    'buy': 'buy', 
    'rent-to-own': 'rent-to-own',
    'pay-to-own': 'pay-to-own',
    'service-apartment': 'service-apartment'
  };

  const listingType = listingTypeMap[type || 'all'] || 'all';

  const { properties, loading, error } = useProperties({
    listingType: listingType !== 'all' ? listingType : undefined,
    location: searchTerm,
    propertyType: propertyType !== 'all' ? propertyType : undefined,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    bedrooms: bedrooms && bedrooms !== 'all' ? Number(bedrooms) : undefined
  });

  const getPageTitle = () => {
    switch (type) {
      case 'rent': return 'Properties for Rent';
      case 'buy': return 'Properties for Sale';
      case 'rent-to-own': return 'Rent-to-Own Properties';
      case 'pay-to-own': return 'Pay-to-Own Properties';
      case 'service-apartment': return 'Service Apartments';
      default: return 'All Properties';
    }
  };

  const getPageDescription = () => {
    switch (type) {
      case 'rent': return 'Find rental properties across Nigeria';
      case 'buy': return 'Discover properties for sale';
      case 'rent-to-own': return 'Gradual ownership with equity buildup';
      case 'pay-to-own': return 'Structured payment plans for ownership';
      case 'service-apartment': return 'Short-term luxury accommodations';
      default: return 'Browse all available properties';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setPropertyType("all");
    setMinPrice("");
    setMaxPrice("");
    setBedrooms("");
  };

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/dashboard/user/properties')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Properties
          </Button>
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
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/dashboard/user/properties')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{getPageTitle()}</h1>
            <p className="text-muted-foreground">{getPageDescription()}</p>
          </div>
        </div>
        <Button onClick={() => navigate('/dashboard/user/properties/favorites')}>
          <Heart className="h-4 w-4 mr-2" />
          View Favorites
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="space-y-4">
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
              <Button 
                variant="outline" 
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter className="h-4 w-4 mr-2" />
                Filters
              </Button>
            </div>

            {showFilters && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
                <div>
                  <label className="text-sm font-medium mb-2 block">Min Price (₦)</label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Max Price (₦)</label>
                  <Input
                    type="number"
                    placeholder="No limit"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Min Bedrooms</label>
                  <Select value={bedrooms} onValueChange={setBedrooms}>
                    <SelectTrigger>
                      <SelectValue placeholder="Any" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Any</SelectItem>
                      {[1, 2, 3, 4, 5, 6].map((num) => (
                        <SelectItem key={num} value={num.toString()}>
                          {num}+ bedroom{num > 1 ? 's' : ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-3">
                  <Button variant="outline" onClick={clearFilters}>
                    Clear Filters
                  </Button>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Results Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-semibold">
            {loading ? 'Loading...' : `${properties.length} Properties Found`}
          </h2>
          {searchTerm && (
            <p className="text-muted-foreground text-sm mt-1">
              Showing results for "{searchTerm}"
            </p>
          )}
        </div>
      </div>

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
                    <div className="text-xs text-green-600 font-medium">Verified Agent</div>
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
            <Home className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No properties found</h3>
            <p className="text-muted-foreground mb-4">
              No listings available yet for this category. Check back soon or try a different filter.
            </p>
            <div className="flex flex-col sm:flex-row gap-2 justify-center">
              <Button variant="outline" onClick={clearFilters}>
                Clear Filters
              </Button>
              <Button onClick={() => navigate('/dashboard/user/properties')}>
                Browse All Properties
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default UserPropertiesByType;