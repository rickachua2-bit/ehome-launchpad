import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Star, MapPin, Building, Crown, ArrowRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface FeaturedListing {
  id: string;
  listing_id: string;
  listing_type: string;
  provider_type: string;
  expires_at: string;
  listing_data?: any;
}

export const FeaturedSection = () => {
  const [featuredListings, setFeaturedListings] = useState<FeaturedListing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedListings();
  }, []);

  const fetchFeaturedListings = async () => {
    try {
      // Get active featured listings
      const { data: featured, error } = await supabase
        .from('featured_listings')
        .select('*')
        .eq('is_active', true)
        .gte('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false })
        .limit(6);

      if (error) {
        console.error('Error fetching featured listings:', error);
        return;
      }

      // Fetch listing details for each featured item
      const enrichedListings = await Promise.all(
        (featured || []).map(async (item) => {
          let listingData = null;
          
          try {
            switch (item.listing_type) {
              case 'property':
                const { data: property } = await supabase
                  .from('properties')
                  .select(`
                    id, title, price, location, images, 
                    bedrooms, bathrooms, size_sqft, property_type,
                    agents (name, rating)
                  `)
                  .eq('id', item.listing_id)
                  .single();
                listingData = property;
                break;
              
              case 'service':
                const { data: service } = await supabase
                  .from('services')
                  .select(`
                    id, name, base_price, description, images,
                    category, rating, location,
                    vendors (business_name, rating)
                  `)
                  .eq('id', item.listing_id)
                  .single();
                listingData = service;
                break;
              
              case 'product':
                const { data: product } = await supabase
                  .from('products')
                  .select(`
                    id, name, price, description, images,
                    category, rating, stock_quantity,
                    vendors (business_name, rating)
                  `)
                  .eq('id', item.listing_id)
                  .single();
                listingData = product;
                break;
            }
          } catch (err) {
            console.error(`Error fetching ${item.listing_type} data:`, err);
          }

          return {
            ...item,
            listing_data: listingData
          };
        })
      );

      setFeaturedListings(enrichedListings.filter(item => item.listing_data));
    } catch (error) {
      console.error('Error in fetchFeaturedListings:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const getListingLink = (item: FeaturedListing) => {
    switch (item.listing_type) {
      case 'property':
        return `/property/${item.listing_id}`;
      case 'service':
        return `/services/${item.listing_id}`;
      case 'product':
        return `/marketplace/${item.listing_id}`;
      default:
        return '/marketplace';
    }
  };

  const renderFeaturedCard = (item: FeaturedListing) => {
    const data = item.listing_data;
    if (!data) return null;

    const image = data.images?.[0] || '/placeholder.svg';
    const title = data.title || data.name;
    const price = formatPrice(data.price || data.base_price || 0);

    return (
      <Card key={item.id} className="group cursor-pointer hover:shadow-lg transition-all duration-300 border-primary/20">
        <Link to={getListingLink(item)}>
          <div className="relative">
            <div className="aspect-video overflow-hidden rounded-t-lg">
              <img 
                src={image} 
                alt={title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
            </div>
            <div className="absolute top-3 left-3">
              <Badge className="bg-gradient-to-r from-yellow-500 to-amber-500 text-white border-0 shadow-lg">
                <Crown className="w-3 h-3 mr-1" />
                Featured
              </Badge>
            </div>
            <div className="absolute top-3 right-3">
              <Badge variant="secondary" className="bg-background/90 backdrop-blur-sm">
                {item.listing_type}
              </Badge>
            </div>
          </div>
          
          <CardContent className="p-4 space-y-3">
            <div className="space-y-2">
              <h3 className="font-semibold text-lg line-clamp-2 group-hover:text-primary transition-colors">
                {title}
              </h3>
              <div className="text-2xl font-bold text-primary">{price}</div>
            </div>

            {item.listing_type === 'property' && (
              <div className="space-y-2">
                <p className="text-muted-foreground flex items-center text-sm">
                  <MapPin className="w-4 h-4 mr-1" />
                  {data.location}
                </p>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center">
                    <Building className="w-4 h-4 mr-1" />
                    {data.bedrooms} beds • {data.bathrooms} baths
                  </span>
                  {data.agents?.rating && (
                    <span className="flex items-center">
                      <Star className="w-4 h-4 mr-1 fill-yellow-400 text-yellow-400" />
                      {data.agents.rating}
                    </span>
                  )}
                </div>
              </div>
            )}

            {(item.listing_type === 'service' || item.listing_type === 'product') && (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {data.description}
                </p>
                <div className="flex items-center justify-between">
                  <Badge variant="outline">{data.category}</Badge>
                  {(data.rating || data.vendors?.rating) && (
                    <span className="flex items-center text-sm">
                      <Star className="w-4 h-4 mr-1 fill-yellow-400 text-yellow-400" />
                      {data.rating || data.vendors?.rating}
                    </span>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Link>
      </Card>
    );
  };

  if (loading) {
    return (
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="h-8 w-64 bg-muted rounded mx-auto mb-4" />
            <div className="h-4 w-96 bg-muted rounded mx-auto" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="aspect-[4/5] bg-muted rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (featuredListings.length === 0) {
    return null; // Don't show section if no featured listings
  }

  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Crown className="w-8 h-8 text-yellow-500" />
            <h2 className="text-4xl lg:text-5xl font-bold">
              Featured Listings
            </h2>
          </div>
          <p className="text-xl lg:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Discover premium properties, services, and products featured by top providers
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {featuredListings.map(renderFeaturedCard)}
        </div>

        <div className="text-center">
          <Link to="/marketplace">
            <Button className="btn-hero group">
              View All Listings
              <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};