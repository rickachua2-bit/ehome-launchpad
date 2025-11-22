import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { 
  Zap, 
  CheckCircle, 
  RefreshCw,
  AlertCircle,
  Loader2,
  ShieldCheck
} from 'lucide-react';

interface ProviderSettings {
  id: string;
  active_provider: 'payscribe' | 'vtpass';
  payscribe_enabled: boolean;
  vtpass_enabled: boolean;
  auto_failover: boolean;
  created_at: string;
  updated_at: string;
}

export function ProviderSwitcher() {
  const [settings, setSettings] = useState<ProviderSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('utilities_provider_settings')
        .select('*')
        .single();

      if (error) throw error;
      setSettings(data as ProviderSettings);
    } catch (error) {
      console.error('Error fetching provider settings:', error);
      toast({
        title: "Error",
        description: "Failed to fetch provider settings",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const updateActiveProvider = async (provider: 'payscribe' | 'vtpass') => {
    if (!settings) return;
    
    setUpdating(true);
    try {
      const { error } = await supabase
        .from('utilities_provider_settings')
        .update({ 
          active_provider: provider,
          updated_at: new Date().toISOString()
        })
        .eq('id', settings.id);

      if (error) throw error;

      setSettings({ ...settings, active_provider: provider });
      toast({
        title: "Provider Switched",
        description: `Active provider changed to ${provider.toUpperCase()}`,
      });
    } catch (error) {
      console.error('Error updating provider:', error);
      toast({
        title: "Error",
        description: "Failed to switch provider",
        variant: "destructive",
      });
    } finally {
      setUpdating(false);
    }
  };

  const toggleProviderEnabled = async (provider: 'payscribe' | 'vtpass', enabled: boolean) => {
    if (!settings) return;

    setUpdating(true);
    try {
      const updateData = provider === 'payscribe' 
        ? { payscribe_enabled: enabled }
        : { vtpass_enabled: enabled };

      const { error } = await supabase
        .from('utilities_provider_settings')
        .update({ 
          ...updateData,
          updated_at: new Date().toISOString()
        })
        .eq('id', settings.id);

      if (error) throw error;

      setSettings({ ...settings, ...updateData });
      toast({
        title: "Provider Status Updated",
        description: `${provider.toUpperCase()} ${enabled ? 'enabled' : 'disabled'}`,
      });
    } catch (error) {
      console.error('Error toggling provider:', error);
      toast({
        title: "Error",
        description: "Failed to update provider status",
        variant: "destructive",
      });
    } finally {
      setUpdating(false);
    }
  };

  const toggleAutoFailover = async (enabled: boolean) => {
    if (!settings) return;

    setUpdating(true);
    try {
      const { error } = await supabase
        .from('utilities_provider_settings')
        .update({ 
          auto_failover: enabled,
          updated_at: new Date().toISOString()
        })
        .eq('id', settings.id);

      if (error) throw error;

      setSettings({ ...settings, auto_failover: enabled });
      toast({
        title: "Auto-Failover Updated",
        description: `Auto-failover ${enabled ? 'enabled' : 'disabled'}`,
      });
    } catch (error) {
      console.error('Error toggling auto-failover:', error);
      toast({
        title: "Error",
        description: "Failed to update auto-failover",
        variant: "destructive",
      });
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
          <p className="text-muted-foreground mt-2">Loading provider settings...</p>
        </CardContent>
      </Card>
    );
  }

  if (!settings) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <AlertCircle className="h-8 w-8 mx-auto text-destructive mb-2" />
          <p className="text-muted-foreground">Failed to load provider settings</p>
          <Button onClick={fetchSettings} className="mt-4">
            <RefreshCw className="w-4 h-4 mr-2" />
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Active Provider Display */}
      <Card className="card-elevated border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-primary" />
            Active Payment Provider
          </CardTitle>
          <CardDescription>
            Currently routing all utility payments through this provider
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between p-6 bg-primary/5 rounded-lg">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-full">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{settings.active_provider.toUpperCase()}</p>
                <p className="text-sm text-muted-foreground">Primary payment processor</p>
              </div>
            </div>
            <Badge className="bg-success text-success-foreground text-base px-4 py-2">
              <CheckCircle className="w-4 h-4 mr-2" />
              Active
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Provider Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Payscribe Card */}
        <Card className={`card-elevated ${settings.active_provider === 'payscribe' ? 'border-primary/50' : ''}`}>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Payscribe</span>
              {settings.active_provider === 'payscribe' && (
                <Badge className="bg-primary text-primary-foreground">Primary</Badge>
              )}
            </CardTitle>
            <CardDescription>
              Nigerian bill payment provider
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="payscribe-enabled" className="text-base">Enable Provider</Label>
              <Switch
                id="payscribe-enabled"
                checked={settings.payscribe_enabled}
                onCheckedChange={(checked) => toggleProviderEnabled('payscribe', checked)}
                disabled={updating}
              />
            </div>
            
            {settings.payscribe_enabled && (
              <Button
                onClick={() => updateActiveProvider('payscribe')}
                disabled={settings.active_provider === 'payscribe' || updating}
                className="w-full"
              >
                {updating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Switching...
                  </>
                ) : settings.active_provider === 'payscribe' ? (
                  <>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Currently Active
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Switch to Payscribe
                  </>
                )}
              </Button>
            )}

            <div className="pt-4 border-t">
              <p className="text-sm text-muted-foreground mb-2">Services:</p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline">Airtime</Badge>
                <Badge variant="outline">Data</Badge>
                <Badge variant="outline">Electricity</Badge>
                <Badge variant="outline">Cable TV</Badge>
                <Badge variant="outline">Betting</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* VTPass Card */}
        <Card className={`card-elevated ${settings.active_provider === 'vtpass' ? 'border-primary/50' : ''}`}>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>VTPass</span>
              {settings.active_provider === 'vtpass' && (
                <Badge className="bg-primary text-primary-foreground">Primary</Badge>
              )}
            </CardTitle>
            <CardDescription>
              Comprehensive Nigerian utility platform
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="vtpass-enabled" className="text-base">Enable Provider</Label>
              <Switch
                id="vtpass-enabled"
                checked={settings.vtpass_enabled}
                onCheckedChange={(checked) => toggleProviderEnabled('vtpass', checked)}
                disabled={updating}
              />
            </div>
            
            {settings.vtpass_enabled && (
              <Button
                onClick={() => updateActiveProvider('vtpass')}
                disabled={settings.active_provider === 'vtpass' || updating}
                className="w-full"
              >
                {updating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Switching...
                  </>
                ) : settings.active_provider === 'vtpass' ? (
                  <>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Currently Active
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Switch to VTPass
                  </>
                )}
              </Button>
            )}

            <div className="pt-4 border-t">
              <p className="text-sm text-muted-foreground mb-2">Services:</p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline">Airtime</Badge>
                <Badge variant="outline">Data</Badge>
                <Badge variant="outline">Electricity</Badge>
                <Badge variant="outline">Cable TV</Badge>
                <Badge variant="outline">Betting</Badge>
                <Badge variant="outline">Exam Pins</Badge>
                <Badge variant="outline">Internet</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Auto-Failover Settings */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RefreshCw className="w-5 h-5" />
            Auto-Failover Configuration
          </CardTitle>
          <CardDescription>
            Automatically switch to backup provider if primary fails
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <div className="space-y-1">
              <Label htmlFor="auto-failover" className="text-base font-medium">
                Enable Auto-Failover
              </Label>
              <p className="text-sm text-muted-foreground">
                System will automatically route to backup provider if active provider fails
              </p>
            </div>
            <Switch
              id="auto-failover"
              checked={settings.auto_failover}
              onCheckedChange={toggleAutoFailover}
              disabled={updating}
            />
          </div>
        </CardContent>
      </Card>

      {/* Status Information */}
      <Card className="card-elevated border-success/20">
        <CardContent className="py-6">
          <div className="flex items-start gap-4">
            <CheckCircle className="w-5 h-5 text-success mt-1" />
            <div className="space-y-1">
              <p className="font-medium text-success">Provider Configuration Active</p>
              <p className="text-sm text-muted-foreground">
                Last updated: {new Date(settings.updated_at).toLocaleString()}
              </p>
              <p className="text-sm text-muted-foreground">
                {settings.payscribe_enabled && settings.vtpass_enabled 
                  ? 'Both providers enabled with failover support'
                  : settings.payscribe_enabled 
                  ? 'Only Payscribe enabled'
                  : settings.vtpass_enabled 
                  ? 'Only VTPass enabled'
                  : 'No providers enabled'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
