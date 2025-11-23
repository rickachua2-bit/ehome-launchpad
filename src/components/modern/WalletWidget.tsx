import { useState, useEffect } from "react";
import { motion, useInView } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNigerianWallet } from "@/hooks/useNigerianWallet";
import { useNavigate } from "react-router-dom";
import { Wallet, Plus, Minus, Eye, EyeOff, TrendingUp, ArrowUpRight } from "lucide-react";
import { AnimatedCountUp } from "./AnimatedProgress";
import { AnimatedButton } from "./AnimatedButton";
import { useRef } from "react";

export const WalletWidget = () => {
  const { wallet, formatCurrency } = useNigerianWallet();
  const navigate = useNavigate();
  const [showBalance, setShowBalance] = useState(true);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={isInView ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{ type: "tween", duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
    >
      <Card className="overflow-hidden bg-gradient-to-br from-emerald-500 via-emerald-600 to-emerald-700 text-white border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
        <CardContent className="p-6 relative">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-10">
            <motion.div 
              className="absolute top-4 right-4 w-32 h-32 rounded-full bg-white/20"
              animate={{ scale: [1, 1.1, 1], rotate: [0, 180, 360] }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            />
            <motion.div 
              className="absolute -bottom-8 -left-8 w-40 h-40 rounded-full bg-white/10"
              animate={{ scale: [1, 1.2, 1], rotate: [0, -180, -360] }}
              transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
            />
          </div>

          <div className="relative z-10">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <motion.div 
                  className="p-2 bg-white/20 rounded-lg"
                  whileHover={{ scale: 1.1, rotate: 10 }}
                  transition={{ type: "spring", stiffness: 400, damping: 10 }}
                >
                  <Wallet className="h-5 w-5" />
                </motion.div>
                <div>
                  <p className="text-emerald-100 text-sm font-medium">Total Balance</p>
                  <p className="text-xs text-emerald-200">Available funds</p>
                </div>
              </div>
              
              <AnimatedButton
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/20 rounded-full"
                onClick={() => setShowBalance(!showBalance)}
                ripple={false}
              >
                <motion.div
                  animate={{ rotate: showBalance ? 0 : 180 }}
                  transition={{ duration: 0.3 }}
                >
                  {showBalance ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </motion.div>
              </AnimatedButton>
            </div>

            {/* Balance */}
            <div className="mb-6">
              <div className="text-3xl font-bold mb-2">
                {showBalance ? (
                  <AnimatedCountUp 
                    value={wallet?.available_balance || 0} 
                    prefix="₦" 
                    duration={1.5}
                    delay={0.5}
                  />
                ) : (
                  "₦••••••"
                )}
              </div>
              {wallet && wallet.available_balance > 0 && (
                <motion.div 
                  className="flex items-center space-x-2 text-emerald-100"
                  initial={{ opacity: 0, x: -10 }}
                  animate={isInView ? { opacity: 1, x: 0 } : {}}
                  transition={{ delay: 1, duration: 0.5 }}
                >
                  <TrendingUp className="h-4 w-4" />
                  <span className="text-sm">Wallet active</span>
                </motion.div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="flex space-x-3">
              <AnimatedButton
                className="flex-1 bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm"
                onClick={() => navigate('/dashboard/user/wallet')}
                glow={true}
              >
                <Plus className="h-4 w-4 mr-2" />
                Fund Wallet
              </AnimatedButton>
              
              <AnimatedButton
                className="flex-1 bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm"
                onClick={() => navigate('/dashboard/user/wallet')}
              >
                <Minus className="h-4 w-4 mr-2" />
                Withdraw
              </AnimatedButton>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};