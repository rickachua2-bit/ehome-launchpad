import { useState, useRef, useEffect } from "react";
import { motion, useInView } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { MapPin, Bed, Bath, Square, ChevronLeft, ChevronRight, Heart } from "lucide-react";
import { AnimatedButton } from "./AnimatedButton";
import { AnimatedCard } from "./AnimatedCard";
import { supabase } from "@/integrations/supabase/client";

interface Property {
  id: string;
  title: string;
  location: string;
  price: number;
  listing_type: string;
  bedrooms: number;
  bathrooms: number;
  size_sqft: number;
  images: string[];
  is_featured: boolean;
}

export const PropertiesWidget = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef(null);
  const isInView = useInView(containerRef, { once: true });
  const [favorites, setFavorites] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  // Load featured properties from database
  useEffect(() => {
    const loadFeaturedProperties = async () => {
      try {
        const { data, error } = await supabase
          .from('properties')
          .select('*')
          .eq('is_featured', true)
          .limit(6)
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Error loading properties:', error);
          return;
        }

        // Transform data to match our Property interface
        const transformedProperties: Property[] = (data || []).map(property => ({
          id: property.id,
          title: property.title || 'Property Listing',
          location: property.location || 'Location not specified',
          price: property.price || 0,
          listing_type: property.availability || 'rent', // Use availability instead of listing_type
          bedrooms: property.bedrooms || 0,
          bathrooms: property.bathrooms || 0,
          size_sqft: property.size_sqft || 0,
          images: property.images || [],
          is_featured: property.is_featured || false,
        }));

        setProperties(transformedProperties);
      } catch (error) {
        console.error('Error loading properties:', error);
      } finally {
        setLoading(false);
      }
    };

    loadFeaturedProperties();
  }, []);

  // Auto-scroll functionality
  useEffect(() => {
    if (properties.length === 0) return;

    const interval = setInterval(() => {
      if (scrollRef.current) {
        const maxScroll = scrollRef.current.scrollWidth - scrollRef.current.clientWidth;
        const currentScroll = scrollRef.current.scrollLeft;
        
        if (currentScroll >= maxScroll) {
          scrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
          setCurrentIndex(0);
        } else {
          scrollRef.current.scrollBy({ left: 300, behavior: 'smooth' });
          setCurrentIndex(prev => (prev + 1) % properties.length);
        }
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [properties.length]);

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

  const toggleFavorite = (propertyId: string) => {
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
      "pay-to-own": { label: "Pay-to-Own", variant: "outline" as const },
      "service-apartment": { label: "Service Apartment", variant: "default" as const },
    };
    return badges[type as keyof typeof badges] || badges.rent;
  };

  if (loading) {
    return (
      <Card className="overflow-hidden">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold">Featured Properties</h3>
              <p className="text-sm text-muted-foreground">Loading properties...</p>
            </div>
          </div>
          <div className="space-y-4">
            <div className="animate-pulse h-32 bg-muted rounded-lg"></div>
            <div className="animate-pulse h-32 bg-muted rounded-lg"></div>
            <div className="animate-pulse h-32 bg-muted rounded-lg"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (properties.length === 0) {
    return (
      <Card className="overflow-hidden">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold">Featured Properties</h3>
              <p className="text-sm text-muted-foreground">No featured properties available</p>
            </div>
          </div>
          <div className="text-center py-8 text-muted-foreground">
            <Square className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>No properties found.</p>
            <p className="text-sm">Check back later for new listings.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
    >
      <Card className="overflow-hidden hover:shadow-lg transition-all duration-300">
        <CardContent className="p-6">
          <motion.div 
            className="flex items-center justify-between mb-4"
            initial={{ opacity: 0, x: -20 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <div>
              <h3 className="text-lg font-semibold">Featured Properties</h3>
              <p className="text-sm text-muted-foreground">Swipe to explore more</p>
            </div>
            
            <div className="flex space-x-2">
              <AnimatedButton
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-full"
                onClick={() => scroll('left')}
              >
                <ChevronLeft className="h-4 w-4" />
              </AnimatedButton>
              <AnimatedButton
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-full"
                onClick={() => scroll('right')}
              >
                <ChevronRight className="h-4 w-4" />
              </AnimatedButton>
            </div>
          </motion.div>

          <div 
            ref={scrollRef}
            className="flex space-x-4 overflow-x-auto scrollbar-hide pb-2"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {properties.map((property, index) => {
              const badge = getPropertyTypeBadge(property.listing_type || 'rent');
              return (
                <motion.div
                  key={property.id}
                  initial={{ opacity: 0, x: 50, scale: 0.9 }}
                  animate={isInView ? { opacity: 1, x: 0, scale: 1 } : {}}
                  transition={{ 
                    delay: 0.3 + index * 0.1, 
                    duration: 0.5,
                    type: "spring",
                    stiffness: 100
                  }}
                  whileHover={{ scale: 1.05, y: -5 }}
                  className="flex-none w-72 bg-card rounded-xl border hover:shadow-md transition-all duration-300 cursor-pointer"
                  onClick={() => navigate(`/dashboard/user/properties`)}
                >
                  <div className="relative">
                    <motion.div 
                      className="h-40 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-t-xl flex items-center justify-center"
                      whileHover={{ 
                        background: "linear-gradient(135deg, rgb(209 250 229), rgb(167 243 208))" 
                      }}
                    >
                      <Square className="h-8 w-8 text-emerald-600" />
                    </motion.div>
                    
                    <div className="absolute top-3 left-3">
                      <Badge variant={badge.variant} className="text-xs">
                        {badge.label}
                      </Badge>
                    </div>
                    
                    <motion.button
                      className={`absolute top-3 right-3 p-1.5 rounded-full transition-colors ${
                        favorites.includes(property.id)
                          ? 'bg-red-500 text-white'
                          : 'bg-white/80 text-gray-600 hover:bg-white'
                      }`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(property.id);
                      }}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Heart className={`h-3 w-3 ${favorites.includes(property.id) ? 'fill-current' : ''}`} />
                    </motion.button>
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
                          {property.bedrooms || 0}
                        </div>
                        <div className="flex items-center">
                          <Bath className="h-3 w-3 mr-1" />
                          {property.bathrooms || 0}
                        </div>
                        <div className="flex items-center">
                          <Square className="h-3 w-3 mr-1" />
                          {property.size_sqft || 0}m²
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-lg font-bold text-emerald-600">
                      {formatCurrency(property.price)}
                      {property.listing_type === 'rent' && <span className="text-xs text-muted-foreground">/month</span>}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.8, duration: 0.5 }}
          >
            <AnimatedButton 
              variant="outline" 
              className="w-full mt-4 hover:bg-emerald-50 hover:border-emerald-200"
              onClick={() => navigate('/dashboard/user/properties')}
            >
              View All Properties
            </AnimatedButton>
          </motion.div>

          {/* Progress indicators */}
          {properties.length > 1 && (
            <div className="flex justify-center space-x-2 mt-4">
              {properties.map((_, index) => (
                <motion.div
                  key={index}
                  className={`w-2 h-2 rounded-full ${
                    index === currentIndex % properties.length 
                      ? 'bg-emerald-500' 
                      : 'bg-muted'
                  }`}
                  animate={{ 
                    scale: index === currentIndex % properties.length ? 1.2 : 1 
                  }}
                  transition={{ duration: 0.2 }}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};