import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Receipt, Unlock, Shield, Calendar, Users, CreditCard, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import { Transaction } from '@/hooks/useTransactionHistory';

interface AdminTransactionsProps {
  transactions: Transaction[];
  onDownloadReceipt: (transactionId: string) => void;
  onReleaseEscrow: (transactionId: string) => void;
  getStatusBadge: (status: string) => React.ReactNode;
}

export const AdminTransactions = ({ 
  transactions, 
  onDownloadReceipt, 
  onReleaseEscrow, 
  getStatusBadge 
}: AdminTransactionsProps) => {
  const getTransactionIcon = (type: string) => {
    const icons = {
      escrow: '🔒',
      rent: '🏠',
      sale: '🏢',
      commission: '💰',
      inspection: '🔍',
      refund: '↩️'
    };
    return icons[type as keyof typeof icons] || '📄';
  };

  const getRiskLevel = (transaction: Transaction) => {
    if (transaction.amount > 50000000) return 'high';
    if (transaction.amount > 10000000) return 'medium';
    return 'low';
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'high': return 'text-red-600 bg-red-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      default: return 'text-green-600 bg-green-50';
    }
  };

  if (transactions.length === 0) {
    return (
      <div className="text-center py-12">
        <Shield className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
        <h3 className="text-lg font-medium text-muted-foreground mb-2">No transactions found</h3>
        <p className="text-sm text-muted-foreground">
          Platform transactions will appear here for admin review.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {transactions.map((transaction) => {
        const riskLevel = getRiskLevel(transaction);
        
        return (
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
                    <Badge 
                      variant="outline" 
                      className={`text-xs ${getRiskColor(riskLevel)}`}
                    >
                      {riskLevel.toUpperCase()} RISK
                    </Badge>
                  </div>
                  
                  <p className="text-sm text-muted-foreground mb-2">
                    {transaction.description}
                  </p>
                  
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {format(new Date(transaction.created_at), 'MMM dd, yyyy HH:mm')}
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      User ID: {transaction.user_id.slice(-8)}
                    </div>
                    <div className="flex items-center gap-1">
                      <CreditCard className="w-3 h-3" />
                      {transaction.payment_method.toUpperCase()}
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
                
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDownloadReceipt(transaction.id)}
                    className="text-primary hover:text-primary/80"
                  >
                    <Receipt className="w-4 h-4" />
                  </Button>
                  
                  {transaction.status === 'escrow' && (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-orange-600 hover:text-orange-700"
                        >
                          <Unlock className="w-4 h-4 mr-1" />
                          Release
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle className="flex items-center gap-2">
                            <AlertTriangle className="w-5 h-5 text-orange-500" />
                            Release Escrow Payment
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            You are about to release ₦{transaction.amount.toLocaleString()} from escrow 
                            for transaction {transaction.reference_id}. This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={() => onReleaseEscrow(transaction.id)}
                            className="bg-orange-600 hover:bg-orange-700"
                          >
                            Release Escrow
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                </div>
              </div>
            </div>

            {/* Transaction Details */}
            <div className="mt-4 pt-4 border-t border-border">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Transaction ID:</span>
                  <p className="font-mono text-xs mt-1">{transaction.reference_id}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Property ID:</span>
                  <p className="font-mono text-xs mt-1">{transaction.property_id?.slice(-8) || 'N/A'}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Payment Method:</span>
                  <p className="font-medium mt-1 capitalize">{transaction.payment_method}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Risk Assessment:</span>
                  <p className={`font-medium mt-1 capitalize ${getRiskColor(riskLevel)}`}>
                    {riskLevel} Risk
                  </p>
                </div>
              </div>
            </div>

            {/* Commission Details for agent transactions */}
            {transaction.metadata?.commission_splits && (
              <div className="mt-4 pt-4 border-t border-border">
                <h4 className="text-sm font-medium text-foreground mb-3">Commission Distribution</h4>
                <div className="space-y-2">
                  {transaction.metadata.commission_splits.map((split: any, index: number) => (
                    <div key={index} className="flex items-center justify-between text-sm bg-muted/30 p-2 rounded">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{split.agent_name}</span>
                        <Badge variant="outline" className="text-xs">
                          {split.role}
                        </Badge>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold">₦{split.amount?.toLocaleString()}</div>
                        <div className="text-xs text-muted-foreground">{split.percentage}%</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Escrow Protection Details */}
            {transaction.status === 'escrow' && (
              <div className="mt-4 pt-4 border-t border-border">
                <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-orange-600" />
                    <span className="text-sm font-medium text-orange-600">
                      Funds Protected in Escrow
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-orange-600">
                      ₦{transaction.amount.toLocaleString()}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Awaiting completion
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};