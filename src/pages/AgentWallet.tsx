import { useState, useEffect } from 'react';
import { useEnhancedWallet } from '@/hooks/useEnhancedWallet';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FundWalletDialog } from '@/components/wallet/FundWalletDialog';
import { WithdrawFundsDialog } from '@/components/wallet/WithdrawFundsDialog';
import { 
  Wallet, 
  TrendingUp, 
  Clock, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Plus,
  Download,
  ExternalLink,
  PieChart,
  BarChart3
} from 'lucide-react';
import { PieChart as RechartsPieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

export const AgentWallet = () => {
  const navigate = useNavigate();
  const {
    wallet,
    transactions,
    withdrawalRequests,
    loading,
    fundWallet,
    requestWithdrawal,
    formatCurrency,
    refreshWallet
  } = useEnhancedWallet('earnings');

  const [showFundDialog, setShowFundDialog] = useState(false);
  const [showWithdrawDialog, setShowWithdrawDialog] = useState(false);

  // Calculate derived values
  const pendingWithdrawals = withdrawalRequests
    .filter(req => req.status === 'pending')
    .reduce((sum, req) => sum + req.amount, 0);

  const totalEarnings = wallet ? wallet.available_balance + wallet.escrow_balance + pendingWithdrawals : 0;

  // Sample data for charts
  const earningsBreakdown = [
    { name: 'Property Sales', value: 45, amount: totalEarnings * 0.45 },
    { name: 'Rental Commission', value: 30, amount: totalEarnings * 0.30 },
    { name: 'Inspection Fees', value: 15, amount: totalEarnings * 0.15 },
    { name: 'Co-broking', value: 10, amount: totalEarnings * 0.10 }
  ];

  const monthlyActivity = [
    { month: 'Jan', funding: 25000, withdrawals: 15000, releases: 35000 },
    { month: 'Feb', funding: 30000, withdrawals: 20000, releases: 40000 },
    { month: 'Mar', funding: 35000, withdrawals: 25000, releases: 45000 },
    { month: 'Apr', funding: 40000, withdrawals: 30000, releases: 50000 }
  ];

  const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(var(--accent))', 'hsl(var(--muted))'];

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'credit':
      case 'escrow_release':
        return <ArrowDownLeft className="h-4 w-4 text-green-600" />;
      case 'debit':
      case 'withdrawal':
        return <ArrowUpRight className="h-4 w-4 text-red-600" />;
      default:
        return <Wallet className="h-4 w-4 text-blue-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      completed: { variant: 'default' as const, color: 'bg-green-100 text-green-800' },
      pending: { variant: 'secondary' as const, color: 'bg-yellow-100 text-yellow-800' },
      failed: { variant: 'destructive' as const, color: 'bg-red-100 text-red-800' },
      processing: { variant: 'outline' as const, color: 'bg-blue-100 text-blue-800' }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    
    return (
      <Badge variant={config.variant} className={config.color}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-muted rounded-lg"></div>
          ))}
        </div>
        <div className="h-64 bg-muted rounded-lg"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Agent Wallet</h1>
          <p className="text-muted-foreground">Manage your earnings, escrow, and withdrawals</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => navigate('/dashboard/agent/payments')}
          >
            <ExternalLink className="h-4 w-4 mr-2" />
            View Payments
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available Balance</CardTitle>
            <Wallet className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              {wallet ? formatCurrency(wallet.available_balance) : '₦0.00'}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Ready for withdrawal
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Escrow Balance</CardTitle>
            <Clock className="h-5 w-5 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {wallet ? formatCurrency(wallet.escrow_balance) : '₦0.00'}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Pending releases
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
            <TrendingUp className="h-5 w-5 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(totalEarnings)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Lifetime earnings
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Withdrawals</CardTitle>
            <ArrowUpRight className="h-5 w-5 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(pendingWithdrawals)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Processing
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Button 
              onClick={() => setShowFundDialog(true)}
              className="h-16 text-left justify-start"
              variant="outline"
            >
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Plus className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">Fund Wallet</p>
                  <p className="text-sm text-muted-foreground">Add money via card/bank</p>
                </div>
              </div>
            </Button>

            <Button 
              onClick={() => setShowWithdrawDialog(true)}
              className="h-16 text-left justify-start"
              variant="outline"
              disabled={!wallet || wallet.available_balance <= 0}
            >
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <ArrowUpRight className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="font-medium">Withdraw Funds</p>
                  <p className="text-sm text-muted-foreground">Transfer to bank account</p>
                </div>
              </div>
            </Button>

            <Button 
              onClick={() => navigate('/dashboard/agent/payments')}
              className="h-16 text-left justify-start"
              variant="outline"
            >
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <ExternalLink className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium">Transaction History</p>
                  <p className="text-sm text-muted-foreground">View all payments</p>
                </div>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Charts & Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5" />
              Earnings Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={earningsBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {earningsBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value, name, props) => [
                    formatCurrency(props.payload.amount), 
                    props.payload.name
                  ]} />
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-4">
              {earningsBreakdown.map((item, index) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: COLORS[index] }}
                  />
                  <span className="text-sm text-muted-foreground">{item.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Monthly Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyActivity}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Bar dataKey="releases" stackId="a" fill="hsl(var(--primary))" />
                  <Bar dataKey="funding" stackId="a" fill="hsl(var(--secondary))" />
                  <Bar dataKey="withdrawals" stackId="a" fill="hsl(var(--accent))" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <div className="text-center py-12">
              <Wallet className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-muted-foreground mb-2">No transactions yet</h3>
              <p className="text-muted-foreground mb-4">
                Your wallet is empty — start closing deals to earn!
              </p>
              <Button onClick={() => setShowFundDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Fund Wallet
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {transactions.slice(0, 10).map((transaction) => (
                <div 
                  key={transaction.id} 
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    {getTransactionIcon(transaction.transaction_type)}
                    <div>
                      <p className="font-medium">{transaction.description}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(transaction.created_at).toLocaleDateString()} • 
                        {transaction.reference}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-medium ${
                      transaction.amount > 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {transaction.amount > 0 ? '+' : ''}{formatCurrency(Math.abs(transaction.amount))}
                    </p>
                    <div className="mt-1">
                      {getStatusBadge(transaction.status)}
                    </div>
                  </div>
                </div>
              ))}
              
              {transactions.length > 10 && (
                <div className="text-center pt-4">
                  <Button 
                    variant="outline" 
                    onClick={() => navigate('/dashboard/agent/payments')}
                  >
                    View All Transactions
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialogs */}
      <FundWalletDialog
        open={showFundDialog}
        onOpenChange={setShowFundDialog}
        onFundWallet={fundWallet}
        loading={loading}
      />

      <WithdrawFundsDialog
        open={showWithdrawDialog}
        onOpenChange={setShowWithdrawDialog}
        wallet={wallet}
        onWithdraw={requestWithdrawal}
        formatCurrency={formatCurrency}
        loading={loading}
      />
    </div>
  );
};