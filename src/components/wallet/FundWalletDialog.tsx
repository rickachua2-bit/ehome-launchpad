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
      <DialogContent className="max-w-md p-0 overflow-hidden bg-gradient-to-br from-background via-background to-muted/20 border-0 shadow-2xl max-h-[90vh]">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2 }}
          className="relative flex flex-col h-full"
        >
          {/* Fixed Header with gradient */}
          <div className="relative bg-gradient-to-r from-emerald-500 via-emerald-600 to-emerald-700 p-6 pb-8 flex-shrink-0">
            <motion.div 
              className="absolute inset-0 bg-gradient-to-r from-pink-500/20 via-purple-500/20 to-cyan-500/20"
              animate={{ 
                background: [
                  "linear-gradient(45deg, rgba(236, 72, 153, 0.2), rgba(168, 85, 247, 0.2), rgba(6, 182, 212, 0.2))",
                  "linear-gradient(90deg, rgba(168, 85, 247, 0.2), rgba(6, 182, 212, 0.2), rgba(236, 72, 153, 0.2))",
                  "linear-gradient(135deg, rgba(6, 182, 212, 0.2), rgba(236, 72, 153, 0.2), rgba(168, 85, 247, 0.2))"
                ]
              }}
              transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
            />
            
            {/* Floating elements */}
            <motion.div 
              className="absolute top-2 right-2 w-16 h-16 bg-white/10 rounded-full"
              animate={{ 
                rotate: 360,
                scale: [1, 1.1, 1]
              }}
              transition={{ 
                rotate: { duration: 20, repeat: Infinity, ease: "linear" },
                scale: { duration: 3, repeat: Infinity }
              }}
            />
            <motion.div 
              className="absolute top-4 right-20 w-3 h-3 bg-white/30 rounded-full"
              animate={{ 
                y: [-5, 5, -5],
                opacity: [0.3, 0.8, 0.3]
              }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <motion.div 
              className="absolute top-16 right-8 w-2 h-2 bg-yellow-300/50 rounded-full"
              animate={{ 
                x: [-3, 3, -3],
                opacity: [0.5, 1, 0.5]
              }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
            <motion.div 
              className="absolute -bottom-4 -left-4 w-20 h-20 bg-white/5 rounded-full"
              animate={{ 
                scale: [1, 1.3, 1],
                rotate: [0, -180, -360]
              }}
              transition={{ duration: 8, repeat: Infinity }}
            />
            
            <DialogHeader className="relative z-10">
              <DialogTitle className="flex items-center gap-3 text-white text-xl">
                <motion.div 
                  className="p-3 bg-white/20 rounded-full backdrop-blur-sm relative overflow-hidden"
                  whileHover={{ scale: 1.05, rotate: 5 }}
                  transition={{ type: "spring", stiffness: 400, damping: 10 }}
                >
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-pink-400/30 to-purple-400/30"
                    animate={{ rotate: [0, 360] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                  />
                  <Sparkles className="w-6 h-6 text-white relative z-10" />
                </motion.div>
                <div>
                  <motion.div 
                    className="font-bold text-2xl"
                    animate={{ 
                      textShadow: [
                        "0 0 10px rgba(255,255,255,0.5)",
                        "0 0 20px rgba(255,255,255,0.8)",
                        "0 0 10px rgba(255,255,255,0.5)"
                      ]
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    💰 Fund Your Wallet
                  </motion.div>
                  <motion.div 
                    className="text-emerald-100 text-sm font-normal"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    ⚡ Add money securely in seconds
                  </motion.div>
                </div>
              </DialogTitle>
            </DialogHeader>
          </div>
          
          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-emerald-300 scrollbar-track-transparent">
            <div className="p-6 space-y-6">
              {/* Amount Input Section with enhanced styling */}
              <motion.div 
                className="space-y-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <div className="relative">
                  <Label htmlFor="amount" className="text-base font-semibold text-foreground flex items-center gap-2">
                    <motion.span
                      animate={{ rotate: [0, 10, -10, 0] }}
                      transition={{ duration: 2, repeat: Infinity, delay: 1 }}
                    >
                      💎
                    </motion.span>
                    How much would you like to add?
                  </Label>
                  <motion.div
                    className="absolute -right-2 -top-2 text-2xl"
                    animate={{ 
                      rotate: [0, 20, -20, 0],
                      scale: [1, 1.2, 1]
                    }}
                    transition={{ duration: 3, repeat: Infinity, delay: 2 }}
                  >
                    ✨
                  </motion.div>
                </div>
                
                <motion.div 
                  className="relative group"
                  whileHover={{ scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-emerald-400/20 to-cyan-400/20 rounded-xl blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="relative bg-gradient-to-r from-card/90 to-card/70 backdrop-blur-sm rounded-xl border-2 border-emerald-200/50 p-1">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-3xl font-bold text-emerald-600 z-10">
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
                      className="pl-12 pr-4 text-3xl font-bold h-16 bg-transparent border-0 focus:ring-0 focus:outline-none"
                    />
                    <motion.div
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xl"
                      animate={{ 
                        scale: amount ? [1, 1.2, 1] : 1,
                        rotate: amount ? [0, 10, -10, 0] : 0
                      }}
                      transition={{ duration: 0.5 }}
                    >
                      {amount && parseFloat(amount) > 0 ? "🚀" : "💫"}
                    </motion.div>
                  </div>
                </motion.div>
                
                {/* Enhanced Quick Amount Selection */}
                <div className="space-y-3">
                  <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <motion.span
                      animate={{ rotate: [0, 360] }}
                      transition={{ duration: 4, repeat: Infinity }}
                    >
                      ⚡
                    </motion.span>
                    Quick select amounts:
                  </p>
                  <div className="grid grid-cols-3 gap-3">
                    {quickAmounts.map((quickAmount, index) => (
                      <motion.div
                        key={quickAmount}
                        initial={{ opacity: 0, scale: 0.8, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ 
                          delay: 0.1 + index * 0.1,
                          type: "spring",
                          stiffness: 300
                        }}
                        whileHover={{ 
                          scale: 1.1, 
                          rotate: [0, -2, 2, 0],
                          transition: { duration: 0.3 }
                        }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Button
                          variant={amount === quickAmount.toString() ? "default" : "outline"}
                          size="sm"
                          onClick={() => setAmount(quickAmount.toString())}
                          className={`w-full h-12 font-semibold relative overflow-hidden transition-all duration-300 ${
                            amount === quickAmount.toString() 
                              ? "bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white shadow-lg border-0" 
                              : "hover:border-emerald-400 hover:bg-gradient-to-r hover:from-emerald-50 hover:to-cyan-50 hover:text-emerald-700"
                          }`}
                        >
                          <span className="relative z-10">₦{quickAmount.toLocaleString()}</span>
                          {amount === quickAmount.toString() && (
                            <motion.div
                              className="absolute inset-0 bg-gradient-to-r from-pink-400/20 to-purple-400/20"
                              animate={{ x: [-100, 100] }}
                              transition={{ duration: 2, repeat: Infinity }}
                            />
                          )}
                        </Button>
                      </motion.div>
                    ))}
                  </div>
                </div>
                
                <motion.div 
                  className="flex items-center gap-2 text-xs text-muted-foreground bg-gradient-to-r from-emerald-50/50 to-cyan-50/50 rounded-xl p-4 border border-emerald-200/30"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <motion.div
                    animate={{ 
                      rotate: [0, 360],
                      scale: [1, 1.1, 1]
                    }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    <Shield className="w-5 h-5 text-emerald-600" />
                  </motion.div>
                  <span className="font-medium">🔐 Bank-level security • Min: ₦100 • Max: ₦10,000,000</span>
                </motion.div>
              </motion.div>

              {/* Enhanced Payment Method Selection */}
              <motion.div 
                className="space-y-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Label className="text-base font-semibold text-foreground flex items-center gap-2">
                  <motion.span
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                  >
                    🎯
                  </motion.span>
                  Choose your payment method
                </Label>
                <div className="space-y-4">
                  {paymentMethods.map((method, index) => (
                    <motion.div
                      key={method.id}
                      initial={{ opacity: 0, x: -30 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 + index * 0.15 }}
                      whileHover={{ scale: 1.03, x: 5 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div
                        className={`relative p-5 border-2 rounded-2xl cursor-pointer transition-all duration-300 overflow-hidden ${
                          selectedMethod === method.id
                            ? 'border-emerald-500 bg-gradient-to-r from-emerald-50/80 to-cyan-50/80 shadow-xl'
                            : 'border-border hover:border-emerald-300 hover:bg-gradient-to-r hover:from-muted/50 hover:to-muted/30 hover:shadow-lg'
                        }`}
                        onClick={() => setSelectedMethod(method.id)}
                      >
                        {/* Background animation */}
                        {selectedMethod === method.id && (
                          <motion.div
                            className="absolute inset-0 bg-gradient-to-r from-emerald-400/10 via-cyan-400/10 to-emerald-400/10"
                            animate={{ x: [-100, 100] }}
                            transition={{ duration: 3, repeat: Infinity }}
                          />
                        )}
                        
                        <div className="flex items-center justify-between relative z-10">
                          <div className="flex items-center gap-4">
                            <motion.div 
                              className={`p-4 rounded-2xl ${
                                selectedMethod === method.id 
                                  ? 'bg-gradient-to-r from-emerald-100 to-cyan-100 shadow-lg' 
                                  : 'bg-muted/50'
                              }`}
                              whileHover={{ rotate: [0, -5, 5, 0] }}
                              transition={{ duration: 0.5 }}
                            >
                              <method.icon className={`w-6 h-6 ${
                                selectedMethod === method.id 
                                  ? 'text-emerald-600' 
                                  : 'text-muted-foreground'
                              }`} />
                            </motion.div>
                            <div>
                              <div className="flex items-center gap-3">
                                <span className="font-bold text-lg text-foreground">{method.name}</span>
                                {method.recommended && (
                                  <motion.div
                                    animate={{ 
                                      rotate: [0, 5, -5, 0],
                                      scale: [1, 1.05, 1]
                                    }}
                                    transition={{ duration: 2, repeat: Infinity }}
                                  >
                                    <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white border-0 shadow-md">
                                      <Sparkles className="w-3 h-3 mr-1" />
                                      ⭐ Best Choice
                                    </Badge>
                                  </motion.div>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground font-medium">
                                {method.description}
                              </p>
                            </div>
                          </div>
                          <motion.div 
                            className={`w-6 h-6 rounded-full border-3 flex items-center justify-center ${
                              selectedMethod === method.id
                                ? 'border-emerald-500 bg-emerald-500 shadow-lg'
                                : 'border-muted-foreground'
                            }`}
                            animate={{ 
                              scale: selectedMethod === method.id ? [1, 1.2, 1] : 1,
                              rotate: selectedMethod === method.id ? [0, 360] : 0
                            }}
                            transition={{ 
                              scale: { duration: 0.3 },
                              rotate: { duration: 0.5 }
                            }}
                          >
                            <AnimatePresence>
                              {selectedMethod === method.id && (
                                <motion.div
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  exit={{ scale: 0 }}
                                  className="w-3 h-3 bg-white rounded-full"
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
                            className="mt-4 pt-4 border-t border-emerald-200/50"
                          >
                            <div className="flex flex-wrap gap-2">
                              {[
                                { icon: CreditCard, label: "Cards", emoji: "💳" },
                                { icon: Building2, label: "Bank Transfer", emoji: "🏦" },
                                { icon: Smartphone, label: "USSD", emoji: "📱" },
                                { icon: QrCode, label: "QR Code", emoji: "📱" }
                              ].map((option, idx) => (
                                <motion.div
                                  key={option.label}
                                  initial={{ opacity: 0, scale: 0.8 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  transition={{ delay: idx * 0.1 }}
                                >
                                  <Badge variant="outline" className="text-xs flex items-center gap-1 bg-white/70 hover:bg-white/90 transition-colors">
                                    <span>{option.emoji}</span>
                                    <option.icon className="w-3 h-3" />
                                    {option.label}
                                  </Badge>
                                </motion.div>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* Promotional/Trust Section */}
              <motion.div
                className="bg-gradient-to-r from-purple-50/50 via-pink-50/50 to-cyan-50/50 rounded-2xl p-5 border border-purple-200/30"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <div className="text-center space-y-3">
                  <motion.div
                    className="text-3xl"
                    animate={{ 
                      rotate: [0, 10, -10, 0],
                      scale: [1, 1.1, 1]
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    🎉
                  </motion.div>
                  <h4 className="font-bold text-lg text-foreground">Why fund your wallet?</h4>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="flex items-center gap-2">
                      <span>⚡</span>
                      <span>Instant payments</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span>🛡️</span>
                      <span>Secure transactions</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span>💸</span>
                      <span>No hidden fees</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span>🎯</span>
                      <span>Easy tracking</span>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Enhanced Action Buttons */}
              <motion.div 
                className="flex gap-3 pt-4 pb-2"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <motion.div className="flex-1">
                  <Button
                    onClick={handleFundWallet}
                    disabled={!amount || processing}
                    className="w-full h-14 bg-gradient-to-r from-emerald-600 via-emerald-700 to-cyan-600 hover:from-emerald-700 hover:via-emerald-800 hover:to-cyan-700 text-white font-bold shadow-xl hover:shadow-2xl transition-all duration-300 relative overflow-hidden text-lg"
                  >
                    {processing ? (
                      <motion.div className="flex items-center">
                        <motion.div 
                          className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full mr-3"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        />
                        <span>Processing Payment...</span>
                        <motion.span
                          className="ml-2"
                          animate={{ opacity: [0, 1, 0] }}
                          transition={{ duration: 1, repeat: Infinity }}
                        >
                          ⚡
                        </motion.span>
                      </motion.div>
                    ) : (
                      <motion.div 
                        className="flex items-center justify-center"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <Zap className="w-6 h-6 mr-3" />
                        <span>🚀 Fund ₦{amount ? parseFloat(amount).toLocaleString() : '0'}</span>
                      </motion.div>
                    )}
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-pink-400/20 to-purple-400/20"
                      animate={{ x: [-200, 200] }}
                      transition={{ duration: 3, repeat: Infinity }}
                    />
                  </Button>
                </motion.div>
                <Button
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                  disabled={processing}
                  className="h-14 px-8 hover:bg-muted/50 transition-all duration-200 font-semibold"
                >
                  Cancel
                </Button>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
};