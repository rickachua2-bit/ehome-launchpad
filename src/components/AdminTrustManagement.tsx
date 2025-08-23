import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Search, 
  Shield, 
  Star, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle,
  Crown,
  Award,
  Zap,
  CheckCircle,
  Download,
  RefreshCw
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { AgentTrustBadge } from './AgentTrustBadge';
import { useAgentTrust } from '@/hooks/useAgentTrust';

interface AgentTrustData {
  agent_id: string;
  trust_score: number;
  badge_level: string;
  total_properties: number;
  timely_updates: number;
  missed_updates: number;
  user_reports_resolved: number;
  user_reports_valid: number;
  badge_earned_at: string;
  profiles?: {
    full_name: string;
    phone: string;
  } | null;
  agent_performance_metrics?: {
    average_rating: number;
    total_reviews: number;
    completed_inspections: number;
    penalty_points: number;
    subscription_tier: string;
  } | null;
}

export const AdminTrustManagement = () => {
  const { recalculateTrustScore } = useAgentTrust();
  const [agents, setAgents] = useState<AgentTrustData[]>([]);
  const [filteredAgents, setFilteredAgents] = useState<AgentTrustData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [badgeFilter, setBadgeFilter] = useState('all');
  const [recalculating, setRecalculating] = useState<string | null>(null);

  const fetchAgentTrustData = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('agent_trust_ratings')
        .select(`
          *,
          agent_performance_metrics:agent_id(
            average_rating,
            total_reviews,
            completed_inspections,
            penalty_points,
            subscription_tier
          )
        `)
        .order('trust_score', { ascending: false });

      if (error) throw error;

      // Fetch profile data separately to avoid relation issues
      const agentsWithProfiles = await Promise.all((data || []).map(async (agent) => {
        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name, phone')
          .eq('user_id', agent.agent_id)
          .single();
        
        return {
          ...agent,
          profiles: profile || null
        };
      }));

      setAgents(agentsWithProfiles as any);
      setFilteredAgents(agentsWithProfiles as any);
    } catch (err) {
      console.error('Error fetching agent trust data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRecalculateTrust = async (agentId: string) => {
    setRecalculating(agentId);
    try {
      await recalculateTrustScore(agentId);
      await fetchAgentTrustData(); // Refresh data
    } catch (err) {
      console.error('Error recalculating trust score:', err);
    } finally {
      setRecalculating(null);
    }
  };

  const exportData = () => {
    const csvContent = [
      'Agent Name,Phone,Trust Score,Badge Level,Properties,Reviews,Avg Rating,Penalty Points',
      ...filteredAgents.map(agent => [
        agent.profiles?.full_name || 'Unknown',
        agent.profiles?.phone || '',
        agent.trust_score,
        agent.badge_level,
        agent.total_properties,
        agent.agent_performance_metrics?.total_reviews || 0,
        agent.agent_performance_metrics?.average_rating?.toFixed(2) || '0.00',
        agent.agent_performance_metrics?.penalty_points || 0
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `agent-trust-report-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  useEffect(() => {
    fetchAgentTrustData();
  }, []);

  useEffect(() => {
    let filtered = agents;

    if (searchTerm) {
      filtered = filtered.filter(agent =>
        agent.profiles?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        agent.profiles?.phone?.includes(searchTerm)
      );
    }

    if (badgeFilter !== 'all') {
      filtered = filtered.filter(agent => agent.badge_level === badgeFilter);
    }

    setFilteredAgents(filtered);
  }, [searchTerm, badgeFilter, agents]);

  const getBadgeIcon = (badgeLevel: string) => {
    switch (badgeLevel) {
      case 'trusted':
        return Crown;
      case 'platinum':
        return Shield;
      case 'gold':
        return Award;
      case 'silver':
        return Star;
      case 'bronze':
        return Zap;
      default:
        return CheckCircle;
    }
  };

  const stats = {
    totalAgents: agents.length,
    trustedAgents: agents.filter(a => a.badge_level === 'trusted').length,
    averageTrustScore: agents.length > 0 
      ? (agents.reduce((sum, a) => sum + a.trust_score, 0) / agents.length).toFixed(1)
      : '0.0',
    highPerformers: agents.filter(a => a.trust_score >= 90).length
  };

  return (
    <div className="space-y-6">
      {/* Header & Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-blue-600" />
              <div>
                <div className="text-2xl font-bold">{stats.totalAgents}</div>
                <div className="text-sm text-muted-foreground">Total Agents</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-yellow-600" />
              <div>
                <div className="text-2xl font-bold">{stats.trustedAgents}</div>
                <div className="text-sm text-muted-foreground">Trusted Agents</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <div>
                <div className="text-2xl font-bold">{stats.averageTrustScore}</div>
                <div className="text-sm text-muted-foreground">Avg Trust Score</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <Star className="h-5 w-5 text-purple-600" />
              <div>
                <div className="text-2xl font-bold">{stats.highPerformers}</div>
                <div className="text-sm text-muted-foreground">High Performers</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Agent Trust Management</CardTitle>
            <div className="flex items-center gap-2">
              <Button onClick={exportData} variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              <Button onClick={fetchAgentTrustData} variant="outline" size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <Tabs defaultValue="overview" className="space-y-4">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              {/* Filters */}
              <div className="flex gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name or phone..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="flex gap-2">
                  {['all', 'trusted', 'platinum', 'gold', 'silver', 'bronze', 'new'].map((badge) => (
                    <Button
                      key={badge}
                      variant={badgeFilter === badge ? 'default' : 'outline'}
                      onClick={() => setBadgeFilter(badge)}
                      size="sm"
                    >
                      {badge === 'all' ? 'All' : badge.charAt(0).toUpperCase() + badge.slice(1)}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Agent List */}
              <div className="space-y-4">
                {loading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                    <p className="text-muted-foreground mt-2">Loading agents...</p>
                  </div>
                ) : filteredAgents.length === 0 ? (
                  <div className="text-center py-8">
                    <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
                    <p className="text-muted-foreground">No agents found</p>
                  </div>
                ) : (
                  filteredAgents.map((agent) => {
                    const BadgeIcon = getBadgeIcon(agent.badge_level);
                    return (
                      <Card key={agent.agent_id} className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                              <BadgeIcon className="h-6 w-6 text-muted-foreground" />
                            </div>
                            <div>
                              <h3 className="font-medium">
                                {agent.profiles?.full_name || 'Unknown Agent'}
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                {agent.profiles?.phone || 'No phone'}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-4">
                            <div className="text-center">
                              <div className="text-2xl font-bold">{agent.trust_score.toFixed(1)}</div>
                              <div className="text-xs text-muted-foreground">Trust Score</div>
                            </div>

                            <AgentTrustBadge agentId={agent.agent_id} size="sm" />

                            <div className="grid grid-cols-3 gap-4 text-center text-sm">
                              <div>
                                <div className="font-medium">{agent.total_properties}</div>
                                <div className="text-xs text-muted-foreground">Properties</div>
                              </div>
                              <div>
                                <div className="font-medium">
                                  {agent.agent_performance_metrics?.total_reviews || 0}
                                </div>
                                <div className="text-xs text-muted-foreground">Reviews</div>
                              </div>
                              <div>
                                <div className="font-medium">
                                  {agent.agent_performance_metrics?.average_rating?.toFixed(1) || '0.0'}
                                </div>
                                <div className="text-xs text-muted-foreground">Avg Rating</div>
                              </div>
                            </div>

                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleRecalculateTrust(agent.agent_id)}
                              disabled={recalculating === agent.agent_id}
                            >
                              {recalculating === agent.agent_id ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                              ) : (
                                <RefreshCw className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                        </div>
                      </Card>
                    );
                  })
                )}
              </div>
            </TabsContent>

            <TabsContent value="analytics">
              <div className="text-center py-8">
                <TrendingUp className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
                <p className="text-muted-foreground">Advanced analytics coming soon...</p>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};