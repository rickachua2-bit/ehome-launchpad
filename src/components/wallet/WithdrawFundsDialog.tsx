import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Minus, AlertCircle, Shield, Info } from 'lucide-react';
import { toast } from 'sonner';
import { EnhancedWallet, WithdrawalRequest } from '@/hooks/useEnhancedWallet';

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
    { name: 'Keystone Bank', code: '082' },
    { name: 'Polaris Bank', code: '076' },
    { name: 'Wema Bank', code: '035' },
    { name: 'Sterling Bank', code: '232' },
    { name: 'FCMB', code: '214' },
    { name: 'Heritage Bank', code: '030' }
  ];

  const calculateFee = (withdrawalAmount: number) => {
    const feePercentage = 0.025; // 2.5%
    const baseFee = 100;
    const maxFee = 200; // Platform fee capped at ₦200
    return Math.min((withdrawalAmount * feePercentage) + baseFee, maxFee);
  };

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

    if (bankDetails.account_number.length < 10) {
      toast.error('Please enter a valid account number');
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
              disabled={processing}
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
                      bank_code: bank?.code || ''
                    }));
                  }}
                >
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
                  type="text"
                  placeholder="Enter account number"
                  value={bankDetails.account_number}
                  onChange={(e) => setBankDetails(prev => ({ 
                    ...prev, 
                    account_number: e.target.value 
                  }))}
                  maxLength={10}
                  disabled={processing}
                />
              </div>

              <div>
                <Label htmlFor="account-name">Account Name</Label>
                <Input
                  id="account-name"
                  type="text"
                  placeholder="Enter account name"
                  value={bankDetails.account_name}
                  onChange={(e) => setBankDetails(prev => ({ 
                    ...prev, 
                    account_name: e.target.value.toUpperCase() 
                  }))}
                  disabled={processing}
                />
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
                Your withdrawal will be processed automatically via Paystack Transfer API.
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
              disabled={!amount || !bankDetails.bank_name || !bankDetails.account_number || !bankDetails.account_name || processing}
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
              disabled={processing}
            >
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};