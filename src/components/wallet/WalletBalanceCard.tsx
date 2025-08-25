import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Wallet, Plus, Minus, RefreshCw, Shield, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { EnhancedWallet } from '@/hooks/useEnhancedWallet';

interface WalletBalanceCardProps {
  wallet: EnhancedWallet | null;
  loading: boolean;
  onFundWallet: () => void;
  onWithdraw: () => void;
  onRefresh: () => void;
  formatCurrency: (amount: number) => string;
  userRole?: 'end_user' | 'agent' | 'developer' | 'super_admin';
}

export const WalletBalanceCard = ({
  wallet,
  loading,
  onFundWallet,
  onWithdraw,
  onRefresh,
  formatCurrency,
  userRole = 'end_user'
}: WalletBalanceCardProps) => {
  const [showBalance, setShowBalance] = useState(true);

  const canWithdraw = wallet && wallet.available_balance >= 1000;
  const isEarningsWallet = userRole === 'agent' || userRole === 'developer';

  return (
    <Card className="card-elevated bg-gradient-to-br from-primary/10 via-background to-primary/5 border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-primary/10 rounded-full">
              <Wallet className="w-5 h-5 text-primary" />
            </div>
            <div>
              <span className="text-lg font-semibold">
                {isEarningsWallet ? 'Earnings Wallet' : 'eHomes Wallet'}
              </span>
              {isEarningsWallet && (
                <Badge variant="outline" className="ml-2 text-xs bg-green-50 text-green-700 border-green-200">
                  Earnings
                </Badge>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setShowBalance(!showBalance)}
              className="text-muted-foreground hover:text-primary"
            >
              {showBalance ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onRefresh}
              disabled={loading}
              className="text-muted-foreground hover:text-primary"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Main Balance */}
        <div className="text-center space-y-2">
          <div className="text-4xl font-bold text-foreground">
            {showBalance 
              ? (wallet ? formatCurrency(wallet.available_balance) : '₦0.00')
              : '••••••'
            }
          </div>
          <p className="text-muted-foreground">Available Balance</p>
          
          {/* Escrow Balance (if any) */}
          {wallet && wallet.escrow_balance > 0 && (
            <div className="mt-3 p-3 bg-orange-50 rounded-lg border border-orange-200">
              <div className="flex items-center justify-center gap-2 mb-1">
                <Shield className="w-4 h-4 text-orange-600" />
                <span className="text-sm font-medium text-orange-700">In Escrow</span>
              </div>
              <div className="text-lg font-semibold text-orange-600">
                {showBalance ? formatCurrency(wallet.escrow_balance) : '••••••'}
              </div>
              <p className="text-xs text-orange-600 mt-1">
                Protected funds awaiting release
              </p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {!isEarningsWallet && (
            <Button 
              className="flex-1 h-12 bg-primary hover:bg-primary/90" 
              onClick={onFundWallet}
              disabled={loading}
            >
              <Plus className="w-4 h-4 mr-2" />
              Fund Wallet
            </Button>
          )}
          
          <Button 
            variant="outline" 
            className={`flex-1 h-12 relative overflow-hidden border-2 border-primary/20 bg-gradient-to-br from-background to-primary/5 hover:from-primary/5 hover:to-primary/10 hover:border-primary/40 disabled:opacity-50 disabled:cursor-not-allowed group shadow-sm hover:shadow-md transition-all duration-300 ${isEarningsWallet ? 'col-span-2' : ''}`}
            onClick={onWithdraw}
            disabled={!canWithdraw || loading}
          >
            <div className="flex items-center justify-center w-full relative z-10">
              <Minus className="w-4 h-4 mr-2 text-muted-foreground group-hover:text-primary transition-colors duration-300 group-disabled:text-muted-foreground/50" />
              <span className="font-semibold text-foreground group-hover:text-primary transition-colors duration-300 group-disabled:text-muted-foreground/70">
                {isEarningsWallet ? 'Withdraw Earnings' : 'Withdraw'}
              </span>
              {!canWithdraw && (
                <Badge variant="outline" className="ml-2 text-xs bg-amber-50 text-amber-700 border-amber-200">
                  Min ₦1,000
                </Badge>
              )}
              {canWithdraw && (
                <Badge variant="outline" className="ml-2 text-xs bg-green-50 text-green-700 border-green-200">
                  Available
                </Badge>
              )}
            </div>
            
            {/* Hover effect overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/5 to-primary/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-out"></div>
          </Button>
        </div>

        {/* Earnings Info for Agents */}
        {isEarningsWallet && (
          <div className="border-t pt-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="text-center">
                <div className="font-semibold text-primary">
                  {formatCurrency(wallet?.total_balance || 0)}
                </div>
                <div className="text-muted-foreground">Total Earned</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-green-600">
                  {formatCurrency(wallet?.available_balance || 0)}
                </div>
                <div className="text-muted-foreground">Withdrawable</div>
              </div>
            </div>
          </div>
        )}

        {/* Payment Methods (for end users) */}
        {!isEarningsWallet && (
          <div className="border-t pt-4">
            <p className="text-sm text-muted-foreground mb-3">Funding Methods</p>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className="text-xs">💳 Cards</Badge>
              <Badge variant="outline" className="text-xs">🏦 Bank Transfer</Badge>
              <Badge variant="outline" className="text-xs">📱 USSD</Badge>
              <Badge variant="outline" className="text-xs">📲 Mobile Money</Badge>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};