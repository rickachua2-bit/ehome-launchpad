import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface CrossProviderLeaderboardEntry {
  id: string;
  provider_id: string;
  provider_type: 'agent' | 'vendor' | 'logistics' | 'service' | 'developer';
  provider_name: string;
  provider_logo?: string;
  provider_email?: string;
  region?: string;
  trust_score: number;
  avg_rating: number;
  performance_score: number;
  subscription_tier: string;
  completed_transactions: number;
  weighted_score: number;
  global_ranking?: number;
  category_ranking?: number;
  regional_ranking?: number;
  is_featured: boolean;
  last_updated?: string;
  created_at: string;
}

export interface CrossProviderNotification {
  id: string;
  provider_id: string;
  provider_type: string;
  notification_type: string;
  previous_global_position?: number;
  current_global_position?: number;
  previous_category_position?: number;
  current_category_position?: number;
  region?: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

interface LeaderboardFilters {
  providerType: string;
  region: string;
  limit: number;
}

export function useCrossProviderLeaderboard() {
  const [providers, setProviders] = useState<CrossProviderLeaderboardEntry[]>([]);
  const [notifications, setNotifications] = useState<CrossProviderNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<LeaderboardFilters>({
    providerType: 'all',
    region: 'all',
    limit: 10
  });
  const { toast } = useToast();

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      
      let query = supabase
        .from('cross_provider_leaderboard')
        .select('*')
        .not('global_ranking', 'is', null)
        .order('global_ranking', { ascending: true });

      if (filters.providerType !== 'all') {
        query = query.eq('provider_type', filters.providerType);
      }

      if (filters.region !== 'all') {
        query = query.eq('region', filters.region);
      }

      const { data, error } = await query.limit(filters.limit);

      if (error) throw error;
      
      setProviders((data || []) as CrossProviderLeaderboardEntry[]);
    } catch (error: any) {
      console.error('Error fetching cross-provider leaderboard:', error);
      toast({
        title: "Error",
        description: "Failed to load leaderboard data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchMyRanking = async (providerId: string, providerType: string) => {
    try {
      const { data, error } = await supabase
        .from('cross_provider_leaderboard')
        .select('*')
        .eq('provider_id', providerId)
        .eq('provider_type', providerType)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      return data;
    } catch (error: any) {
      console.error('Error fetching provider ranking:', error);
      return null;
    }
  };

  const fetchNotifications = async () => {
    try {
      const { data, error } = await supabase
        .from('cross_provider_notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      setNotifications(data || []);
    } catch (error: any) {
      console.error('Error fetching notifications:', error);
    }
  };

  const markNotificationAsRead = async (notificationId: string) => {
    try {
      const { error } = await supabase
        .from('cross_provider_notifications')
        .update({ is_read: true })
        .eq('id', notificationId);

      if (error) throw error;
      
      setNotifications(prev => 
        prev.map(n => n.id === notificationId ? { ...n, is_read: true } : n)
      );
    } catch (error: any) {
      console.error('Error marking notification as read:', error);
    }
  };

  const updateLeaderboard = async () => {
    try {
      const { error } = await supabase.rpc('update_cross_provider_leaderboard');
      
      if (error) throw error;
      
      toast({
        title: "Leaderboard Updated",
        description: "All provider rankings have been recalculated successfully"
      });
      
      fetchLeaderboard();
    } catch (error: any) {
      console.error('Error updating leaderboard:', error);
      toast({
        title: "Error",
        description: "Failed to update leaderboard",
        variant: "destructive"
      });
    }
  };

  const toggleFeaturedProvider = async (providerId: string, providerType: string, featured: boolean) => {
    try {
      const { error } = await supabase
        .from('cross_provider_leaderboard')
        .update({ is_featured: featured })
        .eq('provider_id', providerId)
        .eq('provider_type', providerType);

      if (error) throw error;
      
      setProviders(prev =>
        prev.map(p => 
          p.provider_id === providerId && p.provider_type === providerType 
            ? { ...p, is_featured: featured } 
            : p
        )
      );
      
      toast({
        title: "Success",
        description: `Provider ${featured ? 'featured' : 'unfeatured'} successfully`
      });
    } catch (error: any) {
      console.error('Error toggling featured status:', error);
      toast({
        title: "Error",
        description: "Failed to update featured status",
        variant: "destructive"
      });
    }
  };

  const getProviderTypeLabel = (type: string) => {
    const labels = {
      'agent': 'Agent',
      'vendor': 'Vendor',
      'logistics': 'Logistics',
      'service': 'Service Provider',
      'developer': 'Developer'
    };
    return labels[type as keyof typeof labels] || type;
  };

  const getTrustBadge = (score: number) => {
    if (score >= 90) return { label: 'Trusted 🟢', variant: 'default' as const };
    if (score >= 75) return { label: 'Fair 🟡', variant: 'secondary' as const };
    if (score >= 60) return { label: 'Low Trust 🟠', variant: 'outline' as const };
    return { label: 'High Risk 🔴', variant: 'destructive' as const };
  };

  const getRankingBadge = (position: number) => {
    if (position === 1) return { emoji: '🥇', class: 'text-yellow-500 bg-yellow-50' };
    if (position === 2) return { emoji: '🥈', class: 'text-gray-500 bg-gray-50' };
    if (position === 3) return { emoji: '🥉', class: 'text-orange-500 bg-orange-50' };
    return { emoji: `#${position}`, class: 'text-muted-foreground bg-muted' };
  };

  const getAvailableRegions = () => {
    const regions = Array.from(new Set(providers.map(p => p.region).filter(Boolean)));
    return ['all', ...regions.sort()];
  };

  const getAvailableProviderTypes = () => {
    return ['all', 'agent', 'vendor', 'logistics', 'service', 'developer'];
  };

  useEffect(() => {
    fetchLeaderboard();
  }, [filters]);

  return {
    providers,
    notifications,
    loading,
    filters,
    setFilters,
    fetchLeaderboard,
    fetchMyRanking,
    fetchNotifications,
    markNotificationAsRead,
    updateLeaderboard,
    toggleFeaturedProvider,
    getProviderTypeLabel,
    getTrustBadge,
    getRankingBadge,
    getAvailableRegions,
    getAvailableProviderTypes,
    refetch: fetchLeaderboard
  };
}