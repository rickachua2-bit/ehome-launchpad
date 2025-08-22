import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  Shield, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  DollarSign,
  Eye,
  MoreHorizontal,
  RefreshCw,
  Filter
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useEscrow } from "@/hooks/useEscrow";
import { EscrowTransactionDetail } from "@/components/EscrowTransactionDetail";
import { DisputeForm } from "@/components/DisputeForm";

interface EscrowDashboardProps {
  userRole?: 'user' | 'vendor' | 'admin';
  showCreateButton?: boolean;
}

export function EscrowDashboard({ 
  userRole = 'user', 
  showCreateButton = false 
}: EscrowDashboardProps) {
  const { 
    transactions, 
    loading, 
    error, 
    confirmTransaction, 
    disputeTransaction, 
    getTransactionsByStatus,
    refreshTransactions 
  } = useEscrow();
  
  const [selectedTransaction, setSelectedTransaction] = useState<any>(null);
  const [showDisputeForm, setShowDisputeForm] = useState(false);
  const [activeTab, setActiveTab] = useState("all");

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: { variant: "secondary" as const, icon: Clock, className: "bg-accent/10 text-accent border-accent/20" },
      funded: { variant: "default" as const, icon: Shield, className: "bg-primary/10 text-primary border-primary/20" },
      released: { variant: "default" as const, icon: CheckCircle, className: "bg-success/10 text-success border-success/20" },
      refunded: { variant: "outline" as const, icon: RefreshCw, className: "" },
      disputed: { variant: "destructive" as const, icon: AlertTriangle, className: "" }
    };

    const config = variants[status as keyof typeof variants] || variants.pending;
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className={config.className}>
        <Icon className="h-3 w-3 mr-1" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getTransactionRole = (transaction: any) => {
    // This would be determined by comparing current user ID with payer/payee IDs
    return transaction.payer_id === 'current-user-id' ? 'payer' : 'payee';
  };

  const canConfirm = (transaction: any) => {
    return transaction.status === 'funded';
  };

  const canDispute = (transaction: any) => {
    return ['funded', 'released'].includes(transaction.status) && !transaction.dispute_raised_at;
  };

  const handleConfirmTransaction = async (transactionId: string) => {
    const role = getTransactionRole(transactions.find(t => t.id === transactionId));
    await confirmTransaction(transactionId, role);
  };

  const handleDisputeTransaction = async (transactionId: string, reason: string) => {
    await disputeTransaction(transactionId, reason);
    setShowDisputeForm(false);
  };

  const getFilteredTransactions = () => {
    if (activeTab === "all") return transactions;
    return getTransactionsByStatus(activeTab as any);
  };

  const stats = {
    total: transactions.length,
    pending: getTransactionsByStatus('pending').length,
    funded: getTransactionsByStatus('funded').length,
    released: getTransactionsByStatus('released').length,
    disputed: getTransactionsByStatus('disputed').length,
    totalValue: transactions.reduce((sum, t) => sum + t.amount, 0)
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-20 bg-muted rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
        <Card className="animate-pulse">
          <CardContent className="p-6">
            <div className="h-64 bg-muted rounded"></div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Transactions</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <Shield className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Escrows</p>
                <p className="text-2xl font-bold">{stats.funded}</p>
              </div>
              <Clock className="h-8 w-8 text-accent" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold">{stats.released}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-success" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Value</p>
                <p className="text-2xl font-bold">₦{stats.totalValue.toLocaleString()}</p>
              </div>
              <DollarSign className="h-8 w-8 text-success" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Transactions Table */}
      <Card className="card-elevated">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Escrow Transactions
              </CardTitle>
              <CardDescription>
                Manage your secure transactions and releases
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={refreshTransactions}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
              {showCreateButton && (
                <Button>
                  <Shield className="h-4 w-4 mr-2" />
                  New Escrow
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="pending">Pending</TabsTrigger>
              <TabsTrigger value="funded">Funded</TabsTrigger>
              <TabsTrigger value="released">Released</TabsTrigger>
              <TabsTrigger value="disputed">Disputed</TabsTrigger>
              <TabsTrigger value="refunded">Refunded</TabsTrigger>
            </TabsList>
            
            <TabsContent value={activeTab}>
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Reference</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Counterparty</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {getFilteredTransactions().map((transaction) => (
                      <TableRow key={transaction.id}>
                        <TableCell className="font-mono text-sm">
                          {transaction.transaction_reference}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {transaction.escrow_type.replace('_', ' ')}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium">
                          ₦{transaction.amount.toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 bg-muted rounded-full flex items-center justify-center">
                              <span className="text-xs">
                                {getTransactionRole(transaction) === 'payer' ? 'To' : 'From'}
                              </span>
                            </div>
                            <span className="text-sm">
                              {getTransactionRole(transaction) === 'payer' 
                                ? transaction.payee?.email || 'Unknown'
                                : transaction.payer?.email || 'Unknown'
                              }
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(transaction.status)}</TableCell>
                        <TableCell className="text-sm">
                          {new Date(transaction.created_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center gap-2">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => setSelectedTransaction(transaction)}
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
                                <DialogHeader>
                                  <DialogTitle>Transaction Details</DialogTitle>
                                  <DialogDescription>
                                    View complete transaction information and timeline
                                  </DialogDescription>
                                </DialogHeader>
                                {selectedTransaction && (
                                  <EscrowTransactionDetail 
                                    transaction={selectedTransaction}
                                    userRole={getTransactionRole(selectedTransaction)}
                                  />
                                )}
                              </DialogContent>
                            </Dialog>

                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                {canConfirm(transaction) && (
                                  <DropdownMenuItem 
                                    onClick={() => handleConfirmTransaction(transaction.id)}
                                    className="text-success"
                                  >
                                    <CheckCircle className="h-4 w-4 mr-2" />
                                    Confirm Completion
                                  </DropdownMenuItem>
                                )}
                                {canDispute(transaction) && (
                                  <>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem 
                                      onClick={() => {
                                        setSelectedTransaction(transaction);
                                        setShowDisputeForm(true);
                                      }}
                                      className="text-destructive"
                                    >
                                      <AlertTriangle className="h-4 w-4 mr-2" />
                                      Raise Dispute
                                    </DropdownMenuItem>
                                  </>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                {getFilteredTransactions().length === 0 && (
                  <div className="p-8 text-center">
                    <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-medium text-foreground">No transactions found</h3>
                    <p className="text-sm text-muted-foreground">
                      {activeTab === "all" 
                        ? "You haven't created any escrow transactions yet"
                        : `No ${activeTab} transactions found`
                      }
                    </p>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Dispute Form Dialog */}
      <Dialog open={showDisputeForm} onOpenChange={setShowDisputeForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Raise Dispute</DialogTitle>
            <DialogDescription>
              Please provide details about the issue with this transaction
            </DialogDescription>
          </DialogHeader>
          {selectedTransaction && (
            <DisputeForm
              transaction={selectedTransaction}
              onSubmit={(reason) => handleDisputeTransaction(selectedTransaction.id, reason)}
              onCancel={() => setShowDisputeForm(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}