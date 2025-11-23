import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Minus, AlertCircle, Shield, Info, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { EnhancedWallet, WithdrawalRequest } from '@/hooks/useEnhancedWallet';
import { supabase } from '@/integrations/supabase/client';

interface WithdrawFundsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  wallet: EnhancedWallet | null;
  onWithdraw: (amount: number, bankDetails: WithdrawalRequest['bank_details']) => Promise<boolean>;
  formatCurrency: (amount: number) => string;
  loading?: boolean;
}

export const WithdrawFundsDialog = ({
  open,
  onOpenChange,
  wallet,
  onWithdraw,
  formatCurrency,
  loading = false
}: WithdrawFundsDialogProps) => {
  const [amount, setAmount] = useState('');
  const [bankDetails, setBankDetails] = useState({
    bank_name: '',
    bank_code: '',
    account_number: '',
    account_name: ''
  });
  const [processing, setProcessing] = useState(false);
  const [verifyingAccount, setVerifyingAccount] = useState(false);

  const nigerianBanks = [
    { name: 'Access Bank', code: '044' },
    { name: 'Access Bank (Diamond)', code: '063' },
    { name: 'Carbon', code: '565' },
    { name: 'Citibank Nigeria', code: '023' },
    { name: 'Ecobank Nigeria', code: '050' },
    { name: 'FCMB', code: '214' },
    { name: 'Fidelity Bank', code: '070' },
    { name: 'First Bank of Nigeria', code: '011' },
    { name: 'Globus Bank', code: '00103' },
    { name: 'GoMoney', code: '100022' },
    { name: 'Guaranty Trust Bank', code: '058' },
    { name: 'Heritage Bank', code: '030' },
    { name: 'Jaiz Bank', code: '301' },
    { name: 'Keystone Bank', code: '082' },
    { name: 'Kuda Bank', code: '50211' },
    { name: 'Mint MFB', code: '50304' },
    { name: 'Moniepoint MFB', code: '50515' },
    { name: 'Opay', code: '999992' },
    { name: 'PalmPay', code: '999991' },
    { name: 'Parallex Bank', code: '104' },
    { name: 'Polaris Bank', code: '076' },
    { name: 'Providus Bank', code: '101' },
    { name: 'Rubies MFB', code: '125' },
    { name: 'Sparkle Microfinance Bank', code: '51310' },
    { name: 'Stanbic IBTC Bank', code: '221' },
    { name: 'Standard Chartered Bank', code: '068' },
    { name: 'Sterling Bank', code: '232' },
    { name: 'SunTrust Bank', code: '100' },
    { name: 'Titan Trust Bank', code: '102' },
    { name: 'Union Bank of Nigeria', code: '032' },
    { name: 'United Bank for Africa', code: '033' },
    { name: 'Unity Bank', code: '215' },
    { name: 'VFD Microfinance Bank', code: '566' },
    { name: 'Wema Bank', code: '035' },
    { name: 'Zenith Bank', code: '057' }
  ];

  const calculateFee = (withdrawalAmount: number) => {
    const feePercentage = 0.025; // 2.5%
    const baseFee = 100;
    const maxFee = 200; // Platform fee capped at ₦200
    return Math.min((withdrawalAmount * feePercentage) + baseFee, maxFee);
  };

  // Auto-verify account when bank and account number are entered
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
        toast.success('Account verified successfully');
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

  const handleWithdraw = async () => {
    const withdrawAmount = parseFloat(amount);
    
    if (isNaN(withdrawAmount) || withdrawAmount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (withdrawAmount < 1000) {
      toast.error('Minimum withdrawal amount is ₦1,000');
      return;
    }

    if (!wallet || withdrawAmount > wallet.available_balance) {
      toast.error('Insufficient balance for this withdrawal');
      return;
    }

    if (!bankDetails.bank_name || !bankDetails.account_number || !bankDetails.account_name) {
      toast.error('Please fill in all bank details');
      return;
    }

    if (bankDetails.account_number.length !== 10) {
      toast.error('Please enter a valid 10-digit account number');
      return;
    }

    try {
      setProcessing(true);
      const success = await onWithdraw(withdrawAmount, bankDetails);
      
      if (success) {
        setAmount('');
        setBankDetails({
          bank_name: '',
          bank_code: '',
          account_number: '',
          account_name: ''
        });
        onOpenChange(false);
      }
    } catch (error) {
      toast.error('Failed to submit withdrawal request');
    } finally {
      setProcessing(false);
    }
  };

  const withdrawAmount = parseFloat(amount) || 0;
  const processingFee = withdrawAmount > 0 ? calculateFee(withdrawAmount) : 0;
  const netAmount = withdrawAmount - processingFee;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="p-2 bg-orange-100 rounded-full">
              <Minus className="w-5 h-5 text-orange-600" />
            </div>
            Withdraw Funds
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Available Balance */}
          <div className="p-4 bg-muted/30 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Available Balance</span>
              <span className="text-lg font-semibold text-primary">
                {wallet ? formatCurrency(wallet.available_balance) : '₦0.00'}
              </span>
            </div>
          </div>

          {/* Amount Input */}
          <div className="space-y-3">
            <Label htmlFor="withdraw-amount">Withdrawal Amount (₦)</Label>
            <Input
              id="withdraw-amount"
              type="number"
              placeholder="Enter amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="1000"
              max={wallet?.available_balance || 0}
              disabled={processing || verifyingAccount}
              className="text-lg"
            />
            
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <AlertCircle className="w-3 h-3" />
              <span>
                Min: ₦1,000 • Max: {wallet ? formatCurrency(wallet.available_balance) : '₦0.00'}
              </span>
            </div>
          </div>

          {/* Bank Details */}
          <div className="space-y-4">
            <h3 className="font-medium">Bank Details</h3>
            
            <div className="space-y-3">
              <div>
                <Label htmlFor="bank">Select Bank</Label>
                <Select 
                  value={bankDetails.bank_name} 
                  onValueChange={(value) => {
                    const bank = nigerianBanks.find(b => b.name === value);
                    setBankDetails(prev => ({ 
                      ...prev, 
                      bank_name: value,
                      bank_code: bank?.code || '',
                      account_name: '' // Reset account name when bank changes
                    }));
                  }}
                  disabled={processing || verifyingAccount}
                >
                  <SelectTrigger className="bg-background">
                    <SelectValue placeholder="Select your bank" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px] bg-background border border-border z-50">
                    {nigerianBanks.map((bank) => (
                      <SelectItem key={bank.code} value={bank.name} className="bg-background hover:bg-accent">
                        {bank.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
                    disabled={processing || verifyingAccount}
                  />
                  {verifyingAccount && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      <Loader2 className="w-4 h-4 animate-spin text-primary" />
                    </div>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="account-name">Account Name</Label>
                <Input
                  id="account-name"
                  type="text"
                  placeholder={verifyingAccount ? "Verifying..." : "Account name will auto-populate"}
                  value={bankDetails.account_name}
                  onChange={(e) => setBankDetails(prev => ({ 
                    ...prev, 
                    account_name: e.target.value.toUpperCase() 
                  }))}
                  disabled={processing || verifyingAccount}
                  className={bankDetails.account_name ? "font-medium text-green-700" : ""}
                />
                {bankDetails.account_name && (
                  <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                    <Shield className="w-3 h-3" />
                    Account verified
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Fee Breakdown */}
          {withdrawAmount > 0 && (
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h4 className="font-medium text-blue-900 mb-3">Transaction Summary</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-blue-700">Withdrawal Amount:</span>
                  <span className="font-medium">{formatCurrency(withdrawAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-700">Processing Fee (2.5% + ₦100, max ₦200):</span>
                  <span className="font-medium">-{formatCurrency(processingFee)}</span>
                </div>
                <div className="border-t border-blue-200 pt-2 flex justify-between font-semibold">
                  <span className="text-blue-900">Net Amount:</span>
                  <span className="text-green-600">{formatCurrency(netAmount)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Security Notice */}
          <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg border border-green-200">
            <Shield className="w-5 h-5 text-green-600 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-green-800 mb-1">Instant Automated Withdrawal</p>
              <p className="text-green-700">
                Your withdrawal will be processed automatically in 2-5 minutes during banking hours.
              </p>
            </div>
          </div>

          {/* Processing Info */}
          <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <Info className="w-5 h-5 text-blue-600 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-blue-800 mb-1">Fast Processing Time</p>
              <p className="text-blue-700">
                Withdrawals are processed instantly and funds typically arrive in 2-5 minutes during banking hours.
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              onClick={handleWithdraw}
              disabled={!amount || !bankDetails.bank_name || !bankDetails.account_number || !bankDetails.account_name || processing || verifyingAccount}
              className="flex-1"
            >
              {processing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                  Processing...
                </>
              ) : (
                <>
                  <Minus className="w-4 h-4 mr-2" />
                  Request Withdrawal
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={processing || verifyingAccount}
            >
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};