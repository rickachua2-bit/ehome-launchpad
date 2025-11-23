import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Minus, AlertCircle, Shield, Info, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { EnhancedWallet, WithdrawalRequest } from '@/hooks/useEnhancedWallet';
import { supabase } from '@/integrations/supabase/client';
import { BankSelector } from './BankSelector';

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
  const [showOtpDialog, setShowOtpDialog] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [resendCountdown, setResendCountdown] = useState(0);

  // Countdown timer for OTP resend
  useEffect(() => {
    if (resendCountdown > 0) {
      const timer = setTimeout(() => setResendCountdown(resendCountdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCountdown]);

  const calculateFee = (withdrawalAmount: number) => {
    const feePercentage = 0.025; // 2.5%
    const baseFee = 0;
    const maxFee = 50; // Platform fee capped at ₦50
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

  const handleWithdraw = async () => {
    const withdrawAmount = parseFloat(amount);
    
    if (isNaN(withdrawAmount) || withdrawAmount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (withdrawAmount < 200) {
      toast.error('Minimum withdrawal amount is ₦200 (to cover processing fees)');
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

    // Request OTP first
    try {
      setProcessing(true);
      const { data, error } = await supabase.functions.invoke('withdrawal-generate-otp', {
        body: {
          amount: withdrawAmount,
          bankDetails: bankDetails
        }
      });

      if (error) throw error;

      if (data?.success) {
        toast.success('OTP sent to your email');
        setShowOtpDialog(true);
        setResendCountdown(60);
      } else {
        toast.error(data?.error || 'Failed to generate OTP');
      }
    } catch (error: any) {
      console.error('OTP generation error:', error);
      toast.error('Failed to send OTP. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otpCode.length !== 6) {
      setOtpError('Please enter a 6-digit code');
      return;
    }

    try {
      setVerifyingOtp(true);
      setOtpError('');

      const { data, error } = await supabase.functions.invoke('withdrawal-verify-otp', {
        body: { otpCode }
      });

      if (error) throw error;

      if (data?.success) {
        toast.success('OTP verified! Processing withdrawal...');
        setShowOtpDialog(false);
        
        // Now process the actual withdrawal
        const withdrawAmount = parseFloat(amount);
        const success = await onWithdraw(withdrawAmount, bankDetails);
        
        if (success) {
          setAmount('');
          setBankDetails({
            bank_name: '',
            bank_code: '',
            account_number: '',
            account_name: ''
          });
          setOtpCode('');
          onOpenChange(false);
        }
      } else {
        setOtpError(data?.error || 'Invalid OTP code');
      }
    } catch (error: any) {
      console.error('OTP verification error:', error);
      setOtpError('Failed to verify OTP. Please try again.');
    } finally {
      setVerifyingOtp(false);
    }
  };

  const handleResendOtp = async () => {
    const withdrawAmount = parseFloat(amount);
    try {
      setProcessing(true);
      const { data, error } = await supabase.functions.invoke('withdrawal-generate-otp', {
        body: {
          amount: withdrawAmount,
          bankDetails: bankDetails
        }
      });

      if (error) throw error;

      if (data?.success) {
        toast.success('New OTP sent to your email');
        setResendCountdown(60);
        setOtpError('');
      }
    } catch (error: any) {
      toast.error('Failed to resend OTP');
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
              min="200"
              max={wallet?.available_balance || 0}
              disabled={processing || verifyingAccount}
              className="text-lg"
            />
            
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <AlertCircle className="w-3 h-3" />
              <span>
                Min: ₦200 • Max: {wallet ? formatCurrency(wallet.available_balance) : '₦0.00'}
              </span>
            </div>
          </div>

          {/* Bank Details */}
          <div className="space-y-4">
            <h3 className="font-medium">Bank Details</h3>
            
            <div className="space-y-3">
              <div>
                <Label htmlFor="bank">Select Bank</Label>
                <BankSelector
                  value={bankDetails.bank_name}
                  onValueChange={(name, code) => {
                    setBankDetails(prev => ({
                      ...prev,
                      bank_name: name,
                      bank_code: code,
                      account_name: '' // Reset account name when bank changes
                    }));
                  }}
                  disabled={processing || verifyingAccount}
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
                    disabled={processing || verifyingAccount}
                  />
                  {verifyingAccount && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      <Loader2 className="w-4 h-4 animate-spin text-primary" />
                    </div>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Account will be verified automatically when you enter 10 digits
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
                  disabled={processing || verifyingAccount}
                  className={bankDetails.account_name ? "font-medium text-green-700 dark:text-green-400" : ""}
                />
                {bankDetails.account_name && !verifyingAccount && (
                  <p className="text-xs text-green-600 dark:text-green-400 mt-1 flex items-center gap-1">
                    <Shield className="w-3 h-3" />
                    Account verified ✓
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
                  <span className="text-blue-700">Processing Fee (2.5%, max ₦50):</span>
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
                  Sending OTP...
                </>
              ) : (
                <>
                  <Minus className="w-4 h-4 mr-2" />
                  Continue to Verification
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

        {/* OTP Verification Dialog */}
        {showOtpDialog && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-background p-6 rounded-lg max-w-md w-full mx-4">
              <div className="flex items-center gap-2 mb-4">
                <Shield className="w-6 h-6 text-primary" />
                <h3 className="text-lg font-semibold">Verify Withdrawal</h3>
              </div>
              
              <p className="text-sm text-muted-foreground mb-4">
                Enter the 6-digit code sent to your email to confirm this withdrawal.
              </p>

              {otpError && (
                <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-destructive mt-0.5" />
                  <p className="text-sm text-destructive">{otpError}</p>
                </div>
              )}

              <div className="mb-4">
                <Label htmlFor="otp">Verification Code</Label>
                <Input
                  id="otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000"
                  className="text-center text-2xl tracking-widest mt-2"
                  disabled={verifyingOtp}
                />
              </div>

              <div className="flex gap-2 mb-4">
                <Button
                  onClick={handleVerifyOtp}
                  disabled={verifyingOtp || otpCode.length !== 6}
                  className="flex-1"
                >
                  {verifyingOtp ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    'Verify & Withdraw'
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={handleResendOtp}
                  disabled={processing || resendCountdown > 0}
                >
                  {processing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : resendCountdown > 0 ? (
                    `${resendCountdown}s`
                  ) : (
                    'Resend'
                  )}
                </Button>
              </div>

              <Button
                variant="ghost"
                onClick={() => {
                  setShowOtpDialog(false);
                  setOtpCode('');
                  setOtpError('');
                }}
                disabled={verifyingOtp}
                className="w-full"
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};