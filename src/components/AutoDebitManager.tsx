import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  CreditCard, 
  Wallet, 
  Settings, 
  Calendar, 
  AlertTriangle, 
  CheckCircle,
  Clock,
  Bell
} from 'lucide-react';
import { useAutoDebit } from '@/hooks/useAutoDebit';
import { AutoDebitSetupModal } from '@/components/AutoDebitSetupModal';

interface ContractAutoDebitProps {
  contractId: string;
  contractType: 'rent_to_own' | 'pay_to_own';
  contractAmount: number;
  autoDebitEnabled: boolean;
  nextPaymentDue: string;
  paymentMode: string;
}

export const ContractAutoDebitManager: React.FC<ContractAutoDebitProps> = ({
  contractId,
  contractType,
  contractAmount,
  autoDebitEnabled,
  nextPaymentDue,
  paymentMode,
}) => {
  const [showSetupModal, setShowSetupModal] = useState(false);
  const { enableContractAutoDebit, disableContractAutoDebit } = useAutoDebit();

  const handleToggleAutoDebit = async (enabled: boolean) => {
    if (enabled) {
      setShowSetupModal(true);
    } else {
      await disableContractAutoDebit(contractId, contractType);
    }
  };

  const daysUntilDue = Math.ceil(
    (new Date(nextPaymentDue).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <>
      <Card className="border-l-4 border-l-primary">
        <CardHeader>
          <CardTitle className="flex items-center justify-between text-lg">
            <div className="flex items-center gap-2">
              {paymentMode === 'auto_debit' ? (
                <CheckCircle className="h-5 w-5 text-success" />
              ) : (
                <Clock className="h-5 w-5 text-muted-foreground" />
              )}
              Auto-Debit Payment
            </div>
            <Badge variant={autoDebitEnabled ? 'default' : 'secondary'}>
              {autoDebitEnabled ? 'Active' : 'Manual'}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="auto-debit-toggle" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Enable Auto-Debit
            </Label>
            <Switch
              id="auto-debit-toggle"
              checked={autoDebitEnabled}
              onCheckedChange={handleToggleAutoDebit}
            />
          </div>

          {autoDebitEnabled && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                Your payment of ₦{contractAmount.toLocaleString()} will be automatically 
                processed on {new Date(nextPaymentDue).toLocaleDateString()}.
                {daysUntilDue > 0 && ` (${daysUntilDue} days remaining)`}
              </AlertDescription>
            </Alert>
          )}

          {!autoDebitEnabled && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Manual payment required. Next payment of ₦{contractAmount.toLocaleString()} 
                is due on {new Date(nextPaymentDue).toLocaleDateString()}.
                {daysUntilDue > 0 && ` (${daysUntilDue} days remaining)`}
                {daysUntilDue <= 0 && ' (Overdue)'}
              </AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">₦{contractAmount.toLocaleString()}</div>
              <div className="text-sm text-muted-foreground">Monthly Payment</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{Math.abs(daysUntilDue)}</div>
              <div className="text-sm text-muted-foreground">
                {daysUntilDue > 0 ? 'Days Until Due' : 'Days Overdue'}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <AutoDebitSetupModal
        isOpen={showSetupModal}
        onClose={() => setShowSetupModal(false)}
        contractId={contractId}
        contractType={contractType}
        contractAmount={contractAmount}
      />
    </>
  );
};

export const GlobalAutoDebitManager: React.FC = () => {
  const { settings, toggleAutoDebitSettings, notifications } = useAutoDebit();
  const [showSetupModal, setShowSetupModal] = useState(false);

  const unreadNotifications = notifications.filter(n => !n.is_read);
  const recentNotifications = notifications.slice(0, 5);

  return (
    <>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Auto-Debit Settings
              </div>
              {settings && (
                <Badge variant={settings.is_active ? 'default' : 'secondary'}>
                  {settings.is_active ? 'Active' : 'Disabled'}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!settings ? (
              <div className="text-center space-y-4">
                <p className="text-muted-foreground">
                  Set up auto-debit to automatically pay your rent and installments on time.
                </p>
                <Button onClick={() => setShowSetupModal(true)}>
                  Setup Auto-Debit
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="flex items-center gap-2">
                    <Settings className="h-4 w-4" />
                    Enable Global Auto-Debit
                  </Label>
                  <Switch
                    checked={settings.is_active}
                    onCheckedChange={toggleAutoDebitSettings}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        {settings.preferred_method === 'wallet' ? (
                          <Wallet className="h-8 w-8 text-primary" />
                        ) : (
                          <CreditCard className="h-8 w-8 text-primary" />
                        )}
                        <div>
                          <div className="font-medium">
                            {settings.preferred_method === 'wallet' ? 'eHomes Wallet' : 'Credit/Debit Card'}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Primary payment method
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <Calendar className="h-8 w-8 text-primary" />
                        <div>
                          <div className="font-medium">Max Retries: {settings.max_retry_attempts}</div>
                          <div className="text-sm text-muted-foreground">
                            Before switching to manual
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Button 
                  variant="outline" 
                  onClick={() => setShowSetupModal(true)}
                  className="w-full"
                >
                  Update Settings
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {recentNotifications.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Payment Notifications
                {unreadNotifications.length > 0 && (
                  <Badge variant="destructive" className="ml-2">
                    {unreadNotifications.length} new
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentNotifications.map((notification) => (
                  <div 
                    key={notification.id}
                    className={`p-3 rounded-lg border ${
                      !notification.is_read ? 'bg-primary/5 border-primary/20' : 'bg-muted/50'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-medium">{notification.title}</div>
                        <div className="text-sm text-muted-foreground mt-1">
                          {notification.message}
                        </div>
                        <div className="text-xs text-muted-foreground mt-2">
                          {new Date(notification.created_at).toLocaleDateString()}
                        </div>
                      </div>
                      {!notification.is_read && (
                        <div className="h-2 w-2 rounded-full bg-primary"></div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <AutoDebitSetupModal
        isOpen={showSetupModal}
        onClose={() => setShowSetupModal(false)}
      />
    </>
  );
};