import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface LogisticsBooking {
  id: string;
  service_type: string;
  provider: {
    name: string;
    rating: number;
    phone: string;
    avatar?: string;
  };
  route: {
    from: string;
    to: string;
  };
  scheduled_date: string;
  scheduled_time: string;
  status: 'scheduled' | 'in_transit' | 'completed' | 'cancelled';
  progress: number;
  price: number;
  items: string[];
  estimated_arrival?: string;
  created_at: string;
  updated_at: string;
  user_id: string;
}

interface BookingFilters {
  search: string;
  status: string;
  dateRange: string;
}

export const useLogisticsBookings = () => {
  const [bookings, setBookings] = useState<LogisticsBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<BookingFilters>({
    search: '',
    status: 'all',
    dateRange: 'all'
  });
  const { toast } = useToast();

  // Removed mock data; using live data from Supabase


  const fetchBookings = async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('logistics_bookings')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const mapped: LogisticsBooking[] = (data || []).map((b: any) => ({
        id: b.id,
        service_type: b.service_type || 'delivery',
        provider: {
          name: '',
          rating: 0,
          phone: '',
        },
        route: { from: b.pickup_address, to: b.delivery_address },
        scheduled_date: b.pickup_date,
        scheduled_time: b.pickup_time,
        status: (b.status || 'scheduled'),
        progress: ['delivered','completed'].includes((b.status||'').toLowerCase()) ? 100 : 0,
        price: b.total_amount || 0,
        items: b.items_description ? [b.items_description] : [],
        estimated_arrival: undefined,
        created_at: b.created_at,
        updated_at: b.updated_at,
        user_id: b.customer_id,
      }));

      setBookings(mapped);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast({
        title: "Error",
        description: "Failed to fetch bookings. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const updateBookingStatus = async (bookingId: string, newStatus: LogisticsBooking['status']) => {
    try {
      // In production, update in Supabase:
      // const { error } = await supabase
      //   .from('logistics_bookings')
      //   .update({ status: newStatus, updated_at: new Date().toISOString() })
      //   .eq('id', bookingId);

      setBookings(prev => prev.map(booking => 
        booking.id === bookingId 
          ? { ...booking, status: newStatus, updated_at: new Date().toISOString() }
          : booking
      ));

      toast({
        title: "Success",
        description: `Booking status updated to ${newStatus.replace('_', ' ')}`,
      });
    } catch (error) {
      console.error('Error updating booking:', error);
      toast({
        title: "Error",
        description: "Failed to update booking status.",
        variant: "destructive"
      });
    }
  };

  const cancelBooking = async (bookingId: string, reason: string) => {
    try {
      await updateBookingStatus(bookingId, 'cancelled');
      
      toast({
        title: "Booking Cancelled",
        description: "Your booking has been cancelled successfully.",
      });
    } catch (error) {
      console.error('Error cancelling booking:', error);
      toast({
        title: "Error",
        description: "Failed to cancel booking.",
        variant: "destructive"
      });
    }
  };

  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = booking.id.toLowerCase().includes(filters.search.toLowerCase()) ||
                         booking.service_type.toLowerCase().includes(filters.search.toLowerCase()) ||
                         booking.provider.name.toLowerCase().includes(filters.search.toLowerCase());
    
    const matchesStatus = filters.status === 'all' || booking.status === filters.status;
    
    return matchesSearch && matchesStatus;
  });

  const getBookingStats = () => {
    const total = bookings.length;
    const active = bookings.filter(b => b.status === 'in_transit').length;
    const completed = bookings.filter(b => b.status === 'completed').length;
    const avgRating = bookings.reduce((acc, b) => acc + b.provider.rating, 0) / total || 0;
    
    return {
      total,
      active,
      completed,
      avgRating: avgRating.toFixed(1)
    };
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  return {
    bookings: filteredBookings,
    loading,
    filters,
    setFilters,
    updateBookingStatus,
    cancelBooking,
    refetchBookings: fetchBookings,
    stats: getBookingStats()
  };
};