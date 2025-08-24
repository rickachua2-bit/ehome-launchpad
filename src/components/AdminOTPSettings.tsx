import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Save, Shield, Clock, RefreshCcw, AlertTriangle } from 'lucide-react';

interface OTPSettings {
  id: string;
  signup_enabled: boolean;
  login_enabled: boolean;
  password_reset_enabled: boolean;
  wallet_funding_enabled: boolean;
  fund_transfer_enabled: boolean;
  withdrawals_enabled: boolean;
  property_transactions_enabled: boolean;
  otp_expiry_minutes: number;
  max_attempts: number;
  resend_cooldown_seconds: number;
}

export const AdminOTPSettings = () => {
  const [settings, setSettings] = useState<OTPSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('otp_settings')
        .select('*')
        .single();

      if (error) {
        console.error('Error fetching OTP settings:', error);
        toast({
          title: "Error",
          description: "Failed to load OTP settings",
          variant: "destructive",
        });
        return;
      }

      setSettings(data);
    } catch (error) {
      console.error('Error:', error);
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async () => {
    if (!settings) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('otp_settings')
        .update({
          signup_enabled: settings.signup_enabled,
          login_enabled: settings.login_enabled,
          password_reset_enabled: settings.password_reset_enabled,
          wallet_funding_enabled: settings.wallet_funding_enabled,
          fund_transfer_enabled: settings.fund_transfer_enabled,
          withdrawals_enabled: settings.withdrawals_enabled,
          property_transactions_enabled: settings.property_transactions_enabled,
          otp_expiry_minutes: settings.otp_expiry_minutes,
          max_attempts: settings.max_attempts,
          resend_cooldown_seconds: settings.resend_cooldown_seconds,
        })
        .eq('id', settings.id);

      if (error) {
        throw error;
      }

      toast({
        title: "Settings Saved",
        description: "OTP settings have been updated successfully",
      });
    } catch (error: any) {
      console.error('Error saving settings:', error);
      toast({
        title: "Save Failed",
        description: error.message || "Failed to save OTP settings",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const updateSetting = (key: keyof OTPSettings, value: any) => {
    if (!settings) return;
    setSettings({ ...settings, [key]: value });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!settings) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          Failed to load OTP settings. Please refresh the page.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">OTP Security Settings</h2>
          <p className="text-muted-foreground">
            Configure when OTP verification is required for enhanced security
          </p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Save Changes
            </>
          )}
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Authentication OTP Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Authentication Security
            </CardTitle>
            <CardDescription>
              OTP requirements for user authentication flows
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Signup Verification</Label>
                <p className="text-sm text-muted-foreground">
                  Require OTP for new account creation
                </p>
              </div>
              <Switch
                checked={settings.signup_enabled}
                onCheckedChange={(checked) => updateSetting('signup_enabled', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Login Verification</Label>
                <p className="text-sm text-muted-foreground">
                  Require OTP for user login (2FA)
                </p>
              </div>
              <Switch
                checked={settings.login_enabled}
                onCheckedChange={(checked) => updateSetting('login_enabled', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Password Reset</Label>
                <p className="text-sm text-muted-foreground">
                  Require OTP for password reset
                </p>
              </div>
              <Switch
                checked={settings.password_reset_enabled}
                onCheckedChange={(checked) => updateSetting('password_reset_enabled', checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Financial OTP Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Financial Security
            </CardTitle>
            <CardDescription>
              OTP requirements for financial transactions
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Wallet Funding</Label>
                <p className="text-sm text-muted-foreground">
                  Require OTP for wallet deposits
                </p>
              </div>
              <Switch
                checked={settings.wallet_funding_enabled}
                onCheckedChange={(checked) => updateSetting('wallet_funding_enabled', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Fund Transfers</Label>
                <p className="text-sm text-muted-foreground">
                  Require OTP for money transfers
                </p>
              </div>
              <Switch
                checked={settings.fund_transfer_enabled}
                onCheckedChange={(checked) => updateSetting('fund_transfer_enabled', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Withdrawals</Label>
                <p className="text-sm text-muted-foreground">
                  Require OTP for wallet withdrawals
                </p>
              </div>
              <Switch
                checked={settings.withdrawals_enabled}
                onCheckedChange={(checked) => updateSetting('withdrawals_enabled', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Property Transactions</Label>
                <p className="text-sm text-muted-foreground">
                  Require OTP for property bookings
                </p>
              </div>
              <Switch
                checked={settings.property_transactions_enabled}
                onCheckedChange={(checked) => updateSetting('property_transactions_enabled', checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Security Parameters */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Security Parameters
            </CardTitle>
            <CardDescription>
              Configure OTP expiry time, attempt limits, and resend cooldown
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="expiry">OTP Expiry Time (minutes)</Label>
                <Input
                  id="expiry"
                  type="number"
                  min="1"
                  max="60"
                  value={settings.otp_expiry_minutes}
                  onChange={(e) => updateSetting('otp_expiry_minutes', parseInt(e.target.value) || 10)}
                />
                <p className="text-xs text-muted-foreground">
                  How long OTP codes remain valid (1-60 minutes)
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="attempts">Maximum Attempts</Label>
                <Input
                  id="attempts"
                  type="number"
                  min="3"
                  max="10"
                  value={settings.max_attempts}
                  onChange={(e) => updateSetting('max_attempts', parseInt(e.target.value) || 5)}
                />
                <p className="text-xs text-muted-foreground">
                  Failed attempts before blocking (3-10)
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="cooldown">Resend Cooldown (seconds)</Label>
                <Input
                  id="cooldown"
                  type="number"
                  min="30"
                  max="300"
                  value={settings.resend_cooldown_seconds}
                  onChange={(e) => updateSetting('resend_cooldown_seconds', parseInt(e.target.value) || 60)}
                />
                <p className="text-xs text-muted-foreground">
                  Wait time before allowing resend (30-300 seconds)
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Security Notice */}
        <Card className="md:col-span-2">
          <CardContent className="pt-6">
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>Security Notice:</strong> Disabling OTP verification reduces security. 
                We recommend keeping OTP enabled for all financial transactions and sensitive operations.
                Changes take effect immediately for new requests.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};