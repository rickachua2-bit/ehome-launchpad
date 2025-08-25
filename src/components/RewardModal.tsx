import { useEffect, useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Gift, Sparkles, Wallet, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

interface RewardModalProps {
  isOpen: boolean;
  onClose: () => void;
  rewardAmount: number;
  transactionType: string;
}

export const RewardModal = ({ 
  isOpen, 
  onClose, 
  rewardAmount, 
  transactionType 
}: RewardModalProps) => {
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShowConfetti(true);
      const timer = setTimeout(() => setShowConfetti(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const getTransactionLabel = (type: string) => {
    switch (type) {
      case 'inspection': return 'Property Inspection';
      case 'rent': return 'Rental';
      case 'sale': return 'Property Purchase';
      case 'service_apartment': return 'Service Apartment';
      default: return 'Transaction';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md p-0 overflow-hidden bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50 border-0">
        {/* Confetti Effect */}
        {showConfetti && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 rounded-full"
                style={{
                  background: ['#10b981', '#06d6a0', '#ffd60a', '#f72585', '#4361ee'][i % 5],
                  left: `${Math.random() * 100}%`,
                  top: -10,
                }}
                animate={{
                  y: [0, 400],
                  x: [0, (Math.random() - 0.5) * 200],
                  rotate: [0, 360],
                  opacity: [1, 0],
                }}
                transition={{
                  duration: 3,
                  delay: Math.random() * 0.5,
                  ease: "easeOut"
                }}
              />
            ))}
          </div>
        )}

        <Card className="border-0 shadow-none bg-transparent">
          <CardContent className="p-8 text-center">
            {/* Animated Icon */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ 
                type: "spring", 
                stiffness: 260, 
                damping: 20,
                delay: 0.2 
              }}
              className="inline-flex items-center justify-center w-20 h-20 mb-6 bg-gradient-to-br from-emerald-400 to-green-500 rounded-full shadow-lg"
            >
              <Gift className="h-10 w-10 text-white" />
            </motion.div>

            {/* Main Message */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-2 flex items-center justify-center gap-2">
                <Sparkles className="h-6 w-6 text-yellow-500" />
                Reward Earned!
                <Sparkles className="h-6 w-6 text-yellow-500" />
              </h2>
              
              <p className="text-gray-600 mb-6">
                Thanks for reviewing your {getTransactionLabel(transactionType).toLowerCase()}!
              </p>
            </motion.div>

            {/* Reward Amount */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ 
                type: "spring", 
                stiffness: 300, 
                damping: 20,
                delay: 0.6 
              }}
              className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 mb-6 border border-emerald-200"
            >
              <div className="flex items-center justify-center gap-3 mb-2">
                <Wallet className="h-8 w-8 text-emerald-600" />
                <span className="text-4xl font-bold text-emerald-600">
                  ₦{rewardAmount.toLocaleString()}
                </span>
              </div>
              <p className="text-sm text-gray-600">
                Added to your eHomes wallet
              </p>
            </motion.div>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="space-y-3"
            >
              <Button
                onClick={onClose}
                className="w-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
                size="lg"
              >
                <ArrowRight className="h-4 w-4 mr-2" />
                Continue
              </Button>
              
              <p className="text-xs text-gray-500">
                Use your wallet credit for your next booking or transaction
              </p>
            </motion.div>
          </CardContent>
        </Card>
      </DialogContent>
    </Dialog>
  );
};