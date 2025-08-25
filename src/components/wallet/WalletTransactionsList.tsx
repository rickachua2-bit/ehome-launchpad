import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Download, ArrowUpRight, ArrowDownLeft, Shield, RefreshCw, Receipt } from 'lucide-react';
import { format } from 'date-fns';
import { WalletTransaction } from '@/hooks/useEnhancedWallet';

interface WalletTransactionsListProps {
  transactions: WalletTransaction[];
  loading: boolean;
  onDownloadReceipt?: (transactionId: string) => void;
  onExport?: () => void;
  formatCurrency: (amount: number) => string;
  userRole?: 'end_user' | 'agent' | 'developer' | 'super_admin';
}

export const WalletTransactionsList = ({
  transactions,
  loading,
  onDownloadReceipt,
  onExport,
  formatCurrency,
  userRole = 'end_user'
}: WalletTransactionsListProps) => {

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'credit':
        return <ArrowDownLeft className="w-4 h-4 text-green-600" />;
      case 'debit':
        return <ArrowUpRight className="w-4 h-4 text-red-600" />;
      case 'escrow_hold':
        return <Shield className="w-4 h-4 text-orange-600" />;
      case 'escrow_release':
        return <Shield className="w-4 h-4 text-green-600" />;
      default:
        return <RefreshCw className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      completed: { variant: 'default' as const, bg: 'bg-green-50', text: 'text-green-700' },
      pending: { variant: 'secondary' as const, bg: 'bg-yellow-50', text: 'text-yellow-700' },
      failed: { variant: 'destructive' as const, bg: 'bg-red-50', text: 'text-red-700' },
      cancelled: { variant: 'outline' as const, bg: 'bg-gray-50', text: 'text-gray-700' }
    };

    const config = variants[status as keyof typeof variants] || variants.pending;
    
    return (
      <Badge variant={config.variant} className={`${config.bg} ${config.text} border-0`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getTransactionTypeDisplay = (type: string, sourceType?: string) => {
    if (sourceType) {
      const sourceNames = {
        commission: 'Commission',
        referral: 'Referral',
        sale: 'Property Sale',
        rent: 'Rent Payment',
        funding: 'Wallet Funding',
        withdrawal: 'Withdrawal'
      };
      return sourceNames[sourceType as keyof typeof sourceNames] || sourceType;
    }

    const typeNames = {
      credit: 'Credit',
      debit: 'Debit',
      escrow_hold: 'Escrow Hold',
      escrow_release: 'Escrow Release'
    };
    return typeNames[type as keyof typeof typeNames] || type;
  };

  const getAmountColor = (type: string) => {
    switch (type) {
      case 'credit':
      case 'escrow_release':
        return 'text-green-600';
      case 'debit':
        return 'text-red-600';
      case 'escrow_hold':
        return 'text-orange-600';
      default:
        return 'text-foreground';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <RefreshCw className="w-8 w-8 animate-spin text-primary" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Transaction History</span>
          {onExport && (
            <Button variant="outline" size="sm" onClick={onExport}>
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {transactions.length > 0 ? (
          <div className="space-y-3">
            {transactions.map((transaction) => (
              <div
                key={transaction.id}
                className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/30 transition-all duration-200"
              >
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-muted/50 rounded-full">
                    {getTransactionIcon(transaction.transaction_type)}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium text-foreground">
                        {transaction.description}
                      </h4>
                      <Badge variant="outline" className="text-xs">
                        {getTransactionTypeDisplay(transaction.transaction_type, transaction.source_type)}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <span>
                        {format(new Date(transaction.created_at), 'MMM dd, yyyy HH:mm')}
                      </span>
                      <span>•</span>
                      <span className="font-mono text-xs">
                        {transaction.reference}
                      </span>
                      <span>•</span>
                      <span className="capitalize">
                        {transaction.payment_method}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className={`font-semibold text-lg ${getAmountColor(transaction.transaction_type)}`}>
                      {transaction.transaction_type === 'credit' || transaction.transaction_type === 'escrow_release' ? '+' : ''}
                      {formatCurrency(Math.abs(transaction.amount))}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {transaction.payment_method.toUpperCase()}
                    </div>
                  </div>
                  
                  {getStatusBadge(transaction.status)}
                  
                  {onDownloadReceipt && transaction.status === 'completed' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDownloadReceipt(transaction.id)}
                      className="text-primary hover:text-primary/80"
                    >
                      <Receipt className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 bg-muted/50 rounded-full flex items-center justify-center">
              <RefreshCw className="w-8 h-8 text-muted-foreground/50" />
            </div>
            <h3 className="text-lg font-medium text-muted-foreground mb-2">
              No transactions yet
            </h3>
            <p className="text-sm text-muted-foreground">
              {userRole === 'agent' || userRole === 'developer' 
                ? 'Your earnings and commission payments will appear here.'
                : 'Your wallet activity will appear here once you start making transactions.'
              }
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};