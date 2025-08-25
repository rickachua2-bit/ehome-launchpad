import React, { useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Smartphone, Monitor, Tablet, Shield, Trash2, Calendar, MapPin, RefreshCw } from 'lucide-react';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

interface TrustedDevice {
  id: string;
  device_id: string;
  device_name: string;
  user_agent?: string;
  ip_address?: string;
  location?: string;
  browser_info?: any;
  is_trusted: boolean;
  first_login_at: string;
  last_login_at: string;
  login_count: number;
}

export const TrustedDevicesManager = () => {
  const { 
    user, 
    trustedDevices, 
    deviceLoading, 
    fetchUserDevices, 
    removeDevice, 
    getCurrentDeviceId 
  } = useCustomAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      fetchUserDevices(user.id);
    }
  }, [user, fetchUserDevices]);

  const getDeviceIcon = (deviceName: string) => {
    const name = deviceName.toLowerCase();
    if (name.includes('mobile') || name.includes('iphone') || name.includes('android')) {
      return <Smartphone className="w-5 h-5 text-primary" />;
    }
    if (name.includes('ipad') || name.includes('tablet')) {
      return <Tablet className="w-5 h-5 text-primary" />;
    }
    return <Monitor className="w-5 h-5 text-primary" />;
  };

  const handleRemoveDevice = async (deviceId: string, deviceName: string) => {
    if (!user) return;

    const currentDeviceId = getCurrentDeviceId();
    
    if (deviceId === currentDeviceId) {
      toast({
        title: "Cannot Remove Current Device",
        description: "You cannot remove the device you're currently using",
        variant: "destructive",
      });
      return;
    }

    if (confirm(`Are you sure you want to remove "${deviceName}"? You'll need to verify with OTP when logging in from this device next time.`)) {
      const success = await removeDevice(user.id, deviceId);
      if (success) {
        // Refresh the devices list
        fetchUserDevices(user.id);
      }
    }
  };

  const handleRefreshDevices = () => {
    if (user) {
      fetchUserDevices(user.id);
    }
  };

  if (!user) {
    return (
      <Alert>
        <Shield className="h-4 w-4" />
        <AlertDescription>
          Please log in to manage your trusted devices.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Trusted Devices
            </CardTitle>
            <CardDescription>
              Manage devices that can log in without OTP verification. OTP is still required for all transactions.
            </CardDescription>
          </div>
          <Button
            variant="outline"
            onClick={handleRefreshDevices}
            disabled={deviceLoading}
            className="gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${deviceLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {deviceLoading ? (
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="w-6 h-6 animate-spin text-muted-foreground" />
            <span className="ml-2 text-muted-foreground">Loading devices...</span>
          </div>
        ) : trustedDevices.length === 0 ? (
          <Alert>
            <Shield className="h-4 w-4" />
            <AlertDescription>
              No trusted devices found. New devices will require OTP verification.
            </AlertDescription>
          </Alert>
        ) : (
          <div className="space-y-4">
            {trustedDevices.map((device: TrustedDevice) => {
              const isCurrentDevice = device.device_id === getCurrentDeviceId();
              
              return (
                <div key={device.id} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      {getDeviceIcon(device.device_name)}
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{device.device_name}</h3>
                          {isCurrentDevice && (
                            <Badge variant="outline" className="text-xs">Current Device</Badge>
                          )}
                          {device.is_trusted && (
                            <Badge variant="secondary" className="text-xs bg-green-100 text-green-800">
                              Trusted
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {device.user_agent && device.user_agent.length > 60 
                            ? `${device.user_agent.substring(0, 60)}...` 
                            : device.user_agent}
                        </p>
                      </div>
                    </div>
                    
                    {!isCurrentDevice && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRemoveDevice(device.device_id, device.device_name)}
                        className="gap-2 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                        Remove
                      </Button>
                    )}
                  </div>

                  <Separator />

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="text-muted-foreground">First Login</p>
                        <p className="font-medium">
                          {format(new Date(device.first_login_at), 'MMM dd, yyyy')}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="text-muted-foreground">Last Login</p>
                        <p className="font-medium">
                          {format(new Date(device.last_login_at), 'MMM dd, yyyy HH:mm')}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="text-muted-foreground">Location</p>
                        <p className="font-medium">
                          {device.location || 'Unknown'}
                        </p>
                        {device.ip_address && (
                          <p className="text-xs text-muted-foreground">
                            IP: {device.ip_address}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-muted-foreground">
                    <p>Total logins: {device.login_count}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <Alert>
          <Shield className="h-4 w-4" />
          <AlertDescription>
            <strong>Security Note:</strong> OTP verification is always required for all transactions 
            (wallet funding, withdrawals, payments) regardless of device trust status. Device trust 
            only affects login requirements.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
};