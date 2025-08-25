import { useEffect } from 'react';
import { useContextualLegalNotifications } from '@/hooks/useContextualLegalNotifications';
import { ContextualLegalPrompts } from './ContextualLegalPrompt';

interface WalletLegalIntegrationProps {
  action: 'transfer' | 'withdrawal' | 'escrow_funding' | 'large_payment';
  amount: number;
  recipientType?: 'property' | 'service' | 'general';
  metadata?: Record<string, any>;
  children?: React.ReactNode;
  className?: string;
}

export const WalletLegalIntegration = ({
  action,
  amount,
  recipientType,
  metadata,
  children,
  className = ''
}: WalletLegalIntegrationProps) => {
  const {
    activeNotifications,
    triggerNotification,
    dismissNotification
  } = useContextualLegalNotifications();

  useEffect(() => {
    const triggerWalletNotification = async () => {
      // Large transfer threshold (configurable by admin)
      const largeTransferThreshold = 1000000; // ₦1M

      if (amount >= largeTransferThreshold) {
        switch (action) {
          case 'transfer':
          case 'large_payment':
            await triggerNotification({
              context: 'large_transfer',
              amount,
              metadata: {
                recipient_type: recipientType,
                transfer_purpose: action,
                ...metadata
              }
            });
            break;

          case 'escrow_funding':
            await triggerNotification({
              context: 'escrow_setup',
              amount,
              metadata: {
                escrow_purpose: 'property_transaction',
                ...metadata
              }
            });
            break;

          case 'withdrawal':
            // For large withdrawals, suggest keeping transaction records
            if (amount >= 500000) { // ₦500k threshold for withdrawal prompts
              await triggerNotification({
                context: 'large_transfer',
                amount,
                metadata: {
                  transaction_type: 'withdrawal',
                  advice: 'Keep transaction records for legal compliance',
                  ...metadata
                }
              });
            }
            break;
        }
      }
    };

    if (amount > 0) {
      triggerWalletNotification();
    }
  }, [action, amount, recipientType, metadata, triggerNotification]);

  const walletNotifications = activeNotifications.filter(notification =>
    ['large_transfer', 'escrow_setup'].includes(notification.context)
  );

  const handleNotificationAction = (notification: any) => {
    dismissNotification(notification.id);
  };

  return (
    <div className={className}>
      {walletNotifications.length > 0 && (
        <div className="mb-4">
          <ContextualLegalPrompts
            notifications={walletNotifications}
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
