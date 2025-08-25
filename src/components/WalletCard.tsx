import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Wallet, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Plus, 
  Minus,
  TrendingUp,
  Eye,
  EyeOff
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface Transaction {
  id: string;
  type: "credit" | "debit";
  amount: number;
  description: string;
  timestamp: Date;
  status: "completed" | "pending" | "failed";
}

interface WalletCardProps {
  balance?: number;
  transactions?: Transaction[];
  onFundWallet?: () => void;
  onWithdraw?: () => void;
}

const mockTransactions: Transaction[] = [
  {
    id: "1",
    type: "credit",
    amount: 150000,
    description: "Escrow release - Apartment rental",
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    status: "completed"
  },
  {
    id: "2", 
    type: "credit",
    amount: 25000,
    description: "Inspection fee - Duplex viewing",
    timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000),
    status: "completed"
  },
  {
    id: "3",
    type: "debit",
    amount: 5000,
    description: "Platform fee - Monthly subscription",
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
    status: "completed"
  }
];

export const WalletCard = ({ 
  balance = 245000, 
  transactions = mockTransactions,
  onFundWallet,
  onWithdraw 
}: WalletCardProps) => {
  const [showBalance, setShowBalance] = useState(true);
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const getTransactionIcon = (type: string) => {
    return type === 'credit' 
      ? <ArrowDownLeft className="h-4 w-4 text-emerald-600" />
      : <ArrowUpRight className="h-4 w-4 text-red-600" />;
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      completed: "bg-emerald-100 text-emerald-800 border-emerald-200",
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      failed: "bg-red-100 text-red-800 border-red-200"
    };
    
    return (
      <Badge variant="outline" className={cn("text-xs", variants[status as keyof typeof variants])}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  return (
    <Card className="border-0 shadow-soft bg-gradient-to-br from-primary/5 to-accent/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wallet className="h-5 w-5 text-primary" />
          Wallet Balance
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Balance Display */}
        <div className="text-center p-6 bg-white rounded-xl border border-primary/10">
          <div className="flex items-center justify-center gap-2 mb-2">
            <h3 className="text-sm font-medium text-muted-foreground">Available Balance</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowBalance(!showBalance)}
              className="h-auto p-1 hover:bg-transparent"
            >
              {showBalance ? (
                <EyeOff className="h-4 w-4 text-muted-foreground" />
              ) : (
                <Eye className="h-4 w-4 text-muted-foreground" />
              )}
            </Button>
          </div>
          
          <div className="text-3xl font-bold text-primary mb-1">
            {showBalance ? formatCurrency(balance) : "****"}
          </div>
          
          <div className="flex items-center justify-center gap-1 text-sm text-emerald-600">
            <TrendingUp className="h-4 w-4" />
            <span>+12% this month</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <Button 
            onClick={onFundWallet}
            className="bg-primary hover:bg-primary-dark text-white"
          >
            <Plus className="h-4 w-4 mr-2" />
            Fund Wallet
          </Button>
          <Button 
            onClick={onWithdraw}
            variant="outline"
            className="hover:bg-primary/5"
          >
            <Minus className="h-4 w-4 mr-2" />
            Withdraw
          </Button>
        </div>

        {/* Recent Transactions */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-sm">Recent Transactions</h4>
            <Button variant="ghost" size="sm" className="text-primary hover:bg-primary/5">
              View All
            </Button>
          </div>
          
          <div className="space-y-2">
            {transactions.slice(0, 3).map((transaction) => (
              <div 
                key={transaction.id}
                className="flex items-center justify-between p-3 bg-white rounded-lg border border-muted/20 hover:border-primary/20 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center",
                    transaction.type === 'credit' ? "bg-emerald-100" : "bg-red-100"
                  )}>
                    {getTransactionIcon(transaction.type)}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{transaction.description}</p>
                    <div className="flex items-center gap-2">
                      <p className="text-xs text-muted-foreground">
                        {formatDate(transaction.timestamp)}
                      </p>
                      {getStatusBadge(transaction.status)}
                    </div>
                  </div>
                </div>
                
                <div className="text-right">
                  <p className={cn(
                    "font-semibold text-sm",
                    transaction.type === 'credit' ? 'text-emerald-600' : 'text-red-600'
                  )}>
                    {transaction.type === 'credit' ? '+' : '-'}{formatCurrency(transaction.amount)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Empty State */}
        {transactions.length === 0 && (
          <div className="text-center py-6 text-muted-foreground">
            <Wallet className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No transactions yet</p>
            <p className="text-sm">Your wallet activity will appear here</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};