import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Settings, Save, Plus, Trash2, Edit } from 'lucide-react';

interface NotificationConfig {
  id: string;
  context: string;
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  triggerAmount?: number;
  triggerDays?: number;
  isActive: boolean;
  channels: string[];
}

export const AdminNotificationConfiguration = () => {
  const [configs, setConfigs] = useState<NotificationConfig[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingConfig, setEditingConfig] = useState<NotificationConfig | null>(null);
  const [globalSettings, setGlobalSettings] = useState({
    largeTransferThreshold: 1000000,
    highValuePropertyThreshold: 2000000,
    marketplaceHighValueThreshold: 200000,
    tenancyReminderDays: 30,
    insuranceReminderDays: 15
  });
  const { toast } = useToast();

  const contexts = [
    { value: 'property_payment', label: 'Property Payment' },
    { value: 'property_upload', label: 'Property Upload' },
    { value: 'escrow_setup', label: 'Escrow Setup' },
    { value: 'rent_payment', label: 'Rent Payment' },
    { value: 'insurance_purchase', label: 'Insurance Purchase' },
    { value: 'insurance_renewal', label: 'Insurance Renewal' },
    { value: 'large_transfer', label: 'Large Transfer' },
    { value: 'marketplace_purchase', label: 'Marketplace Purchase' },
    { value: 'tenancy_expiry', label: 'Tenancy Expiry' },
    { value: 'document_verification', label: 'Document Verification' }
  ];

  const priorities = [
    { value: 'low', label: 'Low', color: 'bg-secondary' },
    { value: 'medium', label: 'Medium', color: 'bg-primary' },
    { value: 'high', label: 'High', color: 'bg-warning' },
    { value: 'critical', label: 'Critical', color: 'bg-destructive' }
  ];

  const channels = [
    { value: 'in_app', label: 'In-App' },
    { value: 'email', label: 'Email' },
    { value: 'sms', label: 'SMS' },
    { value: 'push', label: 'Push Notification' }
  ];

  useEffect(() => {
    fetchConfigurations();
    fetchGlobalSettings();
  }, []);

  const fetchConfigurations = async () => {
    setLoading(true);
    try {
      // Use default configurations for now
      const defaultConfigs: NotificationConfig[] = [
        {
          id: 'property_verification',
          context: 'property_payment',
          title: 'Verify Property Documents',
          message: 'Before proceeding with this payment, we recommend verifying the property title documents.',
          priority: 'high',
          triggerAmount: 1000000,
          isActive: true,
          channels: ['in_app']
        },
        {
          id: 'large_transfer',
          context: 'large_transfer',
          title: 'Large Transfer Alert',
          message: 'For your safety, verify all documents before sending this payment.',
          priority: 'critical',
          triggerAmount: 1000000,
          isActive: true,
          channels: ['in_app', 'email']
        },
        {
          id: 'escrow_setup',
          context: 'escrow_setup',
          title: 'Escrow Documentation Required',
          message: 'Escrow requires proper legal documentation to protect both parties.',
          priority: 'high',
          isActive: true,
          channels: ['in_app']
        }
      ];
      setConfigs(defaultConfigs);
    } catch (error) {
      console.error('Error fetching configurations:', error);
      toast({
        title: "Error",
        description: "Failed to fetch notification configurations",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchGlobalSettings = async () => {
    try {
      // Fetch from a settings table or use defaults
      // This would be implemented based on your settings storage strategy
    } catch (error) {
      console.error('Error fetching global settings:', error);
    }
  };

  const saveConfiguration = async (config: NotificationConfig) => {
    try {
      // For now, just update local state
      if (config.id.startsWith('new_')) {
        const newConfig = { ...config, id: `config_${Date.now()}` };
        setConfigs(prev => [...prev, newConfig]);
      } else {
        setConfigs(prev => prev.map(c => c.id === config.id ? config : c));
      }

      toast({
        title: "Success",
        description: "Notification configuration saved successfully"
      });

      fetchConfigurations();
      setEditingConfig(null);
    } catch (error) {
      console.error('Error saving configuration:', error);
      toast({
        title: "Error",
        description: "Failed to save notification configuration",
        variant: "destructive"
      });
    }
  };

  const deleteConfiguration = async (configId: string) => {
    try {
      setConfigs(prev => prev.filter(c => c.id !== configId));
      
      toast({
        title: "Success",
        description: "Notification configuration deleted"
      });
    } catch (error) {
      console.error('Error deleting configuration:', error);
      toast({
        title: "Error",
        description: "Failed to delete notification configuration",
        variant: "destructive"
      });
    }
  };

  const createNewConfig = () => {
    const newConfig: NotificationConfig = {
      id: `new_${Date.now()}`,
      context: 'document_verification',
      title: 'New Notification',
      message: 'This is a new notification message.',
      priority: 'medium',
      isActive: true,
      channels: ['in_app']
    };
    setEditingConfig(newConfig);
  };

  return (
    <div className="space-y-6">
      {/* Global Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Settings className="h-5 w-5" />
            <span>Global Notification Settings</span>
          </CardTitle>
          <CardDescription>
            Configure thresholds and default values for contextual notifications
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="largeTransfer">Large Transfer Threshold (₦)</Label>
              <Input
                id="largeTransfer"
                type="number"
                value={globalSettings.largeTransferThreshold}
                onChange={(e) => setGlobalSettings(prev => ({
                  ...prev,
                  largeTransferThreshold: Number(e.target.value)
                }))}
              />
            </div>
            <div>
              <Label htmlFor="highValueProperty">High Value Property Threshold (₦)</Label>
              <Input
                id="highValueProperty"
                type="number"
                value={globalSettings.highValuePropertyThreshold}
                onChange={(e) => setGlobalSettings(prev => ({
                  ...prev,
                  highValuePropertyThreshold: Number(e.target.value)
                }))}
              />
            </div>
            <div>
              <Label htmlFor="marketplaceThreshold">Marketplace High Value Threshold (₦)</Label>
              <Input
                id="marketplaceThreshold"
                type="number"
                value={globalSettings.marketplaceHighValueThreshold}
                onChange={(e) => setGlobalSettings(prev => ({
                  ...prev,
                  marketplaceHighValueThreshold: Number(e.target.value)
                }))}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notification Configurations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Notification Configurations</span>
            <Button onClick={createNewConfig} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add New
            </Button>
          </CardTitle>
          <CardDescription>
            Manage contextual legal notifications for different modules
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {configs.map((config) => (
              <Card key={config.id} className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <Badge variant="outline">{config.context.replace('_', ' ')}</Badge>
                      <Badge className={priorities.find(p => p.value === config.priority)?.color}>
                        {config.priority}
                      </Badge>
                      <Switch
                        checked={config.isActive}
                        onCheckedChange={(checked) => {
                          const updatedConfig = { ...config, isActive: checked };
                          saveConfiguration(updatedConfig);
                        }}
                      />
                    </div>
                    <h3 className="font-semibold">{config.title}</h3>
                    <p className="text-sm text-muted-foreground mb-2">{config.message}</p>
                    <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                      {config.triggerAmount && (
                        <span>Amount: ₦{config.triggerAmount.toLocaleString()}</span>
                      )}
                      {config.triggerDays && (
                        <span>Days: {config.triggerDays}</span>
                      )}
                      <span>Channels: {config.channels.join(', ')}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setEditingConfig(config)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => deleteConfiguration(config.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Edit Configuration Modal */}
      {editingConfig && (
        <Card>
          <CardHeader>
            <CardTitle>
              {editingConfig.id.startsWith('new_') ? 'Create New' : 'Edit'} Notification
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="context">Context</Label>
              <Select
                value={editingConfig.context}
                onValueChange={(value) => setEditingConfig(prev => prev ? { ...prev, context: value } : null)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {contexts.map((context) => (
                    <SelectItem key={context.value} value={context.value}>
                      {context.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={editingConfig.title}
                onChange={(e) => setEditingConfig(prev => prev ? { ...prev, title: e.target.value } : null)}
              />
            </div>

            <div>
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                value={editingConfig.message}
                onChange={(e) => setEditingConfig(prev => prev ? { ...prev, message: e.target.value } : null)}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="priority">Priority</Label>
                <Select
                  value={editingConfig.priority}
                  onValueChange={(value: any) => setEditingConfig(prev => prev ? { ...prev, priority: value } : null)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {priorities.map((priority) => (
                      <SelectItem key={priority.value} value={priority.value}>
                        {priority.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="triggerAmount">Trigger Amount (₦)</Label>
                <Input
                  id="triggerAmount"
                  type="number"
                  value={editingConfig.triggerAmount || ''}
                  onChange={(e) => setEditingConfig(prev => prev ? { 
                    ...prev, 
                    triggerAmount: e.target.value ? Number(e.target.value) : undefined 
                  } : null)}
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Switch
                  checked={editingConfig.isActive}
                  onCheckedChange={(checked) => setEditingConfig(prev => prev ? { ...prev, isActive: checked } : null)}
                />
                <Label>Active</Label>
              </div>

              <div className="flex space-x-2">
                <Button variant="outline" onClick={() => setEditingConfig(null)}>
                  Cancel
                </Button>
                <Button onClick={() => editingConfig && saveConfiguration(editingConfig)}>
                  <Save className="h-4 w-4 mr-2" />
                  Save
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

// Helper functions
function mapCategoryToContext(category: string): string {
  const mapping: Record<string, string> = {
    'legal_reminder': 'tenancy_expiry',
    'verification_required': 'document_verification',
    'transaction_alert': 'large_transfer',
    'service_update': 'document_verification'
  };
  return mapping[category] || 'document_verification';
}

function mapContextToCategory(context: string): string {
  const mapping: Record<string, string> = {
    'tenancy_expiry': 'legal_reminder',
    'document_verification': 'verification_required',
    'large_transfer': 'transaction_alert',
    'property_payment': 'transaction_alert',
    'escrow_setup': 'transaction_alert',
    'rent_payment': 'transaction_alert',
    'insurance_purchase': 'verification_required',
    'insurance_renewal': 'legal_reminder',
    'marketplace_purchase': 'verification_required'
  };
  return mapping[context] || 'verification_required';
}

function extractTriggerAmount(conditions: any): number | undefined {
  if (typeof conditions === 'object' && conditions?.min_amount) {
    return Number(conditions.min_amount);
  }
  if (typeof conditions === 'string') {
    try {
      const parsed = JSON.parse(conditions);
      return parsed.min_amount ? Number(parsed.min_amount) : undefined;
    } catch {
      return undefined;
    }
  }
  return undefined;
}