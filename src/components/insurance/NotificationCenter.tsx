import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Bell,
  Check,
  CheckCheck,
  Mail,
  MessageSquare,
  Shield,
  AlertTriangle,
  Clock,
  FileText,
  DollarSign,
  Settings,
  Trash2,
  Filter
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface Notification {
  id: string;
  type: 'policy' | 'claim' | 'payment' | 'renewal' | 'alert' | 'promotion';
  title: string;
  message: string;
  priority: 'high' | 'medium' | 'low';
  is_read: boolean;
  created_at: string;
  action_url?: string;
  metadata?: any;
}

interface NotificationSettings {
  email_enabled: boolean;
  push_enabled: boolean;
  policy_updates: boolean;
  claim_updates: boolean;
  payment_reminders: boolean;
  renewal_alerts: boolean;
  promotional: boolean;
}

export const NotificationCenter = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [settings, setSettings] = useState<NotificationSettings>({
    email_enabled: true,
    push_enabled: true,
    policy_updates: true,
    claim_updates: true,
    payment_reminders: true,
    renewal_alerts: true,
    promotional: false
  });
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState("all");

  // Mock notifications for demo
  useEffect(() => {
    const mockNotifications: Notification[] = [
      {
        id: '1',
        type: 'claim',
        title: 'Claim Approved',
        message: 'Your claim #CLM-2024001 has been approved. Settlement amount: ₦85,000',
        priority: 'high',
        is_read: false,
        created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        action_url: '/insurance/claims'
      },
      {
        id: '2',
        type: 'renewal',
        title: 'Policy Renewal Reminder',
        message: 'Your Home Insurance policy expires in 15 days. Renew now to avoid coverage gaps.',
        priority: 'high',
        is_read: false,
        created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
        action_url: '/insurance/renewals'
      },
      {
        id: '3',
        type: 'payment',
        title: 'Payment Successful',
        message: 'Your monthly premium of ₦12,500 has been processed successfully.',
        priority: 'medium',
        is_read: true,
        created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: '4',
        type: 'policy',
        title: 'Policy Document Available',
        message: 'Your updated policy document is now available for download.',
        priority: 'medium',
        is_read: true,
        created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        action_url: '/insurance/documents'
      },
      {
        id: '5',
        type: 'alert',
        title: 'Coverage Gap Detected',
        message: 'You don\'t have disaster insurance. Protect your property from natural disasters.',
        priority: 'medium',
        is_read: false,
        created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        action_url: '/insurance/marketplace'
      },
      {
        id: '6',
        type: 'promotion',
        title: 'Save 15% on Bundle',
        message: 'Bundle your policies and save up to 15%. Limited time offer!',
        priority: 'low',
        is_read: true,
        created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];

    setNotifications(mockNotifications);
    setLoading(false);
  }, []);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const markAsRead = async (id: string) => {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, is_read: true } : n)
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(n => ({ ...n, is_read: true }))
    );
    toast({
      title: "All notifications marked as read",
    });
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    toast({
      title: "Notification deleted",
    });
  };

  const clearAll = () => {
    setNotifications([]);
    toast({
      title: "All notifications cleared",
    });
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'policy': return Shield;
      case 'claim': return FileText;
      case 'payment': return DollarSign;
      case 'renewal': return Clock;
      case 'alert': return AlertTriangle;
      case 'promotion': return Bell;
      default: return Bell;
    }
  };

  const getNotificationColor = (type: string, priority: string) => {
    if (priority === 'high') return 'text-destructive';
    switch (type) {
      case 'policy': return 'text-primary';
      case 'claim': return 'text-success';
      case 'payment': return 'text-blue-600';
      case 'renewal': return 'text-warning';
      case 'alert': return 'text-warning';
      case 'promotion': return 'text-accent';
      default: return 'text-muted-foreground';
    }
  };

  const filteredNotifications = selectedTab === 'all'
    ? notifications
    : selectedTab === 'unread'
    ? notifications.filter(n => !n.is_read)
    : notifications.filter(n => n.type === selectedTab);

  const handleSettingChange = async (key: keyof NotificationSettings, value: boolean) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    toast({
      title: "Settings Updated",
      description: "Your notification preferences have been saved",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold flex items-center gap-2">
            <Bell className="w-8 h-8 text-primary" />
            Notifications
          </h2>
          <p className="text-muted-foreground">
            Stay updated with your insurance activities
          </p>
        </div>
        <div className="flex gap-2">
          {unreadCount > 0 && (
            <Button variant="outline" onClick={markAllAsRead}>
              <CheckCheck className="w-4 h-4 mr-2" />
              Mark All Read
            </Button>
          )}
          <Button variant="ghost" onClick={clearAll}>
            <Trash2 className="w-4 h-4 mr-2" />
            Clear All
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Bell className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total</p>
                <p className="text-2xl font-bold">{notifications.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Mail className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Unread</p>
                <p className="text-2xl font-bold">{unreadCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-100 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">High Priority</p>
                <p className="text-2xl font-bold">
                  {notifications.filter(n => n.priority === 'high').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Check className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Read</p>
                <p className="text-2xl font-bold">
                  {notifications.filter(n => n.is_read).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Notifications Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="all">
            All ({notifications.length})
          </TabsTrigger>
          <TabsTrigger value="unread">
            Unread ({unreadCount})
          </TabsTrigger>
          <TabsTrigger value="policy">Policy</TabsTrigger>
          <TabsTrigger value="claim">Claims</TabsTrigger>
          <TabsTrigger value="payment">Payments</TabsTrigger>
          <TabsTrigger value="renewal">Renewals</TabsTrigger>
          <TabsTrigger value="settings">
            <Settings className="w-4 h-4" />
          </TabsTrigger>
        </TabsList>

        <TabsContent value={selectedTab} className="space-y-4">
          {selectedTab === 'settings' ? (
            <Card>
              <CardHeader>
                <CardTitle>Notification Settings</CardTitle>
                <CardDescription>
                  Choose how you want to receive notifications
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <h3 className="font-semibold">Notification Channels</h3>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="email-enabled">Email Notifications</Label>
                      <p className="text-sm text-muted-foreground">
                        Receive notifications via email
                      </p>
                    </div>
                    <Switch
                      id="email-enabled"
                      checked={settings.email_enabled}
                      onCheckedChange={(v) => handleSettingChange('email_enabled', v)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="push-enabled">Push Notifications</Label>
                      <p className="text-sm text-muted-foreground">
                        Receive browser push notifications
                      </p>
                    </div>
                    <Switch
                      id="push-enabled"
                      checked={settings.push_enabled}
                      onCheckedChange={(v) => handleSettingChange('push_enabled', v)}
                    />
                  </div>
                </div>

                <div className="space-y-4 pt-6 border-t">
                  <h3 className="font-semibold">Notification Types</h3>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="policy-updates">Policy Updates</Label>
                      <p className="text-sm text-muted-foreground">
                        Changes to your policies and coverage
                      </p>
                    </div>
                    <Switch
                      id="policy-updates"
                      checked={settings.policy_updates}
                      onCheckedChange={(v) => handleSettingChange('policy_updates', v)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="claim-updates">Claim Updates</Label>
                      <p className="text-sm text-muted-foreground">
                        Status changes on your claims
                      </p>
                    </div>
                    <Switch
                      id="claim-updates"
                      checked={settings.claim_updates}
                      onCheckedChange={(v) => handleSettingChange('claim_updates', v)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="payment-reminders">Payment Reminders</Label>
                      <p className="text-sm text-muted-foreground">
                        Upcoming payment due dates
                      </p>
                    </div>
                    <Switch
                      id="payment-reminders"
                      checked={settings.payment_reminders}
                      onCheckedChange={(v) => handleSettingChange('payment_reminders', v)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="renewal-alerts">Renewal Alerts</Label>
                      <p className="text-sm text-muted-foreground">
                        Policy expiration reminders
                      </p>
                    </div>
                    <Switch
                      id="renewal-alerts"
                      checked={settings.renewal_alerts}
                      onCheckedChange={(v) => handleSettingChange('renewal_alerts', v)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="promotional">Promotional</Label>
                      <p className="text-sm text-muted-foreground">
                        Special offers and discounts
                      </p>
                    </div>
                    <Switch
                      id="promotional"
                      checked={settings.promotional}
                      onCheckedChange={(v) => handleSettingChange('promotional', v)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : filteredNotifications.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Bell className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Notifications</h3>
                <p className="text-muted-foreground">
                  You're all caught up! Check back later for updates.
                </p>
              </CardContent>
            </Card>
          ) : (
            <ScrollArea className="h-[600px]">
              <div className="space-y-2">
                {filteredNotifications.map((notification) => {
                  const Icon = getNotificationIcon(notification.type);
                  const colorClass = getNotificationColor(notification.type, notification.priority);

                  return (
                    <Card
                      key={notification.id}
                      className={`cursor-pointer transition-all hover:shadow-md ${
                        !notification.is_read ? 'border-primary/50 bg-primary/5' : ''
                      }`}
                      onClick={() => markAsRead(notification.id)}
                    >
                      <CardContent className="p-4">
                        <div className="flex gap-4">
                          <div className={`p-2 rounded-lg shrink-0 ${
                            notification.priority === 'high' ? 'bg-destructive/10' :
                            notification.type === 'policy' ? 'bg-primary/10' :
                            notification.type === 'claim' ? 'bg-green-100' :
                            'bg-muted'
                          }`}>
                            <Icon className={`w-5 h-5 ${colorClass}`} />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2 mb-1">
                              <h4 className="font-semibold">{notification.title}</h4>
                              {!notification.is_read && (
                                <div className="w-2 h-2 bg-primary rounded-full shrink-0 mt-2" />
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">
                              {notification.message}
                            </p>
                            <div className="flex items-center justify-between">
                              <p className="text-xs text-muted-foreground">
                                {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                              </p>
                              <div className="flex gap-2">
                                {notification.action_url && (
                                  <Button size="sm" variant="ghost">
                                    View Details
                                  </Button>
                                )}
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    deleteNotification(notification.id);
                                  }}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </ScrollArea>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};
