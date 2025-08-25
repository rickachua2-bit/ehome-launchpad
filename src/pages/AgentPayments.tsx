import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Wallet, 
  DollarSign, 
  TrendingUp,
  Clock,
  ArrowUpRight,
  ArrowDownLeft,
  Shield,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Download,
  FileText,
  CreditCard,
  Building,
  Home,
  Eye,
  Filter
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { ModernStatsCard } from '@/components/shared/ModernStatsCard';
import { useWallet } from '@/hooks/useWallet';
import { useEscrow } from '@/hooks/useEscrow';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { format, subMonths, eachMonthOfInterval } from 'date-fns';
import { toast } from '@/hooks/use-toast';

// Mock data for charts
const monthlyEarningsData = [
  { month: 'Jan', earnings: 45000, inspections: 12, commissions: 33000 },
  { month: 'Feb', earnings: 52000, inspections: 15, commissions: 37000 },
  { month: 'Mar', earnings: 48000, inspections: 13, commissions: 35000 },
  { month: 'Apr', earnings: 61000, inspections: 18, commissions: 43000 },
  { month: 'May', earnings: 55000, inspections: 16, commissions: 39000 },
  { month: 'Jun', earnings: 67000, inspections: 20, commissions: 47000 },
];

const earningsBreakdown = [
  { name: 'Property Sales', value: 45, amount: 234000, fill: 'hsl(var(--primary))' },
  { name: 'Rentals', value: 30, amount: 156000, fill: 'hsl(var(--secondary))' },
  { name: 'Inspections', value: 15, amount: 78000, fill: 'hsl(var(--accent))' },
  { name: 'Referrals', value: 10, amount: 52000, fill: 'hsl(var(--muted))' },
];

