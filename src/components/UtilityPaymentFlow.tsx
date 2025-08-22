import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { useUtilities, UtilityProvider } from '@/hooks/useUtilities';
import { useWallet } from '@/hooks/useWallet';
import { Loader2, CreditCard, Wallet, Building, Smartphone, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface UtilityPaymentFlowProps {
  category: string;
  onClose: () => void;
}

interface BillDetails {
  accountNumber: string;
  customerName: string;
  amount: number;
  dueDate: string;
  billReference: string;
  serviceFee: number;
}

export const UtilityPaymentFlow = ({ category, onClose }: UtilityPaymentFlowProps) => {
  const [step, setStep] = useState(1);
  const [selectedProvider, setSelectedProvider] = useState<UtilityProvider | null>(null);
  const [accountNumber, setAccountNumber] = useState('');
  const [billDetails, setBillDetails] = useState<BillDetails | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'wallet' | 'card' | 'bank_transfer' | 'mobile_money'>('wallet');
  const [saveAccount, setSaveAccount] = useState(false);

  const { providers, loading, verifyBill, payBill, addAccount } = useUtilities();
  const { wallet } = useWallet();

  const categoryProviders = providers.filter(p => p.category === category);

  const handleProviderSelect = (providerId: string) => {
    const provider = providers.find(p => p.id === providerId);
    if (provider) {
      setSelectedProvider(provider);
      setStep(2);
    }
  };

  const handleVerifyBill = async () => {
    if (!selectedProvider || !accountNumber) return;

    try {
      const details = await verifyBill(selectedProvider.id, accountNumber);
      setBillDetails({
        ...details,
        serviceFee: details.amount * (selectedProvider.service_fee_percentage / 100)
      });
      setStep(3);
    } catch (error) {
      console.error('Bill verification failed:', error);
    }
  };

  const handlePayment = async () => {
    if (!selectedProvider || !billDetails) return;

    try {
      // Save account if requested
      if (saveAccount) {
        await addAccount(selectedProvider.id, accountNumber, billDetails.customerName);
      }

      await payBill(
        selectedProvider.id, 
        'temp-account-id', // This would be the actual account ID
        billDetails.amount, 
        paymentMethod,
        billDetails.billReference
      );
      
      setStep(4);
    } catch (error) {
      console.error('Payment failed:', error);
    }
  };

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'wallet': return <Wallet className="w-4 h-4" />;
      case 'card': return <CreditCard className="w-4 h-4" />;
      case 'bank_transfer': return <Building className="w-4 h-4" />;
      case 'mobile_money': return <Smartphone className="w-4 h-4" />;
      default: return <CreditCard className="w-4 h-4" />;
    }
  };

  const canAffordPayment = billDetails && wallet && 
    wallet.balance >= (billDetails.amount + billDetails.serviceFee);

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Pay {category.charAt(0).toUpperCase() + category.slice(1)} Bill
          <Button variant="ghost" size="sm" onClick={onClose}>×</Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {step === 1 && (
          <div className="space-y-4">
            <Label>Select Provider</Label>
            <div className="space-y-2">
              {categoryProviders.map((provider) => (
                <Button
                  key={provider.id}
                  variant="outline"
                  className="w-full justify-start h-auto p-4"
                  onClick={() => handleProviderSelect(provider.id)}
                >
                  <div className="text-left">
                    <div className="font-medium">{provider.name}</div>
                    <div className="text-sm text-muted-foreground">
                      Service fee: {provider.service_fee_percentage}%
                    </div>
                  </div>
                </Button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setStep(1)}>←</Button>
              <div>
                <h3 className="font-medium">{selectedProvider?.name}</h3>
                <p className="text-sm text-muted-foreground">Enter your account details</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="accountNumber">Account Number / Customer ID</Label>
                <Input
                  id="accountNumber"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder="Enter your account number"
                />
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="saveAccount"
                  checked={saveAccount}
                  onChange={(e) => setSaveAccount(e.target.checked)}
                />
                <Label htmlFor="saveAccount" className="text-sm">
                  Save this account for future payments
                </Label>
              </div>

              <Button 
                className="w-full" 
                onClick={handleVerifyBill}
                disabled={!accountNumber || loading}
              >
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Verify Bill Details
              </Button>
            </div>
          </div>
        )}

        {step === 3 && billDetails && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setStep(2)}>←</Button>
              <div>
                <h3 className="font-medium">Confirm Payment</h3>
                <p className="text-sm text-muted-foreground">Review bill details</p>
              </div>
            </div>

            <div className="bg-muted/50 rounded-lg p-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-sm">Customer:</span>
                <span className="text-sm font-medium">{billDetails.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Account:</span>
                <span className="text-sm font-medium">{accountNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Due Date:</span>
                <span className="text-sm font-medium">{new Date(billDetails.dueDate).toLocaleDateString()}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-sm">Bill Amount:</span>
                <span className="text-sm font-medium">₦{billDetails.amount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Service Fee:</span>
                <span className="text-sm font-medium">₦{billDetails.serviceFee.toFixed(2)}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-medium">
                <span>Total Amount:</span>
                <span>₦{(billDetails.amount + billDetails.serviceFee).toFixed(2)}</span>
              </div>
            </div>

            <div className="space-y-3">
              <Label>Payment Method</Label>
              <Select value={paymentMethod} onValueChange={(value: any) => setPaymentMethod(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="wallet">
                    <div className="flex items-center gap-2">
                      <Wallet className="w-4 h-4" />
                      <span>Wallet Balance</span>
                      <Badge variant="secondary">₦{wallet?.balance.toFixed(2) || '0.00'}</Badge>
                    </div>
                  </SelectItem>
                  <SelectItem value="card">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4" />
                      <span>Debit/Credit Card</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="bank_transfer">
                    <div className="flex items-center gap-2">
                      <Building className="w-4 h-4" />
                      <span>Bank Transfer</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="mobile_money">
                    <div className="flex items-center gap-2">
                      <Smartphone className="w-4 h-4" />
                      <span>Mobile Money</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {paymentMethod === 'wallet' && !canAffordPayment && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Insufficient wallet balance. Please add funds to continue.
                </AlertDescription>
              </Alert>
            )}

            <Button 
              className="w-full" 
              onClick={handlePayment}
              disabled={loading || (paymentMethod === 'wallet' && !canAffordPayment)}
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {getPaymentMethodIcon(paymentMethod)}
              <span className="ml-2">
                Pay ₦{(billDetails.amount + billDetails.serviceFee).toFixed(2)}
              </span>
            </Button>
          </div>
        )}

        {step === 4 && (
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <span className="text-primary-foreground text-sm">✓</span>
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-lg">Payment Successful!</h3>
              <p className="text-muted-foreground">Your utility bill has been paid successfully.</p>
            </div>
            <Button className="w-full" onClick={onClose}>
              Done
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};