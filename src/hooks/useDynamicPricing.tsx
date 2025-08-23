import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";

export interface PeakSeason {
  id?: string;
  season_name: string;
  start_date: string;
  end_date: string;
  daily_rate: number;
  is_active?: boolean;
}

export interface PricingBreakdown {
  date: string;
  rate: number;
  type: 'weekday' | 'weekend' | 'peak';
}

export interface DynamicPricingResult {
  total_nights: number;
  weekday_nights: number;
  weekend_nights: number;
  peak_nights: number;
  weekday_rate_total: number;
  weekend_rate_total: number;
  peak_rate_total: number;
  rent_amount: number;
  total_amount: number;
  pricing_breakdown: PricingBreakdown[];
}

export const useDynamicPricing = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const { toast } = useToast();

  const calculateDynamicPricing = async (
    propertyId: string,
    checkInDate: string,
    checkOutDate: string,
    baseDailyRate: number,
    weekdayRate?: number,
    weekendRate?: number,
    cautionFee: number = 0,
    inspectionFee: number = 0
  ): Promise<DynamicPricingResult | null> => {
    try {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .rpc('calculate_dynamic_service_apartment_totals', {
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
          pricing_breakdown: Array.isArray(result.pricing_breakdown) 
            ? result.pricing_breakdown 
            : JSON.parse(result.pricing_breakdown as string)
        };
      }
      return null;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to calculate pricing';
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

  const managePeakSeasons = {
    async create(propertyId: string, peakSeason: Omit<PeakSeason, 'id'>) {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('service_apartment_peak_seasons')
          .insert({
            property_id: propertyId,
            ...peakSeason
          })
          .select()
          .single();

        if (error) throw error;

        toast({
          title: "Success",
          description: "Peak season created successfully",
        });

        return data;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to create peak season';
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
    },

    async fetch(propertyId: string) {
      try {
        const { data, error } = await supabase
          .from('service_apartment_peak_seasons')
          .select('*')
          .eq('property_id', propertyId)
          .eq('is_active', true)
          .order('start_date');

        if (error) throw error;
        return data || [];
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch peak seasons';
        setError(errorMessage);
        return [];
      }
    },

    async update(id: string, updates: Partial<PeakSeason>) {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('service_apartment_peak_seasons')
          .update(updates)
          .eq('id', id)
          .select()
          .single();

        if (error) throw error;

        toast({
          title: "Success",
          description: "Peak season updated successfully",
        });

        return data;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to update peak season';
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
    },

    async delete(id: string) {
      try {
        setLoading(true);
        const { error } = await supabase
          .from('service_apartment_peak_seasons')
          .update({ is_active: false })
          .eq('id', id);

        if (error) throw error;

        toast({
          title: "Success",
          description: "Peak season deleted successfully",
        });

        return true;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to delete peak season';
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
    }
  };

  const updatePropertyPricing = async (
    propertyId: string,
    pricing: {
      weekday_rate?: number;
      weekend_rate?: number;
    }
  ) => {
    try {
      setLoading(true);
      const { error } = await supabase
        .from('properties')
        .update(pricing)
        .eq('id', propertyId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Pricing updated successfully",
      });

      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update pricing';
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

  return {
    loading,
    error,
    calculateDynamicPricing,
    managePeakSeasons,
    updatePropertyPricing,
  };
};