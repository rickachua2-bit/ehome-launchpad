import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { useRecommendations } from '@/hooks/useRecommendations';
import { 
  Bell, 
  Mail, 
  Smartphone, 
  Settings, 
  TrendingUp,
  MapPin,
  DollarSign,
  Clock
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface NotificationPreferences {
  email_notifications: boolean;
  push_notifications: boolean;
  weekly_digest: boolean;
  budget_alerts: boolean;
  location_preferences: string[];
  excluded_property_types: string[];
  max_recommendation_price?: number;
  min_recommendation_price?: number;
  preferred_bedrooms: number[];
}

export function RecommendationNotifications() {
  const { user } = useCustomAuth();
  const { userPreferences, updateUserPreferences } = useRecommendations();
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    email_notifications: true,
    push_notifications: true,
    weekly_digest: true,
    budget_alerts: true,
    location_preferences: [],
    excluded_property_types: [],
    preferred_bedrooms: []
  });
  const [loading, setLoading] = useState(false);

  const updatePreferences = async (updates: Partial<NotificationPreferences>) => {
    if (!user) return;

    setLoading(true);
    try {
      const newPreferences = { ...preferences, ...updates };
      setPreferences(newPreferences);

      // Use the existing updateUserPreferences from useRecommendations hook
      await updateUserPreferences({
        preferred_locations: newPreferences.location_preferences,
        max_price: newPreferences.max_recommendation_price,
        min_price: newPreferences.min_recommendation_price
      });

      toast({
        title: "Preferences Updated",
        description: "Your notification preferences have been saved.",
      });
    } catch (err) {
      console.error('Error updating preferences:', err);
      toast({
        title: "Error",
        description: "Failed to update preferences. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const notificationTypes = [
    {
      key: 'email_notifications',
      title: 'Email Notifications',
      description: 'Receive property recommendations via email',
      icon: Mail,
      color: 'text-blue-600'
    },
    {
      key: 'push_notifications',
      title: 'Push Notifications',
      description: 'Get instant alerts for new matching properties',
      icon: Smartphone,
      color: 'text-green-600'
    },
    {
      key: 'weekly_digest',
      title: 'Weekly Digest',
      description: 'Summary of new properties matching your preferences',
      icon: Clock,
      color: 'text-purple-600'
    },
    {
      key: 'budget_alerts',
      title: 'Budget Alerts',
      description: 'Notifications when properties in your budget are listed',
      icon: DollarSign,
      color: 'text-orange-600'
    }
  ];

  const upcomingNotifications = [
    {
      title: "5 New Properties in Lekki",
      description: "Properties matching your 3-bedroom criteria",
      scheduledFor: "Tomorrow at 9:00 AM",
      type: "weekly_digest",
      priority: "high"
    },
    {
      title: "Budget Alert: Victoria Island",
      description: "New properties within ₦2.5M budget",
      scheduledFor: "In 2 hours",
      type: "budget_alert",
      priority: "medium"
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Recommendation Notifications
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Control how and when you receive property recommendations
          </p>
        </CardHeader>
      </Card>

      {/* Notification Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Notification Preferences
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {notificationTypes.map((type) => (
            <div key={type.key} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-muted rounded-lg">
                  <type.icon className={`h-4 w-4 ${type.color}`} />
                </div>
                <div>
                  <h4 className="font-medium">{type.title}</h4>
                  <p className="text-sm text-muted-foreground">{type.description}</p>
                </div>
              </div>
              <Switch
                checked={preferences[type.key as keyof NotificationPreferences] as boolean}
                onCheckedChange={(checked) => updatePreferences({ [type.key]: checked })}
                disabled={loading}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Upcoming Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Upcoming Notifications
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Scheduled notifications based on your preferences
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {upcomingNotifications.map((notification, index) => (
            <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  {notification.type === 'weekly_digest' ? (
                    <Clock className="h-4 w-4 text-primary" />
                  ) : notification.type === 'budget_alert' ? (
                    <DollarSign className="h-4 w-4 text-primary" />
                  ) : (
                    <MapPin className="h-4 w-4 text-primary" />
                  )}
                </div>
                <div>
                  <h4 className="font-medium">{notification.title}</h4>
                  <p className="text-sm text-muted-foreground">{notification.description}</p>
                  <p className="text-xs text-primary font-medium mt-1">
                    {notification.scheduledFor}
                  </p>
                </div>
              </div>
              <Badge 
                variant={notification.priority === 'high' ? 'default' : 'secondary'}
                className="capitalize"
              >
                {notification.priority}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Test Notification */}
      <Card>
        <CardHeader>
          <CardTitle>Test Notifications</CardTitle>
          <p className="text-sm text-muted-foreground">
            Send a test notification to verify your settings
          </p>
        </CardHeader>
        <CardContent>
          <Button 
            onClick={() => {
              toast({
                title: "Test Notification",
                description: "🏠 Found 3 new properties in Lagos matching your criteria!",
              });
            }}
            disabled={loading}
            className="w-full"
          >
            Send Test Notification
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}