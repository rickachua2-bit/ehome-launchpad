import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface VendorData {
  id: string;
  business_name: string;
  tier: 'tier_1_basic' | 'tier_2_verified' | 'tier_3_trusted';
  is_verified: boolean;
  rating: number;
  total_reviews: number;
  total_sales: number;
  wallet_balance: number;
  escrow_balance: number;
  products_count: number;
  pending_orders: number;
  fulfillment_rate: number;
  avg_delivery_time: number;
  customer_satisfaction: number;
}

export interface RecentActivity {
  id: string;
  type: 'sale' | 'review' | 'order' | 'payout';
  title: string;
  description: string;
  amount?: number;
  created_at: string;
}

export interface ProductStats {
  id: string;
  name: string;
  total_sold: number;
  revenue: number;
  stock_quantity: number;
  is_low_stock: boolean;
}

export const useVendorData = () => {
  const [vendorData, setVendorData] = useState<VendorData | null>(null);
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [topProducts, setTopProducts] = useState<ProductStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchVendorData = async () => {
    try {
      setLoading(true);
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        setError('Please log in to view your vendor dashboard');
        setLoading(false);
        return;
      }

      // Fetch vendor profile
      const { data: vendor, error: vendorError } = await supabase
        .from('vendors')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (vendorError) {
        console.error('Vendor profile error:', vendorError);
        throw vendorError;
      }
      
      let vendorToUse: any;

      if (!vendor) {
        // Create default vendor profile if none exists
        const { data: newVendor, error: createError } = await supabase
          .from('vendors')
          .insert({
            user_id: user.id,
            business_name: user.email?.split('@')[0] || 'New Vendor',
            tier: 'tier_1_basic',
            business_type: 'general',
            contact_person: user.email?.split('@')[0] || 'Contact Person',
            email: user.email || ''
          })
          .select()
          .single();

        if (createError) {
          console.error('Failed to create vendor profile:', createError);
          // Use default vendor data for temp profile
          vendorToUse = {
            id: 'temp-id',
            user_id: user.id,
            business_name: user.email?.split('@')[0] || 'New Vendor',
            tier: 'tier_1_basic',
            business_type: 'general',
            contact_person: user.email?.split('@')[0] || 'Contact Person',
            email: user.email || '',
            phone: '',
            address: '',
            is_verified: false,
            is_active: true,
            rating: 0,
            total_reviews: 0,
            total_sales: 0,
            total_orders: 0
          };
        } else {
          vendorToUse = newVendor;
          console.log('Created default vendor profile for user:', user.id);
        }
      } else {
        vendorToUse = vendor;
      }

      // Fetch or create wallet balance
      let { data: wallet, error: walletError } = await supabase
        .from('wallets')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      // Create wallet if it doesn't exist
      if (!wallet && !walletError) {
        const { data: newWallet, error: createWalletError } = await supabase
          .from('wallets')
          .insert({
            user_id: user.id,
            balance: 0,
            currency: 'NGN'
          })
          .select()
          .single();

        if (!createWalletError) {
          wallet = newWallet;
        }
      }

      // Fetch products count
      const { count: productsCount } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true })
        .eq('vendor_id', vendorToUse.id)
        .eq('is_available', true);

      // Fetch pending orders count
      const { count: pendingOrdersCount } = await supabase
        .from('marketplace_orders')
        .select('*', { count: 'exact', head: true })
        .eq('vendor_id', vendorToUse.id)
        .in('status', ['pending', 'processing']);

      // Calculate performance metrics
      const { data: completedOrders } = await supabase
        .from('marketplace_orders')
        .select('created_at, updated_at')
        .eq('vendor_id', vendorToUse.id)
        .eq('status', 'delivered');

      const fulfillmentRate = completedOrders ? 
        (completedOrders.length / Math.max(vendorToUse.total_orders || 1, 1)) * 100 : 0;

      const avgDeliveryTime = completedOrders && completedOrders.length > 0 ?
        completedOrders.reduce((acc, order) => {
          const deliveryDays = Math.floor(
            (new Date(order.updated_at).getTime() - new Date(order.created_at).getTime()) 
            / (1000 * 60 * 60 * 24)
          );
          return acc + deliveryDays;
        }, 0) / completedOrders.length : 0;

      const vendorProfile: VendorData = {
        id: vendorToUse.id,
        business_name: vendorToUse.business_name,
        tier: (vendorToUse.tier as 'tier_1_basic' | 'tier_2_verified' | 'tier_3_trusted'),
        is_verified: vendorToUse.is_verified,
        rating: vendorToUse.rating || 0,
        total_reviews: vendorToUse.total_reviews || 0,
        total_sales: vendorToUse.total_sales || 0,
        wallet_balance: wallet?.balance || 0,
        escrow_balance: 0, // Will be fetched from separate escrow system
        products_count: productsCount || 0,
        pending_orders: pendingOrdersCount || 0,
        fulfillment_rate: Math.round(fulfillmentRate),
        avg_delivery_time: Math.round(avgDeliveryTime),
        customer_satisfaction: vendorToUse.rating ? Math.round((vendorToUse.rating / 5) * 100) : 0
      };

      setVendorData(vendorProfile);

      // Fetch recent activity
      await fetchRecentActivity(vendorToUse.id);
      
      // Fetch top products
      await fetchTopProducts(vendorToUse.id);

    } catch (err: any) {
      console.error('Error fetching vendor data:', err);
      // Set default vendor data instead of error state
      setVendorData({
        id: 'temp-id',
        business_name: 'My Store',
        tier: 'tier_1_basic',
        is_verified: false,
        rating: 0,
        total_reviews: 0,
        total_sales: 0,
        wallet_balance: 0,
        escrow_balance: 0,
        products_count: 0,
        pending_orders: 0,
        fulfillment_rate: 0,
        avg_delivery_time: 0,
        customer_satisfaction: 0
      });
      setError('Some data may be limited. Please complete your profile for full access.');
    } finally {
      setLoading(false);
    }
  };

  const fetchRecentActivity = async (vendorId: string) => {
    try {
      // Fetch recent orders
      const { data: orders } = await supabase
        .from('marketplace_orders')
        .select('id, total_amount, status, created_at')
        .eq('vendor_id', vendorId)
        .order('created_at', { ascending: false })
        .limit(5);

      // Fetch recent reviews
      const { data: reviews } = await supabase
        .from('vendor_reviews')
        .select('id, rating, created_at')
        .eq('vendor_id', vendorId)
        .order('created_at', { ascending: false })
        .limit(3);

      const activities: RecentActivity[] = [];

      // Add orders to activity
      orders?.forEach(order => {
        activities.push({
          id: `order-${order.id}`,
          type: 'sale',
          title: 'New Sale',
          description: `Order #${order.id.slice(0, 8)} - ${order.status}`,
          amount: order.total_amount,
          created_at: order.created_at
        });
      });

      // Add reviews to activity
      reviews?.forEach(review => {
        activities.push({
          id: `review-${review.id}`,
          type: 'review',
          title: 'New Review',
          description: `${review.rating} star rating received`,
          created_at: review.created_at
        });
      });

      // Sort by date and take top 10
      activities.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      setRecentActivity(activities.slice(0, 10));

    } catch (err) {
      console.error('Error fetching recent activity:', err);
    }
  };

  const fetchTopProducts = async (vendorId: string) => {
    try {
      const { data: products } = await supabase
        .from('products')
        .select('id, name, total_sold, price, stock_quantity')
        .eq('vendor_id', vendorId)
        .eq('is_available', true)
        .order('total_sold', { ascending: false })
        .limit(5);

      const productStats: ProductStats[] = products?.map(product => ({
        id: product.id,
        name: product.name,
        total_sold: product.total_sold || 0,
        revenue: (product.total_sold || 0) * product.price,
        stock_quantity: product.stock_quantity || 0,
        is_low_stock: (product.stock_quantity || 0) <= 5
      })) || [];

      setTopProducts(productStats);

    } catch (err) {
      console.error('Error fetching top products:', err);
    }
  };

  const getTierLimits = (tier: string) => {
    switch (tier) {
      case 'tier_1_basic':
        return { products: 20, label: 'Basic', color: 'text-gray-600' };
      case 'tier_2_verified':
        return { products: 50, label: 'Verified', color: 'text-green-600' };
      case 'tier_3_trusted':
        return { products: Infinity, label: 'Trusted', color: 'text-yellow-600' };
      default:
        return { products: 20, label: 'Basic', color: 'text-gray-600' };
    }
  };

  useEffect(() => {
    fetchVendorData();
  }, []);

  return {
    vendorData,
    recentActivity,
    topProducts,
    loading,
    error,
    refetch: fetchVendorData,
    getTierLimits
  };
};