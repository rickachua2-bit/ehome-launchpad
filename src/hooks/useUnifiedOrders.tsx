import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';

export interface UnifiedOrder {
  id: string;
  order_number: string;
  user_id: string;
  vendor_id?: string;
  logistics_provider_id?: string;
  total_amount: number;
  delivery_fee: number;
  final_amount: number;
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  order_status: 'pending' | 'confirmed' | 'ready_for_pickup' | 'in_transit' | 'delivered' | 'cancelled';
  escrow_transaction_id?: string;
  escrow_status: 'none' | 'created' | 'funded' | 'released' | 'disputed';
  delivery_address: any;
  tracking_info?: any;
  created_at: string;
  updated_at: string;
  vendor?: {
    business_name: string;
    email: string;
    phone: string;
  };
  logistics_provider?: {
    company_name: string;
    driver_name?: string;
    vehicle_info?: string;
    phone?: string;
  };
  order_items?: OrderItem[];
  buyer?: {
    full_name: string;
    phone: string;
    email: string;
  };
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  vendor_id: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  product?: {
    name: string;
    images: string[];
  };
}

export const useUnifiedOrders = () => {
  const [orders, setOrders] = useState<UnifiedOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const { user, userRole } = useAuth();

  // Fetch orders based on user role
  const fetchOrders = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      setError(null);

      let query = supabase
        .from('orders')
        .select(`
          *,
          order_items (
            *,
            products (name, images)
          ),
          profiles!orders_user_id_fkey (full_name, phone),
          vendors (business_name, email, phone),
          logistics_providers (company_name, contact_person, phone)
        `)
        .order('created_at', { ascending: false });

      // Apply role-based filtering
      switch (userRole) {
        case 'end_user':
          query = query.eq('user_id', user.id);
          break;
        case 'vendor':
          // Get orders that contain vendor's products
          const { data: vendorData } = await supabase
            .from('vendors')
            .select('id')
            .eq('user_id', user.id)
            .maybeSingle();
          
          if (vendorData) {
            query = query.eq('vendor_id', vendorData.id);
          }
          break;
        case 'logistics_provider':
          // Get orders assigned to this logistics provider
          const { data: providerData } = await supabase
            .from('logistics_providers')
            .select('id')
            .eq('user_id', user.id)
            .maybeSingle();
          
          if (providerData) {
            query = query.eq('logistics_provider_id', providerData.id);
          }
          break;
        case 'super_admin':
        case 'admin':
          // Admins see all orders
          break;
        default:
          return;
      }

      const { data, error } = await query;
      if (error) throw error;

      // Map and validate the data to match our interface
      const ordersData: UnifiedOrder[] = (data || []).map((order: any) => ({
        ...order,
        payment_status: order.payment_status as UnifiedOrder['payment_status'],
        order_status: order.order_status as UnifiedOrder['order_status'],
        escrow_status: order.escrow_status || 'none' as UnifiedOrder['escrow_status'],
        delivery_address: order.delivery_address || {},
        tracking_info: order.tracking_info || {},
        vendor: order.vendors ? {
          business_name: order.vendors.business_name,
          email: order.vendors.email,
          phone: order.vendors.phone
        } : undefined,
        logistics_provider: order.logistics_providers ? {
          company_name: order.logistics_providers.company_name,
          driver_name: order.logistics_providers.contact_person,
          phone: order.logistics_providers.phone
        } : undefined,
        buyer: order.profiles ? {
          full_name: order.profiles.full_name,
          phone: order.profiles.phone,
          email: order.profiles.email || ''
        } : undefined
      }));

      setOrders(ordersData);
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

  // Update order status
  const updateOrderStatus = async (orderId: string, status: UnifiedOrder['order_status'], reason?: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ 
          order_status: status, 
          updated_at: new Date().toISOString(),
          ...(reason && { status_reason: reason })
        })
        .eq('id', orderId);

      if (error) throw error;

      // Create status update log
      await supabase
        .from('order_status_logs')
        .insert({
          order_id: orderId,
          status: status,
          updated_by: user?.id,
          reason: reason
        });

      toast({
        title: "Success",
        description: `Order status updated to ${status.replace('_', ' ')}`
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

  // Confirm delivery (for buyers)
  const confirmDelivery = async (orderId: string) => {
    try {
      // Update order status
      await updateOrderStatus(orderId, 'delivered');
      
      // Release escrow if exists
      const order = orders.find(o => o.id === orderId);
      if (order?.escrow_transaction_id) {
        await supabase.functions.invoke('escrow-management', {
          body: {
            action: 'release',
            transaction_id: order.escrow_transaction_id,
            reason: 'delivery_confirmed'
          }
        });
      }

      toast({
        title: "Delivery Confirmed",
        description: "Order marked as delivered and payment released"
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to confirm delivery",
        variant: "destructive"
      });
    }
  };

  // Raise dispute
  const raiseDispute = async (orderId: string, reason: string, description: string) => {
    try {
      // Update order with dispute info
      const { error } = await supabase
        .from('order_disputes')
        .insert({
          order_id: orderId,
          raised_by: user?.id,
          reason: reason,
          description: description,
          status: 'pending'
        });

      if (error) throw error;

      await updateOrderStatus(orderId, 'cancelled', 'dispute_raised');

      toast({
        title: "Dispute Raised",
        description: "Your dispute has been submitted for review"
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to raise dispute",
        variant: "destructive"
      });
    }
  };

  // Mark as ready for pickup (for vendors)
  const markReadyForPickup = async (orderId: string) => {
    return updateOrderStatus(orderId, 'ready_for_pickup', 'vendor_marked_ready');
  };

  // Update tracking location (for logistics providers)
  const updateTrackingLocation = async (orderId: string, location: { lat: number; lng: number }) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({
          tracking_info: {
            current_location: location,
            last_updated: new Date().toISOString()
          }
        })
        .eq('id', orderId);

      if (error) throw error;

      await fetchOrders();
    } catch (error: any) {
      console.error('Error updating tracking location:', error);
    }
  };

  // Get orders by status for dashboard tabs
  const getOrdersByStatus = (statuses: UnifiedOrder['order_status'][]) => {
    return orders.filter(order => statuses.includes(order.order_status));
  };

  // Utility functions
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusIcon = (status: UnifiedOrder['order_status']) => {
    const icons = {
      pending: '🕒',
      confirmed: '✅',
      ready_for_pickup: '📦',
      in_transit: '🚚',
      delivered: '✅',
      cancelled: '❌'
    };
    return icons[status] || '📋';
  };

  const getStatusColor = (status: UnifiedOrder['order_status']) => {
    const colors = {
      pending: 'text-yellow-600 bg-yellow-50',
      confirmed: 'text-blue-600 bg-blue-50',
      ready_for_pickup: 'text-purple-600 bg-purple-50',
      in_transit: 'text-indigo-600 bg-indigo-50',
      delivered: 'text-green-600 bg-green-50',
      cancelled: 'text-red-600 bg-red-50'
    };
    return colors[status] || 'text-gray-600 bg-gray-50';
  };

  // Set up real-time subscriptions
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('order-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders'
        },
        (payload) => {
          console.log('Order change received:', payload);
          fetchOrders(); // Refetch orders when changes occur
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  // Auto-fetch on mount
  useEffect(() => {
    if (user) {
      fetchOrders();
    }
  }, [user, userRole]);

  return {
    // Data
    orders,
    loading,
    error,

    // Functions
    fetchOrders,
    updateOrderStatus,
    confirmDelivery,
    raiseDispute,
    markReadyForPickup,
    updateTrackingLocation,
    getOrdersByStatus,

    // Utility functions
    formatCurrency,
    getStatusIcon,
    getStatusColor,

    // Refetch function
    refetch: fetchOrders
  };
};