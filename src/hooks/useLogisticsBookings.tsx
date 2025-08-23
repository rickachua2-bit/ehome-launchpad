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

  // Mock data for demonstration - in production this would come from Supabase
  const mockBookings: LogisticsBooking[] = [
    {
      id: 'LOG-2024-001',
      service_type: 'Residential Moving',
      provider: {
        name: 'SwiftMove Nigeria',
        rating: 4.9,
        phone: '+234 801 234 5678',
        avatar: '/api/placeholder/40/40'
      },
      route: {
        from: 'Victoria Island, Lagos',
        to: 'Lekki Phase 1, Lagos'
      },
      scheduled_date: '2024-01-15',
      scheduled_time: '09:00',
      status: 'in_transit',
      progress: 75,
      price: 45000,
      items: ['3-Bedroom Apartment', 'Furniture', 'Electronics'],
      estimated_arrival: '2:30 PM Today',
      created_at: '2024-01-10T10:00:00Z',
      updated_at: '2024-01-15T14:30:00Z',
      user_id: 'user-1'
    },
    {
      id: 'LOG-2024-002',
      service_type: 'Office Relocation',
      provider: {
        name: 'Elite Logistics',
        rating: 4.7,
        phone: '+234 802 345 6789',
        avatar: '/api/placeholder/40/40'
      },
      route: {
        from: 'Ikeja GRA, Lagos',
        to: 'Abuja CBD, FCT'
      },
      scheduled_date: '2024-01-18',
      scheduled_time: '07:00',
      status: 'scheduled',
      progress: 0,
      price: 120000,
      items: ['Office Equipment', 'Documents', 'IT Infrastructure'],
      estimated_arrival: 'Jan 19, 5:00 PM',
      created_at: '2024-01-12T09:00:00Z',
      updated_at: '2024-01-12T09:00:00Z',
      user_id: 'user-1'
    },
    {
      id: 'LOG-2024-003',
      service_type: 'Same Day Delivery',
      provider: {
        name: 'Lagos Express',
        rating: 4.8,
        phone: '+234 803 456 7890',
        avatar: '/api/placeholder/40/40'
      },
      route: {
        from: 'Surulere, Lagos',
        to: 'Ajah, Lagos'
      },
      scheduled_date: '2024-01-12',
      scheduled_time: '11:00',
      status: 'completed',
      progress: 100,
      price: 8500,
      items: ['Documents Package'],
      estimated_arrival: 'Delivered',
      created_at: '2024-01-12T08:00:00Z',
      updated_at: '2024-01-12T15:30:00Z',
      user_id: 'user-1'
    }
  ];

  const fetchBookings = async () => {
    try {
      setLoading(true);
      
      // For now, use mock data. In production, replace with:
      // const { data, error } = await supabase
      //   .from('logistics_bookings')
      //   .select('*')
      //   .order('created_at', { ascending: false });
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setBookings(mockBookings);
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