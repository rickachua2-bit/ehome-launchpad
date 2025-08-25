import { useEffect } from 'react';
import { useContextualLegalNotifications } from '@/hooks/useContextualLegalNotifications';
import { ContextualLegalPrompts } from './ContextualLegalPrompt';

interface InsuranceLegalIntegrationProps {
  action: 'purchase' | 'renewal' | 'claim';
  insuranceType?: string;
  propertyId?: string;
  policyValue?: number;
  expiryDate?: string;
  metadata?: Record<string, any>;
  children?: React.ReactNode;
  className?: string;
}

export const InsuranceLegalIntegration = ({
  action,
  insuranceType,
  propertyId,
  policyValue,
  expiryDate,
  metadata,
  children,
  className = ''
}: InsuranceLegalIntegrationProps) => {
  const {
    activeNotifications,
    triggerNotification,
    dismissNotification
  } = useContextualLegalNotifications();

  useEffect(() => {
    const triggerInsuranceNotification = async () => {
      switch (action) {
        case 'purchase':
          // Trigger property ownership verification for new insurance
          await triggerNotification({
            context: 'insurance_purchase',
            metadata: {
              insurance_type: insuranceType,
              property_id: propertyId,
              policy_value: policyValue,
              verification_required: 'property_ownership',
              ...metadata
            }
          });
          break;

        case 'renewal':
          // Trigger renewal reminder with legal compliance check
          if (expiryDate) {
            await triggerNotification({
              context: 'insurance_renewal',
              expiryDate,
              metadata: {
                insurance_type: insuranceType,
                property_id: propertyId,
                policy_value: policyValue,
                renewal_advice: 'Ensure continuous legal coverage',
                ...metadata
              }
            });
          }
          break;

        case 'claim':
          // Suggest legal documentation for insurance claims
          await triggerNotification({
            context: 'document_verification',
            metadata: {
              claim_type: 'insurance',
              insurance_type: insuranceType,
              property_id: propertyId,
              documentation_required: 'incident_report_and_evidence',
              ...metadata
            }
          });
          break;
      }
    };

    triggerInsuranceNotification();
  }, [action, insuranceType, propertyId, policyValue, expiryDate, metadata, triggerNotification]);

  const insuranceNotifications = activeNotifications.filter(notification => 
    ['insurance_purchase', 'insurance_renewal', 'document_verification'].includes(notification.context)
  );

  const handleNotificationAction = (notification: any) => {
    dismissNotification(notification.id);
  };

  return (
    <div className={className}>
      {insuranceNotifications.length > 0 && (
        <div className="mb-4">
          <ContextualLegalPrompts
            notifications={insuranceNotifications}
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