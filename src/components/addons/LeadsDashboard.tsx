import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TrendingUp, Users, Star, Clock, Phone, Mail, MapPin, Calendar } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { toast } from 'sonner';

export const LeadsDashboard = () => {
  const { user } = useCustomAuth();
  const [leads, setLeads] = useState<any[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    hot: 0,
    warm: 0,
    cold: 0,
    avgScore: 0
  });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'hot' | 'warm' | 'cold'>('all');

  const fetchLeads = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .eq('agent_id', user.id)
        .eq('source', 'ai_lead_generator')
        .order('created_at', { ascending: false });

      if (error) throw error;

      setLeads(data || []);

      // Calculate stats
      const hot = data?.filter(l => (l.conversion_probability || 0) >= 70).length || 0;
      const warm = data?.filter(l => (l.conversion_probability || 0) >= 40 && (l.conversion_probability || 0) < 70).length || 0;
      const cold = data?.filter(l => (l.conversion_probability || 0) < 40).length || 0;
      const avgScore = data?.reduce((acc, l) => acc + (l.conversion_probability || 0), 0) / (data?.length || 1);

      setStats({
        total: data?.length || 0,
        hot,
        warm,
        cold,
        avgScore: Math.round(avgScore)
      });
    } catch (err: any) {
      console.error('Error fetching leads:', err);
      toast.error('Failed to load leads');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [user]);

  const filteredLeads = filter === 'all' 
    ? leads 
    : leads.filter(l => {
        const score = l.conversion_probability || 0;
        if (filter === 'hot') return score >= 70;
        if (filter === 'warm') return score >= 40 && score < 70;
        if (filter === 'cold') return score < 40;
        return true;
      });

  const getQualificationStatus = (lead: any) => {
    const score = lead.conversion_probability || 0;
    if (score >= 70) return 'hot';
    if (score >= 40) return 'warm';
    return 'cold';
  };

  const getQualificationColor = (status: string) => {
    switch (status) {
      case 'hot': return 'bg-red-500';
      case 'warm': return 'bg-orange-500';
      case 'cold': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'outline';
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Hot Leads</CardTitle>
            <TrendingUp className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">{stats.hot}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Warm Leads</CardTitle>
            <Clock className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-500">{stats.warm}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Avg Score</CardTitle>
            <Star className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.avgScore}/100</div>
          </CardContent>
        </Card>
      </div>

      {/* Leads List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Qualified Leads</CardTitle>
              <CardDescription>AI-generated leads with qualification insights</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant={filter === 'all' ? 'default' : 'outline'} onClick={() => setFilter('all')}>
                All
              </Button>
              <Button size="sm" variant={filter === 'hot' ? 'default' : 'outline'} onClick={() => setFilter('hot')}>
                Hot
              </Button>
              <Button size="sm" variant={filter === 'warm' ? 'default' : 'outline'} onClick={() => setFilter('warm')}>
                Warm
              </Button>
              <Button size="sm" variant={filter === 'cold' ? 'default' : 'outline'} onClick={() => setFilter('cold')}>
                Cold
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading leads...</div>
          ) : filteredLeads.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No leads found</div>
          ) : (
            <div className="space-y-4">
              {filteredLeads.map((lead) => (
                <Card key={lead.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="space-y-3 flex-1">
                        <div className="flex items-center gap-3">
                          <h3 className="font-semibold text-lg">{lead.name}</h3>
                          <Badge className={getQualificationColor(getQualificationStatus(lead))}>
                            {getQualificationStatus(lead).toUpperCase()}
                          </Badge>
                          <Badge variant={getPriorityColor(lead.priority || 'medium')}>
                            {(lead.priority || 'medium').toUpperCase()} PRIORITY
                          </Badge>
                          <div className="text-sm font-medium">
                            Score: <span className="text-primary">{lead.conversion_probability || 0}/100</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm text-muted-foreground">
                          <div className="flex items-center gap-2">
                            <Mail className="h-4 w-4" />
                            <span>{lead.email}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4" />
                            <span>{lead.phone}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4" />
                            <span>{lead.location || 'Not specified'}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            <span>{new Date(lead.created_at).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium">Budget:</span>
                            <span>₦{lead.budget_min?.toLocaleString()} - ₦{lead.budget_max?.toLocaleString()}</span>
                          </div>
                        </div>

                        {lead.notes && (
                          <div className="bg-muted/30 rounded-lg p-3">
                            <p className="text-sm font-medium mb-1">Notes:</p>
                            <p className="text-xs text-muted-foreground">{lead.notes}</p>
                          </div>
                        )}
                      </div>

                      <Button variant="outline" size="sm">
                        View Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
