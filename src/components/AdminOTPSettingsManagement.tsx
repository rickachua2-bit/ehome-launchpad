import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, Shield, Clock, RefreshCw, AlertTriangle, CheckCircle, TestTube, Settings } from 'lucide-react';

interface OTPSettings {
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

const AdminOTPSettingsManagement = () => {
  const [settings, setSettings] = useState<OTPSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testingOTP, setTestingOTP] = useState(false);
  const { toast } = useToast();

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('otp_settings')
        .select('*')
        .single();

      if (error) {
        console.error('Error fetching OTP settings:', error);
        return;
      }

      setSettings(data);
    } catch (error) {
      console.error('Error fetching OTP settings:', error);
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
        .update(settings)
        .eq('id', (await supabase.from('otp_settings').select('id').single()).data?.id);

      if (error) {
        toast({
          title: "Error",
          description: "Failed to save OTP settings",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Success",
        description: "OTP settings saved successfully",
      });
    } catch (error) {
      console.error('Error saving settings:', error);
      toast({
        title: "Error",
        description: "Failed to save OTP settings",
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
        <Loader2 className="w-6 h-6 animate-spin" />
        <span className="ml-2">Loading OTP settings...</span>
      </div>
    );
  }

  if (!settings) {
    return (
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          Failed to load OTP settings. Please try refreshing the page.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            OTP Security Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Authentication Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Authentication</h3>
              <Badge variant="outline">Core Security</Badge>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <Label htmlFor="signup-otp">Signup Verification</Label>
                  <p className="text-sm text-muted-foreground">Require OTP for new account registration</p>
                </div>
                <Switch
                  id="signup-otp"
                  checked={settings.signup_enabled}
                  onCheckedChange={(checked) => updateSetting('signup_enabled', checked)}
                />
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <Label htmlFor="login-otp">Login Verification (2FA)</Label>
                  <p className="text-sm text-muted-foreground">Require OTP for every login</p>
                </div>
                <Switch
                  id="login-otp"
                  checked={settings.login_enabled}
                  onCheckedChange={(checked) => updateSetting('login_enabled', checked)}
                />
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <Label htmlFor="reset-otp">Password Reset</Label>
                  <p className="text-sm text-muted-foreground">Require OTP for password resets</p>
                </div>
                <Switch
                  id="reset-otp"
                  checked={settings.password_reset_enabled}
                  onCheckedChange={(checked) => updateSetting('password_reset_enabled', checked)}
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Financial Security Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Financial Security</h3>
              <Badge variant="destructive">High Security</Badge>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <Label htmlFor="wallet-funding">Wallet Funding</Label>
                  <p className="text-sm text-muted-foreground">Verify deposits to wallet</p>
                </div>
                <Switch
                  id="wallet-funding"
                  checked={settings.wallet_funding_enabled}
                  onCheckedChange={(checked) => updateSetting('wallet_funding_enabled', checked)}
                />
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <Label htmlFor="transfers">Fund Transfers</Label>
                  <p className="text-sm text-muted-foreground">Verify money transfers</p>
                </div>
                <Switch
                  id="transfers"
                  checked={settings.fund_transfer_enabled}
                  onCheckedChange={(checked) => updateSetting('fund_transfer_enabled', checked)}
                />
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <Label htmlFor="withdrawals">Withdrawals</Label>
                  <p className="text-sm text-muted-foreground">Verify withdrawal requests</p>
                </div>
                <Switch
                  id="withdrawals"
                  checked={settings.withdrawals_enabled}
                  onCheckedChange={(checked) => updateSetting('withdrawals_enabled', checked)}
                />
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <Label htmlFor="property-transactions">Property Transactions</Label>
                  <p className="text-sm text-muted-foreground">Verify large property payments</p>
                </div>
                <Switch
                  id="property-transactions"
                  checked={settings.property_transactions_enabled}
                  onCheckedChange={(checked) => updateSetting('property_transactions_enabled', checked)}
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Security Parameters */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              <h3 className="text-lg font-medium">Security Parameters</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="expiry-minutes">OTP Expiry (Minutes)</Label>
                <Input
                  id="expiry-minutes"
                  type="number"
                  min="1"
                  max="30"
                  value={settings.otp_expiry_minutes}
                  onChange={(e) => updateSetting('otp_expiry_minutes', parseInt(e.target.value))}
                />
                <p className="text-xs text-muted-foreground">How long OTP codes remain valid</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="max-attempts">Max Attempts</Label>
                <Input
                  id="max-attempts"
                  type="number"
                  min="1"
                  max="10"
                  value={settings.max_attempts}
                  onChange={(e) => updateSetting('max_attempts', parseInt(e.target.value))}
                />
                <p className="text-xs text-muted-foreground">Maximum OTP verification attempts</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="resend-cooldown">Resend Cooldown (Seconds)</Label>
                <Input
                  id="resend-cooldown"
                  type="number"
                  min="30"
                  max="300"
                  value={settings.resend_cooldown_seconds}
                  onChange={(e) => updateSetting('resend_cooldown_seconds', parseInt(e.target.value))}
                />
                <p className="text-xs text-muted-foreground">Time before allowing OTP resend</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Security Notice */}
          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              <strong>Security Notice:</strong> OTP verification adds an extra layer of security to your platform. 
              All OTP codes are sent via your configured SMTP service and expire automatically after the specified time.
            </AlertDescription>
          </Alert>

          <div className="flex justify-end gap-2">
            <Button 
              onClick={async () => {
                setTestingOTP(true);
                try {
                  const { data: userData } = await supabase.auth.getUser();
                  const recipient = userData?.user?.email;
                  
                  if (!recipient) {
                    toast({
                      title: "Cannot Test OTP",
                      description: "Please log in to test OTP functionality",
                      variant: "destructive",
                    });
                    return;
                  }

                  console.log('Sending test OTP to:', recipient);

                  const { data, error } = await supabase.functions.invoke('otp-smtp-sender', {
                    body: {
                      email: recipient,
                      purpose: 'test',
                      test_mode: true
                    }
                  });

                  console.log('OTP response:', { data, error });

                  if (error || !data?.success) {
                    toast({
                      title: "OTP Test Failed",
                      description: data?.message || error?.message || "Failed to send test OTP. Please check your email settings.",
                      variant: "destructive",
                    });
                  } else {
                    toast({
                      title: "✅ Test OTP Sent Successfully!",
                      description: `A test OTP has been sent to ${recipient}. Check your inbox (and spam folder). The OTP expires in ${data.expires_in_minutes || 10} minutes.`,
                    });
                  }
                } catch (error: any) {
                  console.error('Test OTP error:', error);
                  toast({
                    title: "OTP Test Error",
                    description: error.message || "An unexpected error occurred while sending test OTP",
                    variant: "destructive",
                  });
                } finally {
                  setTestingOTP(false);
                }
              }}
              variant="outline"
              disabled={testingOTP || saving}
              className="flex items-center gap-2"
            >
              {testingOTP ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending Test OTP...
                </>
              ) : (
                <>
                  <TestTube className="h-4 w-4" />
                  Send Test OTP
                </>
              )}
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving Changes...
                </>
              ) : (
                <>
                  <Settings className="mr-2 h-4 w-4" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminOTPSettingsManagement;