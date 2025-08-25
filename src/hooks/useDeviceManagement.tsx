import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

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

interface DeviceFingerprint {
  device_id: string;
  device_name: string;
  user_agent: string;
  browser_info: {
    platform: string;
    language: string;
    screen_resolution: string;
    timezone: string;
  };
}

export const useDeviceManagement = () => {
  const [loading, setLoading] = useState(false);
  const [devices, setDevices] = useState<TrustedDevice[]>([]);
  const { toast } = useToast();

  const generateDeviceFingerprint = (): DeviceFingerprint => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    ctx?.fillText('Device fingerprint', 10, 10);
    const canvasFingerprint = canvas.toDataURL();

    const browserInfo = {
      platform: navigator.platform,
      language: navigator.language,
      screen_resolution: `${screen.width}x${screen.height}`,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      canvas_fingerprint: canvasFingerprint.substring(0, 50)
    };

    // Generate a unique device ID based on browser characteristics
    const deviceString = `${navigator.userAgent}${navigator.platform}${screen.width}x${screen.height}${navigator.language}${canvasFingerprint.substring(0, 20)}`;
    const deviceId = btoa(deviceString).replace(/[^a-zA-Z0-9]/g, '').substring(0, 32);

    // Generate a user-friendly device name
    const getDeviceName = (): string => {
      const ua = navigator.userAgent;
      
      if (ua.includes('Mobile') || ua.includes('Android')) {
        if (ua.includes('Chrome')) return 'Mobile Chrome';
        if (ua.includes('Safari')) return 'Mobile Safari';
        if (ua.includes('Firefox')) return 'Mobile Firefox';
        return 'Mobile Browser';
      }
      
      if (ua.includes('iPad')) return 'iPad';
      if (ua.includes('iPhone')) return 'iPhone';
      
      if (ua.includes('Macintosh')) {
        if (ua.includes('Chrome')) return 'Mac Chrome';
        if (ua.includes('Safari')) return 'Mac Safari';
        if (ua.includes('Firefox')) return 'Mac Firefox';
        return 'Mac Browser';
      }
      
      if (ua.includes('Windows')) {
        if (ua.includes('Chrome')) return 'Windows Chrome';
        if (ua.includes('Edge')) return 'Windows Edge';
        if (ua.includes('Firefox')) return 'Windows Firefox';
        return 'Windows Browser';
      }
      
      if (ua.includes('Linux')) {
        if (ua.includes('Chrome')) return 'Linux Chrome';
        if (ua.includes('Firefox')) return 'Linux Firefox';
        return 'Linux Browser';
      }
      
      return 'Unknown Device';
    };

    return {
      device_id: deviceId,
      device_name: getDeviceName(),
      user_agent: navigator.userAgent,
      browser_info: browserInfo
    };
  };

  const getLocationInfo = async (): Promise<{ ip?: string; location?: string }> => {
    try {
      // Try to get IP and location from a geolocation service
      const response = await fetch('https://ipapi.co/json/');
      if (response.ok) {
        const data = await response.json();
        return {
          ip: data.ip,
          location: `${data.city}, ${data.country_name}`
        };
      }
    } catch (error) {
      console.log('Could not get location info:', error);
    }
    return {};
  };

  const registerDevice = async (userId: string): Promise<{ is_new_device: boolean; is_trusted: boolean; requires_otp: boolean }> => {
    setLoading(true);
    try {
      const fingerprint = generateDeviceFingerprint();
      const locationInfo = await getLocationInfo();

      const { data, error } = await supabase.functions.invoke('device-management', {
        body: {
          action: 'register',
          user_id: userId,
          device_id: fingerprint.device_id,
          device_name: fingerprint.device_name,
          user_agent: fingerprint.user_agent,
          ip_address: locationInfo.ip,
          location: locationInfo.location,
          browser_info: fingerprint.browser_info
        }
      });

      if (error) {
        throw error;
      }

      if (!data.success) {
        throw new Error(data.error || 'Failed to register device');
      }

      return {
        is_new_device: data.is_new_device,
        is_trusted: data.is_trusted,
        requires_otp: data.requires_otp
      };
    } catch (error: any) {
      console.error('Device registration error:', error);
      toast({
        title: "Device Registration Failed",
        description: error.message || "Could not register device",
        variant: "destructive",
      });
      return { is_new_device: true, is_trusted: false, requires_otp: true };
    } finally {
      setLoading(false);
    }
  };

  const checkDeviceTrust = async (userId: string): Promise<{ is_trusted: boolean; requires_otp: boolean }> => {
    try {
      const fingerprint = generateDeviceFingerprint();

      const { data, error } = await supabase.functions.invoke('device-management', {
        body: {
          action: 'check_trust',
          user_id: userId,
          device_id: fingerprint.device_id
        }
      });

      if (error) {
        throw error;
      }

      return {
        is_trusted: data.is_trusted,
        requires_otp: data.requires_otp
      };
    } catch (error: any) {
      console.error('Device trust check error:', error);
      return { is_trusted: false, requires_otp: true };
    }
  };

  const trustCurrentDevice = async (userId: string): Promise<boolean> => {
    setLoading(true);
    try {
      const fingerprint = generateDeviceFingerprint();

      const { data, error } = await supabase.functions.invoke('device-management', {
        body: {
          action: 'trust_device',
          user_id: userId,
          device_id: fingerprint.device_id
        }
      });

      if (error) {
        throw error;
      }

      if (data.success) {
        toast({
          title: "Device Trusted",
          description: "This device has been added to your trusted devices",
        });
        return true;
      }

      return false;
    } catch (error: any) {
      console.error('Device trust error:', error);
      toast({
        title: "Failed to Trust Device",
        description: error.message || "Could not trust device",
        variant: "destructive",
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const removeDevice = async (userId: string, deviceId: string): Promise<boolean> => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('device-management', {
        body: {
          action: 'remove_device',
          user_id: userId,
          device_id: deviceId
        }
      });

      if (error) {
        throw error;
      }

      if (data.success) {
        toast({
          title: "Device Removed",
          description: "Device has been removed from your trusted devices",
        });
        
        // Refresh the devices list
        await fetchUserDevices(userId);
        return true;
      }

      return false;
    } catch (error: any) {
      console.error('Device removal error:', error);
      toast({
        title: "Failed to Remove Device",
        description: error.message || "Could not remove device",
        variant: "destructive",
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const fetchUserDevices = async (userId: string): Promise<void> => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('device-management', {
        body: {
          action: 'get_devices',
          user_id: userId
        }
      });

      if (error) {
        throw error;
      }

      if (data.success) {
        setDevices(data.devices || []);
      }
    } catch (error: any) {
      console.error('Fetch devices error:', error);
      toast({
        title: "Failed to Load Devices",
        description: error.message || "Could not load trusted devices",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getCurrentDeviceId = (): string => {
    const fingerprint = generateDeviceFingerprint();
    return fingerprint.device_id;
  };

  return {
    loading,
    devices,
    generateDeviceFingerprint,
    registerDevice,
    checkDeviceTrust,
    trustCurrentDevice,
    removeDevice,
    fetchUserDevices,
    getCurrentDeviceId
  };
};