import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useNigerianWallet } from '@/hooks/useNigerianWallet';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { supabase } from '@/integrations/supabase/client';
import { 
  Wallet, 
  Plus, 
  Minus, 
  RefreshCw, 
  ArrowUpRight, 
  ArrowDownLeft,
  Download,
  CreditCard,
  Building2,
  Smartphone,
  Banknote
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

export const NigerianWalletDashboard = () => {
  const { user } = useCustomAuth();
  const {
    wallet,
    transactions,
    withdrawalRequests,
    loading,
    fundWallet,
    requestWithdrawal,
    formatCurrency,
    refreshWallet
  } = useNigerianWallet();

  // Check for payment callback on mount
  useEffect(() => {
    const verifyPayment = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const reference = urlParams.get('reference') || urlParams.get('trxref');
      
      if (reference) {
        console.log('Payment reference detected:', reference);
        toast.loading('Verifying payment...');
        
        try {
          const { data, error } = await supabase.functions.invoke('paystack-verify-payment', {
            body: { reference }
          });

          if (error) throw error;

          if (data?.success) {
            toast.success(`Payment successful! ₦${data.amount} added to your wallet`);
            await refreshWallet();
          } else {
            toast.error(data?.error || 'Payment verification failed');
          }
        } catch (error: any) {
          console.error('Payment verification error:', error);
          toast.error('Failed to verify payment');
        }

        // Clean up URL
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    };

    if (user) {
      verifyPayment();
    }
  }, [user, refreshWallet]);

  const [showFundDialog, setShowFundDialog] = useState(false);
  const [showWithdrawDialog, setShowWithdrawDialog] = useState(false);
  const [showTransactionDetail, setShowTransactionDetail] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<any>(null);
  const [fundAmount, setFundAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawing, setWithdrawing] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [bankDetails, setBankDetails] = useState({
    bank_name: '',
    account_number: '',
    account_name: '',
    bank_code: ''
  });

  const nigerianBanks = [
    { name: 'Access Bank', code: '044' },
    { name: 'Guaranty Trust Bank', code: '058' },
    { name: 'United Bank for Africa', code: '033' },
    { name: 'Zenith Bank', code: '057' },
    { name: 'First Bank of Nigeria', code: '011' },
    { name: 'Fidelity Bank', code: '070' },
    { name: 'Stanbic IBTC Bank', code: '221' },
    { name: 'Union Bank of Nigeria', code: '032' },
    { name: 'Ecobank Nigeria', code: '050' },
    { name: 'Keystone Bank', code: '082' }
  ];

  const handleRefreshBalance = async () => {
    setRefreshing(true);
    await refreshWallet();
    toast.success('Wallet balance refreshed successfully');
    setRefreshing(false);
  };

  const handleExportTransactions = () => {
    if (transactions.length === 0) {
      toast.error('No transactions to export');
      return;
    }

    const headers = ['Date', 'Reference', 'Description', 'Type', 'Amount', 'Status'];
    const csvRows = [
      headers.join(','),
      ...transactions.map(txn => [
        format(new Date(txn.created_at), 'yyyy-MM-dd HH:mm:ss'),
        txn.reference,
        `"${txn.description}"`,
        txn.transaction_type,
        Math.abs(txn.amount),
        txn.status
      ].join(','))
    ];

    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wallet-transactions-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast.success('Transaction history exported successfully');
  };

  const handlePrintTransaction = () => {
    window.print();
  };

  const handleFundWallet = async () => {
    const amount = parseFloat(fundAmount);
    
    if (isNaN(amount) || amount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (amount < 100) {
      toast.error('Minimum funding amount is ₦100');
      return;
    }

    await fundWallet(amount, 'paystack');
    setShowFundDialog(false);
    setFundAmount('');
  };

  const handleWithdrawal = async () => {
    const amount = parseFloat(withdrawAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (amount < 1000) {
      toast.error('Minimum withdrawal amount is ₦1,000');
      return;
    }

    if (!wallet || amount > wallet.balance) {
      toast.error('Insufficient balance for this withdrawal');
      return;
    }

    if (!bankDetails.bank_name || !bankDetails.account_number || !bankDetails.account_name) {
      toast.error('Please fill in all bank details');
      return;
    }

    try {
      setWithdrawing(true);
      toast.loading('Processing withdrawal request...', { id: 'withdrawal-loading' });

      const success = await requestWithdrawal(amount, bankDetails);
      
      toast.dismiss('withdrawal-loading');
      
      if (success) {
        toast.success('Withdrawal request submitted successfully!');
        setShowWithdrawDialog(false);
        setWithdrawAmount('');
        setBankDetails({
          bank_name: '',
          account_number: '',
          account_name: '',
          bank_code: ''
        });
      } else {
        toast.error('Failed to submit withdrawal request. Please try again.');
      }
    } catch (error: any) {
      console.error('Withdrawal error:', error);
      toast.dismiss('withdrawal-loading');
      toast.error(error.message || 'An error occurred during withdrawal request');
    } finally {
      setWithdrawing(false);
    }
  };

  const getTransactionIcon = (type: string) => {
    return type === 'credit' ? (
      <ArrowDownLeft className="w-4 h-4 text-success" />
    ) : (
      <ArrowUpRight className="w-4 h-4 text-destructive" />
    );
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      completed: 'default',
      pending: 'secondary',
      failed: 'destructive',
      approved: 'default',
      rejected: 'destructive',
      processed: 'default'
    };
    return <Badge variant={variants[status] || 'outline'}>{status}</Badge>;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <RefreshCw className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <Wallet className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">Login Required</h3>
            <p className="text-muted-foreground">Please login to access your wallet</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Wallet Overview */}
        <Card className="card-elevated bg-gradient-to-br from-primary/10 via-background to-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-primary/10 rounded-full">
                  <Wallet className="w-5 h-5 text-primary" />
                </div>
                eHomes Wallet
              </div>
              <Button variant="ghost" size="sm" onClick={handleRefreshBalance} disabled={refreshing}>
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center">
              <div className="text-4xl font-bold text-foreground mb-2">
                {wallet ? formatCurrency(wallet.balance) : '₦0.00'}
              </div>
              <p className="text-muted-foreground">Available Balance</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button 
                className="flex-1 h-12" 
                onClick={() => setShowFundDialog(true)}
              >
                <Plus className="w-4 h-4 mr-2" />
                Fund Wallet
              </Button>
              <Button 
                variant="outline" 
                className="flex-1 h-12 relative overflow-hidden border-2 border-primary/20 bg-gradient-to-br from-background to-primary/5 hover:from-primary/5 hover:to-primary/10 hover:border-primary/40 disabled:opacity-50 disabled:cursor-not-allowed group shadow-sm hover:shadow-md transition-all duration-300 active:scale-[0.98]"
                onClick={() => {
                  if (wallet && wallet.balance >= 1000) {
                    setShowWithdrawDialog(true);
                  }
                }}
                disabled={!wallet || wallet.balance < 1000 || loading}
              >
                <div className="flex items-center justify-center w-full relative z-10">
                  {loading ? (
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin text-muted-foreground" />
                  ) : (
                    <Minus className="w-4 h-4 mr-2 text-muted-foreground group-hover:text-primary transition-colors duration-300 group-disabled:text-muted-foreground/50" />
                  )}
                  <span className="font-semibold text-foreground group-hover:text-primary transition-colors duration-300 group-disabled:text-muted-foreground/70">
                    Withdraw
                  </span>
                  {wallet && wallet.balance < 1000 && (
                    <span className="ml-2 text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-full border border-amber-200 animate-pulse">
                      Min ₦1,000
                    </span>
                  )}
                  {wallet && wallet.balance >= 1000 && (
                    <span className="ml-2 text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full border border-green-200">
                      Available
                    </span>
                  )}
                </div>
                
                {/* Hover effect overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/5 to-primary/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-out"></div>
              </Button>
            </div>

            {/* Payment Methods */}
            <div className="border-t pt-4">
              <p className="text-sm text-muted-foreground mb-3">Supported Payment Methods</p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="flex items-center gap-1">
                  <CreditCard className="w-3 h-3" />
                  Cards
                </Badge>
                <Badge variant="outline" className="flex items-center gap-1">
                  <Building2 className="w-3 h-3" />
                  Bank Transfer
                </Badge>
                <Badge variant="outline" className="flex items-center gap-1">
                  <Smartphone className="w-3 h-3" />
                  USSD
                </Badge>
                <Badge variant="outline" className="flex items-center gap-1">
                  <Banknote className="w-3 h-3" />
                  QR Code
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Transactions and Withdrawals */}
        <Tabs defaultValue="transactions" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="transactions">Transaction History</TabsTrigger>
            <TabsTrigger value="withdrawals">Withdrawal Requests</TabsTrigger>
          </TabsList>

          <TabsContent value="transactions">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Transaction History
                  <Button variant="outline" size="sm" onClick={handleExportTransactions}>
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {transactions.length > 0 ? (
                  <div className="space-y-4">
                    {transactions.map((transaction) => (
                      <div 
                        key={transaction.id} 
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/5 cursor-pointer transition-colors"
                        onClick={() => {
                          setSelectedTransaction(transaction);
                          setShowTransactionDetail(true);
                        }}
                      >
                        <div className="flex items-center gap-3">
                          {getTransactionIcon(transaction.transaction_type)}
                          <div>
                            <p className="font-medium">{transaction.description}</p>
                            <p className="text-sm text-muted-foreground">
                              {format(new Date(transaction.created_at), 'MMM dd, yyyy HH:mm')}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Ref: {transaction.reference}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={`font-medium ${
                            transaction.transaction_type === 'credit' ? 'text-success' : 'text-destructive'
                          }`}>
                            {transaction.transaction_type === 'credit' ? '+' : ''}
                            {formatCurrency(Math.abs(transaction.amount))}
                          </p>
                          {getStatusBadge(transaction.status)}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Wallet className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">No transactions yet</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="withdrawals">
            <Card>
              <CardHeader>
                <CardTitle>Withdrawal Requests</CardTitle>
              </CardHeader>
              <CardContent>
                {withdrawalRequests.length > 0 ? (
                  <div className="space-y-4">
                    {withdrawalRequests.map((request) => (
                      <div key={request.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <p className="font-medium">{formatCurrency(request.amount)}</p>
                          <p className="text-sm text-muted-foreground">
                            To: {request.bank_details.account_name}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {request.bank_details.bank_name} - {request.bank_details.account_number}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(request.created_at), 'MMM dd, yyyy HH:mm')}
                          </p>
                        </div>
                        <div className="text-right">
                          {getStatusBadge(request.status)}
                          {request.admin_notes && (
                            <p className="text-xs text-muted-foreground mt-1">
                              Note: {request.admin_notes}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Minus className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">No withdrawal requests</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Fund Wallet Dialog */}
        <Dialog open={showFundDialog} onOpenChange={setShowFundDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Fund Your Wallet</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="amount">Amount (₦)</Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="Enter amount"
                  value={fundAmount}
                  onChange={(e) => setFundAmount(e.target.value)}
                  min="100"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Minimum amount: ₦100
                </p>
              </div>
              <div className="flex gap-2">
                <Button onClick={handleFundWallet} className="flex-1">
                  <CreditCard className="w-4 h-4 mr-2" />
                  Pay with Paystack
                </Button>
                <Button variant="outline" onClick={() => setShowFundDialog(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Withdraw Dialog */}
        <Dialog open={showWithdrawDialog} onOpenChange={setShowWithdrawDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Withdraw Funds</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="withdraw-amount">Amount (₦)</Label>
                <Input
                  id="withdraw-amount"
                  type="number"
                  placeholder="Enter amount"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  min="1000"
                  max={wallet?.balance || 0}
                  disabled={withdrawing}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Minimum: ₦1,000 • Available: {wallet ? formatCurrency(wallet.balance) : '₦0.00'}
                </p>
              </div>

              <div>
                <Label htmlFor="bank">Bank</Label>
                <Select value={bankDetails.bank_name} onValueChange={(value) => {
                  const bank = nigerianBanks.find(b => b.name === value);
                  setBankDetails(prev => ({ 
                    ...prev, 
                    bank_name: value,
                    bank_code: bank?.code || ''
                  }));
                }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select your bank" />
                  </SelectTrigger>
                  <SelectContent>
                    {nigerianBanks.map((bank) => (
                      <SelectItem key={bank.code} value={bank.name}>
                        {bank.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="account-number">Account Number</Label>
                <Input
                  id="account-number"
                  placeholder="1234567890"
                  value={bankDetails.account_number}
                  onChange={(e) => setBankDetails(prev => ({ ...prev, account_number: e.target.value }))}
                />
              </div>

              <div>
                <Label htmlFor="account-name">Account Name</Label>
                <Input
                  id="account-name"
                  placeholder="John Doe"
                  value={bankDetails.account_name}
                  onChange={(e) => setBankDetails(prev => ({ ...prev, account_name: e.target.value }))}
                />
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <p className="text-sm text-yellow-800">
                  <strong>Note:</strong> Withdrawal requests require admin approval and may take 1-3 business days to process.
                </p>
              </div>

              <div className="flex gap-2">
                <Button 
                  onClick={handleWithdrawal} 
                  disabled={withdrawing || !wallet}
                  className="flex-1 min-w-32 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground shadow-lg transition-all duration-300 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {withdrawing ? (
                    <div className="flex items-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Processing...
                    </div>
                  ) : (
                    'Request Withdrawal'
                  )}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowWithdrawDialog(false)}
                  disabled={withdrawing}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Transaction Detail Dialog */}
        <Dialog open={showTransactionDetail} onOpenChange={setShowTransactionDetail}>
          <DialogContent className="max-w-2xl print:max-w-full">
            <DialogHeader className="print:hidden">
              <DialogTitle>Transaction Details</DialogTitle>
            </DialogHeader>
            
            {selectedTransaction && (
              <div className="space-y-6">
                {/* Print Header - Only visible when printing */}
                <div className="hidden print:block text-center mb-8">
                  <h1 className="text-2xl font-bold">eHomes Nigeria</h1>
                  <p className="text-sm text-muted-foreground">Wallet Transaction Receipt</p>
                  <div className="border-b-2 border-primary mt-4"></div>
                </div>

                {/* Transaction Summary */}
                <div className="bg-accent/10 rounded-lg p-6 border">
                  <div className="text-center mb-4">
                    <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-3 ${
                      selectedTransaction.transaction_type === 'credit' 
                        ? 'bg-success/10 text-success' 
                        : 'bg-destructive/10 text-destructive'
                    }`}>
                      {selectedTransaction.transaction_type === 'credit' ? (
                        <ArrowDownLeft className="w-8 h-8" />
                      ) : (
                        <ArrowUpRight className="w-8 h-8" />
                      )}
                    </div>
                    <h3 className="text-2xl font-bold">
                      {selectedTransaction.transaction_type === 'credit' ? '+' : '-'}
                      {formatCurrency(Math.abs(selectedTransaction.amount))}
                    </h3>
                    <div className="mt-2">
                      {getStatusBadge(selectedTransaction.status)}
                    </div>
                  </div>
                </div>

                {/* Transaction Details */}
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Transaction Type</p>
                      <p className="font-medium capitalize">{selectedTransaction.transaction_type}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Status</p>
                      <p className="font-medium capitalize">{selectedTransaction.status}</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground">Description</p>
                    <p className="font-medium">{selectedTransaction.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Reference Number</p>
                      <p className="font-mono text-sm">{selectedTransaction.reference}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Transaction ID</p>
                      <p className="font-mono text-sm">{selectedTransaction.id.slice(0, 8)}...</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Date & Time</p>
                      <p className="font-medium">
                        {format(new Date(selectedTransaction.created_at), 'PPpp')}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Payment Method</p>
                      <p className="font-medium capitalize">
                        {selectedTransaction.payment_method || 'N/A'}
                      </p>
                    </div>
                  </div>

                  {selectedTransaction.metadata && (
                    <div>
                      <p className="text-sm text-muted-foreground">Additional Information</p>
                      <div className="bg-muted p-3 rounded text-xs font-mono">
                        {selectedTransaction.metadata.auto_created && (
                          <p>• Auto-captured via webhook</p>
                        )}
                        {selectedTransaction.metadata.manual_sync && (
                          <p>• Manually synchronized by admin</p>
                        )}
                        {selectedTransaction.metadata.paystack_response?.channel && (
                          <p>• Payment Channel: {selectedTransaction.metadata.paystack_response.channel}</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer Info */}
                <div className="border-t pt-4 text-xs text-muted-foreground">
                  <p>This is an electronic receipt for your wallet transaction.</p>
                  <p>For inquiries, contact support@ehomesng.com</p>
                  <p className="mt-2">eHomes Nigeria • www.ehomesng.com</p>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 print:hidden">
                  <Button onClick={handlePrintTransaction} className="flex-1">
                    <Download className="w-4 h-4 mr-2" />
                    Print Receipt
                  </Button>
                  <Button variant="outline" onClick={() => setShowTransactionDetail(false)}>
                    Close
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};