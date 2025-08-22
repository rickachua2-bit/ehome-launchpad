import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useToast } from './use-toast';

export interface SecurityCategory {
  id: string;
  name: string;
  description: string;
  icon_name: string;
  is_active: boolean;
  created_at: string;
}

export interface SecurityVendor {
  id: string;
  user_id: string;
  company_name: string;
  contact_person: string;
  phone: string;
  email: string;
  address: string;
  business_registration?: string;
  description?: string;
  logo_url?: string;
  rating: number;
  total_reviews: number;
  total_products: number;
  is_verified: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SecurityProduct {
  id: string;
  vendor_id: string;
  category_id: string;
  name: string;
  description?: string;
  price: number;
  discount_price?: number;
  currency: string;
  images: string[];
  specifications: Record<string, any>;
  warranty_period?: string;
  installation_required: boolean;
  installation_fee: number;
  stock_quantity: number;
  min_order_quantity: number;
  rating: number;
  total_reviews: number;
  total_sold: number;
  is_featured: boolean;
  is_available: boolean;
  created_at: string;
  updated_at: string;
  vendor?: SecurityVendor;
  category?: SecurityCategory;
}

export interface SecurityReview {
  id: string;
  user_id: string;
  product_id: string;
  vendor_id: string;
  order_id?: string;
  rating: number;
  quality_rating?: number;
  installation_rating?: number;
  value_rating?: number;
  review_text?: string;
  images: string[];
  is_verified: boolean;
  created_at: string;
}

export const useSecurity = () => {
  const [categories, setCategories] = useState<SecurityCategory[]>([]);
  const [vendors, setVendors] = useState<SecurityVendor[]>([]);
  const [products, setProducts] = useState<SecurityProduct[]>([]);
  const [reviews, setReviews] = useState<SecurityReview[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    fetchCategories();
    fetchVendors();
    fetchProducts();
  }, []);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('security_categories')
        .select('*')
        .eq('is_active', true)
        .order('name');

      if (error) throw error;
      setCategories(data || []);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const fetchVendors = async () => {
    try {
      const { data, error } = await supabase
        .from('security_vendors')
        .select('*')
        .eq('is_verified', true)
        .eq('is_active', true)
        .order('rating', { ascending: false });

      if (error) throw error;
      setVendors(data || []);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const fetchProducts = async (categoryId?: string) => {
    try {
      setLoading(true);
      let query = supabase
        .from('security_products')
        .select(`
          *,
          vendor:security_vendors(*),
          category:security_categories(*)
        `)
        .eq('is_available', true);

      if (categoryId) {
        query = query.eq('category_id', categoryId);
      }

      const { data, error } = await query
        .order('is_featured', { ascending: false })
        .order('rating', { ascending: false });

      if (error) throw error;
      setProducts(data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchProductReviews = async (productId: string) => {
    try {
      const { data, error } = await supabase
        .from('security_reviews')
        .select('*')
        .eq('product_id', productId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setReviews(data || []);
      return data || [];
    } catch (err: any) {
      setError(err.message);
      return [];
    }
  };

  const createSecurityOrder = async (productId: string, quantity: number) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to place an order.",
        variant: "destructive",
      });
      return null;
    }

    try {
      setLoading(true);
      
      // Get product details
      const { data: product, error: productError } = await supabase
        .from('security_products')
        .select('*')
        .eq('id', productId)
        .single();

      if (productError) throw productError;

      const totalAmount = product.price * quantity;
      const installationFee = product.installation_required ? product.installation_fee : 0;
      const finalAmount = totalAmount + installationFee;

      // Create order
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          total_amount: totalAmount,
          delivery_fee: installationFee,
          final_amount: finalAmount,
          delivery_address: {},
          order_status: 'pending',
          payment_status: 'pending'
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // Create order item
      const { error: itemError } = await supabase
        .from('order_items')
        .insert({
          order_id: order.id,
          product_id: productId,
          vendor_id: product.vendor_id,
          quantity: quantity,
          unit_price: product.price,
          total_price: totalAmount,
          product_snapshot: product
        });

      if (itemError) throw itemError;

      toast({
        title: "Order Created",
        description: "Your security product order has been created successfully.",
      });

      return order;
    } catch (err: any) {
      setError(err.message);
      toast({
        title: "Order Failed",
        description: err.message,
        variant: "destructive",
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  const submitProductReview = async (
    productId: string,
    vendorId: string,
    rating: number,
    reviewData: {
      quality_rating?: number;
      installation_rating?: number;
      value_rating?: number;
      review_text?: string;
      images?: string[];
      order_id?: string;
    }
  ) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to submit a review.",
        variant: "destructive",
      });
      return false;
    }

    try {
      const { error } = await supabase
        .from('security_reviews')
        .insert({
          user_id: user.id,
          product_id: productId,
          vendor_id: vendorId,
          rating: rating,
          ...reviewData,
          images: reviewData.images || []
        });

      if (error) throw error;

      toast({
        title: "Review Submitted",
        description: "Thank you for your review!",
      });

      // Refresh reviews
      fetchProductReviews(productId);
      return true;
    } catch (err: any) {
      setError(err.message);
      toast({
        title: "Review Failed",
        description: err.message,
        variant: "destructive",
      });
      return false;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount);
  };

  return {
    categories,
    vendors,
    products,
    reviews,
    loading,
    error,
    fetchProducts,
    fetchProductReviews,
    createSecurityOrder,
    submitProductReview,
    formatCurrency,
    refreshData: () => {
      fetchCategories();
      fetchVendors();
      fetchProducts();
    }
  };
};