import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Shield, 
  Key, 
  Smartphone, 
  Bell, 
  Mail, 
  MessageSquare,
  Lock,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import { toast } from 'sonner';

export const SecuritySettings = () => {
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [notificationSettings, setNotificationSettings] = useState({
    email: {
      newProperties: true,
      inspections: true,
      payments: true,
      marketing: false
    },
    sms: {
      inspections: true,
      payments: true,
      security: true
    }
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const handlePasswordChange = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters long');
      return;
    }

    try {
      // In a real app, you would call your password change API here
      toast.success('Password changed successfully');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setIsChangingPassword(false);
    } catch (error) {
      toast.error('Failed to change password');
    }
  };

  const handleTwoFactorToggle = async (enabled: boolean) => {
    try {
      if (enabled) {
        // In a real app, you would set up 2FA here
        toast.success('Two-factor authentication enabled');
      } else {
        toast.success('Two-factor authentication disabled');
      }
      setTwoFactorEnabled(enabled);
    } catch (error) {
      toast.error('Failed to update two-factor authentication');
    }
  };

  const updateNotificationSetting = (type: 'email' | 'sms', setting: string, value: boolean) => {
    setNotificationSettings(prev => ({
      ...prev,
      [type]: {
        ...prev[type],
        [setting]: value
      }
    }));
    toast.success('Notification preference updated');
  };

  return (
    <div className="space-y-6">
      {/* Password Security */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5" />
            Password & Security
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Password Change */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold">Change Password</h3>
                <p className="text-sm text-muted-foreground">
                  Update your account password
                </p>
              </div>
              <Button 
                variant="outline" 
                onClick={() => setIsChangingPassword(!isChangingPassword)}
              >
                <Key className="h-4 w-4 mr-2" />
                {isChangingPassword ? 'Cancel' : 'Change Password'}
              </Button>
            </div>

            {isChangingPassword && (
              <div className="space-y-4 p-4 border rounded-lg bg-muted/50">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <Input
                    id="currentPassword"
                    type="password"
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  />
                </div>
                <Button onClick={handlePasswordChange} className="w-full">
                  Update Password
                </Button>
              </div>
            )}
          </div>

          {/* Two-Factor Authentication */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Smartphone className="h-5 w-5 text-primary" />
                <div>
                  <h3 className="font-semibold">Two-Factor Authentication</h3>
                  <p className="text-sm text-muted-foreground">
                    Add an extra layer of security to your account
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {twoFactorEnabled && (
                  <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300">
                    Enabled
                  </Badge>
                )}
                <Switch
                  checked={twoFactorEnabled}
                  onCheckedChange={handleTwoFactorToggle}
                />
              </div>
            </div>

            {twoFactorEnabled && (
              <Alert className="border-emerald-200 bg-emerald-50 dark:bg-emerald-950/20">
                <CheckCircle className="h-4 w-4 text-emerald-600" />
                <AlertDescription className="text-emerald-800 dark:text-emerald-200">
                  Two-factor authentication is active. You'll receive an OTP via SMS for sensitive operations.
                </AlertDescription>
              </Alert>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Notification Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notification Preferences
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Email Notifications */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">Email Notifications</h3>
            </div>
            <div className="space-y-3 pl-7">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">New Property Inquiries</p>
                  <p className="text-sm text-muted-foreground">Get notified when someone is interested in your properties</p>
                </div>
                <Switch
                  checked={notificationSettings.email.newProperties}
                  onCheckedChange={(value) => updateNotificationSetting('email', 'newProperties', value)}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Inspection Bookings</p>
                  <p className="text-sm text-muted-foreground">Get notified about scheduled inspections</p>
                </div>
                <Switch
                  checked={notificationSettings.email.inspections}
                  onCheckedChange={(value) => updateNotificationSetting('email', 'inspections', value)}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Payment Updates</p>
                  <p className="text-sm text-muted-foreground">Get notified about commission payments and transactions</p>
                </div>
                <Switch
                  checked={notificationSettings.email.payments}
                  onCheckedChange={(value) => updateNotificationSetting('email', 'payments', value)}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Marketing & Updates</p>
                  <p className="text-sm text-muted-foreground">Receive newsletters and product updates</p>
                </div>
                <Switch
                  checked={notificationSettings.email.marketing}
                  onCheckedChange={(value) => updateNotificationSetting('email', 'marketing', value)}
                />
              </div>
            </div>
          </div>

          {/* SMS Notifications */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">SMS Notifications</h3>
            </div>
            <div className="space-y-3 pl-7">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Inspection Reminders</p>
                  <p className="text-sm text-muted-foreground">SMS reminders for upcoming inspections</p>
                </div>
                <Switch
                  checked={notificationSettings.sms.inspections}
                  onCheckedChange={(value) => updateNotificationSetting('sms', 'inspections', value)}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Payment Alerts</p>
                  <p className="text-sm text-muted-foreground">Instant SMS for payment confirmations</p>
                </div>
                <Switch
                  checked={notificationSettings.sms.payments}
                  onCheckedChange={(value) => updateNotificationSetting('sms', 'payments', value)}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Security Alerts</p>
                  <p className="text-sm text-muted-foreground">SMS alerts for login attempts and security events</p>
                </div>
                <Switch
                  checked={notificationSettings.sms.security}
                  onCheckedChange={(value) => updateNotificationSetting('sms', 'security', value)}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Security Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Security Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert className="border-amber-200 bg-amber-50 dark:bg-amber-950/20">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <AlertDescription className="text-amber-800 dark:text-amber-200">
              <strong>Security Tips:</strong>
              <ul className="mt-2 space-y-1 text-sm">
                <li>• Use a strong, unique password for your eHomes account</li>
                <li>• Enable two-factor authentication for additional security</li>
                <li>• Never share your login credentials with others</li>
                <li>• Log out from shared or public devices</li>
                <li>• Keep your contact information up to date</li>
              </ul>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
};