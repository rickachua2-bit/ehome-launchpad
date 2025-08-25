import { useState, useEffect } from 'react';
import { useEnhancedWallet } from '@/hooks/useEnhancedWallet';
import { WalletBalanceCard } from './WalletBalanceCard';
import { WalletTransactionsList } from './WalletTransactionsList';
import { FundWalletDialog } from './FundWalletDialog';
import { WithdrawFundsDialog } from './WithdrawFundsDialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';

interface ComprehensiveWalletModuleProps {
  className?: string;
}

export const ComprehensiveWalletModule = ({ className }: ComprehensiveWalletModuleProps) => {
  const [userRole, setUserRole] = useState<'end_user' | 'agent' | 'developer' | 'super_admin'>('end_user');
  const [showFundDialog, setShowFundDialog] = useState(false);
  const [showWithdrawDialog, setShowWithdrawDialog] = useState(false);
  
  const walletType = (userRole === 'agent' || userRole === 'developer') ? 'earnings' : 'consumer';
  
  const {
    wallet,
    transactions,
    withdrawalRequests,
    loading,
    fundWallet,
    requestWithdrawal,
    downloadReceipt,
    formatCurrency,
    refreshWallet
  } = useEnhancedWallet(walletType);

  useEffect(() => {
    const getUserRole = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: userRoles } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', user.id)
          .eq('is_active', true)
          .single();

        if (userRoles?.role) {
          setUserRole(userRoles.role as any);
        }
      } catch (error) {
        console.error('Error fetching user role:', error);
      }
    };

    getUserRole();
  }, []);

  return (
    <div className={`space-y-6 ${className || ''}`}>
      {/* Wallet Balance Card */}
      <WalletBalanceCard
        wallet={wallet}
        loading={loading}
        onFundWallet={() => setShowFundDialog(true)}
        onWithdraw={() => setShowWithdrawDialog(true)}
        onRefresh={refreshWallet}
        formatCurrency={formatCurrency}
        userRole={userRole}
      />

      {/* Transactions and Withdrawals */}
      <Tabs defaultValue="transactions" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="transactions">Transaction History</TabsTrigger>
          <TabsTrigger value="withdrawals">Withdrawal Requests</TabsTrigger>
        </TabsList>

        <TabsContent value="transactions">
          <WalletTransactionsList
            transactions={transactions}
            loading={loading}
            onDownloadReceipt={downloadReceipt}
            formatCurrency={formatCurrency}
            userRole={userRole}
          />
        </TabsContent>

        <TabsContent value="withdrawals">
          <WalletTransactionsList
            transactions={withdrawalRequests.map(req => ({
              id: req.id,
              wallet_id: req.wallet_id,
              user_id: req.user_id,
              transaction_type: 'debit' as const,
              amount: req.amount,
              description: `Withdrawal to ${req.bank_details.bank_name}`,
              reference: req.id,
              status: req.status as any,
              payment_method: 'paystack' as const,
              source_type: 'withdrawal' as const,
              created_at: req.created_at,
              updated_at: req.updated_at
            }))}
            loading={loading}
            formatCurrency={formatCurrency}
            userRole={userRole}
          />
        </TabsContent>
      </Tabs>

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