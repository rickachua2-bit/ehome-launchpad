import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from './useCustomAuth';

export type NotificationContext = 
  | 'property_payment' 
  | 'property_upload' 
  | 'escrow_setup' 
  | 'rent_payment' 
  | 'insurance_purchase' 
  | 'insurance_renewal' 
  | 'large_transfer' 
  | 'marketplace_purchase' 
  | 'tenancy_expiry' 
  | 'document_verification';

export interface ContextualNotification {
  id: string;
  context: NotificationContext;
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  actionText?: string;
  actionUrl?: string;
  triggerAmount?: number;
  triggerDays?: number;
  isActive: boolean;
  channels: string[];
}

export interface NotificationTrigger {
  context: NotificationContext;
  amount?: number;
  propertyId?: string;
  contractId?: string;
  expiryDate?: string;
  metadata?: Record<string, any>;
}

export const useContextualLegalNotifications = () => {
  const { user } = useCustomAuth();
  const [notifications, setNotifications] = useState<ContextualNotification[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeNotifications, setActiveNotifications] = useState<ContextualNotification[]>([]);

  // Fetch notification templates and user preferences
  const fetchNotifications = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    try {
      // For now, use hardcoded notifications until tables are properly synced
      const defaultNotifications: ContextualNotification[] = [
        {
          id: 'property_verification',
          context: 'property_payment',
          title: 'Verify Property Documents',
          message: 'Before proceeding with this payment, we recommend verifying the property title documents.',
          priority: 'high',
          actionText: 'Verify Now',
          actionUrl: '/legal-services',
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
          actionText: 'Verify Documents',
          actionUrl: '/legal-services',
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
          actionText: 'Prepare Documents',
          actionUrl: '/legal-services',
          isActive: true,
          channels: ['in_app']
        },
        {
          id: 'marketplace_purchase',
          context: 'marketplace_purchase',
          title: 'High-Value Purchase Protection',
          message: 'Consider requesting a warranty or purchase agreement for this high-value item.',
          priority: 'medium',
          actionText: 'Request Agreement',
          actionUrl: '/legal-services',
          triggerAmount: 200000,
          isActive: true,
          channels: ['in_app']
        }
      ];

      setNotifications(defaultNotifications);

    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Check if notification should trigger for given context
  const shouldTriggerNotification = useCallback((
    context: NotificationContext,
    trigger: NotificationTrigger
  ): ContextualNotification | null => {
    const contextNotification = notifications.find(n => 
      n.context === context && n.isActive
    );

    if (!contextNotification) return null;

    // Check amount-based triggers
    if (contextNotification.triggerAmount && trigger.amount) {
      if (trigger.amount < contextNotification.triggerAmount) return null;
    }

    // Check date-based triggers
    if (contextNotification.triggerDays && trigger.expiryDate) {
      const expiryDate = new Date(trigger.expiryDate);
      const now = new Date();
      const daysUntilExpiry = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysUntilExpiry > contextNotification.triggerDays) return null;
    }

    return contextNotification;
  }, [notifications]);

  // Trigger contextual notification
  const triggerNotification = useCallback(async (trigger: NotificationTrigger) => {
    const notification = shouldTriggerNotification(trigger.context, trigger);
    if (!notification || !user) return null;

    // Replace template variables
    const processedNotification = {
      ...notification,
      title: replaceTemplateVariables(notification.title, trigger),
      message: replaceTemplateVariables(notification.message, trigger)
    };

    // Add to active notifications
    setActiveNotifications(prev => {
      const existing = prev.find(n => n.context === trigger.context);
      if (existing) return prev;
      return [...prev, processedNotification];
    });

    // Create notification record
    try {
      await supabase.functions.invoke('create-smart-legal-notification', {
        body: {
          user_id: user.id,
          template_id: notification.id,
          context: trigger.context,
          metadata: trigger.metadata || {}
        }
      });
    } catch (error) {
      console.error('Error creating notification:', error);
    }

    return processedNotification;
  }, [user, shouldTriggerNotification]);

  // Dismiss active notification
  const dismissNotification = useCallback((notificationId: string) => {
    setActiveNotifications(prev => prev.filter(n => n.id !== notificationId));
  }, []);

  // Clear all active notifications for a context
  const clearContextNotifications = useCallback((context: NotificationContext) => {
    setActiveNotifications(prev => prev.filter(n => n.context !== context));
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  return {
    notifications,
    activeNotifications,
    loading,
    triggerNotification,
    dismissNotification,
    clearContextNotifications,
    shouldTriggerNotification
  };
};

// Helper functions
function mapCategoryToContext(category: string): NotificationContext {
  const mapping: Record<string, NotificationContext> = {
    'legal_reminder': 'tenancy_expiry',
    'verification_required': 'document_verification',
    'transaction_alert': 'large_transfer',
    'service_update': 'document_verification'
  };
  return mapping[category] || 'document_verification';
}

function extractTriggerAmount(conditions: any): number | undefined {
  if (typeof conditions === 'object' && conditions?.min_amount) {
    return Number(conditions.min_amount);
  }
  return undefined;
}

function replaceTemplateVariables(template: string, trigger: NotificationTrigger): string {
  let processed = template;
  
  if (trigger.amount) {
    processed = processed.replace(/\{\{amount\}\}/g, 
      new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(trigger.amount)
    );
  }
  
  if (trigger.expiryDate) {
    const expiryDate = new Date(trigger.expiryDate);
    const now = new Date();
    const daysRemaining = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    processed = processed.replace(/\{\{days_remaining\}\}/g, daysRemaining.toString());
    processed = processed.replace(/\{\{expiry_date\}\}/g, expiryDate.toLocaleDateString());
  }
  
  if (trigger.metadata) {
    Object.entries(trigger.metadata).forEach(([key, value]) => {
      processed = processed.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), String(value));
    });
  }
  
  return processed;
}