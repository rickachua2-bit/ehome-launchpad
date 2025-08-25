import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface VendorStorefront {
  id: string;
  business_name: string;
  username: string;
  category: string;
  bio: string;
  logo_url: string;
  tier: 'basic' | 'verified' | 'trusted';
  is_verified: boolean;
  is_active: boolean;
  rating: number;
  total_reviews: number;
  total_sales: number;
  products_count: number;
  orders_fulfilled: number;
  joined_date: string;
  contact_phone: string;
  contact_email: string;
  policies: {
    shipping: string;
    returns: string;
  };
}

export interface VendorProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  category: string;
  is_available: boolean;
  stock_quantity: number;
  is_featured: boolean;
  created_at: string;
}

export interface VendorReview {
  id: string;
  reviewer_name: string;
  rating: number;
  comment: string;
  is_verified: boolean;
  created_at: string;
  vendor_reply?: string;
  vendor_reply_date?: string;
}

export const useVendorStorefront = (username: string) => {
  const [vendor, setVendor] = useState<VendorStorefront | null>(null);
  const [products, setProducts] = useState<VendorProduct[]>([]);
  const [reviews, setReviews] = useState<VendorReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchVendorData = async () => {
    try {
      setLoading(true);
      
      // Fetch vendor profile  
      const { data: vendorData, error: vendorError } = await supabase
        .from('vendors')
        .select(`
          id, business_name, username, business_type, description, logo_url, 
          tier, is_verified, is_active, rating, total_reviews, 
          total_sales, contact_phone, email, created_at,
          shipping_policy, return_policy
        `)
        .eq('username', username)
        .eq('is_active', true)
        .single();

      if (vendorError) throw vendorError;
      if (!vendorData) throw new Error('Vendor not found');

      // Get products count
      const { count: productsCount } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true })
        .eq('vendor_id', vendorData.id)
        .eq('is_available', true);

      // Get fulfilled orders count
      const { count: ordersCount } = await supabase
        .from('marketplace_orders')
        .select('*', { count: 'exact', head: true })
        .eq('vendor_id', vendorData.id)
        .eq('status', 'delivered');

      const vendorProfile: VendorStorefront = {
        ...vendorData,
        bio: vendorData.description || 'No description provided',
        category: vendorData.business_type || 'General',
        contact_email: vendorData.email || '',
        tier: vendorData.tier === 'tier_1_basic' ? 'basic' : 
              vendorData.tier === 'tier_2_verified' ? 'verified' : 
              vendorData.tier === 'tier_3_trusted' ? 'trusted' : 'basic',
        products_count: productsCount || 0,
        orders_fulfilled: ordersCount || 0,
        joined_date: vendorData.created_at,
        policies: {
          shipping: vendorData.shipping_policy || 'Standard shipping available',
          returns: vendorData.return_policy || '7-day return policy'
        }
      };

      setVendor(vendorProfile);

      // Fetch vendor products
      const { data: productsData, error: productsError } = await supabase
        .from('products')
        .select('*')
        .eq('vendor_id', vendorData.id)
        .eq('is_available', true)
        .order('is_featured', { ascending: false })
        .order('created_at', { ascending: false });

      if (productsError) throw productsError;
      
      const formattedProducts: VendorProduct[] = (productsData || []).map(product => ({
        id: product.id,
        name: product.name,
        description: product.description,
        price: product.price,
        images: product.images || [],
        category: product.brand || 'General',
        is_available: product.is_available,
        stock_quantity: product.stock_quantity,
        is_featured: product.is_featured,
        created_at: product.created_at
      }));
      
      setProducts(formattedProducts);

      // Fetch vendor reviews
      const { data: reviewsData, error: reviewsError } = await supabase
        .from('vendor_reviews')
        .select('*')
        .eq('vendor_id', vendorData.id)
        .eq('is_approved', true)
        .order('created_at', { ascending: false })
        .limit(20);

      if (reviewsError) throw reviewsError;
      
      const formattedReviews: VendorReview[] = (reviewsData || []).map(review => ({
        id: review.id,
        reviewer_name: 'Anonymous User',
        rating: review.rating,
        comment: review.comment || review.review_text || '',
        is_verified: review.is_verified_purchase || false,
        created_at: review.created_at,
        vendor_reply: review.vendor_reply,
        vendor_reply_date: review.vendor_reply_date
      }));

      setReviews(formattedReviews);
      
    } catch (err: any) {
      setError(err.message);
      console.error('Error fetching vendor data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (username) {
      fetchVendorData();
    }
  }, [username]);

  const filterProducts = (category?: string, minPrice?: number, maxPrice?: number) => {
    return products.filter(product => {
      if (category && product.category !== category) return false;
      if (minPrice && product.price < minPrice) return false;
      if (maxPrice && product.price > maxPrice) return false;
      return product.is_available;
    });
  };

  const sortProducts = (products: VendorProduct[], sortBy: string) => {
    switch (sortBy) {
      case 'price_low':
        return [...products].sort((a, b) => a.price - b.price);
      case 'price_high':
        return [...products].sort((a, b) => b.price - a.price);
      case 'newest':
        return [...products].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      case 'featured':
        return [...products].sort((a, b) => (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0));
      default:
        return products;
    }
  };

  return {
    vendor,
    products,
    reviews,
    loading,
    error,
    filterProducts,
    sortProducts,
    refetch: fetchVendorData
  };
};