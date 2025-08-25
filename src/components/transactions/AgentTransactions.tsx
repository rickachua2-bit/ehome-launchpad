import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Receipt, TrendingUp, Users, Calendar, Percent } from 'lucide-react';
import { format } from 'date-fns';
import { Transaction } from '@/hooks/useTransactionHistory';

interface AgentTransactionsProps {
  transactions: Transaction[];
  onDownloadReceipt: (transactionId: string) => void;
  getStatusBadge: (status: string) => React.ReactNode;
}

export const AgentTransactions = ({ 
  transactions, 
  onDownloadReceipt, 
  getStatusBadge 
}: AgentTransactionsProps) => {
  const getEarningsIcon = (type: string) => {
    const icons = {
      commission: '💰',
      referral: '🤝',
      bonus: '🎁',
      penalty: '⚠️'
    };
    return icons[type as keyof typeof icons] || '💼';
  };

  if (transactions.length === 0) {
    return (
      <div className="text-center py-12">
        <TrendingUp className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
        <h3 className="text-lg font-medium text-muted-foreground mb-2">No earnings yet</h3>
        <p className="text-sm text-muted-foreground">
          Your commission and referral earnings will appear here.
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
                {getEarningsIcon(transaction.transaction_type)}
              </div>
              
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-foreground">
                    {transaction.property_name}
                  </h3>
                  <Badge variant="outline" className="text-xs">
                    {transaction.transaction_type.charAt(0).toUpperCase() + transaction.transaction_type.slice(1)}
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
                  <div className="text-xs text-muted-foreground">
                    Ref: {transaction.reference_id}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-xl font-bold text-primary">
                  ₦{transaction.amount.toLocaleString()}
                </div>
                <div className="text-xs text-muted-foreground">
                  Commission Earned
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

          {/* Commission Breakdown */}
          {transaction.metadata?.commission_splits && (
            <div className="mt-4 pt-4 border-t border-border">
              <h4 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
                <Users className="w-4 h-4" />
                Commission Breakdown
              </h4>
              <div className="space-y-2">
                {transaction.metadata.commission_splits.map((split: any, index: number) => (
                  <div key={index} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{split.agent_name}</span>
                      <Badge variant="outline" className="text-xs">
                        {split.role}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Percent className="w-3 h-3" />
                        {split.percentage}%
                      </div>
                      <span className="font-semibold">₦{split.amount?.toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Escrow Status */}
          {transaction.status === 'escrow' && (
            <div className="mt-4 pt-4 border-t border-border">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-orange-600">
                    Commission in Escrow
                  </span>
                </div>
                <span className="text-xs text-muted-foreground">
                  Will be released after deal completion
                </span>
              </div>
            </div>
          )}

          {/* Transaction Summary */}
          {transaction.status === 'completed' && (
            <div className="mt-4 pt-4 border-t border-border">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-sm font-semibold text-primary">
                    ₦{transaction.amount.toLocaleString()}
                  </div>
                  <div className="text-xs text-muted-foreground">Earned</div>
                </div>
                <div>
                  <div className="text-sm font-semibold text-green-600">
                    Completed
                  </div>
                  <div className="text-xs text-muted-foreground">Status</div>
                </div>
                <div>
                  <div className="text-sm font-semibold text-blue-600">
                    {format(new Date(transaction.created_at), 'MMM yyyy')}
                  </div>
                  <div className="text-xs text-muted-foreground">Period</div>
                </div>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};