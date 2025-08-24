import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface LeaderboardProvider {
  id: string;
  company_name: string;
  logo_url?: string;
  avg_rating: number;
  trust_score: number;
  weighted_score: number;
  ranking_position: number;
  regional_ranking: number;
  completed_deliveries: number;
  total_bookings: number;
  on_time_deliveries: number;
  main_region: string;
  is_featured: boolean;
  performance_score: number;
  service_areas: string[];
  is_verified: boolean;
  subscription_tier: string;
}

export interface RankingNotification {
  id: string;
  notification_type: string;
  previous_position: number;
  current_position: number;
  region: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

interface LeaderboardFilters {
  region: string;
  providerType: string;
  limit: number;
}

export function useLogisticsLeaderboard() {
  const [providers, setProviders] = useState<LeaderboardProvider[]>([]);
  const [notifications, setNotifications] = useState<RankingNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<LeaderboardFilters>({
    region: 'all',
    providerType: 'all',
    limit: 10
  });
  const { toast } = useToast();

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      
      let query = supabase
        .from('logistics_providers')
        .select(`
          id,
          company_name,
          logo_url,
          avg_rating,
          trust_score,
          weighted_score,
          ranking_position,
          regional_ranking,
          completed_deliveries,
          total_bookings,
          on_time_deliveries,
          main_region,
          is_featured,
          performance_score,
          service_areas,
          is_verified,
          subscription_tier
        `)
        .eq('status', 'approved')
        .not('ranking_position', 'is', null)
        .order('ranking_position', { ascending: true });

      if (filters.region !== 'all') {
        query = query.eq('main_region', filters.region);
      }

      const { data, error } = await query.limit(filters.limit);

      if (error) throw error;
      
      setProviders(data || []);
    } catch (error: any) {
      console.error('Error fetching leaderboard:', error);
      toast({
        title: "Error",
        description: "Failed to load leaderboard data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchMyRanking = async (providerId: string) => {
    try {
      const { data, error } = await supabase
        .from('logistics_providers')
        .select(`
          ranking_position,
          regional_ranking,
          weighted_score,
          trust_score,
          avg_rating,
          performance_score,
          main_region
        `)
        .eq('id', providerId)
        .single();

      if (error) throw error;
      return data;
    } catch (error: any) {
      console.error('Error fetching provider ranking:', error);
      return null;
    }
  };

  const fetchRankingNotifications = async () => {
    try {
      const { data, error } = await supabase
        .from('ranking_notifications')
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
        .from('ranking_notifications')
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

  const updateRankings = async () => {
    try {
      const { error } = await supabase.rpc('update_provider_rankings');
      
      if (error) throw error;
      
      toast({
        title: "Rankings Updated",
        description: "Provider rankings have been recalculated successfully"
      });
      
      fetchLeaderboard();
    } catch (error: any) {
      console.error('Error updating rankings:', error);
      toast({
        title: "Error",
        description: "Failed to update rankings",
        variant: "destructive"
      });
    }
  };

  const toggleFeaturedProvider = async (providerId: string, featured: boolean) => {
    try {
      const { error } = await supabase
        .from('logistics_providers')
        .update({ is_featured: featured })
        .eq('id', providerId);

      if (error) throw error;
      
      setProviders(prev =>
        prev.map(p => p.id === providerId ? { ...p, is_featured: featured } : p)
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

  const getAvailableRegions = () => {
    const regions = Array.from(new Set(providers.map(p => p.main_region).filter(Boolean)));
    return ['all', ...regions.sort()];
  };

  const getTrustBadge = (score: number) => {
    if (score >= 90) return { label: 'Trusted', variant: 'default' as const };
    if (score >= 75) return { label: 'Fair', variant: 'secondary' as const };
    if (score >= 60) return { label: 'Low Trust', variant: 'outline' as const };
    return { label: 'High Risk', variant: 'destructive' as const };
  };

  const getRankingBadge = (position: number) => {
    if (position === 1) return { emoji: '🥇', class: 'text-yellow-500 bg-yellow-50' };
    if (position === 2) return { emoji: '🥈', class: 'text-gray-500 bg-gray-50' };
    if (position === 3) return { emoji: '🥉', class: 'text-orange-500 bg-orange-50' };
    return { emoji: `#${position}`, class: 'text-muted-foreground bg-muted' };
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
    fetchRankingNotifications,
    markNotificationAsRead,
    updateRankings,
    toggleFeaturedProvider,
    getAvailableRegions,
    getTrustBadge,
    getRankingBadge,
    refetch: fetchLeaderboard
  };
}