export default function AgentPayments() {
  const { wallet, transactions, loading: walletLoading, requestWithdrawal, formatCurrency } = useWallet();
  const { transactions: escrowTransactions, loading: escrowLoading } = useEscrow();
  const { user } = useCustomAuth();
  
  const [withdrawalDialog, setWithdrawalDialog] = useState(false);
  const [withdrawalAmount, setWithdrawalAmount] = useState('');
  const [selectedBank, setSelectedBank] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [showEscrowDetails, setShowEscrowDetails] = useState<string | null>(null);

  // Calculate statistics
  const walletBalance = wallet?.balance || 0;
  
  const escrowPending = useMemo(() => {
    return escrowTransactions
      .filter(tx => tx.status === 'funded' && tx.payee_id === user?.id)
      .reduce((sum, tx) => sum + tx.amount, 0);
  }, [escrowTransactions, user]);

  const withdrawableBalance = walletBalance - escrowPending;
  
  const totalEarningsAllTime = useMemo(() => {
    return transactions
      .filter(tx => tx.transaction_type === 'credit' && tx.status === 'completed')
      .reduce((sum, tx) => sum + tx.amount, 0);
  }, [transactions]);

  const thisMonthEarnings = useMemo(() => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    return transactions
      .filter(tx => {
        const txDate = new Date(tx.created_at);
        return tx.transaction_type === 'credit' && 
               tx.status === 'completed' &&
               txDate.getMonth() === currentMonth && 
               txDate.getFullYear() === currentYear;
      })
      .reduce((sum, tx) => sum + tx.amount, 0);
  }, [transactions]);

  // Combine wallet and escrow transactions for history
  const allTransactions = useMemo(() => {
    const walletTxs = transactions.map(tx => ({
      ...tx,
      type: 'wallet' as const,
      property_name: 'N/A',
      transaction_id: tx.reference || tx.id,
    }));

    const escrowTxs = escrowTransactions
      .filter(tx => tx.payer_id === user?.id || tx.payee_id === user?.id)
      .map(tx => ({
        ...tx,
        type: 'escrow' as const,
        property_name: 'Property Transaction', // Would be from property relation
        transaction_id: tx.transaction_reference,
        transaction_type: tx.payer_id === user?.id ? 'debit' : 'credit',
        description: `Escrow ${tx.escrow_type.replace('_', ' ')}`,
        created_at: tx.created_at,
      }));

    return [...walletTxs, ...escrowTxs]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 50);
  }, [transactions, escrowTransactions, user]);

  const getTransactionTypeIcon = (type: string, txType: string) => {
    if (type === 'escrow') return <Shield className="w-4 h-4" />;
    return txType === 'credit' ? <ArrowDownLeft className="w-4 h-4 text-green-600" /> : <ArrowUpRight className="w-4 h-4 text-red-600" />;
  };

  const getStatusBadge = (status: string, type: 'wallet' | 'escrow') => {
    if (type === 'escrow') {
      switch (status) {
        case 'pending': return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">Pending</Badge>;
        case 'funded': return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">In Escrow</Badge>;
        case 'released': return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Released</Badge>;
        case 'refunded': return <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">Refunded</Badge>;
        case 'disputed': return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">Disputed</Badge>;
        default: return <Badge variant="outline">{status}</Badge>;
      }
    } else {
      switch (status) {
        case 'completed': return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Completed</Badge>;
        case 'pending': return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">Pending</Badge>;
        case 'failed': return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">Failed</Badge>;
        default: return <Badge variant="outline">{status}</Badge>;
      }
    }
  };

  const handleWithdrawFunds = async () => {
    const amount = parseFloat(withdrawalAmount);
    if (!amount || amount <= 0) {
      toast({
        title: "Error",
        description: "Please enter a valid withdrawal amount",
        variant: "destructive",
      });
      return;
    }

    if (amount > withdrawableBalance) {
      toast({
        title: "Error", 
        description: "Withdrawal amount exceeds available balance",
        variant: "destructive",
      });
      return;
    }

    if (!selectedBank) {
      toast({
        title: "Error",
        description: "Please select a bank account",
        variant: "destructive",
      });
      return;
    }

    try {
      await requestWithdrawal(amount, { bank: selectedBank });
      setWithdrawalDialog(false);
      setWithdrawalAmount('');
      setSelectedBank('');
    } catch (error) {
      // Error is handled in the hook
    }
  };

  const handleExportData = (format: 'pdf' | 'csv') => {
    toast({
      title: "Export Started",
      description: `Preparing ${format.toUpperCase()} export of your payment data...`,
    });
  };

  const activeEscrowTransactions = escrowTransactions.filter(tx => 
    tx.status === 'funded' && tx.payee_id === user?.id
  );

  if (walletLoading || escrowLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading payment data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Payments & Earnings</h1>
          <p className="text-muted-foreground">Manage your wallet, track earnings, and handle withdrawals</p>
        </div>
        
        <div className="flex flex-col gap-2 sm:flex-row">
          <Dialog open={withdrawalDialog} onOpenChange={setWithdrawalDialog}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-primary to-primary/80">
                <ArrowUpRight className="w-4 h-4 mr-2" />
                Withdraw Funds
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Withdraw to Bank Account</DialogTitle>
                <DialogDescription>
                  Available balance: {formatCurrency(withdrawableBalance)}
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="amount">Withdrawal Amount (₦)</Label>
                  <Input
                    id="amount"
                    type="number"
                    value={withdrawalAmount}
                    onChange={(e) => setWithdrawalAmount(e.target.value)}
                    placeholder="Enter amount"
                  />
                </div>
                
                <div>
                  <Label htmlFor="bank">Select Bank Account</Label>
                  <Select value={selectedBank} onValueChange={setSelectedBank}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose bank account" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gtb">GTBank - ...1234</SelectItem>
                      <SelectItem value="access">Access Bank - ...5678</SelectItem>
                      <SelectItem value="first">First Bank - ...9012</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="bg-muted/30 p-4 rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    • OTP verification will be sent to your email
                  • Processing time: 1-3 business days
                  • Transaction fee: ₦25 for withdrawals above ₦5,000
                  </p>
                </div>
                
                <div className="flex gap-2">
                  <Button 
                    onClick={handleWithdrawFunds}
                    className="flex-1"
                    disabled={!withdrawalAmount || !selectedBank}
                  >
                    Confirm Withdrawal
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => setWithdrawalDialog(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
          
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => handleExportData('csv')}>
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleExportData('pdf')}>
              <FileText className="w-4 h-4 mr-2" />
              Export PDF
            </Button>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <ModernStatsCard
          title="Wallet Balance"
          value={formatCurrency(walletBalance)}
          icon={Wallet}
          trend="up"
          description="Available funds"
        />
        
        <ModernStatsCard
          title="Escrow Pending"
          value={formatCurrency(escrowPending)}
          icon={Shield}
          trend="neutral"
          description="Funds in escrow"
        />
        
        <ModernStatsCard
          title="Withdrawable"
          value={formatCurrency(withdrawableBalance)}
          icon={ArrowUpRight}
          trend="up"
          description="Ready to withdraw"
        />
        
        <ModernStatsCard
          title="Monthly Earnings"
          value={formatCurrency(thisMonthEarnings)}
          icon={TrendingUp}
          trend={{ value: 15, isPositive: true }}
          description="This month"
        />
      </div>

      {/* Charts Section */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Monthly Earnings Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Earnings Trend</CardTitle>
            <CardDescription>Your monthly earnings over the past 6 months</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={monthlyEarningsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => [formatCurrency(value as number), 'Amount']} />
                <Area 
                  type="monotone" 
                  dataKey="earnings" 
                  stroke="hsl(var(--primary))" 
                  fill="hsl(var(--primary))" 
                  fillOpacity={0.3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Earnings Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Earnings by Source</CardTitle>
            <CardDescription>Breakdown of your revenue streams</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={earningsBreakdown}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {earningsBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip formatter={(value, name) => [`${value}%`, name]} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="transactions" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="transactions">Transaction History</TabsTrigger>
          <TabsTrigger value="escrow">Escrow Tracking</TabsTrigger>
          <TabsTrigger value="withdrawals">Withdrawals</TabsTrigger>
        </TabsList>

        <TabsContent value="transactions" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Transaction History</CardTitle>
                <CardDescription>All your payment transactions and earnings</CardDescription>
              </div>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-40">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Transactions</SelectItem>
                  <SelectItem value="credit">Earnings</SelectItem>
                  <SelectItem value="debit">Payments</SelectItem>
                  <SelectItem value="escrow">Escrow</SelectItem>
                </SelectContent>
              </Select>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {allTransactions
                  .filter(tx => {
                    if (filterType === 'all') return true;
                    if (filterType === 'escrow') return tx.type === 'escrow';
                    return tx.transaction_type === filterType;
                  })
                  .map((transaction) => (
                    <div key={transaction.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/30 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="p-2 rounded-full bg-muted">
                          {getTransactionTypeIcon(transaction.type, transaction.transaction_type)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-sm">{transaction.description}</p>
                            {transaction.type === 'escrow' && (
                              <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                                ESCROW
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-4 mt-1">
                            <p className="text-xs text-muted-foreground">
                              {format(new Date(transaction.created_at), 'MMM dd, yyyy • HH:mm')}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              ID: {transaction.transaction_id?.slice(-8) || 'N/A'}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="text-right flex flex-col items-end gap-2">
                        <p className={`font-semibold ${
                          transaction.transaction_type === 'credit' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {transaction.transaction_type === 'credit' ? '+' : '-'}{formatCurrency(transaction.amount)}
                        </p>
                        {getStatusBadge(transaction.status, transaction.type)}
                      </div>
                    </div>
                  ))}
                
                {allTransactions.length === 0 && (
                  <div className="text-center py-12">
                    <DollarSign className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-semibold mb-2">No Transactions Yet</h3>
                    <p className="text-muted-foreground">
                      Start closing deals to see your earnings here!
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="escrow" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Active Escrow Transactions
              </CardTitle>
              <CardDescription>
                Funds held securely in escrow awaiting completion
              </CardDescription>
            </CardHeader>
            <CardContent>
              {activeEscrowTransactions.length > 0 ? (
                <div className="space-y-4">
                  {activeEscrowTransactions.map((escrow) => {
                    const daysToRelease = escrow.auto_release_date 
                      ? Math.ceil((new Date(escrow.auto_release_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
                      : null;

                    return (
                      <div key={escrow.id} className="p-4 border rounded-lg bg-blue-50/30 border-blue-200">
                        <div className="flex items-start justify-between">
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-2">
                              <Home className="w-4 h-4 text-blue-600" />
                              <p className="font-medium">Property Transaction</p>
                              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                                {escrow.escrow_type.replace('_', ' ').toUpperCase()}
                              </Badge>
                            </div>
                            
                            <p className="text-sm text-muted-foreground">
                              Payer: {escrow.payer?.raw_user_meta_data?.full_name || 'Client'}
                            </p>
                            
                            <div className="flex items-center gap-4">
                              <p className="text-sm">
                                <span className="text-muted-foreground">Amount:</span>
                                <span className="font-semibold text-blue-700 ml-1">{formatCurrency(escrow.amount)}</span>
                              </p>
                              <p className="text-sm">
                                <span className="text-muted-foreground">Ref:</span>
                                <code className="text-xs bg-white px-1 rounded ml-1">{escrow.transaction_reference}</code>
                              </p>
                            </div>
                            
                            {daysToRelease && daysToRelease > 0 && (
                              <div className="flex items-center gap-2">
                                <Clock className="w-4 h-4 text-amber-600" />
                                <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                                  Auto-releases in {daysToRelease} days
                                </Badge>
                              </div>
                            )}
                          </div>
                          
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => setShowEscrowDetails(escrow.id)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        </div>
                        
                        {escrow.terms_conditions && (
                          <div className="mt-3 pt-3 border-t border-blue-200">
                            <p className="text-xs text-muted-foreground">{escrow.terms_conditions}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Shield className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No Active Escrow</h3>
                  <p className="text-muted-foreground">
                    Escrow transactions will appear here when funds are held for your deals.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="withdrawals" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Withdrawal History</CardTitle>
              <CardDescription>Track your bank withdrawal requests and status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {/* Mock withdrawal data */}
                {[
                  { id: '1', amount: 125000, bank: 'GTBank', status: 'completed', date: '2024-08-20', reference: 'WD-001' },
                  { id: '2', amount: 75000, bank: 'Access Bank', status: 'processing', date: '2024-08-22', reference: 'WD-002' },
                  { id: '3', amount: 200000, bank: 'First Bank', status: 'pending', date: '2024-08-25', reference: 'WD-003' },
                ].map((withdrawal) => (
                  <div key={withdrawal.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="p-2 rounded-full bg-muted">
                        <Building className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">Withdrawal to {withdrawal.bank}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(withdrawal.date), 'MMM dd, yyyy')}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Ref: {withdrawal.reference}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="text-right flex flex-col items-end gap-2">
                      <p className="font-semibold text-red-600">
                        -{formatCurrency(withdrawal.amount)}
                      </p>
                      <Badge variant="outline" className={
                        withdrawal.status === 'completed' ? 'bg-green-50 text-green-700 border-green-200' :
                        withdrawal.status === 'processing' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                        'bg-yellow-50 text-yellow-700 border-yellow-200'
                      }>
                        {withdrawal.status.toUpperCase()}
                      </Badge>
                    </div>
                  </div>
                ))}
                
                <div className="text-center py-8">
                  <CreditCard className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">Withdrawal Tips</h3>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p>• Minimum withdrawal: ₦1,000</p>
                    <p>• Processing time: 1-3 business days</p>
                    <p>• Fee: ₦25 for amounts above ₦5,000</p>
                    <p>• OTP verification required</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}