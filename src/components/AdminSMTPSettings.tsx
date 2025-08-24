import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Mail, Shield, TestTube, CheckCircle, XCircle } from "lucide-react";

interface SMTPSettings {
  id?: string;
  smtp_host: string;
  smtp_port: number;
  encryption_type: string;
  smtp_username: string;
  smtp_password: string; // This will be the plain password for editing
  from_email: string;
  from_name: string;
  is_enabled: boolean;
  use_default_supabase: boolean;
  test_email_status?: string;
  test_email_sent_at?: string;
}

export function AdminSMTPSettings() {
  const [settings, setSettings] = useState<SMTPSettings>({
    smtp_host: "",
    smtp_port: 587,
    encryption_type: "TLS",
    smtp_username: "",
    smtp_password: "",
    from_email: "noreply@ehomes.com",
    from_name: "eHomes",
    is_enabled: false,
    use_default_supabase: true
  });
  
  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testEmail, setTestEmail] = useState("");
  const [saveLoading, setSaveLoading] = useState(false);
  const { toast } = useToast();

  const loadSettings = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('smtp_settings')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (data && !error) {
        setSettings(prev => ({
          ...prev,
          id: data.id,
          smtp_host: data.smtp_host || "",
          smtp_port: data.smtp_port || 587,
          encryption_type: data.encryption_type || "TLS",
          smtp_username: data.smtp_username || "",
          smtp_password: "", // Don't show encrypted password
          from_email: data.from_email || "noreply@ehomes.com",
          from_name: data.from_name || "eHomes",
          is_enabled: data.is_enabled || false,
          use_default_supabase: data.use_default_supabase ?? true,
          test_email_status: data.test_email_status,
          test_email_sent_at: data.test_email_sent_at
        }));
      }
    } catch (error) {
      console.error('Error loading SMTP settings:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSaveSettings = async () => {
    // Validate required fields first
    const validationErrors = [];
    
    if (!settings.smtp_host?.trim()) {
      validationErrors.push("SMTP Host is required");
    }
    if (!settings.smtp_port) {
      validationErrors.push("SMTP Port is required");  
    }
    if (!settings.smtp_username?.trim()) {
      validationErrors.push("SMTP Username is required");
    }
    if (!settings.from_email?.trim()) {
      validationErrors.push("From Email is required");
    }
    
    // Password required for new setup or if changing password
    if (!settings.smtp_password?.trim() && !settings.id) {
      validationErrors.push("SMTP Password is required for initial setup");
    }

    if (validationErrors.length > 0) {
      toast({
        title: "Required Fields Missing", 
        description: validationErrors.join(". "),
        variant: "destructive",
      });
      return;
    }

    setSaveLoading(true);
    try {
      // Always test connection before saving to ensure configuration is valid
      const testResult = await supabase.functions.invoke('smtp-test-connection', {
        body: {
          smtp_host: settings.smtp_host?.trim(),
          smtp_port: settings.smtp_port,
          encryption_type: settings.encryption_type,
          smtp_username: settings.smtp_username?.trim(), 
          smtp_password: settings.smtp_password?.trim() || '', 
          from_email: settings.from_email?.trim(),
          from_name: settings.from_name?.trim(),
          test_email: settings.from_email?.trim(), // Send test to configured from email
          force_save: true // Force save configuration if test passes
        }
      });

      if (testResult.error) throw testResult.error;

      if (testResult.data?.success) {
        toast({
          title: "SMTP Settings Saved & Activated",
          description: "Configuration validated and activated successfully. All emails will now use SMTP.",
        });
        
        // Mark SMTP as active and disable any fallback systems
        await supabase
          .from('email_provider_settings')
          .upsert({
            primary_provider: 'smtp',
            priority_order: ['smtp'],
            enable_fallback: false,
            created_by: (await supabase.auth.getUser()).data.user?.id
          });
          
      } else {
        toast({
          title: "SMTP Configuration Failed",
          description: testResult.data?.message || "SMTP validation failed. Configuration not saved.",
          variant: "destructive",
        });
      }

      await loadSettings(); // Reload to get updated data
    } catch (error: any) {
      console.error('Error saving SMTP settings:', error);
      toast({
        title: "Save Failed",
        description: error?.message || "Failed to save SMTP settings",
        variant: "destructive",
      });
    } finally {
      setSaveLoading(false);
    }
  };

  const handleTestConnection = async () => {
    // Validate required fields first
    const validationErrors = [];
    
    if (!settings.smtp_host?.trim()) {
      validationErrors.push("SMTP Host is required");
    }
    if (!settings.smtp_port) {
      validationErrors.push("SMTP Port is required");
    }
    if (!settings.smtp_username?.trim()) {
      validationErrors.push("SMTP Username is required");
    }
    if (!settings.smtp_password?.trim() && !settings.id) {
      validationErrors.push("SMTP Password is required for first test");
    }
    if (!settings.from_email?.trim()) {
      validationErrors.push("From Email is required");
    }
    if (!testEmail?.trim()) {
      validationErrors.push("Test email address is required");
    }

    if (validationErrors.length > 0) {
      toast({
        title: "Required Fields Missing",
        description: validationErrors.join(". "),
        variant: "destructive",
      });
      return;
    }

    setTesting(true);
    try {
      console.log('Sending SMTP test with password:', settings.smtp_password ? 'YES' : 'NO');
      
      const { data, error } = await supabase.functions.invoke('smtp-test-connection', {
        body: {
          smtp_host: settings.smtp_host?.trim(),
          smtp_port: settings.smtp_port,
          encryption_type: settings.encryption_type,
          smtp_username: settings.smtp_username?.trim(),
          smtp_password: settings.smtp_password?.trim() || '', // Ensure string
          from_email: settings.from_email?.trim(),
          from_name: settings.from_name?.trim(),
          test_email: testEmail?.trim()
        }
      });

      if (error) {
        throw error;
      }

      if (data.success) {
        toast({
          title: "Test Email Sent",
          description: data.message,
        });
      } else {
        toast({
          title: "Test Failed",
          description: data.message,
          variant: "destructive",
        });
      }

      await loadSettings(); // Reload to get updated test status
    } catch (error: any) {
      console.error('Error testing SMTP connection:', error);
      toast({
        title: "Test Failed",
        description: error.message || "Failed to test SMTP connection",
        variant: "destructive",
      });
    } finally {
      setTesting(false);
    }
  };

  const getTestStatusIcon = () => {
    if (!settings.test_email_status) return null;
    
    if (settings.test_email_status === 'success') {
      return <CheckCircle className="w-4 h-4 text-green-500" />;
    } else {
      return <XCircle className="w-4 h-4 text-red-500" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Mail className="w-6 h-6 text-primary" />
        <h1 className="text-2xl font-bold">Email Settings</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            SMTP Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* SMTP Configuration Always Available */}
          <div className="space-y-4">
            {/* SMTP Host */}
            <div className="space-y-2">
              <Label htmlFor="smtp_host">SMTP Host</Label>
              <Input
                id="smtp_host"
                placeholder="smtp.hostinger.com, smtp.gmail.com, smtp-mail.outlook.com"
                value={settings.smtp_host}
                onChange={(e) => setSettings(prev => ({ ...prev, smtp_host: e.target.value }))}
              />
              <p className="text-xs text-muted-foreground">
                Examples: smtp.hostinger.com, smtp.gmail.com, smtp.zoho.com, smtp-mail.outlook.com
              </p>
            </div>

            {/* SMTP Port and Encryption */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="smtp_port">SMTP Port</Label>
                <Select
                  value={settings.smtp_port.toString()}
                  onValueChange={(value) => setSettings(prev => ({ ...prev, smtp_port: parseInt(value) }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="25">25 (Unencrypted)</SelectItem>
                    <SelectItem value="465">465 (SSL)</SelectItem>
                    <SelectItem value="587">587 (TLS - Recommended)</SelectItem>
                    <SelectItem value="2525">2525 (Alternative TLS)</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  587 (TLS) is recommended for most providers
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="encryption_type">Encryption</Label>
                <Select
                  value={settings.encryption_type}
                  onValueChange={(value) => setSettings(prev => ({ ...prev, encryption_type: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="TLS">TLS (Recommended)</SelectItem>
                    <SelectItem value="SSL">SSL</SelectItem>
                    <SelectItem value="NONE">None</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* SMTP Username and Password */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="smtp_username">SMTP Username</Label>
                <Input
                  id="smtp_username"
                  placeholder="your.email@domain.com"
                  value={settings.smtp_username}
                  onChange={(e) => setSettings(prev => ({ ...prev, smtp_username: e.target.value }))}
                />
                <p className="text-xs text-muted-foreground">
                  Usually your full email address
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="smtp_password">SMTP Password</Label>
                <Input
                  id="smtp_password"
                  type="password"
                  placeholder={
                    settings.id 
                      ? "Leave blank to keep existing password" 
                      : "Enter SMTP password or app password"
                  }
                  value={settings.smtp_password}
                  onChange={(e) => setSettings(prev => ({ ...prev, smtp_password: e.target.value }))}
                />
                <div className="flex items-center gap-2">
                  {settings.id && (
                    <div className="flex items-center gap-1 text-xs text-green-600">
                      <CheckCircle className="w-3 h-3" />
                      Password saved
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Use App Password for Gmail/Outlook
                  </p>
                </div>
              </div>
            </div>

              {/* From Email and Name */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="from_email">From Email Address</Label>
                  <Input
                    id="from_email"
                    placeholder="noreply@ehomes.com"
                    value={settings.from_email}
                    onChange={(e) => setSettings(prev => ({ ...prev, from_email: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="from_name">From Name</Label>
                  <Input
                    id="from_name"
                    placeholder="eHomes"
                    value={settings.from_name}
                    onChange={(e) => setSettings(prev => ({ ...prev, from_name: e.target.value }))}
                  />
                </div>
              </div>

              {/* Test Connection */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <TestTube className="w-4 h-4" />
                  <Label>Test Connection</Label>
                  {getTestStatusIcon()}
                </div>
                
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter test email address"
                    value={testEmail}
                    onChange={(e) => setTestEmail(e.target.value)}
                    className="flex-1"
                  />
                  <Button
                    onClick={handleTestConnection}
                    disabled={
                      testing ||
                      !settings.smtp_host?.trim() ||
                      !settings.smtp_username?.trim() ||
                      !settings.from_email?.trim() ||
                      (!settings.smtp_password?.trim() && !settings.id) ||
                      !testEmail?.trim()
                    }
                    className={`
                      min-w-[140px] font-medium transition-all duration-200
                      ${testing 
                        ? 'bg-blue-50 border-blue-200 text-blue-700 cursor-wait' 
                        : 'bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200 text-emerald-700 hover:from-emerald-100 hover:to-teal-100 hover:border-emerald-300 hover:shadow-md active:scale-95'
                      }
                      disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none
                    `}
                    variant="outline"
                  >
                    {testing ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin text-blue-600" />
                        <span className="animate-pulse">Testing Connection...</span>
                      </>
                    ) : (
                      <>
                        <TestTube className="w-4 h-4 mr-2 text-emerald-600" />
                        Test SMTP Connection
                      </>
                    )}
                  </Button>
                </div>

                {settings.test_email_sent_at && (
                  <Alert>
                    <AlertDescription>
                      Last test: {new Date(settings.test_email_sent_at).toLocaleString()} - 
                      Status: {settings.test_email_status === 'success' ? 'Success' : 'Failed'}
                    </AlertDescription>
                  </Alert>
                )}
              </div>
          </div>

          {/* Enable SMTP */}
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Switch
                checked={settings.is_enabled}
                onCheckedChange={(checked) => 
                  setSettings(prev => ({ ...prev, is_enabled: checked }))
                }
              />
              <Label>Enable SMTP Email System</Label>
            </div>
            <p className="text-sm text-muted-foreground">
              Enable to use your custom SMTP configuration for all outgoing emails (OTP, notifications, receipts)
            </p>
          </div>

          {/* Save Button */}
          <div className="flex justify-end">
            <Button 
              onClick={handleSaveSettings} 
              disabled={saveLoading}
              className="min-w-[120px]"
            >
              {saveLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Settings"
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}