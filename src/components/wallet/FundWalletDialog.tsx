import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { CreditCard, Building2, Smartphone, QrCode, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

interface FundWalletDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onFundWallet: (amount: number, method: 'paystack' | 'payscribe') => Promise<boolean>;
  loading?: boolean;
}

export const FundWalletDialog = ({
  open,
  onOpenChange,
  onFundWallet,
  loading = false
}: FundWalletDialogProps) => {
  const [amount, setAmount] = useState('');
  const [selectedMethod, setSelectedMethod] = useState<'paystack' | 'payscribe'>('paystack');
  const [processing, setProcessing] = useState(false);

  const quickAmounts = [1000, 5000, 10000, 25000, 50000, 100000];

  const handleFundWallet = async () => {
    const fundAmount = parseFloat(amount);
    
    if (isNaN(fundAmount) || fundAmount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (fundAmount < 100) {
      toast.error('Minimum funding amount is ₦100');
      return;
    }

    if (fundAmount > 10000000) {
      toast.error('Maximum funding amount is ₦10,000,000');
      return;
    }

    try {
      setProcessing(true);
      const success = await onFundWallet(fundAmount, selectedMethod);
      
      if (success) {
        setAmount('');
        onOpenChange(false);
      }
    } catch (error) {
      toast.error('Failed to initiate payment');
    } finally {
      setProcessing(false);
    }
  };

  const paymentMethods = [
    {
      id: 'paystack' as const,
      name: 'Paystack',
      description: 'Cards, Bank Transfer, USSD',
      icon: CreditCard,
      recommended: true
    },
    {
      id: 'payscribe' as const,
      name: 'Payscribe',
      description: 'Alternative payment gateway',
      icon: Building2,
      recommended: false
    }
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="p-2 bg-primary/10 rounded-full">
              <CreditCard className="w-5 h-5 text-primary" />
            </div>
            Fund Your Wallet
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Amount Input */}
          <div className="space-y-3">
            <Label htmlFor="amount">Amount (₦)</Label>
            <Input
              id="amount"
              type="number"
              placeholder="Enter amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="100"
              max="10000000"
              className="text-lg"
            />
            
            {/* Quick Amount Buttons */}
            <div className="grid grid-cols-3 gap-2">
              {quickAmounts.map((quickAmount) => (
                <Button
                  key={quickAmount}
                  variant="outline"
                  size="sm"
                  onClick={() => setAmount(quickAmount.toString())}
                  className="text-xs"
                >
                  ₦{quickAmount.toLocaleString()}
                </Button>
              ))}
            </div>
            
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <AlertCircle className="w-3 h-3" />
              <span>Min: ₦100 • Max: ₦10,000,000</span>
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="space-y-3">
            <Label>Payment Method</Label>
            <div className="space-y-2">
              {paymentMethods.map((method) => (
                <div
                  key={method.id}
                  className={`p-3 border rounded-lg cursor-pointer transition-all ${
                    selectedMethod === method.id
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  }`}
                  onClick={() => setSelectedMethod(method.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <method.icon className="w-5 h-5 text-primary" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{method.name}</span>
                          {method.recommended && (
                            <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                              Recommended
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {method.description}
                        </p>
                      </div>
                    </div>
                    <div className={`w-4 h-4 rounded-full border-2 ${
                      selectedMethod === method.id
                        ? 'border-primary bg-primary'
                        : 'border-muted-foreground'
                    }`}>
                      {selectedMethod === method.id && (
                        <div className="w-2 h-2 bg-white rounded-full m-0.5" />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Payment Options Preview */}
          <div className="p-3 bg-muted/30 rounded-lg">
            <h4 className="text-sm font-medium mb-2">Available Options:</h4>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className="text-xs flex items-center gap-1">
                <CreditCard className="w-3 h-3" />
                Debit/Credit Cards
              </Badge>
              <Badge variant="outline" className="text-xs flex items-center gap-1">
                <Building2 className="w-3 h-3" />
                Bank Transfer
              </Badge>
              <Badge variant="outline" className="text-xs flex items-center gap-1">
                <Smartphone className="w-3 h-3" />
                USSD (*737#)
              </Badge>
              <Badge variant="outline" className="text-xs flex items-center gap-1">
                <QrCode className="w-3 h-3" />
                QR Code
              </Badge>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              onClick={handleFundWallet}
              disabled={!amount || processing}
              className="flex-1"
            >
              {processing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4 mr-2" />
                  Fund Wallet
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={processing}
            >
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};