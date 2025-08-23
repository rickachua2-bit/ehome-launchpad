import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { DollarSign, Percent, Settings, TrendingUp } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface CommissionSettings {
  commission_type: 'percentage' | 'flat';
  commission_rate: number;
  flat_amount: number;
}

interface CommissionStats {
  total_earned: number;
  this_month: number;
  total_transactions: number;
  average_commission: number;
}

export const AdminCommissionSettings = () => {
  const [settings, setSettings] = useState<CommissionSettings>({
    commission_type: 'percentage',
    commission_rate: 0.10,
    flat_amount: 0
  });
  const [stats, setStats] = useState<CommissionStats>({
    total_earned: 0,
    this_month: 0,
    total_transactions: 0,
    average_commission: 0
  });
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchSettings();
    fetchStats();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('inspection_settings')
        .select('setting_key, setting_value')
        .in('setting_key', ['platform_commission_type', 'platform_commission_rate', 'platform_commission_flat_amount']);

      if (error) throw error;

      const settingsMap = data?.reduce((acc: any, item) => {
        acc[item.setting_key] = item.setting_value;
        return acc;
      }, {});

      setSettings({
        commission_type: settingsMap?.platform_commission_type || 'percentage',
        commission_rate: parseFloat(settingsMap?.platform_commission_rate || '0.10'),
        flat_amount: parseFloat(settingsMap?.platform_commission_flat_amount || '0')
      });
    } catch (error) {
      console.error('Error fetching settings:', error);
      toast({
        title: "Error",
        description: "Failed to load commission settings",
        variant: "destructive"
      });
    }
  };

  const fetchStats = async () => {
    try {
      setLoading(true);
      
      // Get commission earnings from escrow releases
      const { data: releases, error } = await supabase
        .from('escrow_releases')
        .select('platform_commission, created_at')
        .not('platform_commission', 'is', null)
        .gt('platform_commission', 0);

      if (error) throw error;

      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      
      let totalEarned = 0;
      let thisMonth = 0;
      
      releases?.forEach(release => {
        const commission = release.platform_commission || 0;
        totalEarned += commission;
        
        const releaseDate = new Date(release.created_at);
        if (releaseDate >= startOfMonth) {
          thisMonth += commission;
        }
      });

      const averageCommission = releases?.length ? totalEarned / releases.length : 0;

      setStats({
        total_earned: totalEarned,
        this_month: thisMonth,
        total_transactions: releases?.length || 0,
        average_commission: averageCommission
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async () => {
    try {
      setUpdating(true);

      const updates = [
        {
          setting_key: 'platform_commission_type',
          setting_value: settings.commission_type,
          updated_at: new Date().toISOString()
        },
        {
          setting_key: 'platform_commission_rate',
          setting_value: settings.commission_rate.toString(),
          updated_at: new Date().toISOString()
        },
        {
          setting_key: 'platform_commission_flat_amount',
          setting_value: settings.flat_amount.toString(),
          updated_at: new Date().toISOString()
        }
      ];

      for (const update of updates) {
        const { error } = await supabase
          .from('inspection_settings')
          .upsert(update, { onConflict: 'setting_key' });

        if (error) throw error;
      }

      toast({
        title: "Success",
        description: "Commission settings updated successfully"
      });

      // Refresh stats
      await fetchStats();
    } catch (error) {
      console.error('Error updating settings:', error);
      toast({
        title: "Error",
        description: "Failed to update commission settings",
        variant: "destructive"
      });
    } finally {
      setUpdating(false);
    }
  };

  const calculateCommission = (inspectionFee: number) => {
    if (settings.commission_type === 'percentage') {
      return inspectionFee * settings.commission_rate;
    } else {
      return settings.flat_amount;
    }
  };

  const sampleFees = [1000, 2500, 5000, 10000];

  return (
    <div className="space-y-6">
      {/* Commission Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-green-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total Earned</p>
                <p className="text-lg font-bold">₦{stats.total_earned.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">This Month</p>
                <p className="text-lg font-bold">₦{stats.this_month.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Settings className="h-4 w-4 text-purple-600" />
              <div>
                <p className="text-sm text-muted-foreground">Transactions</p>
                <p className="text-lg font-bold">{stats.total_transactions.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Percent className="h-4 w-4 text-orange-600" />
              <div>
                <p className="text-sm text-muted-foreground">Avg Commission</p>
                <p className="text-lg font-bold">₦{stats.average_commission.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Commission Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Commission Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Commission Type */}
          <div>
            <Label className="text-base font-semibold">Commission Type</Label>
            <div className="flex items-center gap-4 mt-2">
              <div className="flex items-center space-x-2">
                <Switch
                  id="commission-type"
                  checked={settings.commission_type === 'percentage'}
                  onCheckedChange={(checked) => 
                    setSettings(prev => ({ 
                      ...prev, 
                      commission_type: checked ? 'percentage' : 'flat' 
                    }))
                  }
                />
                <Label htmlFor="commission-type">
                  {settings.commission_type === 'percentage' ? 'Percentage' : 'Flat Amount'}
                </Label>
              </div>
              <Badge variant={settings.commission_type === 'percentage' ? 'default' : 'secondary'}>
                {settings.commission_type === 'percentage' ? 'Percentage Based' : 'Fixed Amount'}
              </Badge>
            </div>
          </div>

          <Separator />

          {/* Commission Rate/Amount */}
          {settings.commission_type === 'percentage' ? (
            <div>
              <Label htmlFor="commission-rate" className="text-base font-semibold">
                Commission Rate (%)
              </Label>
              <div className="flex items-center gap-2 mt-2">
                <Input
                  id="commission-rate"
                  type="number"
                  min="0"
                  max="1"
                  step="0.01"
                  value={settings.commission_rate}
                  onChange={(e) => setSettings(prev => ({ 
                    ...prev, 
                    commission_rate: parseFloat(e.target.value) || 0 
                  }))}
                  className="w-32"
                />
                <span className="text-sm text-muted-foreground">
                  ({(settings.commission_rate * 100).toFixed(1)}%)
                </span>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Enter as decimal (e.g., 0.10 for 10%)
              </p>
            </div>
          ) : (
            <div>
              <Label htmlFor="flat-amount" className="text-base font-semibold">
                Flat Commission Amount (₦)
              </Label>
              <Input
                id="flat-amount"
                type="number"
                min="0"
                step="1"
                value={settings.flat_amount}
                onChange={(e) => setSettings(prev => ({ 
                  ...prev, 
                  flat_amount: parseFloat(e.target.value) || 0 
                }))}
                className="w-48 mt-2"
                placeholder="Enter amount in NGN"
              />
            </div>
          )}

          <Separator />

          {/* Commission Preview */}
          <div>
            <Label className="text-base font-semibold">Commission Preview</Label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3">
              {sampleFees.map(fee => {
                const commission = calculateCommission(fee);
                const agentAmount = fee - commission;
                
                return (
                  <div key={fee} className="p-3 border rounded-lg bg-muted/20">
                    <p className="text-sm font-medium">Inspection Fee: ₦{fee.toLocaleString()}</p>
                    <p className="text-sm text-green-600">Commission: ₦{commission.toLocaleString()}</p>
                    <p className="text-sm text-blue-600">Agent Gets: ₦{agentAmount.toLocaleString()}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <Button onClick={updateSettings} disabled={updating}>
              {updating ? "Updating..." : "Save Changes"}
            </Button>
            <Button variant="outline" onClick={fetchSettings}>
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Current Settings Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Current Commission Structure</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="font-medium">Commission Type:</span>
              <Badge variant="outline">
                {settings.commission_type === 'percentage' ? 'Percentage' : 'Flat Amount'}
              </Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="font-medium">Rate/Amount:</span>
              <span className="font-mono">
                {settings.commission_type === 'percentage' 
                  ? `${(settings.commission_rate * 100).toFixed(1)}%` 
                  : `₦${settings.flat_amount.toLocaleString()}`
                }
              </span>
            </div>
            <Separator />
            <div className="text-sm text-muted-foreground">
              <p>• Commission is automatically deducted from inspection fees before releasing funds to agents</p>
              <p>• Refunds do not include commission deduction (full refund to users)</p>
              <p>• Partial refunds only apply commission to the agent's portion</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};