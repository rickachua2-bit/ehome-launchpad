import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useWallet } from '@/hooks/useWallet';
import { Wallet, Plus, Minus, RefreshCw, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { format } from 'date-fns';

interface WalletCardProps {
  onAddFunds: () => void;
  onWithdraw: () => void;
}

export const WalletCard = ({ onAddFunds, onWithdraw }: WalletCardProps) => {
  const { wallet, transactions, loading } = useWallet();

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
          </div>
          <Button variant="ghost" size="sm">
            <RefreshCw className="w-4 h-4" />
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="text-center">
          <div className="text-3xl font-bold">
            {wallet.currency} {wallet.balance.toFixed(2)}
          </div>
          <p className="text-sm text-muted-foreground">Available Balance</p>
        </div>

        <div className="flex gap-2">
          <Button className="flex-1" onClick={onAddFunds}>
            <Plus className="w-4 h-4 mr-2" />
            Add Funds
          </Button>
          <Button variant="outline" className="flex-1" onClick={onWithdraw}>
            <Minus className="w-4 h-4 mr-2" />
            Withdraw
          </Button>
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