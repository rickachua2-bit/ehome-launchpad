import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Shield, Lock, Key, AlertTriangle, Clock, Eye, EyeOff, Save, RotateCcw, Users, Server, Database } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { DataCleanupButton } from "@/components/DataCleanupButton";

const securityLogs = [
  { id: 1, event: "Failed login attempt", user: "unknown@example.com", ip: "192.168.1.100", time: "2024-01-20 14:30:22", severity: "high" },
  { id: 2, event: "Password changed", user: "admin@ehomesng.com", ip: "192.168.1.50", time: "2024-01-20 12:15:10", severity: "medium" },
  { id: 3, event: "2FA enabled", user: "user@ehomesng.com", ip: "192.168.1.75", time: "2024-01-20 10:45:33", severity: "low" },
  { id: 4, event: "Admin login", user: "superadmin@ehomesng.com", ip: "192.168.1.25", time: "2024-01-20 09:20:15", severity: "medium" },
  { id: 5, event: "Multiple failed attempts", user: "hacker@malicious.com", ip: "45.123.45.67", time: "2024-01-20 08:10:45", severity: "critical" }
];

export default function AdminSettingsSecurity() {
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);

  const handleSaveSettings = async () => {
    setIsSaving(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    toast({
      title: "Security Settings Updated",
      description: "All security configurations have been saved successfully.",
    });
    setIsSaving(false);
  };

  const handleResetApiKey = () => {
    toast({
      title: "API Key Reset",
      description: "A new API key has been generated. Please update your integrations.",
      variant: "destructive",
    });
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical": return "bg-red-500";
      case "high": return "bg-orange-500";
      case "medium": return "bg-yellow-500";
      case "low": return "bg-blue-500";
      default: return "bg-gray-500";
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Security Settings</h1>
        <p className="text-muted-foreground">Configure security policies, authentication, and monitoring for your platform</p>
      </div>

      <Tabs defaultValue="authentication" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="authentication">Authentication</TabsTrigger>
          <TabsTrigger value="policies">Policies</TabsTrigger>
          <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
          <TabsTrigger value="encryption">Encryption</TabsTrigger>
        </TabsList>

        <TabsContent value="authentication" className="space-y-6">
          {/* Two-Factor Authentication */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Two-Factor Authentication
              </CardTitle>
              <CardDescription>
                Configure 2FA settings for enhanced account security
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Require 2FA for Admins</Label>
                  <p className="text-sm text-muted-foreground">Force all admin accounts to use two-factor authentication</p>
                </div>
                <Switch defaultChecked />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Require 2FA for Agents</Label>
                  <p className="text-sm text-muted-foreground">Force all agent accounts to use two-factor authentication</p>
                </div>
                <Switch />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Allow SMS Backup Codes</Label>
                  <p className="text-sm text-muted-foreground">Enable SMS as a backup 2FA method</p>
                </div>
                <Switch defaultChecked />
              </div>

              <Separator />

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="backup-codes">Backup Codes Count</Label>
                  <Input
                    id="backup-codes"
                    type="number"
                    placeholder="10"
                    defaultValue="10"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="code-expiry">Code Expiry (seconds)</Label>
                  <Input
                    id="code-expiry"
                    type="number"
                    placeholder="300"
                    defaultValue="300"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Session Management */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Session Management
              </CardTitle>
              <CardDescription>
                Configure user session timeout and security policies
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="session-timeout">Session Timeout (minutes)</Label>
                  <Input
                    id="session-timeout"
                    type="number"
                    placeholder="30"
                    defaultValue="30"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="idle-timeout">Idle Timeout (minutes)</Label>
                  <Input
                    id="idle-timeout"
                    type="number"
                    placeholder="15"
                    defaultValue="15"
                  />
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Concurrent Sessions</Label>
                  <p className="text-sm text-muted-foreground">Allow users to be logged in from multiple devices</p>
                </div>
                <Switch defaultChecked />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Remember Me Option</Label>
                  <p className="text-sm text-muted-foreground">Allow users to stay logged in for extended periods</p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>

          {/* API Security */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="h-5 w-5" />
                API Security
              </CardTitle>
              <CardDescription>
                Manage API keys and access controls
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="api-key">Master API Key</Label>
                <div className="flex gap-2">
                  <div className="flex-1 relative">
                    <Input
                      id="api-key"
                      type={showApiKey ? "text" : "password"}
                      value="sk_live_4f6c8d9e2a1b3c5d7e8f9g0h1i2j3k4l"
                      readOnly
                      className="pr-10"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 p-0"
                      onClick={() => setShowApiKey(!showApiKey)}
                    >
                      {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                  <Button variant="destructive" onClick={handleResetApiKey}>
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Reset
                  </Button>
                </div>
              </div>
              
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="rate-limit">Rate Limit (req/min)</Label>
                  <Input
                    id="rate-limit"
                    type="number"
                    placeholder="100"
                    defaultValue="100"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="api-version">API Version</Label>
                  <Select defaultValue="v2">
                    <SelectTrigger>
                      <SelectValue placeholder="Select version" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="v1">v1.0</SelectItem>
                      <SelectItem value="v2">v2.0 (Current)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  Resetting the API key will invalidate all existing integrations. Make sure to update your applications with the new key.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="policies" className="space-y-6">
          {/* Password Policies */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5" />
                Password Policies
              </CardTitle>
              <CardDescription>
                Configure password requirements and security rules
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="min-length">Minimum Length</Label>
                  <Input
                    id="min-length"
                    type="number"
                    placeholder="8"
                    defaultValue="8"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password-expiry">Password Expiry (days)</Label>
                  <Input
                    id="password-expiry"
                    type="number"
                    placeholder="90"
                    defaultValue="90"
                  />
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Require Uppercase Letters</Label>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <Label>Require Numbers</Label>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <Label>Require Special Characters</Label>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <Label>Prevent Common Passwords</Label>
                  <Switch defaultChecked />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="history-count">Password History Count</Label>
                  <Input
                    id="history-count"
                    type="number"
                    placeholder="5"
                    defaultValue="5"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="max-attempts">Max Login Attempts</Label>
                  <Input
                    id="max-attempts"
                    type="number"
                    placeholder="5"
                    defaultValue="5"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* IP Access Control */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Server className="h-5 w-5" />
                IP Access Control
              </CardTitle>
              <CardDescription>
                Manage IP whitelisting and blacklisting for enhanced security
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Enable IP Whitelisting</Label>
                  <p className="text-sm text-muted-foreground">Only allow access from approved IP addresses</p>
                </div>
                <Switch />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="whitelist-ips">Whitelisted IP Addresses</Label>
                <Textarea
                  id="whitelist-ips"
                  placeholder="192.168.1.0/24&#10;203.0.113.0/24"
                  rows={4}
                />
                <p className="text-xs text-muted-foreground">One IP address or CIDR block per line</p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="blacklist-ips">Blacklisted IP Addresses</Label>
                <Textarea
                  id="blacklist-ips"
                  placeholder="192.0.2.1&#10;198.51.100.0/24"
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monitoring" className="space-y-6">
          {/* Security Monitoring */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Security Monitoring
              </CardTitle>
              <CardDescription>
                Configure security monitoring and alerting settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Real-time Monitoring</Label>
                  <p className="text-sm text-muted-foreground">Enable real-time security event monitoring</p>
                </div>
                <Switch defaultChecked />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Failed Login Alerts</Label>
                  <p className="text-sm text-muted-foreground">Send alerts for suspicious login attempts</p>
                </div>
                <Switch defaultChecked />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Admin Action Logging</Label>
                  <p className="text-sm text-muted-foreground">Log all administrative actions</p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="log-retention">Log Retention (days)</Label>
                  <Input
                    id="log-retention"
                    type="number"
                    placeholder="90"
                    defaultValue="90"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="alert-threshold">Alert Threshold</Label>
                  <Select defaultValue="medium">
                    <SelectTrigger>
                      <SelectValue placeholder="Select threshold" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="critical">Critical Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Security Logs */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Security Events</CardTitle>
              <CardDescription>
                Monitor recent security events and potential threats
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {securityLogs.map((log) => (
                  <div key={log.id} className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="flex items-center gap-3">
                      <div 
                        className={`w-3 h-3 rounded-full ${getSeverityColor(log.severity)}`}
                        title={`Severity: ${log.severity}`}
                      />
                      <div>
                        <p className="font-medium">{log.event}</p>
                        <p className="text-sm text-muted-foreground">
                          {log.user} • {log.ip}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">{log.time}</p>
                      <Badge 
                        variant={log.severity === "critical" || log.severity === "high" ? "destructive" : "secondary"}
                      >
                        {log.severity}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="encryption" className="space-y-6">
          {/* Data Encryption */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Data Encryption
              </CardTitle>
              <CardDescription>
                Configure encryption settings for data protection
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Database Encryption</Label>
                  <p className="text-sm text-muted-foreground">Encrypt sensitive data in the database</p>
                </div>
                <Switch defaultChecked />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>File Upload Encryption</Label>
                  <p className="text-sm text-muted-foreground">Encrypt uploaded files and documents</p>
                </div>
                <Switch defaultChecked />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>API Response Encryption</Label>
                  <p className="text-sm text-muted-foreground">Encrypt API response data</p>
                </div>
                <Switch />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="encryption-method">Encryption Method</Label>
                  <Select defaultValue="aes-256">
                    <SelectTrigger>
                      <SelectValue placeholder="Select method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="aes-128">AES-128</SelectItem>
                      <SelectItem value="aes-256">AES-256</SelectItem>
                      <SelectItem value="rsa-2048">RSA-2048</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="key-rotation">Key Rotation (days)</Label>
                  <Input
                    id="key-rotation"
                    type="number"
                    placeholder="30"
                    defaultValue="30"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* SSL/TLS Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                SSL/TLS Configuration
              </CardTitle>
              <CardDescription>
                Configure SSL certificates and TLS settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Force HTTPS</Label>
                  <p className="text-sm text-muted-foreground">Redirect all HTTP traffic to HTTPS</p>
                </div>
                <Switch defaultChecked />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>HSTS (HTTP Strict Transport Security)</Label>
                  <p className="text-sm text-muted-foreground">Enable HSTS headers for enhanced security</p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="tls-version">Minimum TLS Version</Label>
                  <Select defaultValue="1.2">
                    <SelectTrigger>
                      <SelectValue placeholder="Select version" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1.1">TLS 1.1</SelectItem>
                      <SelectItem value="1.2">TLS 1.2</SelectItem>
                      <SelectItem value="1.3">TLS 1.3</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cert-expiry">Certificate Expires</Label>
                  <Input
                    id="cert-expiry"
                    value="2025-03-15"
                    readOnly
                  />
                </div>
              </div>

              <Alert>
                <Shield className="h-4 w-4" />
                <AlertDescription>
                  SSL certificate is valid and will expire in 85 days. Consider renewing before expiration.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
          {/* Data Cleanup - Super Admin Only */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Production Data Cleanup
              </CardTitle>
              <CardDescription>
                Remove demo/test data before production launch - Use with extreme caution
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Critical Operation:</strong> This will permanently delete all demo, test, and sample records from the database.
                  Only run this once before production launch.
                </AlertDescription>
              </Alert>
              
              <DataCleanupButton />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSaveSettings} disabled={isSaving} className="min-w-[120px]">
          {isSaving ? (
            <>
              <Clock className="w-4 h-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              Save Settings
            </>
          )}
        </Button>
      </div>
    </div>
  );
}