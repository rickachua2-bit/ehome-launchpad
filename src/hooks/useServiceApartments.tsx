import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';

export interface ServiceApartmentBooking {
  id: string;
  property_id: string;
  user_id: string;
  agent_id: string;
  booking_reference: string;
  check_in_date: string;
  check_out_date: string;
  duration_days: number;
  duration_type: 'daily' | 'weekly' | 'monthly';
  daily_rate: number;
  weekly_rate?: number;
  monthly_rate?: number;
  rent_amount: number;
  caution_fee: number;
  inspection_fee: number;
  total_amount: number;
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  payment_method?: string;
  payment_reference?: string;
  escrow_transaction_id?: string;
  caution_fee_escrow_id?: string;
  booking_status: 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled' | 'completed';
  caution_fee_status: 'held' | 'refunded' | 'forfeited' | 'partial_refund';
  damage_reported: boolean;
  damage_description?: string;
  damage_evidence_urls?: string[];
  caution_refund_amount: number;
  admin_notes?: string;
  created_at: string;
  updated_at: string;
  // Relations
  properties?: {
    title: string;
    location: string;
    images: string[];
  };
}

export interface CreateServiceApartmentBookingParams {
  property_id: string;
  agent_id: string;
  check_in_date: string;
  check_out_date: string;
  duration_days: number;
  daily_rate: number;
  weekly_rate?: number;
  monthly_rate?: number;
  caution_fee: number;
  inspection_fee: number;
  payment_method: 'wallet' | 'paystack';
}

export const useServiceApartments = () => {
  const [bookings, setBookings] = useState<ServiceApartmentBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const loadBookings = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      const { data, error } = await supabase
        .from('service_apartment_bookings')
        .select(`
          *,
          properties (
            title,
            location,
            images
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Transform the data to ensure proper typing
      const transformedData = (data || []).map(booking => ({
        ...booking,
        duration_type: booking.duration_type as 'daily' | 'weekly' | 'monthly'
      })) as ServiceApartmentBooking[];

      setBookings(transformedData);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      console.error('Error loading service apartment bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  const createBooking = async (params: CreateServiceApartmentBookingParams) => {
    try {
      setLoading(true);
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      // Calculate totals using database function
      const { data: calculationData, error: calcError } = await supabase
        .rpc('calculate_service_apartment_totals', {
          daily_rate_param: params.daily_rate,
          weekly_rate_param: params.weekly_rate || 0,
          monthly_rate_param: params.monthly_rate || 0,
          duration_days_param: params.duration_days,
          caution_fee_param: params.caution_fee,
          inspection_fee_param: params.inspection_fee
        });

      if (calcError) throw calcError;

      const calculation = calculationData[0];

      const bookingData = {
        property_id: params.property_id,
        user_id: user.id,
        agent_id: params.agent_id,
        check_in_date: params.check_in_date,
        check_out_date: params.check_out_date,
        duration_days: params.duration_days,
        duration_type: calculation.duration_type,
        daily_rate: params.daily_rate,
        weekly_rate: params.weekly_rate,
        monthly_rate: params.monthly_rate,
        rent_amount: calculation.rent_amount,
        caution_fee: params.caution_fee,
        inspection_fee: params.inspection_fee,
        total_amount: calculation.total_amount,
        payment_method: params.payment_method,
        payment_status: 'pending',
        booking_status: 'confirmed',
        caution_fee_status: 'held'
      };

      const { data, error } = await supabase
        .from('service_apartment_bookings')
        .insert([bookingData])
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Booking Created",
        description: `Service apartment booked successfully! Reference: ${data.booking_reference}`,
      });

      await loadBookings();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create booking';
      setError(errorMessage);
      toast({
        title: "Booking Failed",
        description: errorMessage,
        variant: "destructive",
      });
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateBookingStatus = async (bookingId: string, status: ServiceApartmentBooking['booking_status']) => {
    try {
      setError(null);

      const { error } = await supabase
        .from('service_apartment_bookings')
        .update({ 
          booking_status: status,
          updated_at: new Date().toISOString()
        })
        .eq('id', bookingId);

      if (error) throw error;

      toast({
        title: "Status Updated",
        description: `Booking status updated to ${status}`,
      });

      await loadBookings();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update booking status';
      setError(errorMessage);
      toast({
        title: "Update Failed",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const reportDamage = async (bookingId: string, description: string, evidenceUrls: string[] = []) => {
    try {
      setError(null);

      const { error } = await supabase
        .from('service_apartment_bookings')
        .update({ 
          damage_reported: true,
          damage_description: description,
          damage_evidence_urls: evidenceUrls,
          caution_fee_status: 'forfeited',
          updated_at: new Date().toISOString()
        })
        .eq('id', bookingId);

      if (error) throw error;

      toast({
        title: "Damage Reported",
        description: "Damage report submitted successfully",
      });

      await loadBookings();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to report damage';
      setError(errorMessage);
      toast({
        title: "Report Failed",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const processCautionRefund = async (bookingId: string, refundAmount: number, adminNotes?: string) => {
    try {
      setError(null);

      const refundStatus = refundAmount > 0 ? 'partial_refund' : 'refunded';

      const { error } = await supabase
        .from('service_apartment_bookings')
        .update({ 
          caution_fee_status: refundStatus,
          caution_refund_amount: refundAmount,
          admin_notes: adminNotes,
          updated_at: new Date().toISOString()
        })
        .eq('id', bookingId);

      if (error) throw error;

      toast({
        title: "Refund Processed",
        description: `Caution fee refund of ₦${refundAmount.toLocaleString()} processed`,
      });

      await loadBookings();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to process refund';
      setError(errorMessage);
      toast({
        title: "Refund Failed",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const getBookingsByStatus = (status: ServiceApartmentBooking['booking_status']) => {
    return bookings.filter(booking => booking.booking_status === status);
  };

  const getBookingsByProperty = (propertyId: string) => {
    return bookings.filter(booking => booking.property_id === propertyId);
  };

  const clearError = () => {
    setError(null);
  };

  useEffect(() => {
    loadBookings();
  }, []);

  return {
    bookings,
    loading,
    error,
    createBooking,
    updateBookingStatus,
    reportDamage,
    processCautionRefund,
    getBookingsByStatus,
    getBookingsByProperty,
    refreshBookings: loadBookings,
    clearError
  };
};