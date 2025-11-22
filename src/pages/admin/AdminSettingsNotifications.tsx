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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Bell, Mail, MessageSquare, Smartphone, Settings, Users, AlertTriangle, CheckCircle, Clock, Save, Send, Edit3, Eye, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

const notificationTemplates = [
  {
    id: 1,
    name: "Property Listed",
    type: "email",
    subject: "New Property Listed - {{property_title}}",
    description: "Sent when a new property is listed",
    status: "active",
    lastUpdated: "2024-01-15"
  },
  {
    id: 2,
    name: "Inspection Booked",
    type: "sms",
    subject: "Inspection scheduled for {{date}}",
    description: "Sent when inspection is booked",
    status: "active",
    lastUpdated: "2024-01-12"
  },
  {
    id: 3,
    name: "Payment Reminder",
    type: "email",
    subject: "Payment Due Reminder - {{amount}}",
    description: "Sent before payment due date",
    status: "active",
    lastUpdated: "2024-01-10"
  },
  {
    id: 4,
    name: "Welcome Message",
    type: "email",
    subject: "Welcome to eHomes Nigeria",
    description: "Sent to new users upon registration",
    status: "draft",
    lastUpdated: "2024-01-08"
  }
];

const notificationSettings = [
  { category: "User Registration", email: true, sms: false, push: true, description: "New user account creation" },
  { category: "Property Listings", email: true, sms: false, push: false, description: "New property listings and updates" },
  { category: "Inspection Bookings", email: true, sms: true, push: true, description: "Inspection scheduling and reminders" },
  { category: "Payment Notifications", email: true, sms: true, push: false, description: "Payment confirmations and reminders" },
  { category: "Escrow Updates", email: true, sms: false, push: false, description: "Escrow transaction status changes" },
  { category: "Dispute Alerts", email: true, sms: true, push: true, description: "New disputes and resolutions" },
  { category: "System Maintenance", email: true, sms: false, push: false, description: "Platform maintenance notifications" }
];

