import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Shield, Search, Filter, ExternalLink, Clock, CheckCircle, AlertTriangle, DollarSign, Users, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';

interface EscrowTransaction {
  id: string;
  transaction_reference: string;
  amount: number;
  currency: string;
  status: string;
  escrow_type: string;
  payer_id: string;
  payee_id: string;
  created_at: string;
  funded_at: string | null;
  released_at: string | null;
  auto_release_date: string | null;
  payment_method: string | null;
  payment_reference: string | null;
  dispute_reason: string | null;
  dispute_raised_at: string | null;
  terms_conditions: string | null;
}

interface EscrowEvent {
  id: string;
  event_type: string;
  event_description: string;
  created_at: string;
  actor_id: string | null;
  metadata: any;
}

interface EscrowRelease {
  id: string;
  amount: number;
  net_amount: number;
  platform_commission: number;
  release_type: string;
  released_to: string;
  reason: string | null;
  created_at: string;
  processed_by: string | null;
}

const AdminEscrow = () => {
  const [transactions, setTransactions] = useState<EscrowTransaction[]>([]);
  const [selectedTransaction, setSelectedTransaction] = useState<EscrowTransaction | null>(null);
  const [events, setEvents] = useState<EscrowEvent[]>([]);
  const [releases, setReleases] = useState<EscrowRelease[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [stats, setStats] = useState({
    totalTransactions: 0,
    totalAmount: 0,
    pendingTransactions: 0,
    releasedTransactions: 0,
    disputedTransactions: 0,
  });

  const { toast } = useToast();

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      
      let query = supabase
        .from('escrow_transactions')
        .select('*')
        .order('created_at', { ascending: false });

      if (searchTerm) {
        query = query.or(`transaction_reference.ilike.%${searchTerm}%,payment_reference.ilike.%${searchTerm}%`);
      }

      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter);
      }

      if (typeFilter !== 'all') {
        query = query.eq('escrow_type', typeFilter);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching escrow transactions:', error);
        toast({
          title: "Error",
          description: "Failed to fetch escrow transactions",
          variant: "destructive",
        });
        return;
      }

      setTransactions(data || []);

      // Calculate stats
      const totalTransactions = data?.length || 0;
      const totalAmount = data?.reduce((sum, t) => sum + (t.amount || 0), 0) || 0;
      const pendingTransactions = data?.filter(t => t.status === 'pending').length || 0;
      const releasedTransactions = data?.filter(t => t.status === 'released').length || 0;
      const disputedTransactions = data?.filter(t => t.dispute_raised_at).length || 0;

      setStats({
        totalTransactions,
        totalAmount,
        pendingTransactions,
        releasedTransactions,
        disputedTransactions,
      });

    } catch (error) {
      console.error('Error:', error);
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchTransactionDetails = async (transactionId: string) => {
    try {
      // Fetch events
      const { data: eventsData, error: eventsError } = await supabase
        .from('escrow_events')
        .select('*')
        .eq('escrow_id', transactionId)
        .order('created_at', { ascending: false });

      if (eventsError) {
        console.error('Error fetching events:', eventsError);
      } else {
        setEvents(eventsData || []);
      }

      // Fetch releases
      const { data: releasesData, error: releasesError } = await supabase
        .from('escrow_releases')
        .select('*')
        .eq('escrow_transaction_id', transactionId)
        .order('created_at', { ascending: false });

      if (releasesError) {
        console.error('Error fetching releases:', releasesError);
      } else {
        setReleases(releasesData || []);
      }

    } catch (error) {
      console.error('Error fetching transaction details:', error);
    }
  };

  const handleViewDetails = (transaction: EscrowTransaction) => {
    setSelectedTransaction(transaction);
    fetchTransactionDetails(transaction.id);
    setShowDetailsDialog(true);
  };

  const updateTransactionStatus = async (transactionId: string, newStatus: string, reason?: string) => {
    try {
      const updateData: any = { 
        status: newStatus,
      };

      if (newStatus === 'released') {
        updateData.released_at = new Date().toISOString();
      }

      if (reason) {
        updateData.admin_notes = reason;
      }

      const { error } = await supabase
        .from('escrow_transactions')
        .update(updateData)
        .eq('id', transactionId);

      if (error) {
        throw error;
      }

      toast({
        title: "Success",
        description: `Transaction status updated to ${newStatus}`,
      });

      fetchTransactions();
      setShowDetailsDialog(false);
    } catch (error) {
      console.error('Error updating transaction:', error);
      toast({
        title: "Error",
        description: "Failed to update transaction status",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [searchTerm, statusFilter, typeFilter]);

  const formatCurrency = (amount: number, currency = 'NGN') => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      'pending': { variant: 'secondary' as const, label: 'Pending', icon: Clock },
      'funded': { variant: 'default' as const, label: 'Funded', icon: DollarSign },
      'released': { variant: 'default' as const, label: 'Released', icon: CheckCircle },
      'disputed': { variant: 'destructive' as const, label: 'Disputed', icon: AlertTriangle },
      'cancelled': { variant: 'outline' as const, label: 'Cancelled', icon: AlertTriangle },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded w-1/4 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-muted rounded"></div>
            ))}
          </div>
          <div className="h-96 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Escrow Management</h1>
            <p className="text-muted-foreground">
              Monitor and manage escrow transactions across the platform
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalTransactions}</div>
              <p className="text-xs text-muted-foreground">
                All escrow transactions
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Value</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(stats.totalAmount)}</div>
              <p className="text-xs text-muted-foreground">
                Combined transaction value
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
              <Clock className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingTransactions}</div>
              <p className="text-xs text-muted-foreground">
                Awaiting action
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Released</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.releasedTransactions}</div>
              <p className="text-xs text-muted-foreground">
                Successfully completed
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Disputes</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.disputedTransactions}</div>
              <p className="text-xs text-muted-foreground">
                Require resolution
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search by reference or payment ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[200px]">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="funded">Funded</SelectItem>
              <SelectItem value="released">Released</SelectItem>
              <SelectItem value="disputed">Disputed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="inspection">Inspection</SelectItem>
              <SelectItem value="purchase">Purchase</SelectItem>
              <SelectItem value="service">Service</SelectItem>
              <SelectItem value="logistics">Logistics</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Transactions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Escrow Transactions ({transactions.length})</CardTitle>
          <CardDescription>
            Manage and monitor all escrow transactions
          </CardDescription>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <div className="text-center py-8">
              <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium">No escrow transactions</h3>
              <p className="text-muted-foreground">
                No transactions match your current filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Reference</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Auto Release</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{transaction.transaction_reference}</div>
                          <div className="text-sm text-muted-foreground">{transaction.payment_reference}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{transaction.escrow_type}</Badge>
                      </TableCell>
                      <TableCell className="font-medium">
                        {formatCurrency(transaction.amount, transaction.currency)}
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(transaction.status)}
                      </TableCell>
                      <TableCell>
                        {format(new Date(transaction.created_at), 'MMM dd, yyyy HH:mm')}
                      </TableCell>
                      <TableCell>
                        {transaction.auto_release_date ? (
                          <div className="text-sm">
                            {format(new Date(transaction.auto_release_date), 'MMM dd, yyyy HH:mm')}
                          </div>
                        ) : (
                          <span className="text-muted-foreground">N/A</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewDetails(transaction)}
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Transaction Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Transaction Details</DialogTitle>
            <DialogDescription>
              {selectedTransaction?.transaction_reference}
            </DialogDescription>
          </DialogHeader>
          
          {selectedTransaction && (
            <div className="space-y-6">
              {/* Basic Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Transaction Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">Amount</label>
                      <div className="text-lg font-bold">
                        {formatCurrency(selectedTransaction.amount, selectedTransaction.currency)}
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Status</label>
                      <div className="mt-1">
                        {getStatusBadge(selectedTransaction.status)}
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Type</label>
                      <div>{selectedTransaction.escrow_type}</div>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Payment Method</label>
                      <div>{selectedTransaction.payment_method || 'N/A'}</div>
                    </div>
                  </div>
                  
                  {selectedTransaction.dispute_reason && (
                    <div>
                      <label className="text-sm font-medium">Dispute Reason</label>
                      <div className="text-red-600">{selectedTransaction.dispute_reason}</div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Action Buttons */}
              {selectedTransaction.status === 'funded' && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Actions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => updateTransactionStatus(selectedTransaction.id, 'released')}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        Release Funds
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => updateTransactionStatus(selectedTransaction.id, 'disputed', 'Admin review required')}
                      >
                        Mark as Disputed
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Events */}
              {events.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Transaction Events</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {events.map((event) => (
                        <div key={event.id} className="flex justify-between items-center p-2 border rounded">
                          <div>
                            <div className="font-medium">{event.event_type}</div>
                            <div className="text-sm text-muted-foreground">{event.event_description}</div>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {format(new Date(event.created_at), 'MMM dd, yyyy HH:mm')}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Releases */}
              {releases.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Fund Releases</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {releases.map((release) => (
                        <div key={release.id} className="flex justify-between items-center p-2 border rounded">
                          <div>
                            <div className="font-medium">{formatCurrency(release.amount)} released</div>
                            <div className="text-sm text-muted-foreground">
                              Net: {formatCurrency(release.net_amount)} | Commission: {formatCurrency(release.platform_commission)}
                            </div>
                            {release.reason && (
                              <div className="text-sm text-muted-foreground">Reason: {release.reason}</div>
                            )}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {format(new Date(release.created_at), 'MMM dd, yyyy HH:mm')}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminEscrow;