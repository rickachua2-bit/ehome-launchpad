import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Calendar, 
  Users, 
  Activity, 
  CheckCircle, 
  XCircle,
  RefreshCw,
  Search,
  ExternalLink
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';

interface GoogleCalendarConnection {
  id: string;
  agent_id: string;
  google_email: string;
  is_active: boolean;
  sync_enabled: boolean;
  last_sync_at: string | null;
  created_at: string;
  agents: {
    name: string;
    email: string;
  } | null;
}

interface SyncLog {
  id: string;
  sync_type: string;
  sync_direction: string;
  status: string;
  items_processed: number;
  error_message: string | null;
  started_at: string;
  completed_at: string | null;
  agent_google_calendar_connections: {
    google_email: string;
    agents: {
      name: string;
    } | null;
  } | null;
}

export const GoogleCalendarAdminDashboard = () => {
  const [connections, setConnections] = useState<GoogleCalendarConnection[]>([]);
  const [syncLogs, setSyncLogs] = useState<SyncLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchConnections = async () => {
    try {
      const { data, error } = await supabase
        .from('agent_google_calendar_connections')
        .select(`
          *,
          agents (name, email)
        `)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching connections:', error);
        return;
      }

      setConnections((data as any) || []);
    } catch (error) {
      console.error('Error fetching connections:', error);
    }
  };

  const fetchSyncLogs = async () => {
    try {
      const { data, error } = await supabase
        .from('google_calendar_sync_logs')
        .select(`
          *,
          agent_google_calendar_connections (
            google_email,
            agents (name)
          )
        `)
        .order('started_at', { ascending: false })
        .limit(50);

      if (error) {
        console.error('Error fetching sync logs:', error);
        return;
      }

      setSyncLogs((data as any) || []);
    } catch (error) {
      console.error('Error fetching sync logs:', error);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    await Promise.all([fetchConnections(), fetchSyncLogs()]);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredConnections = connections.filter(connection =>
    connection.agents?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    connection.google_email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    total: connections.length,
    active: connections.filter(c => c.is_active && c.sync_enabled).length,
    inactive: connections.filter(c => !c.is_active || !c.sync_enabled).length,
    recentSyncs: syncLogs.filter(log => 
      new Date(log.started_at) > new Date(Date.now() - 24 * 60 * 60 * 1000)
    ).length,
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center p-8">
          <RefreshCw className="h-6 w-6 animate-spin mr-2" />
          <span>Loading Google Calendar data...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Google Calendar Admin</h2>
          <p className="text-muted-foreground">
            Monitor agent Google Calendar integrations and sync activity
          </p>
        </div>
        <Button onClick={fetchData} variant="outline">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Users className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total Connections</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div>
                <p className="text-sm text-muted-foreground">Active Syncs</p>
                <p className="text-2xl font-bold">{stats.active}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <XCircle className="h-8 w-8 text-red-600" />
              <div>
                <p className="text-sm text-muted-foreground">Inactive</p>
                <p className="text-2xl font-bold">{stats.inactive}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Activity className="h-8 w-8 text-orange-600" />
              <div>
                <p className="text-sm text-muted-foreground">Recent Syncs (24h)</p>
                <p className="text-2xl font-bold">{stats.recentSyncs}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Connections Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Agent Connections
            </CardTitle>
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search agents..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-64"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredConnections.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No connections found
              </div>
            ) : (
              filteredConnections.map((connection) => (
                <div
                  key={connection.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      {connection.is_active && connection.sync_enabled ? (
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      ) : (
                        <XCircle className="h-5 w-5 text-red-600" />
                      )}
                      <div>
                        <p className="font-medium">{connection.agents?.name || 'Unknown Agent'}</p>
                        <p className="text-sm text-muted-foreground">{connection.agents?.email}</p>
                      </div>
                    </div>
                    <Badge variant="secondary">
                      {connection.google_email}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="text-right text-sm">
                      <div className="flex items-center gap-2">
                        <Badge 
                          variant={connection.is_active && connection.sync_enabled ? "default" : "secondary"}
                        >
                          {connection.is_active && connection.sync_enabled ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      {connection.last_sync_at && (
                        <p className="text-muted-foreground mt-1">
                          Last sync: {format(new Date(connection.last_sync_at), 'MMM d, h:mm a')}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Recent Sync Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Recent Sync Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {syncLogs.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No sync activity found
              </div>
            ) : (
              syncLogs.slice(0, 20).map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    {log.status === 'success' ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-600" />
                    )}
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">
                          {log.agent_google_calendar_connections?.agents?.name || 'Unknown Agent'}
                        </span>
                        <Badge variant="outline" className="text-xs">
                          {log.sync_type.replace('_', ' ')}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {log.sync_direction.replace('_', ' → ')}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {log.agent_google_calendar_connections?.google_email}
                        {log.items_processed > 0 && (
                          <span className="ml-2">• {log.items_processed} items</span>
                        )}
                      </p>
                      {log.error_message && (
                        <p className="text-red-600 text-xs mt-1">
                          {log.error_message}
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <div className="text-right text-sm">
                    <p className="text-muted-foreground">
                      {format(new Date(log.started_at), 'MMM d, h:mm a')}
                    </p>
                    {log.completed_at && (
                      <p className="text-xs text-muted-foreground">
                        Duration: {Math.round((new Date(log.completed_at).getTime() - new Date(log.started_at).getTime()) / 1000)}s
                      </p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};