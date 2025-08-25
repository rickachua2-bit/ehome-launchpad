import { useState, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { MapPin, Bed, Bath, Square, ChevronLeft, ChevronRight, Heart } from "lucide-react";

const featuredProperties = [
  {
    id: 1,
    title: "Modern 3BR Apartment",
    location: "Victoria Island, Lagos",
    price: 2500000,
    type: "rent",
    bedrooms: 3,
    bathrooms: 2,
    area: 120,
    image: "/placeholder.svg",
    featured: true,
  },
  {
    id: 2,
    title: "Luxury 4BR Duplex",
    location: "Lekki, Lagos",
    price: 180000000,
    type: "sale",
    bedrooms: 4,
    bathrooms: 3,
    area: 200,
    image: "/placeholder.svg",
    featured: true,
  },
  {
    id: 3,
    title: "Cozy 2BR Flat",
    location: "Ikeja, Lagos",
    price: 1200000,
    type: "rent-to-own",
    bedrooms: 2,
    bathrooms: 2,
    area: 85,
    image: "/placeholder.svg",
    featured: false,
  },
];

export const PropertiesWidget = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [favorites, setFavorites] = useState<number[]>([]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 300;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const toggleFavorite = (propertyId: number) => {
    setFavorites(prev => 
      prev.includes(propertyId) 
        ? prev.filter(id => id !== propertyId)
        : [...prev, propertyId]
    );
  };

  const getPropertyTypeBadge = (type: string) => {
    const badges = {
      rent: { label: "For Rent", variant: "default" as const },
      sale: { label: "For Sale", variant: "secondary" as const },
      "rent-to-own": { label: "Rent-to-Own", variant: "outline" as const },
    };
    return badges[type as keyof typeof badges] || badges.rent;
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold">Featured Properties</h3>
            <p className="text-sm text-muted-foreground">Swipe to explore more</p>
          </div>
          
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-full"
              onClick={() => scroll('left')}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-full"
              onClick={() => scroll('right')}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div 
          ref={scrollRef}
          className="flex space-x-4 overflow-x-auto scrollbar-hide pb-2"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {featuredProperties.map((property) => {
            const badge = getPropertyTypeBadge(property.type);
            return (
              <div
                key={property.id}
                className="flex-none w-72 bg-card rounded-xl border hover:shadow-md transition-all duration-300 hover:scale-105 cursor-pointer"
                onClick={() => navigate(`/dashboard/user/properties`)}
              >
                <div className="relative">
                  <div className="h-40 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-t-xl flex items-center justify-center">
                    <Square className="h-8 w-8 text-emerald-600" />
                  </div>
                  
                  <div className="absolute top-3 left-3">
                    <Badge variant={badge.variant} className="text-xs">
                      {badge.label}
                    </Badge>
                  </div>
                  
                  <button
                    className={`absolute top-3 right-3 p-1.5 rounded-full transition-colors ${
                      favorites.includes(property.id)
                        ? 'bg-red-500 text-white'
                        : 'bg-white/80 text-gray-600 hover:bg-white'
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(property.id);
                    }}
                  >
                    <Heart className={`h-3 w-3 ${favorites.includes(property.id) ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <div className="p-4">
                  <h4 className="font-semibold text-sm mb-1">{property.title}</h4>
                  <div className="flex items-center text-xs text-muted-foreground mb-2">
                    <MapPin className="h-3 w-3 mr-1" />
                    {property.location}
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center">
                        <Bed className="h-3 w-3 mr-1" />
                        {property.bedrooms}
                      </div>
                      <div className="flex items-center">
                        <Bath className="h-3 w-3 mr-1" />
                        {property.bathrooms}
                      </div>
                      <div className="flex items-center">
                        <Square className="h-3 w-3 mr-1" />
                        {property.area}m²
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-lg font-bold text-emerald-600">
                    {formatCurrency(property.price)}
                    {property.type === 'rent' && <span className="text-xs text-muted-foreground">/month</span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <Button 
          variant="outline" 
          className="w-full mt-4 hover:bg-emerald-50 hover:border-emerald-200"
          onClick={() => navigate('/dashboard/user/properties')}
        >
          View All Properties
        </Button>
      </CardContent>
    </Card>
  );
};