import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { 
  Shield, 
  Search, 
  Users, 
  Smartphone, 
  Monitor, 
  Tablet, 
  Trash2, 
  AlertTriangle,
  RefreshCw,
  Eye,
  Ban
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

interface TrustedDevice {
  id: string;
  device_id: string;
  device_name: string;
  user_agent?: string;
  ip_address?: string;
  location?: string;
  is_trusted: boolean;
  first_login_at: string;
  last_login_at: string;
  login_count: number;
  user_email?: string;
  user_name?: string;
  user_id: string;
}

interface DeviceStats {
  total_devices: number;
  trusted_devices: number;
  active_users_with_devices: number;
  recent_new_devices: number;
}

export const AdminTrustedDevicesManagement = () => {
  const [devices, setDevices] = useState<TrustedDevice[]>([]);
  const [stats, setStats] = useState<DeviceStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredDevices, setFilteredDevices] = useState<TrustedDevice[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    fetchDevicesAndStats();
  }, []);

  useEffect(() => {
    // Filter devices based on search term
    const filtered = devices.filter(device => 
      device.device_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      device.user_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      device.user_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      device.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      device.ip_address?.includes(searchTerm)
    );
    setFilteredDevices(filtered);
  }, [devices, searchTerm]);

  const fetchDevicesAndStats = async () => {
    setLoading(true);
    try {
      // Fetch all trusted devices
      const { data: devicesData, error: devicesError } = await supabase
        .from('trusted_devices')
        .select('*')
        .eq('is_active', true)
        .order('last_login_at', { ascending: false });

      if (devicesError) {
        throw devicesError;
      }

      // Get user emails for each device
      const deviceUserIds = [...new Set(devicesData.map(d => d.user_id))];
      const { data: usersData, error: usersError } = await supabase
        .from('users')
        .select('id, email, name')
        .in('id', deviceUserIds);

      if (usersError) {
        console.error('Error fetching users:', usersError);
      }

      // Create user lookup map
      const userLookup = new Map(usersData?.map(u => [u.id, u]) || []);

      const formattedDevices = devicesData.map(device => ({
        ...device,
        user_email: userLookup.get(device.user_id)?.email || 'Unknown',
        user_name: userLookup.get(device.user_id)?.name || 'Unknown',
        ip_address: device.ip_address as string || undefined,
        location: device.location || undefined
      }));

      setDevices(formattedDevices);

      // Calculate stats
      const totalDevices = formattedDevices.length;
      const trustedDevices = formattedDevices.filter(d => d.is_trusted).length;
      const activeUsers = new Set(formattedDevices.map(d => d.user_id)).size;
      const recentDevices = formattedDevices.filter(d => 
        new Date(d.first_login_at) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      ).length;

      setStats({
        total_devices: totalDevices,
        trusted_devices: trustedDevices,
        active_users_with_devices: activeUsers,
        recent_new_devices: recentDevices
      });

    } catch (error: any) {
      console.error('Error fetching devices:', error);
      toast({
        title: "Error",
        description: "Failed to load trusted devices data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getDeviceIcon = (deviceName: string) => {
    const name = deviceName.toLowerCase();
    if (name.includes('mobile') || name.includes('iphone') || name.includes('android')) {
      return <Smartphone className="w-4 h-4 text-primary" />;
    }
    if (name.includes('ipad') || name.includes('tablet')) {
      return <Tablet className="w-4 h-4 text-primary" />;
    }
    return <Monitor className="w-4 h-4 text-primary" />;
  };

  const handleRevokeDevice = async (deviceId: string, deviceName: string, userEmail: string) => {
    if (!confirm(`Are you sure you want to revoke trust for "${deviceName}" (${userEmail})? The user will need OTP verification for future logins from this device.`)) {
      return;
    }

    try {
      const { data, error } = await supabase.functions.invoke('device-management', {
        body: {
          action: 'remove_device',
          user_id: devices.find(d => d.device_id === deviceId)?.user_id,
          device_id: deviceId
        }
      });

      if (error) {
        throw error;
      }

      if (data.success) {
        toast({
          title: "Device Trust Revoked",
          description: `Trust revoked for ${deviceName}`,
        });
        fetchDevicesAndStats(); // Refresh data
      }
    } catch (error: any) {
      console.error('Error revoking device:', error);
      toast({
        title: "Error",
        description: "Failed to revoke device trust",
        variant: "destructive",
      });
    }
  };

  const handleBulkRevoke = async (userEmail: string) => {
    const userDevices = devices.filter(d => d.user_email === userEmail && d.is_trusted);
    
    if (userDevices.length === 0) {
      toast({
        title: "No Trusted Devices",
        description: "This user has no trusted devices to revoke",
        variant: "destructive",
      });
      return;
    }

    if (!confirm(`Revoke trust for all ${userDevices.length} devices belonging to ${userEmail}?`)) {
      return;
    }

    try {
      const userId = userDevices[0].user_id;
      
      // Revoke all devices for this user
      const { error } = await supabase
        .from('trusted_devices')
        .update({ 
          is_trusted: false,
          is_active: false,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', userId);

      if (error) {
        throw error;
      }

      toast({
        title: "All Devices Revoked",
        description: `Revoked trust for all devices belonging to ${userEmail}`,
      });
      fetchDevicesAndStats();
    } catch (error: any) {
      console.error('Error revoking all devices:', error);
      toast({
        title: "Error",
        description: "Failed to revoke all devices",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <RefreshCw className="w-6 h-6 animate-spin text-muted-foreground" />
        <span className="ml-2 text-muted-foreground">Loading devices...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Devices</p>
                  <p className="text-2xl font-bold">{stats.total_devices}</p>
                </div>
                <Shield className="w-8 h-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Trusted Devices</p>
                  <p className="text-2xl font-bold text-green-600">{stats.trusted_devices}</p>
                </div>
                <Shield className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Users</p>
                  <p className="text-2xl font-bold">{stats.active_users_with_devices}</p>
                </div>
                <Users className="w-8 h-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">New This Week</p>
                  <p className="text-2xl font-bold text-blue-600">{stats.recent_new_devices}</p>
                </div>
                <AlertTriangle className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Management Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Trusted Devices Management
              </CardTitle>
              <CardDescription>
                Monitor and manage trusted devices across all users. Revoke device trust to enforce OTP verification.
              </CardDescription>
            </div>
            <Button onClick={fetchDevicesAndStats} variant="outline" className="gap-2">
              <RefreshCw className="w-4 h-4" />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search */}
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by device name, user email, location, or IP..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-md"
            />
          </div>

          {/* Devices Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Device</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Trust Status</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Last Login</TableHead>
                  <TableHead>Logins</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDevices.map((device) => (
                  <TableRow key={device.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getDeviceIcon(device.device_name)}
                        <div>
                          <p className="font-medium">{device.device_name}</p>
                          <p className="text-xs text-muted-foreground">
                            {device.device_id.substring(0, 8)}...
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{device.user_name}</p>
                        <p className="text-xs text-muted-foreground">{device.user_email}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant={device.is_trusted ? "secondary" : "outline"}
                        className={device.is_trusted ? "bg-green-100 text-green-800" : ""}
                      >
                        {device.is_trusted ? "Trusted" : "Untrusted"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-sm">{device.location || "Unknown"}</p>
                        <p className="text-xs text-muted-foreground">{device.ip_address}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm">
                        {format(new Date(device.last_login_at), 'MMM dd, HH:mm')}
                      </p>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm">{device.login_count}</p>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {device.is_trusted && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleRevokeDevice(device.device_id, device.device_name, device.user_email!)}
                            className="gap-1 text-destructive hover:text-destructive"
                          >
                            <Ban className="w-3 h-3" />
                            Revoke
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleBulkRevoke(device.user_email!)}
                          className="gap-1"
                        >
                          <Trash2 className="w-3 h-3" />
                          Revoke All
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {filteredDevices.length === 0 && (
              <div className="p-8 text-center text-muted-foreground">
                {searchTerm ? 'No devices found matching your search' : 'No trusted devices found'}
              </div>
            )}
          </div>

          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>Security Note:</strong> Revoking device trust will require users to verify with OTP 
              when logging in from those devices. Transaction OTPs are always required regardless of device trust status.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
};