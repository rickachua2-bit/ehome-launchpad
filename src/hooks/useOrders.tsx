import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface Order {
  id: string;
  user_id: string;
  order_number: string;
  total_amount: number;
  discount_amount: number;
  delivery_fee: number;
  tax_amount: number;
  final_amount: number;
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  payment_method?: string;
  payment_reference?: string;
  order_status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  delivery_address: {
    street: string;
    city: string;
    state: string;
    postal_code: string;
    phone: string;
    recipient_name: string;
  };
  delivery_date?: string;
  delivery_time_slot?: string;
  special_instructions?: string;
  tracking_number?: string;
  logistics_booking_id?: string;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  vendor_id: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  selected_color?: string;
  product_snapshot?: any;
  created_at: string;
  product?: {
    name: string;
    images: string[];
  };
  vendor?: {
    business_name: string;
  };
}

export interface ServiceBooking {
  id: string;
  user_id: string;
  service_id: string;
  vendor_id: string;
  booking_reference: string;
  service_date: string;
  service_time: string;
  duration_hours: number;
  total_amount: number;
  deposit_amount: number;
  payment_status: 'pending' | 'deposit_paid' | 'fully_paid' | 'refunded';
  payment_method?: string;
  payment_reference?: string;
  booking_status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
  service_address: {
    street: string;
    city: string;
    state: string;
    phone: string;
    contact_name: string;
  };
  special_requirements?: string;
  customer_phone: string;
  vendor_notes?: string;
  started_at?: string;
  completed_at?: string;
  created_at: string;
  updated_at: string;
  service?: {
    name: string;
    images: string[];
  };
  vendor?: {
    business_name: string;
    phone: string;
    email: string;
  };
}

