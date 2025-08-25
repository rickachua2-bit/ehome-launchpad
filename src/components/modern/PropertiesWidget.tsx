import { useState, useRef, useEffect } from "react";
import { motion, useInView } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { MapPin, Bed, Bath, Square, ChevronLeft, ChevronRight, Heart } from "lucide-react";
import { AnimatedButton } from "./AnimatedButton";
import { AnimatedCard } from "./AnimatedCard";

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
  const containerRef = useRef(null);
  const isInView = useInView(containerRef, { once: true });
  const [favorites, setFavorites] = useState<number[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto-scroll functionality
  useEffect(() => {
    const interval = setInterval(() => {
      if (scrollRef.current) {
        const maxScroll = scrollRef.current.scrollWidth - scrollRef.current.clientWidth;
        const currentScroll = scrollRef.current.scrollLeft;
        
        if (currentScroll >= maxScroll) {
          scrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
          setCurrentIndex(0);
        } else {
          scrollRef.current.scrollBy({ left: 300, behavior: 'smooth' });
          setCurrentIndex(prev => (prev + 1) % featuredProperties.length);
        }
      }
    }, 5000);

    return () => clearInterval(interval);
  }, []);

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
            {featuredProperties.map((property, index) => {
              const badge = getPropertyTypeBadge(property.type);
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
          <div className="flex justify-center space-x-2 mt-4">
            {featuredProperties.map((_, index) => (
              <motion.div
                key={index}
                className={`w-2 h-2 rounded-full ${
                  index === currentIndex % featuredProperties.length 
                    ? 'bg-emerald-500' 
                    : 'bg-muted'
                }`}
                animate={{ 
                  scale: index === currentIndex % featuredProperties.length ? 1.2 : 1 
                }}
                transition={{ duration: 0.2 }}
              />
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};