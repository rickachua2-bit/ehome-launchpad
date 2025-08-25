import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNigerianWallet } from "@/hooks/useNigerianWallet";
import { useNavigate } from "react-router-dom";
import { Wallet, Plus, Eye, EyeOff, TrendingUp, ArrowUpRight } from "lucide-react";

export const WalletWidget = () => {
  const { wallet, formatCurrency } = useNigerianWallet();
  const navigate = useNavigate();
  const [showBalance, setShowBalance] = useState(true);
  const [animatedBalance, setAnimatedBalance] = useState(0);

  // Animate balance count-up
  useEffect(() => {
    if (wallet?.balance) {
      const duration = 1500;
      const steps = 60;
      const increment = wallet.balance / steps;
      let current = 0;
      
      const timer = setInterval(() => {
        current += increment;
        if (current >= wallet.balance) {
          setAnimatedBalance(wallet.balance);
          clearInterval(timer);
        } else {
          setAnimatedBalance(Math.floor(current));
        }
      }, duration / steps);

      return () => clearInterval(timer);
    }
  }, [wallet?.balance]);

  return (
    <Card className="overflow-hidden bg-gradient-to-br from-emerald-500 via-emerald-600 to-emerald-700 text-white border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
      <CardContent className="p-6 relative">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 right-4 w-32 h-32 rounded-full bg-white/20"></div>
          <div className="absolute -bottom-8 -left-8 w-40 h-40 rounded-full bg-white/10"></div>
        </div>

        <div className="relative z-10">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <Wallet className="h-5 w-5" />
              </div>
              <div>
                <p className="text-emerald-100 text-sm font-medium">Total Balance</p>
                <p className="text-xs text-emerald-200">Available funds</p>
              </div>
            </div>
            
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20 rounded-full"
              onClick={() => setShowBalance(!showBalance)}
            >
              {showBalance ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </Button>
          </div>

          {/* Balance */}
          <div className="mb-6">
            <div className="text-3xl font-bold mb-2">
              {showBalance ? formatCurrency(animatedBalance) : "₦••••••"}
            </div>
            <div className="flex items-center space-x-2 text-emerald-100">
              <TrendingUp className="h-4 w-4" />
              <span className="text-sm">+12.5% this month</span>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex space-x-3">
            <Button
              className="flex-1 bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm"
              onClick={() => navigate('/dashboard/user/wallet')}
            >
              <Plus className="h-4 w-4 mr-2" />
              Fund Wallet
            </Button>
            
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20 rounded-full"
              onClick={() => navigate('/dashboard/user/wallet')}
            >
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};