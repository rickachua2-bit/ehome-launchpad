import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useWallet } from '@/hooks/useWallet';
import { KycTierBadge } from './KycTierBadge';
import { Wallet, Plus, Minus, RefreshCw, ArrowUpRight, ArrowDownLeft, Shield, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';

interface WalletCardProps {
  onAddFunds: () => void;
  onWithdraw: () => void;
}

export const WalletCard = ({ onAddFunds, onWithdraw }: WalletCardProps) => {
  const { wallet, transactions, dailyUsage, loading, userTier, tierLimits } = useWallet();

  if (loading) {
    return (
      <Card className="card-elevated">
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!wallet) {
    return (
      <Card className="card-elevated">
        <CardContent className="p-6">
          <div className="text-center">
            <Wallet className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">Wallet not found</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getTransactionIcon = (type: string) => {
    return type === 'credit' ? (
      <ArrowDownLeft className="w-4 h-4 text-green-600" />
    ) : (
      <ArrowUpRight className="w-4 h-4 text-red-600" />
    );
  };

  const getTransactionColor = (type: string) => {
    return type === 'credit' ? 'text-green-600' : 'text-red-600';
  };

  return (
    <Card className="card-elevated">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wallet className="w-5 h-5" />
            Wallet Balance
            <KycTierBadge tier={userTier} size="sm" />
          </div>
          <Button variant="ghost" size="sm">
            <RefreshCw className="w-4 h-4" />
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="text-center">
          <div className="text-3xl font-bold">
            ₦{wallet.balance.toLocaleString('en-NG', { minimumFractionDigits: 2 })}
          </div>
          <p className="text-sm text-muted-foreground">Available Balance</p>
          
          {tierLimits && (
            <div className="mt-3 space-y-2">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Wallet Limit</span>
                <span>₦{tierLimits.wallet_cap.toLocaleString()}</span>
              </div>
              <Progress 
                value={(wallet.balance / tierLimits.wallet_cap) * 100} 
                className="h-1"
              />
              
              {dailyUsage && (
                <>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Today's Usage</span>
                    <span>₦{dailyUsage.total_debited_today.toLocaleString()} / ₦{tierLimits.daily_limit.toLocaleString()}</span>
                  </div>
                  <Progress 
                    value={(dailyUsage.total_debited_today / tierLimits.daily_limit) * 100} 
                    className="h-1"
                  />
                </>
              )}
            </div>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex gap-2">
            <Button className="flex-1" onClick={onAddFunds}>
              <Plus className="w-4 h-4 mr-2" />
              Add Funds
              <Shield className="w-3 h-3 ml-1 text-primary/70" />
            </Button>
            <Button variant="outline" className="flex-1" onClick={onWithdraw}>
              <Minus className="w-4 h-4 mr-2" />
              Withdraw
              <Shield className="w-3 h-3 ml-1 text-primary/70" />
            </Button>
          </div>
          
          {userTier && (userTier === 'tier_1_basic' || userTier === 'tier_2_business_lite') && (
            <div className="bg-gradient-to-r from-primary/10 to-accent/10 p-3 rounded-lg border border-primary/20">
              <div className="flex items-start gap-2">
                <TrendingUp className="w-4 h-4 text-primary mt-0.5" />
                <div className="flex-1">
                  <p className="text-xs font-medium text-primary">Increase Your Limits</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Upgrade to Tier {userTier === 'tier_1_basic' ? '2' : '3'} for higher wallet and transaction limits
                  </p>
                </div>
              </div>
            </div>
          )}
          
          <p className="text-xs text-center text-muted-foreground flex items-center justify-center gap-1">
            <Shield className="w-3 h-3" />
            All transactions require OTP verification
          </p>
        </div>

        {/* Transaction Limit Information */}
        <div className="bg-muted/30 p-3 rounded-lg space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Your Tier Limits:</span>
            <KycTierBadge tier={userTier} size="sm" />
          </div>
          {tierLimits && (
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-muted-foreground">Max Balance:</span>
                <div className="font-mono">₦{tierLimits.wallet_cap.toLocaleString()}</div>
              </div>
              <div>
                <span className="text-muted-foreground">Per Transaction:</span>
                <div className="font-mono">₦{tierLimits.daily_limit.toLocaleString()}</div>
              </div>
            </div>
          )}
        </div>

        {transactions && transactions.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-medium text-sm">Recent Transactions</h4>
            <div className="space-y-2">
              {transactions.slice(0, 3).map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    {getTransactionIcon(transaction.transaction_type)}
                    <div>
                      <p className="font-medium">{transaction.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(transaction.created_at), 'MMM dd, HH:mm')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`font-medium ${getTransactionColor(transaction.transaction_type)}`}>
                      {transaction.transaction_type === 'credit' ? '+' : '-'}{wallet.currency} {Math.abs(transaction.amount).toFixed(2)}
                    </span>
                    <Badge 
                      variant={transaction.status === 'completed' ? 'default' : 'secondary'}
                      className="text-xs"
                    >
                      {transaction.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};