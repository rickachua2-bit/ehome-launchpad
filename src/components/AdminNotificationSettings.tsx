import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, Bell, Mail, Send, CheckCircle2, Clock } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';

interface NotificationSetting {
  id: string;
  setting_key: string;
  setting_value: string;
  setting_type: string;
  description: string;
  category: string;
  is_active: boolean;
}

export const AdminNotificationSettings = () => {
  const [settings, setSettings] = useState<NotificationSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('notification_settings')
        .select('*')
        .order('category', { ascending: true });

      if (error) throw error;
      setSettings(data || []);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const updateSetting = (key: string, value: string) => {
    setSettings(settings.map(s => 
      s.setting_key === key ? { ...s, setting_value: value } : s
    ));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const updates = settings.map(setting => ({
        id: setting.id,
        setting_value: setting.setting_value,
      }));

      for (const update of updates) {
        const { error } = await supabase
          .from('notification_settings')
          .update({ setting_value: update.setting_value })
          .eq('id', update.id);

        if (error) throw error;
      }

      toast({
        title: 'Success',
        description: 'Notification settings saved successfully',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const sendTestReminder = async () => {
    setSendingTest(true);
    try {
      const { data, error } = await supabase.functions.invoke('agent-verification-reminder', {
        body: {}
      });

      if (error) throw error;

      toast({
        title: 'Test Successful',
        description: data.message || 'Test verification reminders sent',
      });
    } catch (error: any) {
      toast({
        title: 'Test Failed',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setSendingTest(false);
    }
  };

  const getSetting = (key: string) => settings.find(s => s.setting_key === key);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const verificationSettings = settings.filter(s => s.category === 'verification');
  const messageSettings = settings.filter(s => s.category === 'message');
  const generalSettings = settings.filter(s => s.category === 'general');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Notification Settings</h2>
          <p className="text-sm text-muted-foreground">Configure automated notifications for agents and users</p>
        </div>
        <Badge variant="outline" className="text-primary border-primary">
          <Bell className="h-3 w-3 mr-1" />
          Active
        </Badge>
      </div>

      {/* Verification Reminders */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-primary" />
            Verification Reminders
          </CardTitle>
          <CardDescription>
            Automated email reminders for unverified agents
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {verificationSettings.map((setting) => (
            <div key={setting.id} className="flex items-center justify-between py-3 border-b last:border-0">
              <div className="space-y-1 flex-1">
                <Label htmlFor={setting.setting_key} className="text-sm font-medium">
                  {setting.description}
                </Label>
              </div>
              <div className="ml-4">
                {setting.setting_type === 'boolean' ? (
                  <Switch
                    id={setting.setting_key}
                    checked={setting.setting_value === 'true'}
                    onCheckedChange={(checked) => updateSetting(setting.setting_key, checked.toString())}
                  />
                ) : setting.setting_type === 'number' ? (
                  <Input
                    id={setting.setting_key}
                    type="number"
                    value={setting.setting_value}
                    onChange={(e) => updateSetting(setting.setting_key, e.target.value)}
                    className="w-24"
                  />
                ) : setting.setting_key === 'agent_verification_reminder_frequency' ? (
                  <Select
                    value={setting.setting_value}
                    onValueChange={(value) => updateSetting(setting.setting_key, value)}
                  >
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    id={setting.setting_key}
                    value={setting.setting_value}
                    onChange={(e) => updateSetting(setting.setting_key, e.target.value)}
                    className="w-48"
                  />
                )}
              </div>
            </div>
          ))}
          
          <Separator />
          
          <div className="flex justify-end">
            <Button
              variant="outline"
              size="sm"
              onClick={sendTestReminder}
              disabled={sendingTest}
            >
              {sendingTest ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Sending Test...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Send Test Reminders
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Message Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-primary" />
            Message Notifications
          </CardTitle>
          <CardDescription>
            Instant email alerts when agents receive new messages
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {messageSettings.map((setting) => (
            <div key={setting.id} className="flex items-center justify-between py-3 border-b last:border-0">
              <div className="space-y-1 flex-1">
                <Label htmlFor={setting.setting_key} className="text-sm font-medium">
                  {setting.description}
                </Label>
              </div>
              <div className="ml-4">
                {setting.setting_type === 'boolean' ? (
                  <Switch
                    id={setting.setting_key}
                    checked={setting.setting_value === 'true'}
                    onCheckedChange={(checked) => updateSetting(setting.setting_key, checked.toString())}
                  />
                ) : setting.setting_type === 'number' ? (
                  <Input
                    id={setting.setting_key}
                    type="number"
                    value={setting.setting_value}
                    onChange={(e) => updateSetting(setting.setting_key, e.target.value)}
                    className="w-24"
                  />
                ) : (
                  <Input
                    id={setting.setting_key}
                    value={setting.setting_value}
                    onChange={(e) => updateSetting(setting.setting_key, e.target.value)}
                    className="w-48"
                  />
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* General Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            General Notification Settings
          </CardTitle>
          <CardDescription>
            Global notification configuration
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {generalSettings.map((setting) => (
            <div key={setting.id} className="flex items-center justify-between py-3 border-b last:border-0">
              <div className="space-y-1 flex-1">
                <Label htmlFor={setting.setting_key} className="text-sm font-medium">
                  {setting.description}
                </Label>
              </div>
              <div className="ml-4">
                {setting.setting_type === 'boolean' ? (
                  <Switch
                    id={setting.setting_key}
                    checked={setting.setting_value === 'true'}
                    onCheckedChange={(checked) => updateSetting(setting.setting_key, checked.toString())}
                  />
                ) : (
                  <Input
                    id={setting.setting_key}
                    value={setting.setting_value}
                    onChange={(e) => updateSetting(setting.setting_key, e.target.value)}
                    className="w-64"
                  />
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={fetchSettings}>
          Cancel
        </Button>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            'Save All Changes'
          )}
        </Button>
      </div>

      {/* Info Card */}
      <Card className="bg-muted/50 border-primary/20">
        <CardContent className="pt-6">
          <div className="flex gap-3">
            <div className="flex-shrink-0">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Bell className="h-5 w-5 text-primary" />
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium">Notification System Status</p>
              <p className="text-sm text-muted-foreground">
                All notifications use your configured SMTP settings. Messages are sent automatically when triggers are activated.
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                💡 <strong>Tip:</strong> Enable test mode to send notifications only to admin emails during configuration.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
