import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

// Types
export interface Product {
  id: string;
  vendor_id: string;
  category_id: string;
  name: string;
  description?: string;
  price: number;
  discount_price?: number;
  images: string[];
  specifications: Record<string, any>;
  stock_quantity: number;
  min_order_quantity: number;
  weight_kg?: number;
  dimensions_cm?: string;
  color_options: string[];
  material?: string;
  brand?: string;
  warranty_period?: string;
  is_available: boolean;
  is_featured: boolean;
  rating: number;
  total_reviews: number;
  total_sold: number;
  created_at: string;
  updated_at: string;
  vendor?: {
    business_name: string;
    rating: number;
  };
  category?: {
    name: string;
  };
}

export interface Service {
  id: string;
  vendor_id: string;
  category_id: string;
  name: string;
  description?: string;
  base_price: number;
  hourly_rate?: number;
  daily_rate?: number;
  service_areas: string[];
  duration_hours?: number;
  images: string[];
  qualifications: string[];
  experience_years?: number;
  is_available: boolean;
  rating: number;
  total_reviews: number;
  total_bookings: number;
  created_at: string;
  updated_at: string;
  vendor?: {
    business_name: string;
    rating: number;
    phone: string;
    email: string;
  };
  category?: {
    name: string;
    hourly_rate_range?: string;
  };
}

export interface ProductCategory {
  id: string;
  name: string;
  description?: string;
  image_url?: string;
  is_active: boolean;
}

export interface ServiceCategory {
  id: string;
  name: string;
  description?: string;
  image_url?: string;
  hourly_rate_range?: string;
  is_active: boolean;
}

export interface CartItem {
  id: string;
  user_id: string;
  product_id: string;
  quantity: number;
  selected_color?: string;
  special_instructions?: string;
  product?: Product;
}

export const useHomeServices = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [productCategories, setProductCategories] = useState<ProductCategory[]>([]);
  const [serviceCategories, setServiceCategories] = useState<ServiceCategory[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  // Fetch Products
  const fetchProducts = async (categoryId?: string, searchTerm?: string) => {
    try {
      setLoading(true);
      setError(null);

      let query = (supabase
        .from('products') as any)
        .select('*')
        .eq('is_available', true)
        .eq('admin_approved', true)
        .order('created_at', { ascending: false });

      if (categoryId) {
        query = query.eq('category_id', categoryId);
      }

      if (searchTerm) {
        query = query.ilike('name', `%${searchTerm}%`);
      }

      const { data, error } = await query;

      if (error) throw error;
      setProducts(data?.map(item => ({
        ...item,
        specifications: item.specifications as Record<string, any>
      })) || []);
    } catch (error: any) {
      console.error('Error fetching products:', error);
      setError(error.message);
      toast({
        title: "Error",
        description: "Failed to fetch products",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Fetch Services
  const fetchServices = async (categoryId?: string, location?: string) => {
    try {
      setLoading(true);
      setError(null);

      let query = supabase
        .from('services')
        .select('*')
        .eq('is_available', true)
        .order('rating', { ascending: false });

      if (categoryId) {
        query = query.eq('category_id', categoryId);
      }

      if (location) {
        query = query.contains('service_areas', [location]);
      }

      const { data, error } = await query;

      if (error) throw error;
      setServices(data || []);
    } catch (error: any) {
      console.error('Error fetching services:', error);
      setError(error.message);
      toast({
        title: "Error",
        description: "Failed to fetch services",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Fetch Categories
  const fetchProductCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('product_categories')
        .select('*')
        .eq('is_active', true)
        .order('name');

      if (error) throw error;
      setProductCategories(data || []);
    } catch (error: any) {
      console.error('Error fetching product categories:', error);
    }
  };

  const fetchServiceCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('service_categories')
        .select('*')
        .eq('is_active', true)
        .order('name');

      if (error) throw error;
      setServiceCategories(data || []);
    } catch (error: any) {
      console.error('Error fetching service categories:', error);
    }
  };

  // Cart Operations
  const fetchCartItems = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('cart_items')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCartItems(data || []);
    } catch (error: any) {
      console.error('Error fetching cart items:', error);
    }
  };

  const addToCart = async (productId: string, quantity: number = 1, selectedColor?: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: "Authentication Required",
          description: "Please log in to add items to cart",
          variant: "destructive"
        });
        return false;
      }

      const { error } = await supabase
        .from('cart_items')
        .upsert({
          user_id: user.id,
          product_id: productId,
          quantity,
          selected_color: selectedColor
        }, {
          onConflict: 'user_id,product_id,selected_color'
        });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Item added to cart"
      });

      await fetchCartItems();
      return true;
    } catch (error: any) {
      console.error('Error adding to cart:', error);
      toast({
        title: "Error",
        description: "Failed to add item to cart",
        variant: "destructive"
      });
      return false;
    }
  };

  const updateCartItemQuantity = async (cartItemId: string, quantity: number) => {
    try {
      if (quantity <= 0) {
        return await removeFromCart(cartItemId);
      }

      const { error } = await supabase
        .from('cart_items')
        .update({ quantity })
        .eq('id', cartItemId);

      if (error) throw error;

      await fetchCartItems();
      return true;
    } catch (error: any) {
      console.error('Error updating cart item:', error);
      toast({
        title: "Error",
        description: "Failed to update cart item",
        variant: "destructive"
      });
      return false;
    }
  };

  const removeFromCart = async (cartItemId: string) => {
    try {
      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('id', cartItemId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Item removed from cart"
      });

      await fetchCartItems();
      return true;
    } catch (error: any) {
      console.error('Error removing from cart:', error);
      toast({
        title: "Error",
        description: "Failed to remove item from cart",
        variant: "destructive"
      });
      return false;
    }
  };

  const clearCart = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return false;

      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('user_id', user.id);

      if (error) throw error;

      setCartItems([]);
      return true;
    } catch (error: any) {
      console.error('Error clearing cart:', error);
      return false;
    }
  };

  // Utility Functions
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => {
      const price = item.product?.discount_price || item.product?.price || 0;
      return total + (price * item.quantity);
    }, 0);
  };

  const getCartItemCount = () => {
    return cartItems.reduce((count, item) => count + item.quantity, 0);
  };

  // Auto-fetch on mount
  useEffect(() => {
    fetchProductCategories();
    fetchServiceCategories();
    fetchCartItems();
  }, []);

  return {
    // Data
    products,
    services,
    productCategories,
    serviceCategories,
    cartItems,
    loading,
    error,

    // Product Functions
    fetchProducts,
    fetchServices,
    fetchProductCategories,
    fetchServiceCategories,

    // Cart Functions
    fetchCartItems,
    addToCart,
    updateCartItemQuantity,
    removeFromCart,
    clearCart,

    // Utility Functions
    formatCurrency,
    getCartTotal,
    getCartItemCount,

    // Refetch Function
    refetch: () => {
      fetchProducts();
      fetchServices();
      fetchCartItems();
    }
  };
};