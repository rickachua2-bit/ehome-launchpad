import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { useInsurance, InsurancePlan } from '@/hooks/useInsurance';
import { useWallet } from '@/hooks/useWallet';
import { Loader2, CreditCard, Wallet, Building, Smartphone, Shield, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface PropertyDetails {
  address: string;
  type: string;
  value: number;
  size: number;
}

interface PremiumQuote {
  premiumAmount: number;
  coverageAmount: number;
  deductibleAmount: number;
}

interface InsurancePurchaseFlowProps {
  plan: InsurancePlan;
  onClose: () => void;
}

export const InsurancePurchaseFlow = ({ plan, onClose }: InsurancePurchaseFlowProps) => {
  const [step, setStep] = useState(1);
  const [propertyDetails, setPropertyDetails] = useState<PropertyDetails>({
    address: '',
    type: '',
    value: 0,
    size: 0
  });
  const [quote, setQuote] = useState<PremiumQuote | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'wallet' | 'card' | 'bank_transfer' | 'mobile_money'>('wallet');
  const [paymentFrequency, setPaymentFrequency] = useState<'monthly' | 'annual'>('monthly');

  const { calculatePremium, purchasePolicy, loading } = useInsurance();
  const { wallet } = useWallet();

  const handlePropertyDetailsSubmit = async () => {
    if (!propertyDetails.address || !propertyDetails.type || !propertyDetails.value || !propertyDetails.size) {
      return;
    }

    try {
      const premiumData = await calculatePremium(
        plan.id,
        propertyDetails.value,
        propertyDetails.type,
        propertyDetails.size
      );
      setQuote(premiumData);
      setStep(2);
    } catch (error) {
      console.error('Failed to calculate premium:', error);
    }
  };

  const handlePurchase = async () => {
    if (!quote) return;

    try {
      await purchasePolicy(
        plan.id,
        propertyDetails,
        paymentMethod,
        paymentFrequency
      );
      setStep(3);
    } catch (error) {
      console.error('Purchase failed:', error);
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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const totalPremium = quote ? (paymentFrequency === 'annual' 
    ? quote.premiumAmount * 12 * 0.9 // 10% discount for annual
    : quote.premiumAmount) : 0;

  const canAffordPayment = wallet && wallet.balance >= totalPremium;

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            Purchase Insurance Policy
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>×</Button>
        </CardTitle>
        <div className="text-sm text-muted-foreground">
          {plan.name} - {plan.provider.name}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Property Details</h3>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="address">Property Address</Label>
                  <Input
                    id="address"
                    placeholder="Enter full property address"
                    value={propertyDetails.address}
                    onChange={(e) => setPropertyDetails(prev => ({ ...prev, address: e.target.value }))}
                  />
                </div>

                <div>
                  <Label htmlFor="propertyType">Property Type</Label>
                  <Select value={propertyDetails.type} onValueChange={(value) => setPropertyDetails(prev => ({ ...prev, type: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select property type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="house">House</SelectItem>
                      <SelectItem value="apartment">Apartment</SelectItem>
                      <SelectItem value="condo">Condominium</SelectItem>
                      <SelectItem value="commercial">Commercial</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="propertyValue">Property Value (₦)</Label>
                    <Input
                      id="propertyValue"
                      type="number"
                      placeholder="0"
                      value={propertyDetails.value || ''}
                      onChange={(e) => setPropertyDetails(prev => ({ ...prev, value: Number(e.target.value) }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="propertySize">Size (sq ft)</Label>
                    <Input
                      id="propertySize"
                      type="number"
                      placeholder="0"
                      value={propertyDetails.size || ''}
                      onChange={(e) => setPropertyDetails(prev => ({ ...prev, size: Number(e.target.value) }))}
                    />
                  </div>
                </div>
              </div>
            </div>

            <Button 
              className="w-full" 
              onClick={handlePropertyDetailsSubmit}
              disabled={!propertyDetails.address || !propertyDetails.type || !propertyDetails.value || !propertyDetails.size || loading}
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Get Premium Quote
            </Button>
          </div>
        )}

        {step === 2 && quote && (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setStep(1)}>←</Button>
              <h3 className="text-lg font-semibold">Review & Purchase</h3>
            </div>

            {/* Quote Summary */}
            <div className="bg-muted/50 rounded-lg p-6 space-y-4">
              <h4 className="font-semibold">Premium Quote</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Property:</span>
                  <span className="text-sm font-medium">{propertyDetails.address}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Coverage Amount:</span>
                  <span className="text-sm font-medium">{formatCurrency(quote.coverageAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Deductible:</span>
                  <span className="text-sm font-medium">{formatCurrency(quote.deductibleAmount)}</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-sm">Monthly Premium:</span>
                  <span className="text-sm font-medium">{formatCurrency(quote.premiumAmount)}</span>
                </div>
              </div>
            </div>

            {/* Payment Frequency */}
            <div className="space-y-3">
              <Label>Payment Frequency</Label>
              <RadioGroup value={paymentFrequency} onValueChange={(value: 'monthly' | 'annual') => setPaymentFrequency(value)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="monthly" id="monthly" />
                  <Label htmlFor="monthly">Monthly - {formatCurrency(quote.premiumAmount)}</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="annual" id="annual" />
                  <Label htmlFor="annual">
                    Annual - {formatCurrency(quote.premiumAmount * 12 * 0.9)}
                    <Badge variant="secondary" className="ml-2">Save 10%</Badge>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* Payment Method */}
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
                      <Badge variant="secondary">{formatCurrency(wallet?.balance || 0)}</Badge>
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

            {/* Total Amount */}
            <div className="bg-primary/5 rounded-lg p-4">
              <div className="flex justify-between items-center">
                <span className="font-semibold">Total Amount:</span>
                <span className="text-2xl font-bold text-primary">
                  {formatCurrency(totalPremium)}
                </span>
              </div>
            </div>

            <Button 
              className="w-full" 
              size="lg"
              onClick={handlePurchase}
              disabled={loading || (paymentMethod === 'wallet' && !canAffordPayment)}
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {getPaymentMethodIcon(paymentMethod)}
              <span className="ml-2">Purchase Policy - {formatCurrency(totalPremium)}</span>
            </Button>
          </div>
        )}

        {step === 3 && (
          <div className="text-center space-y-6">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <Shield className="w-10 h-10 text-green-600" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-green-600">Policy Purchased Successfully!</h3>
              <p className="text-muted-foreground mt-2">
                Your insurance policy is now active and you're protected.
              </p>
            </div>
            <div className="bg-muted/50 rounded-lg p-4 text-left">
              <h4 className="font-medium mb-2">What's Next?</h4>
              <ul className="text-sm space-y-1 text-muted-foreground">
                <li>• Policy documents will be emailed to you</li>
                <li>• You can view your policy in the "My Policies" section</li>
                <li>• File claims anytime through our claims portal</li>
                <li>• Contact support for any questions</li>
              </ul>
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