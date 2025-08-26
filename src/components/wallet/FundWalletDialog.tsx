import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  CreditCard, 
  Building2, 
  Wallet, 
  Smartphone, 
  ArrowLeft, 
  ArrowRight, 
  Check, 
  Sparkles, 
  Shield,
  Clock,
  Copy
} from 'lucide-react';
import { toast } from 'sonner';

interface FundWalletDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onFundWallet: (amount: number, method: 'paystack' | 'payscribe') => Promise<boolean>;
  loading?: boolean;
}

type PaymentMethod = 'card' | 'bank_transfer' | 'paystack_wallet' | 'mobile_money';
type Step = 1 | 2 | 3 | 4 | 5;

export const FundWalletDialog = ({
  open,
  onOpenChange,
  onFundWallet,
  loading = false
}: FundWalletDialogProps) => {
  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [amount, setAmount] = useState('');
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('card');
  const [processing, setProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  // Reset state when dialog opens/closes
  useEffect(() => {
    if (open) {
      setCurrentStep(1);
      setAmount('');
      setSelectedMethod('card');
      setProcessing(false);
      setPaymentSuccess(false);
    }
  }, [open]);

  const quickAmounts = [1000, 5000, 10000, 25000, 50000, 100000];

  const paymentMethods = [
    {
      id: 'card' as const,
      name: 'Debit/Credit Card',
      description: 'Visa, Mastercard, Verve cards',
      icon: CreditCard,
      recommended: true
    },
    {
      id: 'bank_transfer' as const,
      name: 'Bank Transfer',
      description: 'Direct bank transfer (USSD, Internet Banking)',
      icon: Building2,
      recommended: false
    },
    {
      id: 'paystack_wallet' as const,
      name: 'Paystack Wallet',
      description: 'Pay from your Paystack wallet balance',
      icon: Wallet,
      recommended: false
    },
    {
      id: 'mobile_money' as const,
      name: 'Mobile Money',
      description: 'MTN MoMo, Airtel Money, etc.',
      icon: Smartphone,
      recommended: false
    }
  ];

  const steps = [
    { number: 1, title: 'Enter Amount', description: 'How much to add?' },
    { number: 2, title: 'Payment Method', description: 'Choose your method' },
    { number: 3, title: 'Confirm Details', description: 'Review your payment' },
    { number: 4, title: 'Processing', description: 'Complete payment' },
    { number: 5, title: 'Success', description: 'Wallet funded!' }
  ];

  const validateAmount = () => {
    const fundAmount = parseFloat(amount);
    if (isNaN(fundAmount) || fundAmount <= 0) {
      toast.error('Please enter a valid amount');
      return false;
    }
    if (fundAmount < 100) {
      toast.error('Minimum funding amount is ₦100');
      return false;
    }
    if (fundAmount > 10000000) {
      toast.error('Maximum funding amount is ₦10,000,000');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (currentStep === 1) {
      if (!validateAmount()) return;
      setCurrentStep(2);
    } else if (currentStep === 2) {
      setCurrentStep(3);
    } else if (currentStep === 3) {
      handleProceedToPayment();
    }
  };

  const handleProceedToPayment = async () => {
    setCurrentStep(4);
    setProcessing(true);

    try {
      // Map our payment methods to the actual implementation
      const paymentProvider: 'paystack' | 'payscribe' = selectedMethod === 'mobile_money' ? 'payscribe' : 'paystack';
      
      const success = await onFundWallet(parseFloat(amount), paymentProvider);
      
      if (success) {
        setPaymentSuccess(true);
        setCurrentStep(5);
      } else {
        // Reset to step 3 on failure
        setCurrentStep(3);
      }
    } catch (error) {
      toast.error('Payment failed. Please try again.');
      setCurrentStep(3);
    } finally {
      setProcessing(false);
    }
  };

  const handleBack = () => {
    if (currentStep > 1 && currentStep < 4) {
      setCurrentStep((prev) => (prev - 1) as Step);
    }
  };

  const handleClose = () => {
    if (paymentSuccess) {
      // Only close if payment was successful
      onOpenChange(false);
    } else if (currentStep < 4) {
      // Allow closing if not in processing state
      onOpenChange(false);
    }
  };

  const getProgressPercentage = () => {
    return ((currentStep - 1) / 4) * 100;
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md mx-auto bg-background border-border/50 shadow-2xl">
        {/* Header with Progress */}
        <DialogHeader className="space-y-4 pb-4 border-b border-border/50">
          <DialogTitle className="flex items-center gap-3 text-foreground">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            Fund Your Wallet
          </DialogTitle>
          
          {/* Progress Indicator */}
          <div className="space-y-3">
            <Progress value={getProgressPercentage()} className="h-2" />
            <div className="flex justify-between text-xs">
              {steps.map((step) => (
                <div 
                  key={step.number}
                  className={`text-center ${
                    step.number === currentStep 
                      ? 'text-primary font-semibold' 
                      : step.number < currentStep 
                        ? 'text-muted-foreground' 
                        : 'text-muted-foreground/60'
                  }`}
                >
                  <div className={`w-6 h-6 rounded-full mx-auto mb-1 flex items-center justify-center text-xs ${
                    step.number < currentStep 
                      ? 'bg-primary text-primary-foreground' 
                      : step.number === currentStep 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-muted text-muted-foreground'
                  }`}>
                    {step.number < currentStep ? <Check className="w-3 h-3" /> : step.number}
                  </div>
                  <div className="font-medium">{step.title}</div>
                </div>
              ))}
            </div>
          </div>
        </DialogHeader>

        {/* Step Content */}
        <ScrollArea className="max-h-96">
          <div className="py-6 space-y-6 px-1">
          <AnimatePresence mode="wait">
            {/* Step 1: Enter Amount */}
            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="text-center space-y-2">
                  <h3 className="text-lg font-semibold text-foreground">Enter Amount</h3>
                  <p className="text-sm text-muted-foreground">How much would you like to add to your wallet?</p>
                </div>

                <div className="space-y-4">
                  <div className="relative">
                    <Label htmlFor="amount" className="text-sm font-medium">Amount in NGN</Label>
                    <div className="relative mt-2">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg font-bold text-muted-foreground">₦</span>
                      <Input
                        id="amount"
                        type="number"
                        placeholder="0"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        min="100"
                        max="10000000"
                        className="pl-8 text-lg h-12 border-border/50 focus:border-primary"
                      />
                    </div>
                  </div>

                  {/* Quick Amount Selection */}
                  <div className="space-y-3">
                    <Label className="text-sm font-medium">Quick Select</Label>
                    <div className="grid grid-cols-3 gap-2">
                      {quickAmounts.map((quickAmount) => (
                        <Button
                          key={quickAmount}
                          variant={amount === quickAmount.toString() ? "default" : "outline"}
                          size="sm"
                          onClick={() => setAmount(quickAmount.toString())}
                          className="h-10 text-sm"
                        >
                          ₦{quickAmount.toLocaleString()}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
                    <Shield className="w-4 h-4 text-primary" />
                    <span>Minimum: ₦100 • Maximum: ₦10,000,000</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 2: Select Payment Method */}
            {currentStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="text-center space-y-2">
                  <h3 className="text-lg font-semibold text-foreground">Select Payment Method</h3>
                  <p className="text-sm text-muted-foreground">Choose how you'd like to fund your wallet</p>
                </div>

                <RadioGroup value={selectedMethod} onValueChange={(value) => setSelectedMethod(value as PaymentMethod)}>
                  <div className="space-y-3">
                    {paymentMethods.map((method) => (
                      <Label
                        key={method.id}
                        htmlFor={method.id}
                        className={`flex items-center space-x-4 p-4 border rounded-lg cursor-pointer transition-colors ${
                          selectedMethod === method.id 
                            ? 'border-primary bg-primary/5' 
                            : 'border-border/50 hover:border-border'
                        }`}
                      >
                        <RadioGroupItem value={method.id} id={method.id} />
                        <div className="flex items-center space-x-3 flex-1">
                          <div className={`p-2 rounded-lg ${
                            selectedMethod === method.id ? 'bg-primary/10' : 'bg-muted/50'
                          }`}>
                            <method.icon className={`w-5 h-5 ${
                              selectedMethod === method.id ? 'text-primary' : 'text-muted-foreground'
                            }`} />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-foreground">{method.name}</span>
                              {method.recommended && (
                                <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                                  Recommended
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">{method.description}</p>
                          </div>
                        </div>
                      </Label>
                    ))}
                  </div>
                </RadioGroup>
              </motion.div>
            )}

            {/* Step 3: Confirm Payment Details */}
            {currentStep === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="text-center space-y-2">
                  <h3 className="text-lg font-semibold text-foreground">Confirm Payment Details</h3>
                  <p className="text-sm text-muted-foreground">Please review your payment information</p>
                </div>

                <div className="space-y-4">
                  <div className="bg-muted/30 rounded-lg p-4 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-muted-foreground">Amount:</span>
                      <span className="text-lg font-bold text-foreground">₦{parseFloat(amount).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-muted-foreground">Payment Method:</span>
                      <span className="text-sm font-medium text-foreground">
                        {paymentMethods.find(m => m.id === selectedMethod)?.name}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-border/50">
                      <span className="text-sm font-semibold text-foreground">Total:</span>
                      <span className="text-lg font-bold text-primary">₦{parseFloat(amount).toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
                    <Shield className="w-4 h-4 text-primary" />
                    <span>Your payment is secured with bank-level encryption</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 4: Payment Processing */}
            {currentStep === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6 text-center"
              >
                <div className="space-y-4">
                  <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    >
                      <Clock className="w-8 h-8 text-primary" />
                    </motion.div>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">Processing Payment</h3>
                    <p className="text-sm text-muted-foreground mt-2">
                      {selectedMethod === 'card' && "Opening secure payment window..."}
                      {selectedMethod === 'bank_transfer' && "Preparing bank transfer details..."}
                      {selectedMethod === 'paystack_wallet' && "Connecting to Paystack wallet..."}
                      {selectedMethod === 'mobile_money' && "Initiating mobile money payment..."}
                    </p>
                  </div>
                </div>

                {selectedMethod === 'bank_transfer' && (
                  <div className="bg-muted/30 rounded-lg p-4 text-left">
                    <h4 className="font-semibold text-sm mb-3">Transfer Details:</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Account Name:</span>
                        <span className="font-medium">eHomes Virtual Account</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Account Number:</span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono">9876543210</span>
                          <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                            <Copy className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Bank:</span>
                        <span className="font-medium">Providus Bank</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Amount:</span>
                        <span className="font-bold text-primary">₦{parseFloat(amount).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* Step 5: Payment Success */}
            {currentStep === 5 && (
              <motion.div
                key="step5"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6 text-center"
              >
                <div className="space-y-4">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                    className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center"
                  >
                    <Check className="w-8 h-8 text-green-600" />
                  </motion.div>
                  <div>
                    <motion.h3
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                      className="text-lg font-semibold text-foreground"
                    >
                      Wallet Funded Successfully! 🎉
                    </motion.h3>
                    <motion.p
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.6 }}
                      className="text-sm text-muted-foreground mt-2"
                    >
                      ₦{parseFloat(amount).toLocaleString()} has been added to your wallet
                    </motion.p>
                  </div>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 }}
                  className="bg-green-50 rounded-lg p-4 border border-green-200"
                >
                  <p className="text-sm text-green-800">
                    Your wallet balance has been updated and is ready to use for transactions.
                  </p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
          </div>
        </ScrollArea>

        {/* Footer Actions */}
        <div className="flex gap-3 pt-4 border-t border-border/50">
          {currentStep > 1 && currentStep < 4 && (
            <Button variant="outline" onClick={handleBack} className="flex-1">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          )}
          
          {currentStep < 3 && (
            <Button 
              onClick={handleNext} 
              disabled={currentStep === 1 && !amount}
              className="flex-1"
            >
              Next
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}

          {currentStep === 3 && (
            <Button onClick={handleNext} disabled={processing} className="flex-1">
              {processing ? 'Processing...' : 'Proceed to Payment'}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}

          {currentStep === 5 && (
            <Button onClick={() => onOpenChange(false)} className="flex-1">
              Go to Wallet
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};