import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CreditCard, Wallet, Shield, Bell, AlertTriangle } from 'lucide-react';
import { useAutoDebit } from '@/hooks/useAutoDebit';
import { useWallet } from '@/hooks/useWallet';

interface AutoDebitSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  contractId?: string;
  contractType?: 'rent_to_own' | 'pay_to_own';
  contractAmount?: number;
}

export const AutoDebitSetupModal: React.FC<AutoDebitSetupModalProps> = ({
  isOpen,
  onClose,
  contractId,
  contractType,
  contractAmount,
}) => {
  const [paymentMethod, setPaymentMethod] = useState<'wallet' | 'card'>('wallet');
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [loading, setLoading] = useState(false);
  const [notifications, setNotifications] = useState({
    threeDaysBefore: true,
    oneDayBefore: true,
    onSuccess: true,
    onFailure: true,
  });

  const { setupAutoDebit, enableContractAutoDebit } = useAutoDebit();
  const { wallet } = useWallet();

  const handleSetupAutoDebit = async () => {
    setLoading(true);
    try {
      if (paymentMethod === 'card' && (!cardNumber || !expiryDate || !cvv)) {
        return;
      }

      // For card payment, we would normally tokenize with Paystack here
      let paystackAuthCode: string | undefined;
      
      if (paymentMethod === 'card') {
        // In a real implementation, you would use Paystack's inline.js or popup.js
        // to securely tokenize the card and get an authorization code
        // For demo purposes, we'll simulate this
        paystackAuthCode = `auth_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      }

      // Setup global auto-debit settings
      const settingsSuccess = await setupAutoDebit(paymentMethod, paystackAuthCode);
      
      if (settingsSuccess && contractId && contractType) {
        // Enable auto-debit for specific contract
        await enableContractAutoDebit(contractId, contractType, paystackAuthCode);
      }

      onClose();
    } catch (error) {
      console.error('Auto-debit setup error:', error);
    } finally {
      setLoading(false);
    }
  };

  const isWalletSufficient = wallet && wallet.balance >= (contractAmount || 0);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Setup Auto-Debit Payment
          </DialogTitle>
          <DialogDescription>
            Enable automatic payments to ensure you never miss a payment. Your payments will be processed securely on the due date.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Auto-debit will attempt to charge your selected payment method 3 days before the due date. 
              You can cancel auto-debit anytime from your settings.
            </AlertDescription>
          </Alert>

          {contractAmount && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Payment Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Monthly Payment:</span>
                  <span className="font-semibold text-xl">₦{contractAmount.toLocaleString()}</span>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="space-y-4">
            <Label className="text-base font-semibold">Payment Method</Label>
            <RadioGroup value={paymentMethod} onValueChange={(value: 'wallet' | 'card') => setPaymentMethod(value)}>
              <div className="space-y-3">
                <Card className={`cursor-pointer transition-colors ${paymentMethod === 'wallet' ? 'ring-2 ring-primary' : ''}`}>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-3">
                      <RadioGroupItem value="wallet" id="wallet" />
                      <Label htmlFor="wallet" className="flex items-center gap-2 cursor-pointer flex-1">
                        <Wallet className="h-5 w-5 text-primary" />
                        <div className="flex-1">
                          <div className="font-medium">eHomes Wallet</div>
                          <div className="text-sm text-muted-foreground">
                            Current Balance: ₦{wallet?.balance.toLocaleString() || '0'}
                          </div>
                          {!isWalletSufficient && contractAmount && (
                            <div className="text-sm text-destructive">
                              Insufficient balance. Please add funds to your wallet.
                            </div>
                          )}
                        </div>
                      </Label>
                    </div>
                  </CardContent>
                </Card>

                <Card className={`cursor-pointer transition-colors ${paymentMethod === 'card' ? 'ring-2 ring-primary' : ''}`}>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-3">
                      <RadioGroupItem value="card" id="card" />
                      <Label htmlFor="card" className="flex items-center gap-2 cursor-pointer">
                        <CreditCard className="h-5 w-5 text-primary" />
                        <div>
                          <div className="font-medium">Credit/Debit Card</div>
                          <div className="text-sm text-muted-foreground">
                            Securely stored with Paystack
                          </div>
                        </div>
                      </Label>
                    </div>
                    
                    {paymentMethod === 'card' && (
                      <div className="mt-4 space-y-3">
                        <div className="grid grid-cols-1 gap-3">
                          <div>
                            <Label htmlFor="cardNumber">Card Number</Label>
                            <Input
                              id="cardNumber"
                              placeholder="1234 5678 9012 3456"
                              value={cardNumber}
                              onChange={(e) => setCardNumber(e.target.value)}
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <Label htmlFor="expiry">Expiry Date</Label>
                              <Input
                                id="expiry"
                                placeholder="MM/YY"
                                value={expiryDate}
                                onChange={(e) => setExpiryDate(e.target.value)}
                              />
                            </div>
                            <div>
                              <Label htmlFor="cvv">CVV</Label>
                              <Input
                                id="cvv"
                                placeholder="123"
                                value={cvv}
                                onChange={(e) => setCvv(e.target.value)}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </RadioGroup>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Bell className="h-5 w-5" />
                Notification Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="remind3days">Remind me 3 days before due date</Label>
                <Switch
                  id="remind3days"
                  checked={notifications.threeDaysBefore}
                  onCheckedChange={(checked) => setNotifications({...notifications, threeDaysBefore: checked})}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="remind1day">Remind me 1 day before due date</Label>
                <Switch
                  id="remind1day"
                  checked={notifications.oneDayBefore}
                  onCheckedChange={(checked) => setNotifications({...notifications, oneDayBefore: checked})}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="notifySuccess">Notify on successful payment</Label>
                <Switch
                  id="notifySuccess"
                  checked={notifications.onSuccess}
                  onCheckedChange={(checked) => setNotifications({...notifications, onSuccess: checked})}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="notifyFailure">Notify on payment failure</Label>
                <Switch
                  id="notifyFailure"
                  checked={notifications.onFailure}
                  onCheckedChange={(checked) => setNotifications({...notifications, onFailure: checked})}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button 
            onClick={handleSetupAutoDebit} 
            disabled={loading || (paymentMethod === 'wallet' && !isWalletSufficient)}
          >
            {loading ? 'Setting up...' : 'Enable Auto-Debit'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};