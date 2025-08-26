
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from './useCustomAuth';
import { useToast } from './use-toast';

export interface VendorData {
  id: string;
  user_id: string;
  business_name: string;
  tier: 'tier_1_basic' | 'tier_2_verified' | 'tier_3_trusted';
  business_type: string;
  contact_person: string;
  email: string;
  phone?: string;
  address?: string;
  website?: string;
  description?: string;
  logo_url?: string;
  is_verified: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface VendorProduct {
  id: string;
  vendor_id: string;
  name: string;
  description?: string;
  price: number;
  discount_price?: number;
  currency: string;
  images: string[];
  category: string;
  stock_quantity: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export const useVendor = () => {
  const [vendorData, setVendorData] = useState<VendorData | null>(null);
  const [products, setProducts] = useState<VendorProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { user } = useCustomAuth();
  const { toast } = useToast();

  const fetchVendorData = async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      
      const { data: vendor, error: vendorError } = await supabase
        .from('vendors')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (vendorError) {
        // If no vendor record exists, we'll create one
        if (vendorError.code === 'PGRST116') {
          console.log('No vendor record found for user');
          setVendorData(null);
        } else {
          console.error('Error fetching vendor data:', vendorError);
          setError('Failed to fetch vendor data');
        }
      } else {
        setVendorData(vendor);
      }
    } catch (error) {
      console.error('Error in fetchVendorData:', error);
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const createVendorProfile = async (vendorInfo: Partial<VendorData>) => {
    if (!user?.id) {
      toast({
        title: "Authentication Required",
        description: "Please log in to create a vendor profile.",
        variant: "destructive",
      });
      return false;
    }

    try {
      const { data, error } = await supabase
        .from('vendors')
        .insert({
          user_id: user.id,
          business_name: vendorInfo.business_name || user.name || 'My Business',
          tier: 'tier_1_basic' as const,
          business_type: vendorInfo.business_type || 'individual',
          contact_person: user.name || '',
          email: user.email || '',
          phone: vendorInfo.phone,
          address: vendorInfo.address,
          description: vendorInfo.description,
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating vendor profile:', error);
        toast({
          title: "Error",
          description: "Failed to create vendor profile. Please try again.",
          variant: "destructive",
        });
        return false;
      }

      setVendorData(data);
      toast({
        title: "Success",
        description: "Vendor profile created successfully!",
      });
      return true;
    } catch (error) {
      console.error('Error in createVendorProfile:', error);
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive",
      });
      return false;
    }
  };

  const updateVendorProfile = async (updates: Partial<VendorData>) => {
    if (!user?.id || !vendorData?.id) {
      toast({
        title: "Error",
        description: "No vendor profile found to update.",
        variant: "destructive",
      });
      return false;
    }

    try {
      const { data, error } = await supabase
        .from('vendors')
        .update(updates)
        .eq('id', vendorData.id)
        .select()
        .single();

      if (error) {
        console.error('Error updating vendor profile:', error);
        toast({
          title: "Error",
          description: "Failed to update vendor profile.",
          variant: "destructive",
        });
        return false;
      }

      setVendorData(data);
      toast({
        title: "Success",
        description: "Vendor profile updated successfully!",
      });
      return true;
    } catch (error) {
      console.error('Error in updateVendorProfile:', error);
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive",
      });
      return false;
    }
  };

  const fetchProducts = async () => {
    if (!vendorData?.id) return;

    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('vendor_id', vendorData.id);

      if (error) {
        console.error('Error fetching products:', error);
        return;
      }

      // Map database products to VendorProduct interface using only known fields
      const mappedProducts: VendorProduct[] = (data || []).map(product => ({
        id: product.id,
        vendor_id: product.vendor_id,
        name: product.name,
        description: product.description,
        price: product.price,
        discount_price: product.discount_price,
        currency: 'NGN', // default since 'currency' isn't in the typed schema
        images: product.images || [],
        category: (product as any).category ?? product.category_id ?? 'general', // prefer typed category_id if present
        stock_quantity: (product as any).stock_quantity ?? 0,
        is_active: true, // default to true since 'is_active' isn't in the typed schema
        created_at: product.created_at,
        updated_at: product.updated_at,
      }));

      setProducts(mappedProducts);
    } catch (error) {
      console.error('Error in fetchProducts:', error);
    }
  };

  useEffect(() => {
    fetchVendorData();
  }, [user]);

  useEffect(() => {
    if (vendorData) {
      fetchProducts();
    }
  }, [vendorData]);

  return {
    vendorData,
    products,
    loading,
    error,
    createVendorProfile,
    updateVendorProfile,
    refreshData: () => {
      fetchVendorData();
      if (vendorData) {
        fetchProducts();
      }
    }
  };
};
