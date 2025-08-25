import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, Heart, MapPin, Bed, Bath, Home } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const UserProperties = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [propertyType, setPropertyType] = useState("all");
  const navigate = useNavigate();

  // Mock properties data
  const properties = [
    {
      id: 1,
      title: "3 Bedroom Apartment in Victoria Island",
      location: "Victoria Island, Lagos",
      price: 2500000,
      type: "Rent",
      bedrooms: 3,
      bathrooms: 2,
      image: "/placeholder.svg",
      isFavorite: true
    },
    {
      id: 2,
      title: "4 Bedroom Duplex in Lekki",
      location: "Lekki, Lagos",
      price: 150000000,
      type: "Buy",
      bedrooms: 4,
      bathrooms: 3,
      image: "/placeholder.svg",
      isFavorite: false
    }
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  };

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

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search properties by location, title..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={propertyType} onValueChange={setPropertyType}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Property Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="rent">For Rent</SelectItem>
                <SelectItem value="buy">For Sale</SelectItem>
                <SelectItem value="rent-to-own">Rent-to-Own</SelectItem>
                <SelectItem value="pay-to-own">Pay-to-Own</SelectItem>
                <SelectItem value="service-apartment">Service Apartment</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              More Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Properties Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {properties.map((property) => (
          <Card key={property.id} className="overflow-hidden hover:shadow-lg transition-shadow">
            <div className="relative">
              <img
                src={property.image}
                alt={property.title}
                className="w-full h-48 object-cover"
              />
              <Button
                size="sm"
                variant={property.isFavorite ? "default" : "secondary"}
                className="absolute top-2 right-2"
              >
                <Heart className={`h-4 w-4 ${property.isFavorite ? 'fill-current' : ''}`} />
              </Button>
              <div className="absolute bottom-2 left-2">
                <span className="bg-primary text-primary-foreground px-2 py-1 rounded text-xs font-medium">
                  {property.type}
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
                <div className="flex items-center">
                  <Bed className="h-4 w-4 mr-1" />
                  {property.bedrooms} bed
                </div>
                <div className="flex items-center">
                  <Bath className="h-4 w-4 mr-1" />
                  {property.bathrooms} bath
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold text-primary">
                  {formatCurrency(property.price)}
                  {property.type === "Rent" && <span className="text-sm text-muted-foreground">/year</span>}
                </span>
                <Button size="sm" onClick={() => navigate(`/dashboard/user/properties/${property.id}`)}>View Details</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {properties.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <Home className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No properties found</h3>
            <p className="text-muted-foreground mb-4">
              Try adjusting your search criteria or browse all available properties
            </p>
            <Button onClick={() => navigate('/dashboard/user/properties')}>Browse All Properties</Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default UserProperties;