import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { 
  Calendar, 
  Settings, 
  RefreshCw, 
  CheckCircle, 
  XCircle,
  Clock,
  ExternalLink,
  Shield
} from 'lucide-react';
import { useGoogleCalendar } from '@/hooks/useGoogleCalendar';
import { format } from 'date-fns';

export const GoogleCalendarIntegration = () => {
  const {
    connection,
    syncLogs,
    loading,
    connecting,
    syncing,
    connectGoogleCalendar,
    handleOAuthCallback,
    disconnectGoogleCalendar,
    syncAvailability,
    toggleSync,
  } = useGoogleCalendar();

  useEffect(() => {
    // Check for OAuth callback parameters
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    const state = urlParams.get('state');

    if (code && state) {
      handleOAuthCallback(code, state);
      // Clean up URL parameters
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center p-6">
          <RefreshCw className="h-6 w-6 animate-spin" />
          <span className="ml-2">Loading Google Calendar status...</span>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Google Calendar Integration
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {!connection ? (
          // Not connected state
          <div className="text-center space-y-4">
            <div className="flex items-center justify-center w-16 h-16 bg-muted rounded-full mx-auto">
              <Calendar className="h-8 w-8 text-muted-foreground" />
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-2">Connect Google Calendar</h3>
              <p className="text-muted-foreground mb-4">
                Sync your inspection bookings with Google Calendar for seamless scheduling
              </p>
              <ul className="text-sm text-muted-foreground space-y-1 mb-6 text-left max-w-md mx-auto">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                  Auto-sync inspection bookings to your calendar
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                  Block inspection slots based on existing events
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                  Get notified about upcoming inspections
                </li>
              </ul>
            </div>
            <Button 
              onClick={connectGoogleCalendar}
              disabled={connecting}
              size="lg"
              className="bg-primary hover:bg-primary/90"
            >
              {connecting ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Connecting...
                </>
              ) : (
                <>
                  <Calendar className="h-4 w-4 mr-2" />
                  Connect Google Calendar
                </>
              )}
            </Button>
          </div>
        ) : (
          // Connected state
          <div className="space-y-6">
            {/* Connection Status */}
            <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span className="font-medium text-green-800 dark:text-green-200">
                    Connected to Google Calendar
                  </span>
                </div>
                <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                  {connection.google_email}
                </Badge>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={disconnectGoogleCalendar}
                disabled={connecting}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                {connecting ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  "Disconnect"
                )}
              </Button>
            </div>

            {/* Sync Settings */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="sync-enabled" className="text-base font-medium">
                    Auto-sync enabled
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Automatically sync inspection bookings and availability
                  </p>
                </div>
                <Switch
                  id="sync-enabled"
                  checked={connection.sync_enabled}
                  onCheckedChange={toggleSync}
                />
              </div>

              <Separator />

              {/* Manual Sync */}
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Manual Sync</h4>
                  <p className="text-sm text-muted-foreground">
                    Sync your Google Calendar events to update availability
                  </p>
                  {connection.last_sync_at && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Last synced: {format(new Date(connection.last_sync_at), 'MMM d, yyyy h:mm a')}
                    </p>
                  )}
                </div>
                <Button
                  variant="outline"
                  onClick={syncAvailability}
                  disabled={syncing || !connection.sync_enabled}
                >
                  {syncing ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Syncing...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Sync Now
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Recent Sync Activity */}
            {syncLogs.length > 0 && (
              <div className="space-y-3">
                <h4 className="font-medium flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Recent Sync Activity
                </h4>
                <div className="space-y-2">
                  {syncLogs.slice(0, 5).map((log) => (
                    <div
                      key={log.id}
                      className="flex items-center justify-between p-3 bg-muted/50 rounded-lg text-sm"
                    >
                      <div className="flex items-center gap-3">
                        {log.status === 'success' ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-600" />
                        )}
                        <div>
                          <span className="font-medium capitalize">
                            {log.sync_type.replace('_', ' ')}
                          </span>
                          {log.items_processed > 0 && (
                            <span className="text-muted-foreground ml-2">
                              ({log.items_processed} items)
                            </span>
                          )}
                          {log.error_message && (
                            <p className="text-red-600 text-xs mt-1">
                              {log.error_message}
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="text-muted-foreground text-xs">
                        {format(new Date(log.started_at), 'MMM d, h:mm a')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Help Text */}
            <div className="bg-blue-50 dark:bg-blue-950/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="flex items-start gap-3">
                <Shield className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-blue-800 dark:text-blue-200 mb-1">
                    How it works:
                  </p>
                  <ul className="text-blue-700 dark:text-blue-300 space-y-1 text-xs">
                    <li>• New inspection bookings are automatically added to your Google Calendar</li>
                    <li>• Busy times in your Google Calendar block inspection availability</li>
                    <li>• Manual sync updates your availability based on current calendar events</li>
                    <li>• You can disable auto-sync and use manual sync only</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};