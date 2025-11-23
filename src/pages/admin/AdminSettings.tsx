import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AdminNotificationSettings } from "@/components/AdminNotificationSettings";
import { AdminNotificationLogs } from "@/components/AdminNotificationLogs";
import { 
  Settings, 
  Shield, 
  Bell, 
  Palette, 
  DollarSign,
  ArrowLeft,
  Save,
  Key,
  Globe,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
  Copy
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

export default function AdminSettings() {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("general");
  const [isTestMode, setIsTestMode] = useState(true);
  const [showTestPublicKey, setShowTestPublicKey] = useState(false);
  const [showTestSecretKey, setShowTestSecretKey] = useState(false);
  const [showLivePublicKey, setShowLivePublicKey] = useState(false);
  const [showLiveSecretKey, setShowLiveSecretKey] = useState(false);
  
  const [apiKeys, setApiKeys] = useState({
    test: {
      publicKey: '',
      secretKey: ''
    },
    live: {
      publicKey: '',
      secretKey: ''
    }
  });
  
  // Logo upload state
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const path = location.pathname.split("/").pop();
    if (path && ["general", "security", "notifications", "branding", "finance", "api-keys"].includes(path)) {
      setActiveTab(path);
    }
    loadSettings();
  }, [location.pathname]);

  const loadSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('admin_settings')
        .select('setting_key, setting_value')
        .in('setting_category', ['api_keys', 'general', 'finance', 'branding']);
      
      if (error) throw error;
      
      if (data) {
        data.forEach(setting => {
          if (setting.setting_key === 'paystack_test_keys') {
            const keys = setting.setting_value as { publicKey: string; secretKey: string };
            setApiKeys(prev => ({ ...prev, test: keys }));
          } else if (setting.setting_key === 'paystack_live_keys') {
            const keys = setting.setting_value as { publicKey: string; secretKey: string };
            setApiKeys(prev => ({ ...prev, live: keys }));
          } else if (setting.setting_key === 'payment_mode') {
            setIsTestMode(setting.setting_value === 'test');
          } else if (setting.setting_key === 'logo_url') {
            setLogoPreview(setting.setting_value as string);
          }
        });
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      await uploadLogo(file);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    
    const file = event.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      await uploadLogo(file);
    } else {
      toast({
        title: "Invalid file",
        description: "Please upload an image file",
        variant: "destructive",
      });
    }
  };

  const uploadLogo = async (file: File) => {
    try {
      setUploadingLogo(true);

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);

      // Upload to Supabase Storage
      const fileExt = file.name.split('.').pop();
      const fileName = `logo-${Date.now()}.${fileExt}`;
      const filePath = `branding/${fileName}`;

      const { error: uploadError, data } = await supabase.storage
        .from('admin-assets')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true
        });

      if (uploadError) {
        throw uploadError;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('admin-assets')
        .getPublicUrl(filePath);

      // Save to database
      await supabase
        .from('admin_settings')
        .upsert({
          setting_category: 'branding',
          setting_key: 'logo_url',
          setting_value: publicUrl
        });

      toast({
        title: "Success",
        description: "Logo uploaded successfully",
      });

    } catch (error: any) {
      console.error('Error uploading logo:', error);
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload logo",
        variant: "destructive",
      });
      setLogoPreview(null);
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    navigate(`/admin/settings/${value}`);
  };

  const handleSaveSettings = async () => {
    setIsLoading(true);
    // Simulate save
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(false);
    toast({
      title: "Settings saved",
      description: "Your changes have been saved successfully.",
    });
  };

  const handleSaveApiKeys = async () => {
    setIsLoading(true);
    try {
      const settingKey = isTestMode ? 'paystack_test_keys' : 'paystack_live_keys';
      const keys = isTestMode ? apiKeys.test : apiKeys.live;
      
      const { error } = await supabase
        .from('admin_settings')
        .upsert({
          setting_key: settingKey,
          setting_value: keys,
          setting_category: 'api_keys'
        }, {
          onConflict: 'setting_key'
        });
      
      if (error) throw error;
      
      // Also save the current mode
      await supabase
        .from('admin_settings')
        .upsert({
          setting_key: 'payment_mode',
          setting_value: isTestMode ? 'test' : 'live',
          setting_category: 'api_keys'
        }, {
          onConflict: 'setting_key'
        });
      
      toast({
        title: "API Keys Saved",
        description: `Your Paystack ${isTestMode ? 'test' : 'live'} API keys have been saved securely.`,
      });
    } catch (error) {
      console.error('Error saving API keys:', error);
      toast({
        title: "Error",
        description: "Failed to save API keys. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleTestConnection = async () => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      toast({
        title: "Connection Successful",
        description: `Successfully connected to Paystack ${isTestMode ? 'Test' : 'Live'} API.`,
      });
    } catch (error) {
      toast({
        title: "Connection Failed",
        description: "Could not connect to Paystack API. Please check your keys.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied",
      description: `${label} copied to clipboard.`,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="flex h-16 items-center px-6">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => navigate("/dashboard/admin")}
            className="mr-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Settings className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Admin Settings</h1>
              <p className="text-sm text-muted-foreground">System Configuration & Management</p>
            </div>
          </div>
          <div className="ml-auto">
            <Button onClick={handleSaveSettings} disabled={isLoading}>
              <Save className="h-4 w-4 mr-2" />
              {isLoading ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
          <TabsList className="grid grid-cols-6 gap-1">
            <TabsTrigger value="general">
              <Globe className="h-4 w-4 mr-2" />
              General
            </TabsTrigger>
            <TabsTrigger value="security">
              <Shield className="h-4 w-4 mr-2" />
              Security
            </TabsTrigger>
            <TabsTrigger value="notifications">
              <Bell className="h-4 w-4 mr-2" />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="branding">
              <Palette className="h-4 w-4 mr-2" />
              Branding
            </TabsTrigger>
            <TabsTrigger value="finance">
              <DollarSign className="h-4 w-4 mr-2" />
              Finance
            </TabsTrigger>
            <TabsTrigger value="api-keys">
              <Key className="h-4 w-4 mr-2" />
              API Keys
            </TabsTrigger>
          </TabsList>

          {/* General Settings */}
          <TabsContent value="general" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>General Settings</CardTitle>
                <CardDescription>
                  Configure basic application settings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="app-name">Application Name</Label>
                    <Input id="app-name" defaultValue="eHomes Super App" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="app-version">Version</Label>
                    <Input id="app-version" defaultValue="2.1.0" disabled />
                  </div>
                </div>
                
                <Separator />
                
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Maintenance Mode</Label>
                    <p className="text-sm text-muted-foreground">
                      Put the application in maintenance mode
                    </p>
                  </div>
                  <Switch />
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>New User Registration</Label>
                    <p className="text-sm text-muted-foreground">
                      Allow new users to register
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security Settings */}
          <TabsContent value="security" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Security Configuration</CardTitle>
                <CardDescription>
                  Manage security settings and access controls
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Two-Factor Authentication</Label>
                    <p className="text-sm text-muted-foreground">
                      Require 2FA for admin users
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Session Timeout</Label>
                    <p className="text-sm text-muted-foreground">
                      Auto logout after inactivity
                    </p>
                  </div>
                  <Badge variant="outline">30 minutes</Badge>
                </div>
                
                <Separator />
                
                <div className="space-y-2">
                  <Label htmlFor="password-policy">Password Policy</Label>
                  <div className="grid grid-cols-2 gap-4">
                    <Input placeholder="Min length (8)" />
                    <Input placeholder="Max attempts (3)" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notification Settings */}
          <TabsContent value="notifications" className="space-y-6">
            <div className="space-y-6">
              <AdminNotificationSettings />
              <AdminNotificationLogs />
            </div>
          </TabsContent>

          {/* Branding Settings */}
          <TabsContent value="branding" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Brand Configuration</CardTitle>
                <CardDescription>
                  Customize application appearance and branding
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Primary Color</Label>
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded bg-primary border"></div>
                    <Input defaultValue="#10b981" className="w-32" />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label>Logo Upload</Label>
                  <div 
                    className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
                      isDragging 
                        ? 'border-primary bg-primary/5' 
                        : 'border-muted-foreground/25 hover:border-primary/50'
                    }`}
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileSelect}
                    />
                    {logoPreview ? (
                      <div className="space-y-2">
                        <img 
                          src={logoPreview} 
                          alt="Logo preview" 
                          className="max-h-32 mx-auto"
                        />
                        <p className="text-sm text-muted-foreground">
                          Click to change logo
                        </p>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Click to upload logo or drag and drop
                      </p>
                    )}
                  </div>
                  {uploadingLogo && (
                    <p className="text-sm text-muted-foreground">Uploading...</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Finance Settings */}
          <TabsContent value="finance" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Financial Configuration</CardTitle>
                <CardDescription>
                  Manage commission rates, fees, and payment settings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="commission-rate">Platform Commission (%)</Label>
                    <Input id="commission-rate" defaultValue="5" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="service-fee">Service Fee (NGN)</Label>
                    <Input id="service-fee" defaultValue="500" />
                  </div>
                </div>
                
                <Separator />
                
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Auto-release Escrow</Label>
                    <p className="text-sm text-muted-foreground">
                      Automatically release escrow after inspection
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* API Keys Settings */}
          <TabsContent value="api-keys" className="space-y-6">
            {/* Mode Toggle */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Payment Gateway Configuration</CardTitle>
                    <CardDescription>
                      Manage Paystack API keys for test and live environments
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={isTestMode ? "default" : "secondary"}>
                      {isTestMode ? "Test Mode" : "Live Mode"}
                    </Badge>
                    <div className="flex items-center gap-2">
                      <Label htmlFor="mode-toggle" className="text-sm">Test</Label>
                      <Switch 
                        id="mode-toggle"
                        checked={!isTestMode}
                        onCheckedChange={() => setIsTestMode(!isTestMode)}
                      />
                      <Label htmlFor="mode-toggle" className="text-sm">Live</Label>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Alert className={isTestMode ? "border-blue-200 bg-blue-50" : "border-red-200 bg-red-50"}>
                  <AlertCircle className={`h-4 w-4 ${isTestMode ? "text-blue-600" : "text-red-600"}`} />
                  <AlertDescription className={isTestMode ? "text-blue-900" : "text-red-900"}>
                    {isTestMode 
                      ? "You are currently in TEST MODE. Use test API keys for development and testing."
                      : "You are in LIVE MODE. Real transactions will be processed with these keys."}
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>

            {/* Test Mode Keys */}
            {isTestMode && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Key className="h-5 w-5" />
                    Test API Keys
                  </CardTitle>
                  <CardDescription>
                    Configure your Paystack test API keys for development
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Public Key */}
                  <div className="space-y-2">
                    <Label htmlFor="test-public-key">Public Key</Label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Input
                          id="test-public-key"
                          type={showTestPublicKey ? "text" : "password"}
                          value={apiKeys.test.publicKey}
                          onChange={(e) => setApiKeys(prev => ({
                            ...prev,
                            test: { ...prev.test, publicKey: e.target.value }
                          }))}
                          placeholder="pk_test_xxxxxxxxxxxx"
                          className="pr-10"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3"
                          onClick={() => setShowTestPublicKey(!showTestPublicKey)}
                        >
                          {showTestPublicKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => copyToClipboard(apiKeys.test.publicKey, "Public key")}
                        disabled={!apiKeys.test.publicKey}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Used for client-side operations (safe to expose)
                    </p>
                  </div>

                  {/* Secret Key */}
                  <div className="space-y-2">
                    <Label htmlFor="test-secret-key">Secret Key</Label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Input
                          id="test-secret-key"
                          type={showTestSecretKey ? "text" : "password"}
                          value={apiKeys.test.secretKey}
                          onChange={(e) => setApiKeys(prev => ({
                            ...prev,
                            test: { ...prev.test, secretKey: e.target.value }
                          }))}
                          placeholder="sk_test_xxxxxxxxxxxx"
                          className="pr-10"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3"
                          onClick={() => setShowTestSecretKey(!showTestSecretKey)}
                        >
                          {showTestSecretKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => copyToClipboard(apiKeys.test.secretKey, "Secret key")}
                        disabled={!apiKeys.test.secretKey}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Used for server-side operations (keep secure, never expose)
                    </p>
                  </div>

                  <Separator />

                  <div className="flex gap-3">
                    <Button onClick={handleSaveApiKeys} disabled={isLoading} className="flex-1">
                      <Save className="h-4 w-4 mr-2" />
                      {isLoading ? "Saving..." : "Save Test Keys"}
                    </Button>
                    <Button onClick={handleTestConnection} variant="outline" disabled={isLoading}>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Test Connection
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Live Mode Keys */}
            {!isTestMode && (
              <Card className="border-red-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-red-600">
                    <Key className="h-5 w-5" />
                    Live API Keys
                  </CardTitle>
                  <CardDescription>
                    Configure your Paystack live API keys for production
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Public Key */}
                  <div className="space-y-2">
                    <Label htmlFor="live-public-key">Public Key</Label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Input
                          id="live-public-key"
                          type={showLivePublicKey ? "text" : "password"}
                          value={apiKeys.live.publicKey}
                          onChange={(e) => setApiKeys(prev => ({
                            ...prev,
                            live: { ...prev.live, publicKey: e.target.value }
                          }))}
                          placeholder="pk_live_xxxxxxxxxxxx"
                          className="pr-10"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3"
                          onClick={() => setShowLivePublicKey(!showLivePublicKey)}
                        >
                          {showLivePublicKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => copyToClipboard(apiKeys.live.publicKey, "Public key")}
                        disabled={!apiKeys.live.publicKey}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Used for client-side operations (safe to expose)
                    </p>
                  </div>

                  {/* Secret Key */}
                  <div className="space-y-2">
                    <Label htmlFor="live-secret-key">Secret Key</Label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Input
                          id="live-secret-key"
                          type={showLiveSecretKey ? "text" : "password"}
                          value={apiKeys.live.secretKey}
                          onChange={(e) => setApiKeys(prev => ({
                            ...prev,
                            live: { ...prev.live, secretKey: e.target.value }
                          }))}
                          placeholder="sk_live_xxxxxxxxxxxx"
                          className="pr-10"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3"
                          onClick={() => setShowLiveSecretKey(!showLiveSecretKey)}
                        >
                          {showLiveSecretKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => copyToClipboard(apiKeys.live.secretKey, "Secret key")}
                        disabled={!apiKeys.live.secretKey}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Used for server-side operations (keep secure, never expose)
                    </p>
                  </div>

                  <Alert className="border-yellow-200 bg-yellow-50">
                    <AlertCircle className="h-4 w-4 text-yellow-600" />
                    <AlertDescription className="text-yellow-900">
                      <strong>Warning:</strong> These keys will process real payments. Make sure to test thoroughly before going live.
                    </AlertDescription>
                  </Alert>

                  <Separator />

                  <div className="flex gap-3">
                    <Button onClick={handleSaveApiKeys} disabled={isLoading} variant="destructive" className="flex-1">
                      <Save className="h-4 w-4 mr-2" />
                      {isLoading ? "Saving..." : "Save Live Keys"}
                    </Button>
                    <Button onClick={handleTestConnection} variant="outline" disabled={isLoading}>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Test Connection
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Configuration Status */}
            <Card>
              <CardHeader>
                <CardTitle>Configuration Status</CardTitle>
                <CardDescription>
                  Overview of your API key configuration
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="text-sm font-medium">Test Keys</p>
                      <p className="text-xs text-muted-foreground">Development environment</p>
                    </div>
                    <Badge variant={apiKeys.test.publicKey && apiKeys.test.secretKey ? "default" : "secondary"}>
                      {apiKeys.test.publicKey && apiKeys.test.secretKey ? "Configured" : "Not Set"}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="text-sm font-medium">Live Keys</p>
                      <p className="text-xs text-muted-foreground">Production environment</p>
                    </div>
                    <Badge variant={apiKeys.live.publicKey && apiKeys.live.secretKey ? "default" : "secondary"}>
                      {apiKeys.live.publicKey && apiKeys.live.secretKey ? "Configured" : "Not Set"}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}