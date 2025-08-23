import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface Promotion {
  id?: string;
  property_id?: string;
  promotion_name: string;
  promotion_type: 'percentage' | 'fixed_amount' | 'length_of_stay' | 'early_bird' | 'last_minute';
  percentage_off?: number;
  fixed_amount_off?: number;
  min_nights_required?: number;
  free_nights_offered?: number;
  advance_booking_days?: number;
  last_minute_hours?: number;
  valid_from?: string;
  valid_until?: string;
  max_usage_limit?: number;
  current_usage_count?: number;
  min_booking_amount?: number;
  is_active?: boolean;
  description?: string;
  terms_conditions?: string;
  created_at?: string;
  updated_at?: string;
}

export interface AppliedDiscount {
  id: string;
  name: string;
  type: string;
  discount_amount: number;
  description?: string;
}

export const usePromotions = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const { toast } = useToast();

  const createPromotion = async (
    propertyId: string, 
    promotion: Omit<Promotion, 'id' | 'property_id' | 'created_at' | 'updated_at'>
  ) => {
    try {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from('service_apartment_promotions')
        .insert({
          property_id: propertyId,
          ...promotion
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Success",
        description: "Promotion created successfully",
      });

      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create promotion';
      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  const updatePromotion = async (id: string, updates: Partial<Promotion>) => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('service_apartment_promotions')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Success",
        description: "Promotion updated successfully",
      });

      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update promotion';
      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  const deletePromotion = async (id: string) => {
    try {
      setLoading(true);
      const { error } = await supabase
        .from('service_apartment_promotions')
        .update({ is_active: false })
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Promotion deleted successfully",
      });

      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete promotion';
      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const fetchPromotions = async (propertyId: string, activeOnly: boolean = false) => {
    try {
      let query = supabase
        .from('service_apartment_promotions')
        .select('*')
        .eq('property_id', propertyId);

      if (activeOnly) {
        query = query.eq('is_active', true);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch promotions';
      setError(errorMessage);
      return [];
    }
  };

  const calculateDiscountedPrice = async (
    propertyId: string,
    checkInDate: string,
    checkOutDate: string,
    baseDailyRate: number,
    weekdayRate?: number,
    weekendRate?: number,
    cautionFee: number = 0,
    inspectionFee: number = 0
  ) => {
    try {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .rpc('calculate_dynamic_service_apartment_totals_with_discounts', {
          property_id_param: propertyId,
          check_in_date_param: checkInDate,
          check_out_date_param: checkOutDate,
          base_daily_rate_param: baseDailyRate,
          weekday_rate_param: weekdayRate,
          weekend_rate_param: weekendRate,
          caution_fee_param: cautionFee,
          inspection_fee_param: inspectionFee
        });

      if (error) throw error;

      const result = data?.[0];
      if (result) {
        return {
          ...result,
          applicable_promotions: Array.isArray(result.applicable_promotions) 
            ? result.applicable_promotions 
            : JSON.parse(result.applicable_promotions as string || '[]'),
          pricing_breakdown: Array.isArray(result.pricing_breakdown) 
            ? result.pricing_breakdown 
            : JSON.parse(result.pricing_breakdown as string || '[]')
        };
      }
      return null;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to calculate discounted price';
      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  const getActivePromotionsByProperty = async (propertyId: string) => {
    try {
      const { data, error } = await supabase
        .from('service_apartment_promotions')
        .select('*')
        .eq('property_id', propertyId)
        .eq('is_active', true)
        .gte('valid_until', new Date().toISOString().split('T')[0])
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch active promotions';
      setError(errorMessage);
      return [];
    }
  };

  const incrementPromotionUsage = async (promotionId: string) => {
    try {
      // Get current count and increment
      const { data: currentPromo, error: fetchError } = await supabase
        .from('service_apartment_promotions')
        .select('current_usage_count')
        .eq('id', promotionId)
        .single();

      if (fetchError) throw fetchError;

      const newCount = (currentPromo?.current_usage_count || 0) + 1;
      
      const { error } = await supabase
        .from('service_apartment_promotions')
        .update({ current_usage_count: newCount })
        .eq('id', promotionId);

      if (error) throw error;
      return true;
    } catch (err) {
      console.error('Failed to increment promotion usage:', err);
      return false;
    }
  };

  return {
    loading,
    error,
    createPromotion,
    updatePromotion,
    deletePromotion,
    fetchPromotions,
    calculateDiscountedPrice,
    getActivePromotionsByProperty,
    incrementPromotionUsage,
    clearError: () => setError("")
  };
};