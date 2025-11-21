import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription as AlertDialogDesc, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { 
  Loader2, 
  Mail, 
  Shield, 
  TestTube, 
  CheckCircle, 
  XCircle, 
  Settings, 
  Zap,
  AlertTriangle,
  Cloud
} from "lucide-react";

interface EmailProviderSettings {
  id?: string;
  primary_provider: 'smtp' | 'resend';
  enable_fallback: boolean;
  
  // SMTP Settings
  smtp_host: string;
  smtp_port: number;
  encryption_type: string;
  smtp_username: string;
  smtp_password: string;
  from_email: string;
  from_name: string;
  is_enabled: boolean;
  smtp_status?: string;
  
  // Resend Settings
  resend_api_key: string;
  resend_status?: string;
  
  // Test Status
  test_email_status?: string;
  test_email_sent_at?: string;
}

interface ProviderStatus {
  smtp: {
    status: string;
    last_success_at?: string;
    last_failure_at?: string;
    success_count: number;
    failure_count: number;
    total_sent?: number;
    average_response_time_ms?: number;
  };
  resend: {
    status: string;
    last_success_at?: string;
    last_failure_at?: string;
    success_count: number;
    failure_count: number;
    total_sent?: number;
    average_response_time_ms?: number;
  };
}

export function AdminEmailProviderSettings() {
  const [settings, setSettings] = useState<EmailProviderSettings>({
    primary_provider: 'smtp',
    enable_fallback: true,
    smtp_host: "",
    smtp_port: 587,
    encryption_type: "TLS",
    smtp_username: "",
    smtp_password: "",
    from_email: "noreply@ehomes.com",
    from_name: "eHomes",
    is_enabled: false,
    resend_api_key: ""
  });
  
  const [providerStatus, setProviderStatus] = useState<ProviderStatus>({
    smtp: { status: 'inactive', success_count: 0, failure_count: 0, total_sent: 0, average_response_time_ms: 0 },
    resend: { status: 'inactive', success_count: 0, failure_count: 0, total_sent: 0, average_response_time_ms: 0 }
  });
  
  const [systemNotifications, setSystemNotifications] = useState<any[]>([]);
  
  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState({ smtp: false, resend: false });
  const [testEmail, setTestEmail] = useState("");
  const [saveLoading, setSaveLoading] = useState(false);
  const { toast } = useToast();
  const [errorOpen, setErrorOpen] = useState(false);
  const [errorDetails, setErrorDetails] = useState<string | null>(null);

  const loadSettings = async () => {
    setLoading(true);
    try {
      // Load SMTP settings
      const { data: smtpData } = await supabase
        .from('smtp_settings')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      // Load provider status
      const { data: statusData } = await supabase
        .from('email_provider_status')
        .select('*');

      if (smtpData) {
        setSettings(prev => ({
          ...prev,
          id: smtpData.id,
          primary_provider: (smtpData.primary_provider as 'smtp' | 'resend') || 'smtp',
          smtp_host: smtpData.smtp_host || "",
          smtp_port: smtpData.smtp_port || 587,
          encryption_type: smtpData.encryption_type || "TLS",
          smtp_username: smtpData.smtp_username || "",
          smtp_password: "", // Don't show encrypted password
          from_email: smtpData.from_email || "noreply@ehomes.com",
          from_name: smtpData.from_name || "eHomes",
          is_enabled: smtpData.is_enabled || false,
          smtp_status: smtpData.smtp_status,
          resend_status: smtpData.resend_status,
          resend_api_key: "", // Don't show encrypted key
          test_email_status: smtpData.test_email_status,
          test_email_sent_at: smtpData.test_email_sent_at
        }));
      }

      if (statusData) {
        const status: ProviderStatus = {
          smtp: { status: 'inactive', success_count: 0, failure_count: 0, total_sent: 0, average_response_time_ms: 0 },
          resend: { status: 'inactive', success_count: 0, failure_count: 0, total_sent: 0, average_response_time_ms: 0 }
        };
        
        statusData.forEach(item => {
          if (item.provider_name === 'smtp' || item.provider_name === 'resend') {
            status[item.provider_name] = {
              status: item.status,
              last_success_at: item.last_success_at,
              last_failure_at: item.last_failure_at,
              success_count: item.success_count,
              failure_count: item.failure_count,
              total_sent: item.total_sent || 0,
              average_response_time_ms: item.average_response_time_ms || 0
            };
          }
        });
        
        setProviderStatus(status);
      }

      // Load system notifications for SMTP failures  
      const { data: notifications } = await supabase
        .from('system_notifications')
        .select('*')
        .eq('type', 'system_alert')
        .eq('is_read', false)
        .order('created_at', { ascending: false })
        .limit(5);

      if (notifications) {
        setSystemNotifications(notifications);
      }
    } catch (error) {
      console.error('Error loading email provider settings:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSaveSettings = async () => {
    setSaveLoading(true);
    try {
      // Auto-validate SMTP before saving when SMTP is selected as primary
      if (settings.primary_provider === 'smtp') {
        // Validate all required SMTP fields before saving
        const missingFields = validateSMTPFields();
        if (missingFields.length > 0) {
          toast({
            title: "Cannot Save - Missing Required Fields",
            description: `Please fill in: ${missingFields.join(", ")}`,
            variant: "destructive",
          });
          return;
        }

        const { data: userData } = await supabase.auth.getUser();
        const recipient = userData?.user?.email || testEmail || settings.smtp_username || settings.from_email;

        const { data: testData, error: testError } = await supabase.functions.invoke('smtp-test-connection', {
          body: {
            smtp_host: settings.smtp_host,
            smtp_port: settings.smtp_port,
            encryption_type: settings.encryption_type,
            smtp_username: settings.smtp_username,
            smtp_password: settings.smtp_password,
            from_email: settings.from_email,
            from_name: settings.from_name,
            test_email: recipient,
            use_saved_credentials: !settings.smtp_password && !!settings.id, // Use saved credentials if password is empty but settings exist
          }
        });

        if (testError || !testData?.success) {
          const message = testError?.message || testData?.message || "SMTP validation failed — not saved.";
          setErrorDetails(message);
          setErrorOpen(true);
          toast({
            title: "SMTP Validation Failed",
            description: message,
            variant: "destructive",
          });
          return; // Do not save when validation fails
        }

        // Persist provider selection / fallback flags after validation success
        const savePayload = { ...settings, smtp_password: "" };
        const { data, error } = await supabase.functions.invoke('dual-mode-email-config', {
          body: {
            action: 'save_settings',
            settings: savePayload
          }
        });

        if (error || !data?.success) {
          throw new Error(error?.message || data?.message || "Failed to save settings after validation.");
        }

        toast({
          title: "SMTP validated successfully",
          description: "Settings saved.",
        });
        
        // Update provider status to active after successful validation
        setProviderStatus(prev => ({
          ...prev,
          smtp: { ...prev.smtp, status: 'active' }
        }));
        
        await loadSettings();
        return;
      }

      // For non-SMTP primary (e.g., Resend), keep original save flow
      const { data, error } = await supabase.functions.invoke('dual-mode-email-config', {
        body: {
          action: 'save_settings',
          settings: settings
        }
      });

      if (error || !data?.success) {
        throw new Error(error?.message || data?.message || "Failed to save settings");
      }

      toast({
        title: "Settings Saved",
        description: "Email provider settings saved successfully.",
      });
      await loadSettings();
    } catch (error: any) {
      console.error('Error saving settings:', error);
      toast({
        title: "Save Failed",
        description: error?.message || "Failed to save email provider settings",
        variant: "destructive",
      });
    } finally {
      setSaveLoading(false);
    }
  };

  // Validate SMTP required fields
  const validateSMTPFields = () => {
    const missingFields = [];
    
    if (!settings.smtp_host.trim()) missingFields.push("SMTP Host");
    if (!settings.smtp_port) missingFields.push("Port");
    if (!settings.encryption_type) missingFields.push("Encryption Type");
    if (!settings.smtp_username.trim()) missingFields.push("Username");
    // Password is only required for new configurations or when explicitly changing it
    if (!settings.smtp_password.trim() && !settings.id) missingFields.push("Password");
    if (!settings.from_email.trim()) missingFields.push("From Email");
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (settings.from_email.trim() && !emailRegex.test(settings.from_email.trim())) {
      missingFields.push("Valid From Email");
    }
    
    return missingFields;
  };

  // Validate SMTP fields specifically for testing
  const validateSMTPForTest = () => {
    const missingFields = [];
    
    if (!settings.smtp_host.trim()) missingFields.push("SMTP Host");
    if (!settings.smtp_port) missingFields.push("Port");
    if (!settings.encryption_type) missingFields.push("Encryption Type");
    if (!settings.smtp_username.trim()) missingFields.push("Username");
    // Password is only required if no saved settings exist
    if (!settings.smtp_password.trim() && !settings.id) missingFields.push("Password");
    if (!settings.from_email.trim()) missingFields.push("From Email");
    
    return missingFields;
  };

  const handleTestProvider = async (provider: 'smtp' | 'resend') => {
    if (provider === 'smtp') {
      // Check required fields for SMTP test
      const missingFields = [];
      
      if (!settings.smtp_host.trim()) missingFields.push("SMTP Host");
      if (!settings.smtp_port) missingFields.push("Port");
      if (!settings.encryption_type) missingFields.push("Encryption Type");
      if (!settings.smtp_username.trim()) missingFields.push("Username");
      if (!settings.from_email.trim()) missingFields.push("From Email");
      
      // For testing, we need either current password OR existing saved config
      if (!settings.smtp_password.trim() && !settings.id) {
        missingFields.push("Password (required for new configurations)");
      }
      
      if (missingFields.length > 0) {
        toast({
          title: "Missing Required Fields for Test",
          description: `Please fill in: ${missingFields.join(", ")}`,
          variant: "destructive",
        });
        return;
      }
    }

    if (provider === 'resend' && !testEmail) {
      toast({
        title: "Test Email Required", 
        description: "Please enter an email address to send the test email to.",
        variant: "destructive",
      });
      return;
    }

    // Get recipient email with priority order
    const { data: userData } = await supabase.auth.getUser();
    const recipient = testEmail || userData?.user?.email || settings.smtp_username || settings.from_email;
    
    if (!recipient) {
      toast({
        title: "No Test Email Found",
        description: "Please enter a test email address or ensure you're logged in.",
        variant: "destructive",
      });
      return;
    }

    setTesting(prev => ({ ...prev, [provider]: true }));
    
    try {
      if (provider === 'smtp') {
        console.log('Testing SMTP with:', {
          host: settings.smtp_host,
          port: settings.smtp_port,
          encryption: settings.encryption_type,
          username: settings.smtp_username,
          recipient: recipient,
          hasPassword: !!settings.smtp_password,
          hasExistingConfig: !!settings.id
        });

        const testPayload = {
          smtp_host: settings.smtp_host,
          smtp_port: settings.smtp_port,
          encryption_type: settings.encryption_type,
          smtp_username: settings.smtp_username,
          smtp_password: settings.smtp_password, // Will be current password or empty
          from_email: settings.from_email,
          from_name: settings.from_name || 'eHomes',
          test_email: recipient,
          use_saved_credentials: !settings.smtp_password && !!settings.id // Flag to use saved password
        };

        const { data: testData, error: testError } = await supabase.functions.invoke('smtp-test-connection', {
          body: testPayload
        });

        if (testError || !testData?.success) {
          const errorMsg = testError?.message || testData?.message || 'SMTP test failed';
          console.error('SMTP Test Error:', errorMsg, testError);
          
          setErrorDetails(`SMTP Test Failed: ${errorMsg}\n\nTroubleshooting:\n• Verify SMTP host and port are correct\n• Check username/password credentials\n• Ensure "from_email" matches your domain\n• Check if your email provider blocks less secure apps`);
          setErrorOpen(true);
          
          toast({
            title: "SMTP Test Failed",
            description: errorMsg,
            variant: 'destructive',
          });
        } else {
          console.log('SMTP Test Success:', testData);
          
          toast({ 
            title: "SMTP Test Successful", 
            description: `Test email sent successfully to ${recipient}. Check your inbox!`,
            duration: 5000
          });
          
          setProviderStatus(prev => ({ 
            ...prev, 
            smtp: { ...prev.smtp, status: 'active' } 
          }));
        }
      } else {
        // Resend provider test
        const { data, error } = await supabase.functions.invoke('dual-mode-email-config', {
          body: {
            action: 'test_provider',
            provider: provider,
            test_email: recipient,
            settings: settings
          }
        });

        if (error) throw error;

        if (data.success) {
          toast({
            title: `${provider.toUpperCase()} Test Successful`,
            description: `Test email sent successfully to ${recipient}`,
          });
        } else {
          toast({
            title: `${provider.toUpperCase()} Test Failed`,
            description: data.message,
            variant: 'destructive',
          });
        }
      }

      await loadSettings(); // Reload to get updated status
    } catch (error: any) {
      console.error(`Error testing ${provider}:`, error);
      const errorMessage = error.message || `Failed to test ${provider} connection`;
      
      setErrorDetails(`${provider.toUpperCase()} Test Error: ${errorMessage}\n\nPlease check:\n• Network connection\n• Provider credentials\n• Configuration settings`);
      setErrorOpen(true);
      
      toast({
        title: `${provider.toUpperCase()} Test Failed`,
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setTesting(prev => ({ ...prev, [provider]: false }));
    }
  };

  const getStatusBadge = (status: string, lastFailure?: string) => {
    switch (status) {
      case 'active':
        return (
          <Badge variant="default" className="bg-green-100 text-green-800 border-green-200">
            <CheckCircle className="w-3 h-3 mr-1" />
            Active
          </Badge>
        );
      case 'failed':
        return (
          <div className="flex flex-col items-end gap-1">
            <Badge variant="destructive">
              <XCircle className="w-3 h-3 mr-1" />
              Failed
            </Badge>
            {lastFailure && (
              <span className="text-xs text-red-600">Last: {new Date(lastFailure).toLocaleString()}</span>
            )}
          </div>
        );
      case 'testing':
        return (
          <Badge variant="outline" className="border-blue-200 text-blue-700">
            <Loader2 className="w-3 h-3 mr-1 animate-spin" />
            Testing
          </Badge>
        );
      default:
        return (
          <div className="flex flex-col items-end gap-1">
            <Badge variant="secondary">
              <AlertTriangle className="w-3 h-3 mr-1" />
              Inactive
            </Badge>
            <span className="text-xs text-gray-500">Not configured</span>
          </div>
        );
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
        <h1 className="text-2xl font-bold">Email Provider Settings</h1>
      </div>

      {/* System Alerts */}
      {systemNotifications.length > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-700">
              <AlertTriangle className="w-5 h-5" />
              System Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {systemNotifications.map(notification => (
                <div key={notification.id} className="flex items-center justify-between p-3 bg-white rounded border border-red-200">
                  <div>
                    <h4 className="font-medium text-red-800">{notification.title}</h4>
                    <p className="text-sm text-red-600">{notification.message}</p>
                  </div>
                  <Button 
                    size="sm" 
                    variant="outline"
                    className="border-red-300"
                    onClick={() => {
                      supabase
                        .from('system_notifications')
                        .update({ is_read: true, read_at: new Date().toISOString() })
                        .eq('id', notification.id)
                        .then(() => loadSettings());
                    }}
                  >
                    Dismiss
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Provider Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Email Provider Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Primary Email Provider</Label>
              <Select
                value={settings.primary_provider}
                onValueChange={(value: 'smtp' | 'resend') => 
                  setSettings(prev => ({ ...prev, primary_provider: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="smtp">Custom SMTP (Hostinger, Gmail, etc.)</SelectItem>
                  <SelectItem value="resend">Resend.com</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground">
                Choose your primary email delivery method
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                checked={settings.enable_fallback}
                onCheckedChange={(checked) => 
                  setSettings(prev => ({ ...prev, enable_fallback: checked }))
                }
              />
              <Label>Enable Fallback Mode</Label>
            </div>
            <p className="text-sm text-muted-foreground">
              If primary provider fails, automatically switch to Resend.com as backup
            </p>
          </div>
        </CardContent>
      </Card>

      {/* SMTP Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              SMTP Configuration
            </div>
            {getStatusBadge(providerStatus.smtp.status, providerStatus.smtp.last_failure_at)}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="smtp_host">SMTP Host</Label>
              <Input
                id="smtp_host"
                placeholder="smtp.hostinger.com"
                value={settings.smtp_host}
                onChange={(e) => setSettings(prev => ({ ...prev, smtp_host: e.target.value }))}
              />
            </div>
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
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="smtp_username">SMTP Username</Label>
              <Input
                id="smtp_username"
                placeholder="your.email@domain.com"
                value={settings.smtp_username}
                onChange={(e) => setSettings(prev => ({ ...prev, smtp_username: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="smtp_password">SMTP Password</Label>
              <Input
                id="smtp_password"
                type="password"
                placeholder={settings.id ? "Leave blank to use saved password" : "Enter password"}
                value={settings.smtp_password}
                onChange={(e) => setSettings(prev => ({ ...prev, smtp_password: e.target.value }))}
              />
              <p className="text-xs text-muted-foreground">
                {settings.id ? "Leave blank to use saved credentials. Enter a new password to update." : "Password is required for SMTP authentication."}
              </p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="from_email">From Email</Label>
              <Input
                id="from_email"
                placeholder="noreply@ehomes.com"
                value={settings.from_email}
                onChange={(e) => setSettings(prev => ({ ...prev, from_email: e.target.value }))}
              />
              {settings.smtp_username && settings.from_email && 
               settings.smtp_username.toLowerCase() !== settings.from_email.toLowerCase() && (
                <p className="text-xs text-amber-600">
                  ⚠️ Warning: Many SMTP providers require the From Email to match the SMTP Username
                </p>
              )}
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

          <div className="space-y-3">
            <div className="flex gap-2">
              <Button
                onClick={() => handleTestProvider('smtp')}
                disabled={testing.smtp || validateSMTPForTest().length > 0}
                variant="outline"
              >
                {testing.smtp ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Testing SMTP...
                  </>
                ) : (
                  <>
                    <TestTube className="w-4 h-4 mr-2" />
                    Test SMTP Connection
                  </>
                )}
              </Button>
            </div>
            
            {validateSMTPForTest().length > 0 && (
              <Alert className="border-amber-200 bg-amber-50">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                <AlertDescription className="text-amber-800">
                  <strong>Complete these fields to test SMTP:</strong>
                  <ul className="mt-1 ml-4 list-disc">
                    {validateSMTPForTest().map(field => (
                      <li key={field}>{field}</li>
                    ))}
                  </ul>
                </AlertDescription>
              </Alert>
            )}
            
            {settings.test_email_status && (
              <div className="text-sm">
                <div className={`flex items-center gap-2 ${
                  settings.test_email_status === 'success' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {settings.test_email_status === 'success' ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : (
                    <XCircle className="w-4 h-4" />
                  )}
                  <span>
                    Last test: {settings.test_email_status === 'success' ? 'Successful' : 'Failed'}
                    {settings.test_email_sent_at && (
                      <span className="text-gray-500 ml-1">
                        ({new Date(settings.test_email_sent_at).toLocaleString()})
                      </span>
                    )}
                  </span>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Resend Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cloud className="w-5 h-5" />
              Resend.com Configuration
            </div>
            {getStatusBadge(providerStatus.resend.status, providerStatus.resend.last_failure_at)}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="resend_api_key">Resend API Key</Label>
            <Input
              id="resend_api_key"
              type="password"
              placeholder={settings.id ? "Leave blank to keep existing" : "Enter Resend API key"}
              value={settings.resend_api_key}
              onChange={(e) => setSettings(prev => ({ ...prev, resend_api_key: e.target.value }))}
            />
            <p className="text-sm text-muted-foreground">
              Get your API key from <a href="https://resend.com/api-keys" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Resend Dashboard</a>
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex gap-2">
              <Button
                onClick={() => handleTestProvider('resend')}
                disabled={testing.resend || !settings.resend_api_key || !testEmail}
                variant="outline"
              >
                {testing.resend ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Testing Resend...
                  </>
                ) : (
                  <>
                    <TestTube className="w-4 h-4 mr-2" />
                    Test Resend Connection
                  </>
                )}
              </Button>
            </div>
            
            {(!settings.resend_api_key || !testEmail) && (
              <Alert className="border-amber-200 bg-amber-50">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                <AlertDescription className="text-amber-800">
                  <strong>Required for Resend test:</strong>
                  <ul className="mt-1 ml-4 list-disc">
                    {!settings.resend_api_key && <li>Resend API Key</li>}
                    {!testEmail && <li>Test Email Address (enter below)</li>}
                  </ul>
                </AlertDescription>
              </Alert>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Test Email Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5" />
            Test Email Delivery
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="test_email">Test Email Address</Label>
            <Input
              id="test_email"
              type="email"
              placeholder="Enter email to test delivery"
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
            />
          </div>

          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              The system performs real-time SMTP validation before sending emails. If SMTP fails, emails will automatically use Resend.com as fallback for instant delivery.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* Real-Time Status Dashboard */}
      <Card>
        <CardHeader>
          <CardTitle>Real-Time Email Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">SMTP Provider</h4>
                {getStatusBadge(providerStatus.smtp.status, providerStatus.smtp.last_failure_at)}
              </div>
              <div className="text-sm space-y-1">
                <div className="flex justify-between">
                  <span className="text-gray-600">Success Rate:</span>
                  <span className="font-medium">
                    {(providerStatus.smtp.total_sent || 0) > 0 
                      ? `${Math.round((providerStatus.smtp.success_count / (providerStatus.smtp.total_sent || 1)) * 100)}%`
                      : 'N/A'
                    }
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Sent:</span>
                  <span className="font-medium">{providerStatus.smtp.total_sent || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Avg Response:</span>
                  <span className="font-medium">{providerStatus.smtp.average_response_time_ms || 0}ms</span>
                </div>
                {providerStatus.smtp.last_success_at && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Last Success:</span>
                    <span className="font-medium text-green-600">
                      {new Date(providerStatus.smtp.last_success_at).toLocaleString()}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Resend Fallback</h4>
                {getStatusBadge(providerStatus.resend.status, providerStatus.resend.last_failure_at)}
              </div>
              <div className="text-sm space-y-1">
                <div className="flex justify-between">
                  <span className="text-gray-600">Success Rate:</span>
                  <span className="font-medium">
                    {(providerStatus.resend.total_sent || 0) > 0 
                      ? `${Math.round((providerStatus.resend.success_count / (providerStatus.resend.total_sent || 1)) * 100)}%`
                      : 'N/A'
                    }
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Sent:</span>
                  <span className="font-medium">{providerStatus.resend.total_sent || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Avg Response:</span>
                  <span className="font-medium">{providerStatus.resend.average_response_time_ms || 0}ms</span>
                </div>
                {providerStatus.resend.last_success_at && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Last Success:</span>
                    <span className="font-medium text-green-600">
                      {new Date(providerStatus.resend.last_success_at).toLocaleString()}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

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
              Validating & Saving...
            </>
          ) : (
            "Save & Validate"
          )}
        </Button>
      </div>

      <AlertDialog open={errorOpen} onOpenChange={setErrorOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>SMTP validation failed — not saved</AlertDialogTitle>
            <AlertDialogDesc>{errorDetails}</AlertDialogDesc>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Close</AlertDialogCancel>
            <AlertDialogAction onClick={() => { setErrorOpen(false); handleSaveSettings(); }}>
              Retry
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