export default function AdminSettingsNotifications() {
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveSettings = async () => {
    setIsSaving(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    toast({
      title: "Notification Settings Updated",
      description: "All notification configurations have been saved successfully.",
    });
    setIsSaving(false);
  };

  const handleTestNotification = () => {
    toast({
      title: "Test Notification Sent",
      description: "A test notification has been sent to your configured channels.",
    });
  };

  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Notification Settings</h1>
        <p className="text-muted-foreground">Configure notification channels, templates, and delivery preferences</p>
      </div>

      <Tabs defaultValue="channels" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="channels">Channels</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="preferences">Preferences</TabsTrigger>
          <TabsTrigger value="delivery">Delivery</TabsTrigger>
        </TabsList>

        <TabsContent value="channels" className="space-y-6">
          {/* Email Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Email Configuration
              </CardTitle>
              <CardDescription>
                Configure SMTP settings and email delivery options
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Enable Email Notifications</Label>
                  <p className="text-sm text-muted-foreground">Send notifications via email</p>
                </div>
                <Switch defaultChecked />
              </div>

              <Separator />

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="smtp-host">SMTP Host</Label>
                  <Input
                    id="smtp-host"
                    placeholder="smtp.resend.com"
                    defaultValue="smtp.resend.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="smtp-port">SMTP Port</Label>
                  <Input
                    id="smtp-port"
                    type="number"
                    placeholder="587"
                    defaultValue="587"
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="smtp-username">SMTP Username</Label>
                  <Input
                    id="smtp-username"
                    placeholder="resend"
                    defaultValue="resend"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="smtp-password">API Key</Label>
                  <Input
                    id="smtp-password"
                    type="password"
                    placeholder="re_********************"
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="from-email">From Email</Label>
                  <Input
                    id="from-email"
                    type="email"
                    placeholder="noreply@ehomesng.com"
                    defaultValue="noreply@ehomesng.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="from-name">From Name</Label>
                  <Input
                    id="from-name"
                    placeholder="eHomes Nigeria"
                    defaultValue="eHomes Nigeria"
                  />
                </div>
              </div>

              <Alert>
                <Mail className="h-4 w-4" />
                <AlertDescription>
                  For email delivery, we recommend using Resend.com. Make sure to verify your domain at{" "}
                  <a href="https://resend.com/domains" className="underline" target="_blank" rel="noopener">
                    resend.com/domains
                  </a>
                </AlertDescription>
              </Alert>

              <div className="flex gap-2">
                <Button variant="outline" onClick={handleTestNotification}>
                  <Send className="h-4 w-4 mr-2" />
                  Test Email
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* SMS Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                SMS Configuration
              </CardTitle>
              <CardDescription>
                Configure SMS gateway and delivery settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Enable SMS Notifications</Label>
                  <p className="text-sm text-muted-foreground">Send notifications via SMS</p>
                </div>
                <Switch defaultChecked />
              </div>

              <Separator />

              <div className="space-y-2">
                <Label htmlFor="sms-provider">SMS Provider</Label>
                <Select defaultValue="termii">
                  <SelectTrigger>
                    <SelectValue placeholder="Select SMS provider" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="termii">Termii</SelectItem>
                    <SelectItem value="twilio">Twilio</SelectItem>
                    <SelectItem value="africas-talking">Africa's Talking</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="sms-api-key">API Key</Label>
                  <Input
                    id="sms-api-key"
                    type="password"
                    placeholder="Enter SMS API key"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sms-sender-id">Sender ID</Label>
                  <Input
                    id="sms-sender-id"
                    placeholder="eHomes"
                    defaultValue="eHomes"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" onClick={handleTestNotification}>
                  <Send className="h-4 w-4 mr-2" />
                  Test SMS
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Push Notifications */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Smartphone className="h-5 w-5" />
                Push Notifications
              </CardTitle>
              <CardDescription>
                Configure push notification settings for mobile apps
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Enable Push Notifications</Label>
                  <p className="text-sm text-muted-foreground">Send push notifications to mobile devices</p>
                </div>
                <Switch />
              </div>

              <Separator />

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="fcm-server-key">FCM Server Key</Label>
                  <Input
                    id="fcm-server-key"
                    type="password"
                    placeholder="Enter Firebase Cloud Messaging key"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="apns-certificate">APNS Certificate</Label>
                  <Input
                    id="apns-certificate"
                    type="file"
                    accept=".p8,.p12"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold">Push Notification Settings</h4>
                
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Badge Count</Label>
                    <p className="text-sm text-muted-foreground">Show notification count on app icon</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Sound Notifications</Label>
                    <p className="text-sm text-muted-foreground">Play sound with push notifications</p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="space-y-6">
          {/* Notification Templates */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="h-5 w-5" />
                    Notification Templates
                  </CardTitle>
                  <CardDescription>
                    Manage email and SMS templates for different notification types
                  </CardDescription>
                </div>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Template
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Template Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Subject/Content</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Updated</TableHead>
                    <TableHead className="w-[120px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {notificationTemplates.map((template) => (
                    <TableRow key={template.id}>
                      <TableCell className="font-medium">{template.name}</TableCell>
                      <TableCell>
                        <Badge variant={template.type === 'email' ? 'default' : 'secondary'}>
                          {template.type.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-[300px] truncate">{template.subject}</TableCell>
                      <TableCell>
                        <Badge variant={template.status === 'active' ? 'default' : 'secondary'}>
                          {template.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{template.lastUpdated}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Edit3 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Template Editor */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Edit3 className="h-5 w-5" />
                Template Editor
              </CardTitle>
              <CardDescription>
                Create or edit notification templates with dynamic variables
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="template-name">Template Name</Label>
                  <Input
                    id="template-name"
                    placeholder="Enter template name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="template-type">Template Type</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="email">Email</SelectItem>
                      <SelectItem value="sms">SMS</SelectItem>
                      <SelectItem value="push">Push Notification</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="template-subject">Subject Line (Email only)</Label>
                <Input
                  id="template-subject"
                  placeholder="Enter email subject with {{variables}}"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="template-content">Message Content</Label>
                <Textarea
                  id="template-content"
                  placeholder="Enter message content with {{variables}}"
                  rows={6}
                />
              </div>

              <div className="space-y-2">
                <Label>Available Variables</Label>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline">{"{{user_name}}"}</Badge>
                  <Badge variant="outline">{"{{property_title}}"}</Badge>
                  <Badge variant="outline">{"{{amount}}"}</Badge>
                  <Badge variant="outline">{"{{date}}"}</Badge>
                  <Badge variant="outline">{"{{time}}"}</Badge>
                  <Badge variant="outline">{"{{link}}"}</Badge>
                </div>
              </div>

              <div className="flex gap-2">
                <Button>Save Template</Button>
                <Button variant="outline">Preview</Button>
                <Button variant="outline" onClick={handleTestNotification}>
                  <Send className="h-4 w-4 mr-2" />
                  Send Test
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preferences" className="space-y-6">
          {/* Notification Categories */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Notification Categories
              </CardTitle>
              <CardDescription>
                Configure which notifications are sent through each channel
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-center">Email</TableHead>
                    <TableHead className="text-center">SMS</TableHead>
                    <TableHead className="text-center">Push</TableHead>
                    <TableHead>Description</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {notificationSettings.map((setting, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{setting.category}</TableCell>
                      <TableCell className="text-center">
                        <Switch defaultChecked={setting.email} />
                      </TableCell>
                      <TableCell className="text-center">
                        <Switch defaultChecked={setting.sms} />
                      </TableCell>
                      <TableCell className="text-center">
                        <Switch defaultChecked={setting.push} />
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{setting.description}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* User Preferences */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Default User Preferences
              </CardTitle>
              <CardDescription>
                Set default notification preferences for new users
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Marketing Emails</Label>
                  <p className="text-sm text-muted-foreground">Promotional and marketing communications</p>
                </div>
                <Switch />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Transaction Notifications</Label>
                  <p className="text-sm text-muted-foreground">Payment confirmations and receipts</p>
                </div>
                <Switch defaultChecked />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Property Updates</Label>
                  <p className="text-sm text-muted-foreground">New listings and price changes</p>
                </div>
                <Switch defaultChecked />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Security Alerts</Label>
                  <p className="text-sm text-muted-foreground">Login attempts and security notifications</p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="delivery" className="space-y-6">
          {/* Delivery Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Delivery Settings
              </CardTitle>
              <CardDescription>
                Configure delivery timing, retry logic, and rate limiting
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="batch-size">Batch Size</Label>
                  <Input
                    id="batch-size"
                    type="number"
                    defaultValue="100"
                    placeholder="Number of notifications per batch"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="delivery-delay">Delivery Delay (seconds)</Label>
                  <Input
                    id="delivery-delay"
                    type="number"
                    defaultValue="5"
                    placeholder="Delay between batches"
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="font-semibold">Retry Configuration</h4>
                
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="max-retries">Max Retries</Label>
                    <Input
                      id="max-retries"
                      type="number"
                      defaultValue="3"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="retry-delay">Retry Delay (minutes)</Label>
                    <Input
                      id="retry-delay"
                      type="number"
                      defaultValue="5"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="backoff-multiplier">Backoff Multiplier</Label>
                    <Input
                      id="backoff-multiplier"
                      type="number"
                      step="0.1"
                      defaultValue="2.0"
                    />
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="font-semibold">Rate Limiting</h4>
                
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="email-rate">Email Rate (per minute)</Label>
                    <Input
                      id="email-rate"
                      type="number"
                      defaultValue="60"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sms-rate">SMS Rate (per minute)</Label>
                    <Input
                      id="sms-rate"
                      type="number"
                      defaultValue="30"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="push-rate">Push Rate (per minute)</Label>
                    <Input
                      id="push-rate"
                      type="number"
                      defaultValue="100"
                    />
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="font-semibold">Quiet Hours</h4>
                
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Enable Quiet Hours</Label>
                    <p className="text-sm text-muted-foreground">Pause non-critical notifications during specific hours</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="quiet-start">Quiet Hours Start</Label>
                    <Input
                      id="quiet-start"
                      type="time"
                      defaultValue="22:00"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="quiet-end">Quiet Hours End</Label>
                    <Input
                      id="quiet-end"
                      type="time"
                      defaultValue="08:00"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Delivery Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5" />
                Delivery Status & Monitoring
              </CardTitle>
              <CardDescription>
                Monitor notification delivery rates and system health
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
                  <div className="text-2xl font-bold text-green-700">98.5%</div>
                  <div className="text-sm text-green-600">Email Delivery Rate</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="text-2xl font-bold text-blue-700">94.2%</div>
                  <div className="text-sm text-blue-600">SMS Delivery Rate</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="text-2xl font-bold text-purple-700">1,245</div>
                  <div className="text-sm text-purple-600">Notifications Today</div>
                </div>
              </div>

              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  SMS delivery rates have decreased by 2% in the last 24 hours. Check your SMS provider status.
                </AlertDescription>
              </Alert>

              <div className="flex gap-2">
                <Button variant="outline">View Delivery Logs</Button>
                <Button variant="outline">Export Report</Button>
              </div>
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
              Save Notification Settings
            </>
          )}
        </Button>
      </div>
    </div>
  );
}