import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from './useCustomAuth';
import { toast } from './use-toast';

interface GoogleCalendarConnection {
  id: string;
  google_email: string;
  is_active: boolean;
  sync_enabled: boolean;
  last_sync_at: string | null;
  created_at: string;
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
}

export const useGoogleCalendar = () => {
  const { user } = useCustomAuth();
  const [connection, setConnection] = useState<GoogleCalendarConnection | null>(null);
  const [syncLogs, setSyncLogs] = useState<SyncLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // Fetch connection status
  const fetchConnection = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('agent_google_calendar_connections')
        .select('*')
        .eq('agent_id', user.id)
        .eq('is_active', true)
        .maybeSingle();

      if (error) {
        console.error('Error fetching Google Calendar connection:', error);
        return;
      }

      setConnection(data);
    } catch (error) {
      console.error('Error fetching connection:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch sync logs
  const fetchSyncLogs = async () => {
    if (!user || !connection) return;

    try {
      const { data, error } = await supabase
        .from('google_calendar_sync_logs')
        .select('*')
        .eq('connection_id', connection.id)
        .order('started_at', { ascending: false })
        .limit(10);

      if (error) {
        console.error('Error fetching sync logs:', error);
        return;
      }

      setSyncLogs(data || []);
    } catch (error) {
      console.error('Error fetching sync logs:', error);
    }
  };

  // Connect to Google Calendar
  const connectGoogleCalendar = async () => {
    if (!user) return;

    try {
      setConnecting(true);

      // Get OAuth URL from edge function
      const { data, error } = await supabase.functions.invoke('google-calendar-oauth', {
        body: { action: 'get_auth_url' }
      });

      if (error) {
        throw new Error(error.message);
      }

      // Redirect to Google OAuth
      window.location.href = data.authUrl;
    } catch (error) {
      console.error('Error connecting to Google Calendar:', error);
      toast({
        title: "Connection Failed",
        description: "Failed to connect to Google Calendar. Please try again.",
        variant: "destructive",
      });
    } finally {
      setConnecting(false);
    }
  };

  // Handle OAuth callback
  const handleOAuthCallback = async (code: string, state: string) => {
    if (!user || state !== user.id) return;

    try {
      setConnecting(true);

      const { data, error } = await supabase.functions.invoke('google-calendar-oauth', {
        body: { action: 'handle_callback', code, state }
      });

      if (error) {
        throw new Error(error.message);
      }

      if (data.success) {
        setConnection(data.connection);
        toast({
          title: "Connected Successfully",
          description: `Google Calendar connected for ${data.connection.google_email}`,
        });
        
        // Trigger initial availability sync
        await syncAvailability();
      }
    } catch (error) {
      console.error('Error handling OAuth callback:', error);
      toast({
        title: "Connection Failed",
        description: "Failed to complete Google Calendar connection.",
        variant: "destructive",
      });
    } finally {
      setConnecting(false);
    }
  };

  // Disconnect Google Calendar
  const disconnectGoogleCalendar = async () => {
    if (!user) return;

    try {
      setConnecting(true);

      const { error } = await supabase.functions.invoke('google-calendar-oauth', {
        body: { action: 'disconnect' }
      });

      if (error) {
        throw new Error(error.message);
      }

      setConnection(null);
      setSyncLogs([]);
      toast({
        title: "Disconnected",
        description: "Google Calendar has been disconnected.",
      });
    } catch (error) {
      console.error('Error disconnecting Google Calendar:', error);
      toast({
        title: "Disconnection Failed",
        description: "Failed to disconnect Google Calendar. Please try again.",
        variant: "destructive",
      });
    } finally {
      setConnecting(false);
    }
  };

  // Sync availability from Google Calendar
  const syncAvailability = async () => {
    if (!user || !connection) return;

    try {
      setSyncing(true);

      const { data, error } = await supabase.functions.invoke('google-calendar-sync', {
        body: { action: 'sync_availability_from_google', agentId: user.id }
      });

      if (error) {
        throw new Error(error.message);
      }

      toast({
        title: "Sync Complete",
        description: `Synced ${data.processedCount} calendar events to update availability.`,
      });

      // Refresh connection and logs
      await fetchConnection();
      await fetchSyncLogs();
    } catch (error) {
      console.error('Error syncing availability:', error);
      toast({
        title: "Sync Failed",
        description: "Failed to sync availability from Google Calendar.",
        variant: "destructive",
      });
    } finally {
      setSyncing(false);
    }
  };

  // Sync inspection to Google Calendar
  const syncInspectionToCalendar = async (inspectionBookingId: string) => {
    if (!connection) return;

    try {
      const { data, error } = await supabase.functions.invoke('google-calendar-sync', {
        body: { action: 'sync_inspection_to_calendar', inspectionBookingId }
      });

      if (error) {
        throw new Error(error.message);
      }

      toast({
        title: "Inspection Synced",
        description: "Inspection has been added to your Google Calendar.",
      });

      return data.eventId;
    } catch (error) {
      console.error('Error syncing inspection to calendar:', error);
      toast({
        title: "Sync Failed",
        description: "Failed to sync inspection to Google Calendar.",
        variant: "destructive",
      });
      return null;
    }
  };

  // Toggle sync
  const toggleSync = async (enabled: boolean) => {
    if (!connection) return;

    try {
      const { error } = await supabase
        .from('agent_google_calendar_connections')
        .update({ sync_enabled: enabled })
        .eq('id', connection.id);

      if (error) {
        throw new Error(error.message);
      }

      setConnection({ ...connection, sync_enabled: enabled });
      toast({
        title: enabled ? "Sync Enabled" : "Sync Disabled",
        description: `Google Calendar sync has been ${enabled ? 'enabled' : 'disabled'}.`,
      });
    } catch (error) {
      console.error('Error toggling sync:', error);
      toast({
        title: "Update Failed",
        description: "Failed to update sync settings.",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    if (user) {
      fetchConnection();
    }
  }, [user]);

  useEffect(() => {
    if (connection) {
      fetchSyncLogs();
    }
  }, [connection]);

  return {
    connection,
    syncLogs,
    loading,
    connecting,
    syncing,
    connectGoogleCalendar,
    handleOAuthCallback,
    disconnectGoogleCalendar,
    syncAvailability,
    syncInspectionToCalendar,
    toggleSync,
    refetch: fetchConnection,
  };
};