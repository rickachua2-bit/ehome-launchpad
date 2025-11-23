import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
  Banknote,
  CheckCircle2,
  Printer,
  Shield,
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { Logo } from '@/components/Logo';
import { BankSelector } from '@/components/wallet/BankSelector';
import { WithdrawalOTPDialog } from '@/components/wallet/WithdrawalOTPDialog';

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
  const [showOTPDialog, setShowOTPDialog] = useState(false);
  const [pendingWithdrawal, setPendingWithdrawal] = useState<{
    id: string;
    transferCode: string;
    amount: number;
    bankDetails?: {
      bank_name: string;
      account_number: string;
    };
  } | null>(null);
  const [selectedTransaction, setSelectedTransaction] = useState<any>(null);
  const [fundAmount, setFundAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawing, setWithdrawing] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [verifyingAccount, setVerifyingAccount] = useState(false);
  const [bankDetails, setBankDetails] = useState({
    bank_name: '',
    account_number: '',
    account_name: '',
    bank_code: ''
  });


  const handleRefreshBalance = async () => {
    setRefreshing(true);
    await refreshWallet();
    toast.success('Wallet balance refreshed successfully');
    setRefreshing(false);
  };

  // Auto-verify bank account
  const verifyBankAccount = async (accountNumber: string, bankCode: string) => {
    if (accountNumber.length !== 10 || !bankCode) {
      return;
    }

    setVerifyingAccount(true);
    try {
      const { data, error } = await supabase.functions.invoke('resolve-bank-account', {
        body: {
          account_number: accountNumber,
          bank_code: bankCode
        }
      });

      if (error) throw error;

      if (data?.success && data?.data?.account_name) {
        setBankDetails(prev => ({
          ...prev,
          account_name: data.data.account_name
        }));
        toast.success('✓ Account verified successfully');
      } else {
        toast.error(data?.error || 'Could not verify account. Please check details.');
        setBankDetails(prev => ({ ...prev, account_name: '' }));
      }
    } catch (error: any) {
      console.error('Account verification error:', error);
      toast.error('Failed to verify account. Please enter account name manually.');
      setBankDetails(prev => ({ ...prev, account_name: '' }));
    } finally {
      setVerifyingAccount(false);
    }
  };

  // Trigger verification when both bank and account number are ready
  useEffect(() => {
    if (bankDetails.bank_code && bankDetails.account_number.length === 10) {
      verifyBankAccount(bankDetails.account_number, bankDetails.bank_code);
    }
  }, [bankDetails.bank_code, bankDetails.account_number]);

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

    if (amount < 200) {
      toast.error('Minimum withdrawal amount is ₦200 (to cover processing fees)');
      return;
    }

    if (!wallet || amount > wallet.available_balance) {
      toast.error('Insufficient balance for this withdrawal');
      return;
    }

    if (!bankDetails.bank_name || !bankDetails.account_number || !bankDetails.account_name) {
      toast.error('Please fill in all bank details');
      return;
    }

    try {
      setWithdrawing(true);
      toast.loading('Requesting verification code...', { id: 'withdrawal-loading' });

      const result = await requestWithdrawal(amount, bankDetails);
      
      toast.dismiss('withdrawal-loading');
      
      if (result) {
        // Show OTP dialog
        if (result.requires_otp && result.otp_id) {
          setPendingWithdrawal({
            id: result.otp_id,
            transferCode: '',
            amount: result.amount || amount,
            bankDetails: {
              bank_name: bankDetails.bank_name,
              account_number: bankDetails.account_number
            }
          });
          setShowWithdrawDialog(false);
          setShowOTPDialog(true);
          
          // Don't clear bank details yet - we need them for the OTP dialog
        } else {
          toast.success('Withdrawal completed!');
          setShowWithdrawDialog(false);
          
          // Clear form
          setWithdrawAmount('');
          setBankDetails({
            bank_name: '',
            account_number: '',
            account_name: '',
            bank_code: ''
          });
        }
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
                {wallet ? formatCurrency(wallet.available_balance) : '₦0.00'}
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
                  if (wallet && wallet.available_balance >= 200) {
                    setShowWithdrawDialog(true);
                  }
                }}
                disabled={!wallet || wallet.available_balance < 200 || loading}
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
                  {wallet && wallet.available_balance < 200 && (
                    <span className="ml-2 text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-full border border-amber-200 animate-pulse">
                      Min ₦200
                    </span>
                  )}
                  {wallet && wallet.available_balance >= 200 && (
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
                  min="200"
                  max={wallet?.available_balance || 0}
                  disabled={withdrawing}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Minimum: ₦200 • Available: {wallet ? formatCurrency(wallet.available_balance) : '₦0.00'}
                </p>
              </div>

              <div>
                <Label htmlFor="bank">Bank</Label>
                <BankSelector
                  value={bankDetails.bank_name}
                  onValueChange={(name, code) => {
                    setBankDetails(prev => ({
                      ...prev,
                      bank_name: name,
                      bank_code: code
                    }));
                  }}
                  disabled={withdrawing}
                />
              </div>

              <div>
                <Label htmlFor="account-number">Account Number</Label>
                <div className="relative">
                  <Input
                    id="account-number"
                    type="text"
                    placeholder="Enter 10-digit account number"
                    value={bankDetails.account_number}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                      setBankDetails(prev => ({ 
                        ...prev, 
                        account_number: value,
                        account_name: '' // Reset account name when number changes
                      }));
                    }}
                    maxLength={10}
                    disabled={withdrawing || verifyingAccount}
                  />
                  {verifyingAccount && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      <RefreshCw className="w-4 h-4 animate-spin text-primary" />
                    </div>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Account name will be verified automatically
                </p>
              </div>

              <div>
                <Label htmlFor="account-name">Account Name</Label>
                <Input
                  id="account-name"
                  type="text"
                  placeholder={verifyingAccount ? "Verifying account..." : "Account name will auto-populate"}
                  value={bankDetails.account_name}
                  onChange={(e) => setBankDetails(prev => ({ 
                    ...prev, 
                    account_name: e.target.value.toUpperCase() 
                  }))}
                  disabled={withdrawing || verifyingAccount}
                  className={bankDetails.account_name ? "font-medium text-green-700 dark:text-green-400" : ""}
                />
                {bankDetails.account_name && !verifyingAccount && (
                  <p className="text-xs text-green-600 dark:text-green-400 mt-1 flex items-center gap-1">
                    <Shield className="w-3 h-3" />
                    Account verified successfully
                  </p>
                )}
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex items-start gap-2">
                <Shield className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-green-800">
                  <strong>Instant Automated Withdrawal:</strong> Your withdrawal will be processed automatically in 2-5 minutes during banking hours.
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
          <DialogContent className="max-w-3xl print:max-w-full print:shadow-none">
            <DialogHeader className="print:hidden">
              <DialogTitle>Transaction Receipt</DialogTitle>
            </DialogHeader>
            
            {selectedTransaction && (
              <div className="space-y-6 print:space-y-4">
                {/* Header - Logo & Company Info */}
                <div className="flex items-start justify-between pb-6 border-b-2 border-primary/20 print:border-primary">
                  <div>
                    <Logo size="lg" showText={true} className="mb-2" />
                    <div className="text-sm text-muted-foreground space-y-0.5">
                      <p className="font-medium">eHomes Nigeria Limited</p>
                      <p>www.ehomesng.com</p>
                      <p>support@ehomesng.com</p>
                      <p>+234 (0) 800 000 0000</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <h2 className="text-2xl font-bold text-primary mb-2">TRANSACTION RECEIPT</h2>
                    <div className="text-sm space-y-1">
                      <p className="text-muted-foreground">Receipt Date</p>
                      <p className="font-medium">{format(new Date(), 'MMMM dd, yyyy')}</p>
                      <p className="font-medium">{format(new Date(), 'hh:mm a')}</p>
                    </div>
                  </div>
                </div>

                {/* Transaction Amount - Prominent Display */}
                <div className="bg-gradient-to-br from-primary/5 via-primary/10 to-primary/5 rounded-lg p-8 border-2 border-primary/20 print:border-primary/40">
                  <div className="text-center">
                    <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-2">
                      {selectedTransaction.transaction_type === 'credit' ? 'Amount Received' : 'Amount Paid'}
                    </p>
                    <div className="flex items-center justify-center gap-2 mb-3">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                        selectedTransaction.transaction_type === 'credit' 
                          ? 'bg-success/10 text-success' 
                          : 'bg-destructive/10 text-destructive'
                      }`}>
                        {selectedTransaction.transaction_type === 'credit' ? (
                          <ArrowDownLeft className="w-6 h-6" />
                        ) : (
                          <ArrowUpRight className="w-6 h-6" />
                        )}
                      </div>
                      <h3 className="text-4xl font-bold text-foreground">
                        {selectedTransaction.transaction_type === 'credit' ? '+' : '-'}
                        {formatCurrency(Math.abs(selectedTransaction.amount))}
                      </h3>
                    </div>
                    <div className="inline-flex items-center gap-2 bg-background px-4 py-2 rounded-full border">
                      <CheckCircle2 className="w-4 h-4 text-success" />
                      <span className="font-medium capitalize text-sm">{selectedTransaction.status}</span>
                    </div>
                  </div>
                </div>

                {/* Transaction Details Grid */}
                <div className="space-y-4">
                  <h4 className="font-semibold text-lg border-b pb-2">Transaction Details</h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-muted/30 p-6 rounded-lg">
                    <div className="space-y-4">
                      <div>
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Transaction Reference</p>
                        <p className="font-mono text-sm font-semibold">{selectedTransaction.reference}</p>
                      </div>
                      
                      <div>
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Transaction ID</p>
                        <p className="font-mono text-xs">{selectedTransaction.id}</p>
                      </div>
                      
                      <div>
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Transaction Type</p>
                        <p className="font-medium capitalize">{selectedTransaction.transaction_type}</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Transaction Date</p>
                        <p className="font-medium">{format(new Date(selectedTransaction.created_at), 'MMMM dd, yyyy')}</p>
                        <p className="text-sm text-muted-foreground">{format(new Date(selectedTransaction.created_at), 'hh:mm:ss a')}</p>
                      </div>
                      
                      <div>
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Payment Method</p>
                        <p className="font-medium capitalize">{selectedTransaction.payment_method || 'Wallet'}</p>
                      </div>
                      
                      <div>
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Status</p>
                        <span className="inline-flex px-3 py-1 rounded-full text-xs font-semibold bg-success/10 text-success">
                          {selectedTransaction.status.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  <div className="bg-muted/30 p-4 rounded-lg">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Description</p>
                    <p className="font-medium">{selectedTransaction.description}</p>
                  </div>

                  {/* Additional Metadata */}
                  {selectedTransaction.metadata && (
                    <div className="bg-accent/5 p-4 rounded-lg border">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Processing Information</p>
                      <div className="space-y-1 text-sm">
                        {selectedTransaction.metadata.auto_created && (
                          <p className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                            Auto-captured via secure webhook
                          </p>
                        )}
                        {selectedTransaction.metadata.manual_sync && (
                          <p className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                            Manually synchronized by administrator
                          </p>
                        )}
                        {selectedTransaction.metadata.paystack_response?.channel && (
                          <p className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                            Payment Channel: {selectedTransaction.metadata.paystack_response.channel}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer - Legal & Support */}
                <div className="border-t-2 border-primary/20 pt-6 print:border-primary">
                  <div className="bg-muted/20 p-6 rounded-lg space-y-3 text-sm">
                    <p className="font-semibold">Important Information:</p>
                    <ul className="space-y-2 text-muted-foreground">
                      <li className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5"></span>
                        This is an electronically generated receipt and does not require a signature.
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5"></span>
                        Please keep this receipt for your records.
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5"></span>
                        For inquiries or disputes, contact our support team within 30 days.
                      </li>
                    </ul>
                  </div>

                  <div className="mt-6 text-center text-xs text-muted-foreground space-y-1">
                    <p className="font-semibold text-foreground">Thank you for trusting eHomes Nigeria</p>
                    <p>© {new Date().getFullYear()} eHomes Nigeria Limited. All rights reserved.</p>
                    <p className="font-medium">www.ehomesng.com | support@ehomesng.com | +234 (0) 800 000 0000</p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 print:hidden pt-4">
                  <Button onClick={handlePrintTransaction} className="flex-1" size="lg">
                    <Printer className="w-4 h-4 mr-2" />
                    Print Receipt
                  </Button>
                  <Button variant="outline" size="lg" onClick={() => setShowTransactionDetail(false)}>
                    Close
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Withdrawal OTP Dialog */}
        {pendingWithdrawal && (
          <WithdrawalOTPDialog
            open={showOTPDialog}
            onOpenChange={(open) => {
              setShowOTPDialog(open);
              if (!open) {
                // Clear form when dialog closes
                setWithdrawAmount('');
                setBankDetails({
                  bank_name: '',
                  account_number: '',
                  account_name: '',
                  bank_code: ''
                });
                setPendingWithdrawal(null);
              }
            }}
            otpId={pendingWithdrawal.id}
            amount={pendingWithdrawal.amount}
            bankDetails={pendingWithdrawal.bankDetails || {
              bank_name: '',
              account_number: ''
            }}
            onSuccess={() => {
              // Clear form
              setWithdrawAmount('');
              setBankDetails({
                bank_name: '',
                account_number: '',
                account_name: '',
                bank_code: ''
              });
              setPendingWithdrawal(null);
              refreshWallet();
            }}
          />
        )}
      </div>
    </div>
  );
};