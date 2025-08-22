import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { 
  Shield, 
  Clock, 
  CheckCircle, 
  AlertTriangle, 
  DollarSign,
  CreditCard,
  Wallet,
  Building2,
  Users,
  Calendar,
  FileText
} from "lucide-react";
import { useEscrow } from "@/hooks/useEscrow";
import { useVerifications } from "@/hooks/useVerifications";
import { useWallet } from "@/hooks/useWallet";
import { useToast } from "@/components/ui/use-toast";

interface EscrowPaymentFlowProps {
  payeeId?: string;
  propertyId?: string;
  serviceBookingId?: string;
  orderId?: string;
  defaultAmount?: number;
  defaultType?: 'property_rent' | 'property_purchase' | 'service_payment' | 'product_payment';
  onSuccess?: (transactionId: string) => void;
  onCancel?: () => void;
}

export function EscrowPaymentFlow({
  payeeId = "",
  propertyId,
  serviceBookingId,
  orderId,
  defaultAmount = 0,
  defaultType = 'property_rent',
  onSuccess,
  onCancel
}: EscrowPaymentFlowProps) {
  const [step, setStep] = useState<'details' | 'confirmation' | 'payment' | 'success'>('details');
  const [formData, setFormData] = useState({
    payee_id: payeeId,
    amount: defaultAmount,
    escrow_type: defaultType,
    terms_conditions: "",
    payment_method: "",
    auto_release_days: 7
  });
  const [loading, setLoading] = useState(false);
  
  const { createEscrowTransaction, fundEscrow } = useEscrow();
  const { canUseEscrow, getVerificationLevel, getVerificationBadges } = useVerifications();
  const { wallet, addFunds } = useWallet();
  const { toast } = useToast();

  const escrowTypes = [
    { value: 'property_rent', label: 'Property Rent Payment', icon: Building2 },
    { value: 'property_purchase', label: 'Property Purchase', icon: Building2 },
    { value: 'service_payment', label: 'Service Payment', icon: Users },
    { value: 'product_payment', label: 'Product Purchase', icon: FileText }
  ];

  const paymentMethods = [
    { value: 'wallet', label: 'eHomes Wallet', icon: Wallet, balance: wallet?.balance || 0 },
    { value: 'card', label: 'Credit/Debit Card', icon: CreditCard },
    { value: 'bank_transfer', label: 'Bank Transfer', icon: Building2 }
  ];

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNextStep = () => {
    if (step === 'details') {
      if (!canUseEscrow()) {
        toast({
          title: "Verification Required",
          description: "Please complete identity verification to use escrow services",
          variant: "destructive"
        });
        return;
      }
      setStep('confirmation');
    } else if (step === 'confirmation') {
      setStep('payment');
    }
  };

  const handleCreateEscrow = async () => {
    setLoading(true);
    try {
      const result = await createEscrowTransaction({
        payee_id: formData.payee_id,
        property_id: propertyId,
        service_booking_id: serviceBookingId,
        order_id: orderId,
        escrow_type: formData.escrow_type as any,
        amount: formData.amount,
        terms_conditions: formData.terms_conditions,
        payment_method: formData.payment_method,
        auto_release_days: formData.auto_release_days
      });

      if (result.success && result.data) {
        // Simulate payment processing
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Fund the escrow
        const fundResult = await fundEscrow(result.data.id, `PAY${Date.now()}`);
        
        if (fundResult.success) {
          setStep('success');
          toast({
            title: "Escrow Created Successfully",
            description: "Your payment is now secure in escrow"
          });
          
          onSuccess?.(result.data.id);
        }
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create escrow transaction",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getStepIcon = (stepName: string) => {
    if (step === stepName) return <Clock className="h-4 w-4" />;
    const completedSteps = ['details', 'confirmation', 'payment', 'success'];
    const currentIndex = completedSteps.indexOf(step);
    const stepIndex = completedSteps.indexOf(stepName);
    return stepIndex < currentIndex ? <CheckCircle className="h-4 w-4" /> : <Clock className="h-4 w-4" />;
  };

  const getSelectedType = () => {
    return escrowTypes.find(type => type.value === formData.escrow_type);
  };

  const getSelectedPaymentMethod = () => {
    return paymentMethods.find(method => method.value === formData.payment_method);
  };

  const canProceed = () => {
    switch (step) {
      case 'details':
        return formData.payee_id && formData.amount > 0 && formData.escrow_type && formData.terms_conditions;
      case 'confirmation':
        return formData.payment_method;
      case 'payment':
        return true;
      default:
        return false;
    }
  };

  const hasEnoughBalance = () => {
    return formData.payment_method === 'wallet' ? (wallet?.balance || 0) >= formData.amount : true;
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          Secure Escrow Payment
        </CardTitle>
        <CardDescription>
          Your payment will be held securely until both parties confirm completion
        </CardDescription>

        {/* Progress Steps */}
        <div className="flex items-center justify-between mt-4 p-4 bg-muted/20 rounded-lg">
          <div className="flex items-center gap-2">
            {getStepIcon('details')}
            <span className={step === 'details' ? 'text-primary font-medium' : 'text-muted-foreground'}>
              Details
            </span>
          </div>
          <div className="flex-1 h-px bg-border mx-4" />
          <div className="flex items-center gap-2">
            {getStepIcon('confirmation')}
            <span className={step === 'confirmation' ? 'text-primary font-medium' : 'text-muted-foreground'}>
              Confirm
            </span>
          </div>
          <div className="flex-1 h-px bg-border mx-4" />
          <div className="flex items-center gap-2">
            {getStepIcon('payment')}
            <span className={step === 'payment' ? 'text-primary font-medium' : 'text-muted-foreground'}>
              Payment
            </span>
          </div>
          <div className="flex-1 h-px bg-border mx-4" />
          <div className="flex items-center gap-2">
            {getStepIcon('success')}
            <span className={step === 'success' ? 'text-primary font-medium' : 'text-muted-foreground'}>
              Complete
            </span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Verification Status */}
        <div className="flex items-center justify-between p-4 bg-muted/20 rounded-lg">
          <div className="flex items-center gap-3">
            <Shield className="h-5 w-5 text-primary" />
            <div>
              <p className="font-medium">Account Verification</p>
              <p className="text-sm text-muted-foreground">
                {getVerificationLevel().charAt(0).toUpperCase() + getVerificationLevel().slice(1)} Level
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            {getVerificationBadges().slice(0, 2).map((badge, index) => (
              <Badge key={index} variant="secondary" className="text-xs">
                {badge}
              </Badge>
            ))}
          </div>
        </div>

        {step === 'details' && (
          <div className="space-y-4">
            <div>
              <Label htmlFor="escrow_type">Transaction Type</Label>
              <Select value={formData.escrow_type} onValueChange={(value) => handleInputChange('escrow_type', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select transaction type" />
                </SelectTrigger>
                <SelectContent>
                  {escrowTypes.map(type => (
                    <SelectItem key={type.value} value={type.value}>
                      <div className="flex items-center gap-2">
                        <type.icon className="h-4 w-4" />
                        {type.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="amount">Amount (₦)</Label>
              <Input
                id="amount"
                type="number"
                value={formData.amount}
                onChange={(e) => handleInputChange('amount', parseFloat(e.target.value) || 0)}
                placeholder="Enter amount"
              />
            </div>

            <div>
              <Label htmlFor="payee_id">Payee ID</Label>
              <Input
                id="payee_id"
                value={formData.payee_id}
                onChange={(e) => handleInputChange('payee_id', e.target.value)}
                placeholder="Enter recipient's user ID"
              />
            </div>

            <div>
              <Label htmlFor="terms">Terms & Conditions</Label>
              <Textarea
                id="terms"
                value={formData.terms_conditions}
                onChange={(e) => handleInputChange('terms_conditions', e.target.value)}
                placeholder="Describe the terms of this transaction..."
                rows={3}
              />
            </div>

            <div>
              <Label htmlFor="auto_release">Auto-Release Period</Label>
              <Select value={formData.auto_release_days.toString()} onValueChange={(value) => handleInputChange('auto_release_days', parseInt(value))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3">3 Days</SelectItem>
                  <SelectItem value="7">1 Week</SelectItem>
                  <SelectItem value="14">2 Weeks</SelectItem>
                  <SelectItem value="30">1 Month</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">
                Funds will be automatically released if no action is taken
              </p>
            </div>
          </div>
        )}

        {step === 'confirmation' && (
          <div className="space-y-4">
            <div className="p-4 bg-muted/20 rounded-lg space-y-3">
              <h3 className="font-medium flex items-center gap-2">
                {getSelectedType()?.icon && React.createElement(getSelectedType()!.icon, { className: "h-4 w-4" })}
                {getSelectedType()?.label}
              </h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Amount</p>
                  <p className="font-medium">₦{formData.amount.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Auto-Release</p>
                  <p className="font-medium">{formData.auto_release_days} days</p>
                </div>
              </div>
              <div>
                <p className="text-muted-foreground text-sm">Terms</p>
                <p className="text-sm">{formData.terms_conditions}</p>
              </div>
            </div>

            <div>
              <Label>Payment Method</Label>
              <div className="grid grid-cols-1 gap-3 mt-2">
                {paymentMethods.map(method => (
                  <div
                    key={method.value}
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      formData.payment_method === method.value
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                    onClick={() => handleInputChange('payment_method', method.value)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <method.icon className="h-5 w-5" />
                        <span className="font-medium">{method.label}</span>
                      </div>
                      {method.value === 'wallet' && (
                        <span className="text-sm text-muted-foreground">
                          Balance: ₦{method.balance.toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {!hasEnoughBalance() && (
              <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                <div className="flex items-center gap-2 text-destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <span className="text-sm font-medium">Insufficient wallet balance</span>
                </div>
                <p className="text-sm text-destructive/80 mt-1">
                  You need ₦{(formData.amount - (wallet?.balance || 0)).toLocaleString()} more in your wallet
                </p>
              </div>
            )}
          </div>
        )}

        {step === 'payment' && (
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-primary/10 rounded-full mx-auto flex items-center justify-center">
              {loading ? (
                <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              ) : (
                <Shield className="h-8 w-8 text-primary" />
              )}
            </div>
            <div>
              <h3 className="font-medium">Processing Escrow Transaction</h3>
              <p className="text-sm text-muted-foreground">
                {loading ? 'Securing your payment...' : 'Ready to process your secure payment'}
              </p>
            </div>
          </div>
        )}

        {step === 'success' && (
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-success/10 rounded-full mx-auto flex items-center justify-center">
              <CheckCircle className="h-8 w-8 text-success" />
            </div>
            <div>
              <h3 className="font-medium text-success">Escrow Created Successfully!</h3>
              <p className="text-sm text-muted-foreground">
                Your payment is now secure. Funds will be released when both parties confirm completion.
              </p>
            </div>
          </div>
        )}

        <div className="flex gap-3 pt-4 border-t">
          {step !== 'success' && (
            <>
              <Button variant="outline" onClick={onCancel} className="flex-1">
                Cancel
              </Button>
              {step === 'payment' ? (
                <Button 
                  onClick={handleCreateEscrow} 
                  disabled={loading || !hasEnoughBalance()}
                  className="flex-1"
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                      Processing...
                    </div>
                  ) : (
                    <>
                      <Shield className="h-4 w-4 mr-2" />
                      Create Escrow
                    </>
                  )}
                </Button>
              ) : (
                <Button 
                  onClick={handleNextStep} 
                  disabled={!canProceed()}
                  className="flex-1"
                >
                  Continue
                </Button>
              )}
            </>
          )}
          {step === 'success' && (
            <Button onClick={onCancel} className="w-full">
              Close
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}