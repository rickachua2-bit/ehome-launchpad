import { useEffect } from 'react';
import { useContextualLegalNotifications } from '@/hooks/useContextualLegalNotifications';
import { ContextualLegalPrompts } from './ContextualLegalPrompt';

interface MarketplaceLegalIntegrationProps {
  action: 'purchase' | 'checkout' | 'high_value_item';
  totalAmount: number;
  items?: Array<{
    id: string;
    name: string;
    price: number;
    category?: string;
  }>;
  vendor?: {
    id: string;
    name: string;
    verified?: boolean;
  };
  metadata?: Record<string, any>;
  children?: React.ReactNode;
  className?: string;
}

export const MarketplaceLegalIntegration = ({
  action,
  totalAmount,
  items = [],
  vendor,
  metadata,
  children,
  className = ''
}: MarketplaceLegalIntegrationProps) => {
  const {
    activeNotifications,
    triggerNotification,
    dismissNotification
  } = useContextualLegalNotifications();

  useEffect(() => {
    const triggerMarketplaceNotification = async () => {
      // High-value item threshold
      const highValueThreshold = 200000; // ₦200k
      
      if (totalAmount >= highValueThreshold) {
        await triggerNotification({
          context: 'marketplace_purchase',
          amount: totalAmount,
          metadata: {
            vendor_name: vendor?.name,
            vendor_verified: vendor?.verified,
            item_count: items.length,
            items: items.map(item => ({
              name: item.name,
              price: item.price,
              category: item.category
            })),
            warranty_recommendation: true,
            receipt_importance: true,
            ...metadata
          }
        });
      }

      // Additional checks for specific item categories
      const hasElectronics = items.some(item => 
        item.category?.toLowerCase().includes('electronics') || 
        item.category?.toLowerCase().includes('appliance')
      );

      const hasFurniture = items.some(item => 
        item.category?.toLowerCase().includes('furniture') ||
        item.category?.toLowerCase().includes('home')
      );

      if ((hasElectronics || hasFurniture) && totalAmount >= 100000) {
        await triggerNotification({
          context: 'document_verification',
          metadata: {
            purchase_type: 'marketplace',
            category: hasElectronics ? 'electronics' : 'furniture',
            vendor_name: vendor?.name,
            warranty_required: true,
            installation_agreement: hasFurniture,
            return_policy_check: true,
            ...metadata
          }
        });
      }
    };

    if (totalAmount > 0) {
      triggerMarketplaceNotification();
    }
  }, [action, totalAmount, items, vendor, metadata, triggerNotification]);

  const marketplaceNotifications = activeNotifications.filter(notification => 
    ['marketplace_purchase', 'document_verification'].includes(notification.context)
  );

  const handleNotificationAction = (notification: any) => {
    dismissNotification(notification.id);
  };

  return (
    <div className={className}>
      {marketplaceNotifications.length > 0 && (
        <div className="mb-4">
          <ContextualLegalPrompts
            notifications={marketplaceNotifications}
            onDismiss={dismissNotification}
            onAction={handleNotificationAction}
            compact={true}
            maxVisible={1}
          />
        </div>
      )}
      {children}
    </div>
  );
};