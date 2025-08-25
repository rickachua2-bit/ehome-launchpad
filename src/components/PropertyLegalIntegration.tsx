import { useEffect } from 'react';
import { useContextualLegalNotifications } from '@/hooks/useContextualLegalNotifications';
import { ContextualLegalPrompts } from './ContextualLegalPrompt';
import { Property } from '@/hooks/useProperties';

interface PropertyLegalIntegrationProps {
  property?: Property;
  action: 'view' | 'rent_payment' | 'inspection_booking' | 'escrow_setup';
  amount?: number;
  children?: React.ReactNode;
  className?: string;
}

export const PropertyLegalIntegration = ({
  property,
  action,
  amount,
  children,
  className = ''
}: PropertyLegalIntegrationProps) => {
  const {
    activeNotifications,
    triggerNotification,
    dismissNotification,
    clearContextNotifications
  } = useContextualLegalNotifications();

  useEffect(() => {
    if (!property) return;

    const triggerContextualNotification = async () => {
      switch (action) {
        case 'rent_payment':
          // Trigger rent payment verification prompt
          if (amount && amount > 50000) { // ₦50k threshold
            await triggerNotification({
              context: 'rent_payment',
              amount,
              propertyId: property.id,
              metadata: {
                property_address: property.location,
                property_title: property.title,
                agent_name: 'Property Agent'
              }
            });
          }
          break;

        case 'inspection_booking':
          // Trigger property verification prompt for high-value properties
          if (property.price > 1000000) { // ₦1M threshold
            await triggerNotification({
              context: 'property_payment',
              amount: property.price,
              propertyId: property.id,
              metadata: {
                property_address: property.location,
                property_title: property.title,
                action_type: 'inspection_booking'
              }
            });
          }
          break;

        case 'escrow_setup':
          // Always trigger escrow documentation prompt
          await triggerNotification({
            context: 'escrow_setup',
            amount: amount || property.price,
            propertyId: property.id,
            metadata: {
              property_address: property.location,
              property_title: property.title,
              escrow_amount: amount || property.price
            }
          });
          break;

        case 'view':
          // Check if property needs title verification
          if (property.price > 2000000) { // ₦2M threshold for viewing prompts
            await triggerNotification({
              context: 'document_verification',
              propertyId: property.id,
              metadata: {
                property_address: property.location,
                property_title: property.title,
                verification_type: 'title_check'
              }
            });
          }
          break;
      }
    };

    triggerContextualNotification();
  }, [property, action, amount, triggerNotification]);

  const contextNotifications = activeNotifications.filter(notification => 
    ['property_payment', 'rent_payment', 'escrow_setup', 'document_verification'].includes(notification.context)
  );

  const handleNotificationAction = (notification: any) => {
    // Clear the notification after action
    dismissNotification(notification.id);
  };

  return (
    <div className={className}>
      {contextNotifications.length > 0 && (
        <div className="mb-4">
          <ContextualLegalPrompts
            notifications={contextNotifications}
            onDismiss={dismissNotification}
            onAction={handleNotificationAction}
            compact={true}
            maxVisible={2}
          />
        </div>
      )}
      {children}
    </div>
  );
};