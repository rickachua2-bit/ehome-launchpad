import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useWallet } from '@/hooks/useWallet';
import { WalletLegalIntegration } from './WalletLegalIntegration';
import { KycTierBadge } from './KycTierBadge';
import { Wallet, Plus, Minus, RefreshCw, ArrowUpRight, ArrowDownLeft, Shield, Send } from 'lucide-react';
import { format } from 'date-fns';

interface IntegratedWalletCardProps {
  onAddFunds: () => void;
  onWithdraw: () => void;
}

export const IntegratedWalletCard = ({ onAddFunds, onWithdraw }: IntegratedWalletCardProps) => {
  const { wallet, transactions, dailyUsage, loading, userTier, tierLimits } = useWallet();
  const [transferAmount, setTransferAmount] = useState('');
  const [showTransferForm, setShowTransferForm] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handleQuickTransfer = (amount: number) => {
    setTransferAmount(amount.toString());
    setShowTransferForm(true);
  };

  const handleTransfer = () => {
    const amount = parseFloat(transferAmount);
    if (amount > 0) {
      // Transfer logic would go here
      console.log('Transfer amount:', amount);
      setShowTransferForm(false);
      setTransferAmount('');
    }
  };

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

  const dailyLimit = tierLimits?.daily_limit || 100000;
  const usagePercentage = (dailyUsage / dailyLimit) * 100;

  return (
    <Card className="card-elevated">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <Wallet className="h-5 w-5" />
            <span>Wallet Balance</span>
          </CardTitle>
          <div className="flex items-center space-x-2">
            <KycTierBadge tier={userTier} />
            <Button variant="ghost" size="sm">
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <CardDescription>
          Available funds and transaction limits
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Balance Display */}
        <div className="text-center">
          <div className="text-3xl font-bold text-primary">
            {formatCurrency(wallet?.balance || 0)}
          </div>
          <p className="text-sm text-muted-foreground">
            {wallet?.currency || 'NGN'} Balance
          </p>
        </div>

        {/* Daily Usage Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Daily Usage</span>
            <span>{formatCurrency(dailyUsage)} / {formatCurrency(dailyLimit)}</span>
          </div>
          <Progress value={usagePercentage} className="h-2" />
        </div>

        {/* Quick Transfer Buttons */}
        <div className="grid grid-cols-3 gap-2">
          {[50000, 100000, 500000].map((amount) => (
            <Button
              key={amount}
              variant="outline"
              size="sm"
              onClick={() => handleQuickTransfer(amount)}
              className="text-xs"
            >
              {formatCurrency(amount)}
            </Button>
          ))}
        </div>

        {/* Transfer Form */}
        {showTransferForm && (
          <WalletLegalIntegration
            action="transfer"
            amount={parseFloat(transferAmount) || 0}
            recipientType="general"
          >
            <Card className="border-2 border-primary/20">
              <CardContent className="p-4 space-y-4">
                <div>
                  <Label htmlFor="amount">Transfer Amount</Label>
                  <Input
                    id="amount"
                    type="number"
                    placeholder="Enter amount"
                    value={transferAmount}
                    onChange={(e) => setTransferAmount(e.target.value)}
                  />
                </div>
                <div className="flex space-x-2">
                  <Button onClick={handleTransfer} className="flex-1">
                    <Send className="h-4 w-4 mr-2" />
                    Transfer
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => setShowTransferForm(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          </WalletLegalIntegration>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-4">
          <Button onClick={onAddFunds} className="w-full">
            <Plus className="h-4 w-4 mr-2" />
            Add Funds
          </Button>
          
          <WalletLegalIntegration
            action="withdrawal"
            amount={1000000} // Example large withdrawal
          >
            <Button onClick={onWithdraw} variant="outline" className="w-full">
              <Minus className="h-4 w-4 mr-2" />
              Withdraw
            </Button>
          </WalletLegalIntegration>
        </div>

        {/* Recent Transactions */}
        {transactions && transactions.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-semibold flex items-center">
              <ArrowUpRight className="h-4 w-4 mr-2" />
              Recent Transactions
            </h4>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {transactions.slice(0, 3).map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between p-2 rounded border">
                  <div className="flex items-center space-x-2">
                    {transaction.transaction_type === 'credit' ? (
                      <ArrowDownLeft className="h-4 w-4 text-green-500" />
                    ) : (
                      <ArrowUpRight className="h-4 w-4 text-red-500" />
                    )}
                    <div>
                      <p className="text-sm font-medium">{transaction.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(transaction.created_at), 'MMM dd, HH:mm')}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-medium ${
                      transaction.transaction_type === 'credit' 
                        ? 'text-green-600' 
                        : 'text-red-600'
                    }`}>
                      {transaction.transaction_type === 'credit' ? '+' : '-'}
                      {formatCurrency(transaction.amount)}
                    </p>
                    <Badge variant={
                      transaction.status === 'completed' ? 'default' : 
                      transaction.status === 'pending' ? 'secondary' : 'destructive'
                    } className="text-xs">
                      {transaction.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Security Notice */}
        <div className="flex items-center space-x-2 p-3 bg-muted rounded-lg">
          <Shield className="h-4 w-4 text-primary" />
          <p className="text-xs text-muted-foreground">
            Large transactions may require additional verification for your security.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};