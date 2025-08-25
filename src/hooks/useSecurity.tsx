import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from './useCustomAuth';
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

  const { user } = useCustomAuth();
  const { toast } = useToast();

  // Mock data until database types are updated
  useEffect(() => {
    setCategories([
      { id: '1', name: 'CCTV Systems', description: 'Surveillance cameras', icon_name: 'Camera', is_active: true, created_at: new Date().toISOString() },
      { id: '2', name: 'Smart Locks', description: 'Digital locks', icon_name: 'Lock', is_active: true, created_at: new Date().toISOString() },
      { id: '3', name: 'Alarm Systems', description: 'Security alarms', icon_name: 'ShieldAlert', is_active: true, created_at: new Date().toISOString() },
      { id: '4', name: 'Motion Detectors', description: 'Motion sensors', icon_name: 'Radar', is_active: true, created_at: new Date().toISOString() }
    ]);
  }, []);

  const fetchProducts = async (categoryId?: string) => {
    setLoading(true);
    // Mock products data
    setProducts([
      {
        id: '1',
        vendor_id: '1',
        category_id: '1',
        name: 'HD Security Camera',
        description: 'High-definition security camera with night vision',
        price: 25000,
        currency: 'NGN',
        images: [],
        specifications: {},
        installation_required: true,
        installation_fee: 5000,
        stock_quantity: 10,
        min_order_quantity: 1,
        rating: 4.5,
        total_reviews: 25,
        total_sold: 100,
        is_featured: true,
        is_available: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ]);
    setLoading(false);
  };

  const fetchProductReviews = async (productId: string) => {
    return [];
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

    toast({
      title: "Order Created",
      description: "Your security product order will be available once the system is fully integrated.",
    });
    return null;
  };

  const submitProductReview = async (
    productId: string,
    vendorId: string,
    rating: number,
    reviewData: any
  ) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to submit a review.",
        variant: "destructive",
      });
      return false;
    }

    toast({
      title: "Review Submitted",
      description: "Thank you for your review!",
    });
    return true;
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
      // Mock refresh
    }
  };
};