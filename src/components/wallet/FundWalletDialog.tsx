import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { CreditCard, Building2, Smartphone, QrCode, AlertCircle, Sparkles, Shield, Zap } from 'lucide-react';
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
      <DialogContent className="max-w-md p-0 overflow-hidden bg-gradient-to-br from-background via-background to-muted/20 border-0 shadow-2xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2 }}
          className="relative"
        >
          {/* Header with gradient */}
          <div className="relative bg-gradient-to-r from-emerald-500 via-emerald-600 to-emerald-700 p-6 pb-8">
            <div className="absolute inset-0 bg-black/10" />
            <motion.div 
              className="absolute top-2 right-2 w-16 h-16 bg-white/10 rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            />
            <motion.div 
              className="absolute -bottom-4 -left-4 w-20 h-20 bg-white/5 rounded-full"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 4, repeat: Infinity }}
            />
            
            <DialogHeader className="relative z-10">
              <DialogTitle className="flex items-center gap-3 text-white text-xl">
                <motion.div 
                  className="p-3 bg-white/20 rounded-full backdrop-blur-sm"
                  whileHover={{ scale: 1.05, rotate: 5 }}
                  transition={{ type: "spring", stiffness: 400, damping: 10 }}
                >
                  <Sparkles className="w-6 h-6 text-white" />
                </motion.div>
                <div>
                  <div className="font-bold">Fund Your Wallet</div>
                  <div className="text-emerald-100 text-sm font-normal">
                    Add money securely to your account
                  </div>
                </div>
              </DialogTitle>
            </DialogHeader>
          </div>
          
          <div className="p-6 space-y-6">
            {/* Amount Input Section */}
            <motion.div 
              className="space-y-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Label htmlFor="amount" className="text-base font-semibold text-foreground">
                How much would you like to add?
              </Label>
              
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-2xl font-bold text-muted-foreground">
                  ₦
                </div>
                <Input
                  id="amount"
                  type="number"
                  placeholder="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  min="100"
                  max="10000000"
                  className="pl-8 text-2xl font-bold h-14 bg-card/50 border-2 focus:border-emerald-500 transition-all duration-200"
                />
              </div>
              
              {/* Quick Amount Selection */}
              <div className="space-y-3">
                <p className="text-sm font-medium text-muted-foreground">Quick select:</p>
                <div className="grid grid-cols-3 gap-2">
                  {quickAmounts.map((quickAmount, index) => (
                    <motion.div
                      key={quickAmount}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.1 + index * 0.05 }}
                    >
                      <Button
                        variant={amount === quickAmount.toString() ? "default" : "outline"}
                        size="sm"
                        onClick={() => setAmount(quickAmount.toString())}
                        className={`w-full hover:scale-105 transition-all duration-200 ${
                          amount === quickAmount.toString() 
                            ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg" 
                            : "hover:border-emerald-300 hover:bg-emerald-50"
                        }`}
                      >
                        ₦{quickAmount.toLocaleString()}
                      </Button>
                    </motion.div>
                  ))}
                </div>
              </div>
              
              <motion.div 
                className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/30 rounded-lg p-3"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                <Shield className="w-4 h-4 text-emerald-600" />
                <span>Secure payment • Min: ₦100 • Max: ₦10,000,000</span>
              </motion.div>
            </motion.div>

            {/* Payment Method Selection */}
            <motion.div 
              className="space-y-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Label className="text-base font-semibold text-foreground">Choose payment method</Label>
              <div className="space-y-3">
                {paymentMethods.map((method, index) => (
                  <motion.div
                    key={method.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + index * 0.1 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div
                      className={`relative p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${
                        selectedMethod === method.id
                          ? 'border-emerald-500 bg-emerald-50/50 shadow-lg'
                          : 'border-border hover:border-emerald-300 hover:bg-muted/30'
                      }`}
                      onClick={() => setSelectedMethod(method.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className={`p-3 rounded-full ${
                            selectedMethod === method.id 
                              ? 'bg-emerald-100' 
                              : 'bg-muted/50'
                          }`}>
                            <method.icon className={`w-5 h-5 ${
                              selectedMethod === method.id 
                                ? 'text-emerald-600' 
                                : 'text-muted-foreground'
                            }`} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-foreground">{method.name}</span>
                              {method.recommended && (
                                <Badge className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white border-0 shadow-sm">
                                  <Sparkles className="w-3 h-3 mr-1" />
                                  Recommended
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {method.description}
                            </p>
                          </div>
                        </div>
                        <motion.div 
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                            selectedMethod === method.id
                              ? 'border-emerald-500 bg-emerald-500'
                              : 'border-muted-foreground'
                          }`}
                          animate={{ scale: selectedMethod === method.id ? 1.1 : 1 }}
                          transition={{ type: "spring", stiffness: 500, damping: 30 }}
                        >
                          <AnimatePresence>
                            {selectedMethod === method.id && (
                              <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                exit={{ scale: 0 }}
                                className="w-2 h-2 bg-white rounded-full"
                              />
                            )}
                          </AnimatePresence>
                        </motion.div>
                      </div>
                      
                      {selectedMethod === method.id && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-4 pt-4 border-t border-emerald-200"
                        >
                          <div className="flex flex-wrap gap-2">
                            <Badge variant="outline" className="text-xs flex items-center gap-1 bg-white/50">
                              <CreditCard className="w-3 h-3" />
                              Cards
                            </Badge>
                            <Badge variant="outline" className="text-xs flex items-center gap-1 bg-white/50">
                              <Building2 className="w-3 h-3" />
                              Bank Transfer
                            </Badge>
                            <Badge variant="outline" className="text-xs flex items-center gap-1 bg-white/50">
                              <Smartphone className="w-3 h-3" />
                              USSD
                            </Badge>
                          </div>
                        </motion.div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Action Buttons */}
            <motion.div 
              className="flex gap-3 pt-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Button
                onClick={handleFundWallet}
                disabled={!amount || processing}
                className="flex-1 h-12 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
              >
                {processing ? (
                  <motion.div className="flex items-center">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                    Processing Payment...
                  </motion.div>
                ) : (
                  <motion.div 
                    className="flex items-center"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Zap className="w-5 h-5 mr-2" />
                    Fund Wallet - ₦{amount ? parseFloat(amount).toLocaleString() : '0'}
                  </motion.div>
                )}
              </Button>
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={processing}
                className="h-12 px-6 hover:bg-muted/50 transition-all duration-200"
              >
                Cancel
              </Button>
            </motion.div>
          </div>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
};