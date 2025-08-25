import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from './useCustomAuth';
import { toast } from '@/hooks/use-toast';

export interface InspectionFee {
  id: string;
  property_id: string;
  agent_id: string;
  fee_amount: number;
  currency: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface InspectionBooking {
  id: string;
  property_id: string;
  user_id: string;
  agent_id: string;
  inspection_fee_id: string;
  scheduled_date: string;
  scheduled_time: string;
  fee_amount: number;
  payment_status: string;
  payment_reference?: string;
  wallet_transaction_id?: string;
  booking_status: string;
  booking_reference: string;
  payment_method?: string;
  platform_commission_rate: number;
  platform_commission_amount: number;
  agent_amount: number;
  notes?: string;
  created_at: string;
  updated_at: string;
  cancelled_at?: string;
  completed_at?: string;
}

export const useInspections = () => {
  const { user } = useCustomAuth();
  const [inspectionFees, setInspectionFees] = useState<InspectionFee[]>([]);
  const [inspectionBookings, setInspectionBookings] = useState<InspectionBooking[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch inspection fees for agent properties
  const fetchInspectionFees = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('inspection_fees')
        .select('*')
        .eq('agent_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setInspectionFees(data || []);
    } catch (err) {
      console.error('Error fetching inspection fees:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch inspection fees');
    } finally {
      setLoading(false);
    }
  };

  // Fetch inspection bookings
  const fetchInspectionBookings = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('inspection_bookings')
        .select(`
          *,
          properties:properties(title, images, location),
          agent:profiles!inspection_bookings_agent_id_fkey(full_name, phone),
          user:profiles!inspection_bookings_user_id_fkey(full_name, phone)
        `)
        .or(`user_id.eq.${user.id},agent_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setInspectionBookings(data || []);
    } catch (err) {
      console.error('Error fetching inspection bookings:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch inspection bookings');
    } finally {
      setLoading(false);
    }
  };

  // Set inspection fee for a property
  const setPropertyInspectionFee = async (propertyId: string, feeAmount: number) => {
    if (!user) throw new Error('User not authenticated');

    try {
      // Check if fee already exists
      const { data: existingFee } = await supabase
        .from('inspection_fees')
        .select('id')
        .eq('property_id', propertyId)
        .eq('agent_id', user.id)
        .single();

      let result;
      if (existingFee) {
        // Update existing fee
        result = await supabase
          .from('inspection_fees')
          .update({ fee_amount: feeAmount, updated_at: new Date().toISOString() })
          .eq('id', existingFee.id);
      } else {
        // Create new fee
        result = await supabase
          .from('inspection_fees')
          .insert({
            property_id: propertyId,
            agent_id: user.id,
            fee_amount: feeAmount,
            currency: 'NGN'
          });
      }

      if (result.error) throw result.error;

      toast({
        title: "Success",
        description: "Inspection fee updated successfully",
      });

      fetchInspectionFees();
    } catch (err) {
      console.error('Error setting inspection fee:', err);
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : 'Failed to set inspection fee',
        variant: "destructive",
      });
      throw err;
    }
  };

  // Get inspection fee for a property
  const getPropertyInspectionFee = async (propertyId: string) => {
    try {
      const { data, error } = await supabase
        .from('inspection_fees')
        .select('*')
        .eq('property_id', propertyId)
        .eq('is_active', true)
        .single();

      if (error && error.code !== 'PGRST116') throw error; // PGRST116 is "no rows returned"
      return data;
    } catch (err) {
      console.error('Error fetching property inspection fee:', err);
      return null;
    }
  };

  // Create inspection booking with payment
  const createInspectionBooking = async (bookingData: {
    propertyId: string;
    agentId: string;
    scheduledDate: string;
    scheduledTime: string;
    paymentMethod?: 'wallet' | 'paystack';
    notes?: string;
  }) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const { data, error } = await supabase.functions.invoke('inspection-booking', {
        body: {
          action: 'create_payment_session',
          ...bookingData
        }
      });

      if (error) throw error;
      return data;
    } catch (err) {
      console.error('Error creating inspection booking:', err);
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : 'Failed to create inspection booking',
        variant: "destructive",
      });
      throw err;
    }
  };

  // Verify payment and confirm booking
  const verifyPayment = async (sessionId: string, bookingReference: string) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const { data, error } = await supabase.functions.invoke('inspection-booking', {
        body: {
          action: 'verify_payment',
          sessionId,
          bookingReference
        }
      });

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Payment verified and inspection booked successfully",
      });

      fetchInspectionBookings();
      return data;
    } catch (err) {
      console.error('Error verifying payment:', err);
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : 'Failed to verify payment',
        variant: "destructive",
      });
      throw err;
    }
  };

  // Cancel inspection booking
  const cancelBooking = async (bookingId: string) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const { data, error } = await supabase.functions.invoke('inspection-booking', {
        body: {
          action: 'cancel_booking',
          bookingId
        }
      });

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Inspection booking cancelled successfully",
      });

      fetchInspectionBookings();
      return data;
    } catch (err) {
      console.error('Error cancelling booking:', err);
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : 'Failed to cancel booking',
        variant: "destructive",
      });
      throw err;
    }
  };

  // Reschedule inspection booking
  const rescheduleBooking = async (bookingId: string, newDate: string, newTime: string) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const { data, error } = await supabase.functions.invoke('inspection-booking', {
        body: {
          action: 'reschedule_booking',
          bookingId,
          newDate,
          newTime
        }
      });

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Inspection booking rescheduled successfully",
      });

      fetchInspectionBookings();
      return data;
    } catch (err) {
      console.error('Error rescheduling booking:', err);
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : 'Failed to reschedule booking',
        variant: "destructive",
      });
      throw err;
    }
  };

  useEffect(() => {
    if (user) {
      fetchInspectionFees();
      fetchInspectionBookings();
    }
  }, [user]);

  return {
    inspectionFees,
    inspectionBookings,
    loading,
    error,
    setPropertyInspectionFee,
    getPropertyInspectionFee,
    createInspectionBooking,
    verifyPayment,
    cancelBooking,
    rescheduleBooking,
    refetch: () => {
      fetchInspectionFees();
      fetchInspectionBookings();
    }
  };
};