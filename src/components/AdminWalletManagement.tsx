import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { 
  Wallet, 
  TrendingUp, 
  AlertTriangle,
  Check,
  X,
  Search,
  Filter,
  DollarSign,
  Users,
  Eye
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

interface WalletSummary {
  totalWallets: number;
  totalBalance: number;
  pendingWithdrawals: number;
  withdrawalAmount: number;
}

interface WithdrawalRequest {
  id: string;
  user_id: string;
  amount: number;
  currency?: string;
  bank_details: {
    bank_name: string;
    account_number: string;
    account_name: string;
    bank_code?: string;
  };
  status: string;
  admin_notes?: string;
  created_at: string;
  profiles?: {
    full_name: string;
    email: string;
  };
}

export const AdminWalletManagement = () => {
  const [summary, setSummary] = useState<WalletSummary>({
    totalWallets: 0,
    totalBalance: 0,
    pendingWithdrawals: 0,
    withdrawalAmount: 0
  });
  const [withdrawalRequests, setWithdrawalRequests] = useState<WithdrawalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<WithdrawalRequest | null>(null);
  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [adminNotes, setAdminNotes] = useState('');
  const [actionType, setActionType] = useState<'approve' | 'reject'>('approve');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Fetch wallet summary
  const fetchWalletSummary = async () => {
    try {
      // Get total wallets and balance
      const { data: wallets, error: walletsError } = await supabase
        .from('wallets')
        .select('balance');

      if (walletsError) throw walletsError;

      const totalBalance = wallets?.reduce((sum, wallet) => sum + wallet.balance, 0) || 0;

      // Get pending withdrawals
      const { data: withdrawals, error: withdrawalsError } = await supabase
        .from('withdrawal_requests')
        .select('amount')
        .eq('status', 'pending');

      if (withdrawalsError) throw withdrawalsError;

      const withdrawalAmount = withdrawals?.reduce((sum, withdrawal) => sum + withdrawal.amount, 0) || 0;

      setSummary({
        totalWallets: wallets?.length || 0,
        totalBalance,
        pendingWithdrawals: withdrawals?.length || 0,
        withdrawalAmount
      });
    } catch (error: any) {
      console.error('Error fetching wallet summary:', error);
      toast.error('Failed to fetch wallet summary');
    }
  };

  // Fetch withdrawal requests
  const fetchWithdrawalRequests = async () => {
    try {
      const { data, error } = await supabase
        .from('withdrawal_requests')
        .select(`
          *,
          profiles!withdrawal_requests_user_id_fkey (full_name, email)
        `)
        .order('requested_at', { ascending: false });

      if (error) throw error;
      
      // Transform the data to match our interface
      const transformedData = data?.map(item => ({
        ...item,
        bank_details: (item.bank_account_details as any) || {
          bank_name: '',
          account_number: '',
          account_name: '',
          bank_code: ''
        },
        currency: 'NGN',
        created_at: item.requested_at || new Date().toISOString(),
        profiles: Array.isArray(item.profiles) ? item.profiles[0] : item.profiles
      })) || [];
      
      setWithdrawalRequests(transformedData as WithdrawalRequest[]);
    } catch (error: any) {
      console.error('Error fetching withdrawal requests:', error);
      toast.error('Failed to fetch withdrawal requests');
    }
  };

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      await Promise.all([
        fetchWalletSummary(),
        fetchWithdrawalRequests()
      ]);
      setLoading(false);
    };
    initializeData();
  }, []);

  // Handle withdrawal request action
  const handleWithdrawalAction = async (action: 'approve' | 'reject') => {
    if (!selectedRequest) return;

    try {
      const newStatus = action === 'approve' ? 'approved' : 'rejected';
      
      const { error } = await supabase
        .from('withdrawal_requests')
        .update({
          status: newStatus,
          admin_notes: adminNotes,
          processed_at: new Date().toISOString()
        })
        .eq('id', selectedRequest.id);

      if (error) throw error;

      // If approved, create a debit transaction
      if (action === 'approve') {
        // Get user's wallet first
        const { data: wallet, error: walletError } = await supabase
          .from('wallets')
          .select('id')
          .eq('user_id', selectedRequest.user_id)
          .single();

        if (walletError) throw walletError;

        const { error: transactionError } = await supabase
          .from('wallet_transactions')
          .insert({
            user_id: selectedRequest.user_id,
            wallet_id: wallet.id,
            transaction_type: 'debit',
            amount: -selectedRequest.amount,
            description: 'Withdrawal processed',
            reference: `WD_${selectedRequest.id}`,
            status: 'completed',
            payment_method: 'bank_transfer'
          });

        if (transactionError) throw transactionError;

        // Update wallet balance manually
        const { data: currentWallet } = await supabase
          .from('wallets')
          .select('balance')
          .eq('user_id', selectedRequest.user_id)
          .single();
          
        if (currentWallet) {
          const { error: updateError } = await supabase
            .from('wallets')
            .update({
              balance: currentWallet.balance - selectedRequest.amount
            })
            .eq('user_id', selectedRequest.user_id);
          
          if (updateError) throw updateError;
        }

      }

      await fetchWithdrawalRequests();
      await fetchWalletSummary();
      setShowReviewDialog(false);
      setSelectedRequest(null);
      setAdminNotes('');
      
      toast.success(`Withdrawal request ${action}d successfully`);
    } catch (error: any) {
      console.error('Error processing withdrawal request:', error);
      toast.error(`Failed to ${action} withdrawal request`);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      pending: 'secondary',
      approved: 'default',
      rejected: 'destructive',
      processed: 'outline'
    };
    
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      processed: 'bg-blue-100 text-blue-800'
    };

    return (
      <Badge variant={variants[status] || 'outline'} className={colors[status]}>
        {status.toUpperCase()}
      </Badge>
    );
  };

  const formatCurrency = (amount: number) => {
    return `₦${amount.toLocaleString('en-NG', { minimumFractionDigits: 2 })}`;
  };

  // Filter withdrawal requests
  const filteredRequests = withdrawalRequests.filter(request => {
    const matchesSearch = request.profiles?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.profiles?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.bank_details.account_name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || request.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Wallets</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.totalWallets}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(summary.totalBalance)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Withdrawals</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.pendingWithdrawals}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Withdrawal Amount</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(summary.withdrawalAmount)}</div>
          </CardContent>
        </Card>
      </div>

      {/* Withdrawal Requests */}
      <Card>
        <CardHeader>
          <CardTitle>Withdrawal Requests</CardTitle>
          <div className="flex gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search by user name, email, or account name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border rounded-md"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="processed">Processed</option>
            </select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Bank Details</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRequests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{request.profiles?.full_name || 'Unknown'}</p>
                      <p className="text-sm text-muted-foreground">{request.profiles?.email}</p>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">
                    {formatCurrency(request.amount)}
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{request.bank_details.account_name}</p>
                      <p className="text-sm text-muted-foreground">
                        {request.bank_details.bank_name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {request.bank_details.account_number}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(request.status)}
                  </TableCell>
                  <TableCell>
                    {format(new Date(request.created_at), 'MMM dd, yyyy HH:mm')}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedRequest(request);
                          setShowReviewDialog(true);
                        }}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      
                      {request.status === 'pending' && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => {
                              setSelectedRequest(request);
                              setActionType('approve');
                              setShowReviewDialog(true);
                            }}
                          >
                            <Check className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => {
                              setSelectedRequest(request);
                              setActionType('reject');
                              setShowReviewDialog(true);
                            }}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Review Dialog */}
      <Dialog open={showReviewDialog} onOpenChange={setShowReviewDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {actionType === 'approve' ? 'Approve' : 'Reject'} Withdrawal Request
            </DialogTitle>
          </DialogHeader>
          
          {selectedRequest && (
            <div className="space-y-4">
              <div className="space-y-2">
                <p><strong>User:</strong> {selectedRequest.profiles?.full_name}</p>
                <p><strong>Amount:</strong> {formatCurrency(selectedRequest.amount)}</p>
                <p><strong>Bank:</strong> {selectedRequest.bank_details.bank_name}</p>
                <p><strong>Account:</strong> {selectedRequest.bank_details.account_number}</p>
                <p><strong>Name:</strong> {selectedRequest.bank_details.account_name}</p>
              </div>

              <div>
                <Label htmlFor="admin-notes">Admin Notes</Label>
                <Textarea
                  id="admin-notes"
                  placeholder={`Add notes for ${actionType}ing this request...`}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                />
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={() => handleWithdrawalAction(actionType)}
                  variant={actionType === 'approve' ? 'default' : 'destructive'}
                  className="flex-1"
                >
                  {actionType === 'approve' ? 'Approve' : 'Reject'}
                </Button>
                <Button variant="outline" onClick={() => setShowReviewDialog(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};