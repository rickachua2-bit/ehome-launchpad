import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Receipt, Home, Calendar, CreditCard } from 'lucide-react';
import { format } from 'date-fns';
import { Transaction } from '@/hooks/useTransactionHistory';

interface EndUserTransactionsProps {
  transactions: Transaction[];
  onDownloadReceipt: (transactionId: string) => void;
  getStatusBadge: (status: string) => React.ReactNode;
}

export const EndUserTransactions = ({ 
  transactions, 
  onDownloadReceipt, 
  getStatusBadge 
}: EndUserTransactionsProps) => {
  const getTransactionIcon = (type: string) => {
    const icons = {
      escrow: '🏠',
      rent: '🏡',
      sale: '🏢',
      inspection: '🔍',
      refund: '↩️'
    };
    return icons[type as keyof typeof icons] || '📄';
  };

  const getPaymentMethodDisplay = (method: string) => {
    const methods = {
      wallet: 'eHomes Wallet',
      paystack: 'Card/Bank',
      payscribe: 'Payscribe'
    };
    return methods[method as keyof typeof methods] || method;
  };

  if (transactions.length === 0) {
    return (
      <div className="text-center py-12">
        <Home className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
        <h3 className="text-lg font-medium text-muted-foreground mb-2">No transactions found</h3>
        <p className="text-sm text-muted-foreground">
          Your property transactions will appear here once you make payments.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {transactions.map((transaction) => (
        <div
          key={transaction.id}
          className="bg-background border border-border rounded-lg p-6 hover:shadow-md transition-all"
        >
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4 flex-1">
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center text-xl">
                {getTransactionIcon(transaction.transaction_type)}
              </div>
              
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-foreground">
                    {transaction.property_name}
                  </h3>
                  <Badge variant="outline" className="text-xs">
                    {transaction.property_type}
                  </Badge>
                </div>
                
                <p className="text-sm text-muted-foreground mb-2">
                  {transaction.description}
                </p>
                
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {format(new Date(transaction.created_at), 'MMM dd, yyyy')}
                  </div>
                  <div className="flex items-center gap-1">
                    <CreditCard className="w-3 h-3" />
                    {getPaymentMethodDisplay(transaction.payment_method)}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    ID: {transaction.reference_id}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-xl font-bold text-foreground">
                  ₦{transaction.amount.toLocaleString()}
                </div>
                <div className="text-xs text-muted-foreground">
                  {transaction.transaction_type.charAt(0).toUpperCase() + transaction.transaction_type.slice(1)}
                </div>
              </div>
              
              {getStatusBadge(transaction.status)}
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDownloadReceipt(transaction.id)}
                className="text-primary hover:text-primary/80"
              >
                <Receipt className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Escrow Protection Badge */}
          {transaction.status === 'escrow' && (
            <div className="mt-4 pt-4 border-t border-border">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-orange-600">
                    Protected by Escrow
                  </span>
                </div>
                <span className="text-xs text-muted-foreground">
                  Funds will be released after completion
                </span>
              </div>
            </div>
          )}

          {/* Cost Breakdown for complex transactions */}
          {transaction.metadata?.property_details && (
            <div className="mt-4 pt-4 border-t border-border">
              <h4 className="text-sm font-medium text-foreground mb-2">Cost Breakdown</h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {Object.entries(transaction.metadata.property_details).map(([key, value]) => (
                  <div key={key} className="flex justify-between">
                    <span className="text-muted-foreground capitalize">
                      {key.replace('_', ' ')}:
                    </span>
                    <span className="font-medium">₦{Number(value).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};