export const useOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [serviceBookings, setServiceBookings] = useState<ServiceBooking[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  // Fetch Orders
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data?.map(item => ({
        ...item,
        delivery_address: item.delivery_address as any,
        payment_status: item.payment_status as Order['payment_status'],
        order_status: item.order_status as Order['order_status']
      })) || []);
    } catch (error: any) {
      console.error('Error fetching orders:', error);
      setError(error.message);
      toast({
        title: "Error",
        description: "Failed to fetch orders",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Fetch Service Bookings
  const fetchServiceBookings = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('service_bookings')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setServiceBookings(data?.map(item => ({
        ...item,
        service_address: item.service_address as any,
        payment_status: item.payment_status as ServiceBooking['payment_status'],
        booking_status: item.booking_status as ServiceBooking['booking_status']
      })) || []);
    } catch (error: any) {
      console.error('Error fetching service bookings:', error);
      setError(error.message);
      toast({
        title: "Error",
        description: "Failed to fetch service bookings",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Create Order
  const createOrder = async (orderData: {
    items: Array<{
      product_id: string;
      vendor_id: string;
      quantity: number;
      unit_price: number;
      selected_color?: string;
    }>;
    delivery_address: Order['delivery_address'];
    delivery_date?: string;
    delivery_time_slot?: string;
    special_instructions?: string;
    payment_method: string;
  }) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: "Authentication Required",
          description: "Please log in to place an order",
          variant: "destructive"
        });
        return null;
      }

      // Calculate totals
      const totalAmount = orderData.items.reduce((sum, item) => 
        sum + (item.unit_price * item.quantity), 0
      );
      const deliveryFee = 2000; // Fixed delivery fee
      const taxAmount = totalAmount * 0.075; // 7.5% VAT
      const finalAmount = totalAmount + deliveryFee + taxAmount;

      // Create order
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          order_number: '', // Will be auto-generated by trigger
          total_amount: totalAmount,
          delivery_fee: deliveryFee,
          tax_amount: taxAmount,
          final_amount: finalAmount,
          payment_status: 'pending',
          payment_method: orderData.payment_method,
          order_status: 'pending',
          delivery_address: orderData.delivery_address,
          delivery_date: orderData.delivery_date,
          delivery_time_slot: orderData.delivery_time_slot,
          special_instructions: orderData.special_instructions
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // Create order items
      const orderItems = orderData.items.map(item => ({
        order_id: order.id,
        product_id: item.product_id,
        vendor_id: item.vendor_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        total_price: item.unit_price * item.quantity,
        selected_color: item.selected_color
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) throw itemsError;

      toast({
        title: "Success",
        description: `Order ${order.order_number} created successfully`
      });

      await fetchOrders();
      return order;
    } catch (error: any) {
      console.error('Error creating order:', error);
      toast({
        title: "Error",
        description: "Failed to create order",
        variant: "destructive"
      });
      return null;
    }
  };

  // Create Service Booking
  const createServiceBooking = async (bookingData: {
    service_id: string;
    vendor_id: string;
    service_date: string;
    service_time: string;
    duration_hours: number;
    total_amount: number;
    deposit_amount?: number;
    service_address: ServiceBooking['service_address'];
    special_requirements?: string;
    customer_phone: string;
    payment_method: string;
  }) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: "Authentication Required",
          description: "Please log in to book a service",
          variant: "destructive"
        });
        return null;
      }

      const { data: booking, error } = await supabase
        .from('service_bookings')
        .insert({
          user_id: user.id,
          service_id: bookingData.service_id,
          vendor_id: bookingData.vendor_id,
          booking_reference: '', // Will be auto-generated by trigger
          service_date: bookingData.service_date,
          service_time: bookingData.service_time,
          duration_hours: bookingData.duration_hours,
          total_amount: bookingData.total_amount,
          deposit_amount: bookingData.deposit_amount || 0,
          payment_status: 'pending',
          payment_method: bookingData.payment_method,
          booking_status: 'pending',
          service_address: bookingData.service_address,
          special_requirements: bookingData.special_requirements,
          customer_phone: bookingData.customer_phone
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Success",
        description: `Service booking ${booking.booking_reference} created successfully`
      });

      await fetchServiceBookings();
      return booking;
    } catch (error: any) {
      console.error('Error creating service booking:', error);
      toast({
        title: "Error",
        description: "Failed to create service booking",
        variant: "destructive"
      });
      return null;
    }
  };

  // Update Order Status
  const updateOrderStatus = async (orderId: string, status: Order['order_status']) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ order_status: status })
        .eq('id', orderId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Order status updated"
      });

      await fetchOrders();
      return true;
    } catch (error: any) {
      console.error('Error updating order status:', error);
      toast({
        title: "Error",
        description: "Failed to update order status",
        variant: "destructive"
      });
      return false;
    }
  };

  // Cancel Order
  const cancelOrder = async (orderId: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ order_status: 'cancelled' })
        .eq('id', orderId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Order cancelled successfully"
      });

      await fetchOrders();
      return true;
    } catch (error: any) {
      console.error('Error cancelling order:', error);
      toast({
        title: "Error",
        description: "Failed to cancel order",
        variant: "destructive"
      });
      return false;
    }
  };

  // Cancel Service Booking
  const cancelServiceBooking = async (bookingId: string) => {
    try {
      const { error } = await supabase
        .from('service_bookings')
        .update({ booking_status: 'cancelled' })
        .eq('id', bookingId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Service booking cancelled successfully"
      });

      await fetchServiceBookings();
      return true;
    } catch (error: any) {
      console.error('Error cancelling service booking:', error);
      toast({
        title: "Error",
        description: "Failed to cancel service booking",
        variant: "destructive"
      });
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

  const getOrderStatusColor = (status: Order['order_status']) => {
    const colors = {
      pending: 'text-yellow-600',
      confirmed: 'text-blue-600',
      processing: 'text-purple-600',
      shipped: 'text-indigo-600',
      delivered: 'text-green-600',
      cancelled: 'text-red-600'
    };
    return colors[status];
  };

  const getBookingStatusColor = (status: ServiceBooking['booking_status']) => {
    const colors = {
      pending: 'text-yellow-600',
      confirmed: 'text-blue-600',
      in_progress: 'text-purple-600',
      completed: 'text-green-600',
      cancelled: 'text-red-600'
    };
    return colors[status];
  };

  // Auto-fetch on mount
  useEffect(() => {
    fetchOrders();
    fetchServiceBookings();
  }, []);

  return {
    // Data
    orders,
    serviceBookings,
    loading,
    error,

    // Order Functions
    fetchOrders,
    createOrder,
    updateOrderStatus,
    cancelOrder,

    // Service Booking Functions
    fetchServiceBookings,
    createServiceBooking,
    cancelServiceBooking,

    // Utility Functions
    formatCurrency,
    getOrderStatusColor,
    getBookingStatusColor,

    // Refetch Function
    refetch: () => {
      fetchOrders();
      fetchServiceBookings();
    }
  };
};