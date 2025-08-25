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
  Wallet,
  Building2,
  Users,
  TrendingUp,
  FileText,
  Phone,
  Mail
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
import { useCustomAuth } from "@/hooks/useCustomAuth";
import { EscrowTransactionDetail } from "@/components/EscrowTransactionDetail";
import { DisputeForm } from "@/components/DisputeForm";
import { EscrowPaymentFlow } from "@/components/EscrowPaymentFlow";
import { formatNigerianCurrency } from "@/services/nigerianVerificationService";

interface NigerianEscrowDashboardProps {
  userRole?: 'end_user' | 'agent' | 'vendor' | 'admin';
  showCreateButton?: boolean;
}

export function NigerianEscrowDashboard({ 
  userRole = 'end_user', 
  showCreateButton = true 
}: NigerianEscrowDashboardProps) {
  const { user: profile } = useCustomAuth();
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
  const [showPaymentFlow, setShowPaymentFlow] = useState(false);
  const [activeTab, setActiveTab] = useState("all");

  // Nigerian-specific transaction types
  const nigerianEscrowTypes = {
    property_rent: { 
      label: 'Property Rent', 
      icon: Building2, 
      color: 'text-blue-600',
      description: 'Monthly/Annual rent payments with landlord protection'
    },
    property_purchase: { 
      label: 'Property Purchase', 
      icon: Building2, 
      color: 'text-emerald-600',
      description: 'Property buying transactions with title verification'
    },
    service_payment: { 
      label: 'Home Services', 
      icon: Users, 
      color: 'text-purple-600',
      description: 'Payment for home maintenance, repairs, and services'
    },
    product_payment: { 
      label: 'Furniture/Appliances', 
      icon: FileText, 
      color: 'text-orange-600',
      description: 'Purchase of furniture and home appliances'
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: { 
        variant: "secondary" as const, 
        icon: Clock, 
        className: "bg-yellow-50 text-yellow-700 border-yellow-200",
        label: "Awaiting Payment"
      },
      funded: { 
        variant: "default" as const, 
        icon: Shield, 
        className: "bg-blue-50 text-blue-700 border-blue-200",
        label: "Secured in Escrow"
      },
      released: { 
        variant: "default" as const, 
        icon: CheckCircle, 
        className: "bg-emerald-50 text-emerald-700 border-emerald-200",
        label: "Completed"
      },
      refunded: { 
        variant: "outline" as const, 
        icon: RefreshCw, 
        className: "bg-gray-50 text-gray-700 border-gray-200",
        label: "Refunded"
      },
      disputed: { 
        variant: "destructive" as const, 
        icon: AlertTriangle, 
        className: "bg-red-50 text-red-700 border-red-200",
        label: "Under Review"
      }
    };

    const config = variants[status as keyof typeof variants] || variants.pending;
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className={config.className}>
        <Icon className="h-3 w-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  const getTransactionRole = (transaction: any): 'payer' | 'payee' => {
    if (!profile) return 'payer'; // Default fallback
    return transaction.payer_id === profile.id ? 'payer' : 'payee';
  };

  const canConfirm = (transaction: any) => {
    return transaction.status === 'funded';
  };

  const canDispute = (transaction: any) => {
    return ['funded', 'released'].includes(transaction.status) && !transaction.dispute_raised_at;
  };

  const handleConfirmTransaction = async (transactionId: string) => {
    const transaction = transactions.find(t => t.id === transactionId);
    if (!transaction) return;
    
    const role = getTransactionRole(transaction);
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

  // Calculate Nigerian market stats
  const stats = {
    total: transactions.length,
    pending: getTransactionsByStatus('pending').length,
    funded: getTransactionsByStatus('funded').length,
    released: getTransactionsByStatus('released').length,
    disputed: getTransactionsByStatus('disputed').length,
    totalValue: transactions.reduce((sum, t) => sum + t.amount, 0),
    averageTransaction: transactions.length > 0 
      ? transactions.reduce((sum, t) => sum + t.amount, 0) / transactions.length 
      : 0,
    completionRate: transactions.length > 0 
      ? (getTransactionsByStatus('released').length / transactions.length) * 100 
      : 0
  };

  const getRoleSpecificTitle = () => {
    switch (userRole) {
      case 'agent':
        return 'Agent Escrow Dashboard';
      case 'vendor':
        return 'Vendor Payment Dashboard';
      case 'admin':
        return 'Admin Escrow Management';
      default:
        return 'My Secure Transactions';
    }
  };

  const getRoleSpecificDescription = () => {
    switch (userRole) {
      case 'agent':
        return 'Manage property transactions and commission payments';
      case 'vendor':
        return 'Track service payments and product sales';
      case 'admin':
        return 'Monitor all escrow transactions and resolve disputes';
      default:
        return 'Your secure payments for properties, services, and products';
    }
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
      {/* Nigerian Market Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-primary">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Transactions</p>
                <p className="text-2xl font-bold">{stats.total}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Avg: {formatNigerianCurrency(stats.averageTransaction)}
                </p>
              </div>
              <Shield className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-yellow-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Secured in Escrow</p>
                <p className="text-2xl font-bold">{stats.funded}</p>
                <p className="text-xs text-yellow-600 mt-1">
                  {formatNigerianCurrency(getTransactionsByStatus('funded').reduce((sum, t) => sum + t.amount, 0))}
                </p>
              </div>
              <Wallet className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-emerald-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold">{stats.released}</p>
                <p className="text-xs text-emerald-600 mt-1">
                  {stats.completionRate.toFixed(1)}% success rate
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-emerald-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Value</p>
                <p className="text-2xl font-bold text-blue-600">
                  {formatNigerianCurrency(stats.totalValue)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Nigerian Naira (₦)
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Transactions Management */}
      <Card className="card-elevated">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                {getRoleSpecificTitle()}
              </CardTitle>
              <CardDescription>
                {getRoleSpecificDescription()}
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={refreshTransactions}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
              {showCreateButton && (
                <Button onClick={() => setShowPaymentFlow(true)}>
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
              <TabsTrigger value="all">All ({stats.total})</TabsTrigger>
              <TabsTrigger value="pending">Pending ({stats.pending})</TabsTrigger>
              <TabsTrigger value="funded">Escrow ({stats.funded})</TabsTrigger>
              <TabsTrigger value="released">Completed ({stats.released})</TabsTrigger>
              <TabsTrigger value="disputed">Disputed ({stats.disputed})</TabsTrigger>
              <TabsTrigger value="refunded">Refunded</TabsTrigger>
            </TabsList>
            
            <TabsContent value={activeTab}>
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Reference</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Amount (₦)</TableHead>
                      <TableHead>Counterparty</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {getFilteredTransactions().map((transaction) => {
                      const typeConfig = nigerianEscrowTypes[transaction.escrow_type as keyof typeof nigerianEscrowTypes];
                      const TypeIcon = typeConfig?.icon || FileText;
                      
                      return (
                        <TableRow key={transaction.id} className="hover:bg-muted/50">
                          <TableCell className="font-mono text-sm">
                            {transaction.transaction_reference}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <TypeIcon className={`h-4 w-4 ${typeConfig?.color || 'text-muted-foreground'}`} />
                              <Badge variant="outline" className="text-xs">
                                {typeConfig?.label || transaction.escrow_type}
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell className="font-semibold">
                            {formatNigerianCurrency(transaction.amount)}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                                <Users className="h-4 w-4 text-primary" />
                              </div>
                              <div>
                                <p className="text-sm font-medium">
                                  {getTransactionRole(transaction) === 'payer' ? 'To' : 'From'}: 
                                  {getTransactionRole(transaction) === 'payer' 
                                    ? transaction.payee?.full_name || 'Unknown'
                                    : transaction.payer?.full_name || 'Unknown'
                                  }
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {getTransactionRole(transaction) === 'payer' 
                                    ? transaction.payee?.email 
                                    : transaction.payer?.email
                                  }
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>{getStatusBadge(transaction.status)}</TableCell>
                          <TableCell className="text-sm">
                            <div>
                              <p>{new Date(transaction.created_at).toLocaleDateString()}</p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(transaction.created_at).toLocaleTimeString()}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center gap-1">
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
                                <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                                  <DialogHeader>
                                    <DialogTitle>Nigerian Escrow Transaction Details</DialogTitle>
                                    <DialogDescription>
                                      Complete transaction information with Nigerian market context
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
                                  <DropdownMenuLabel>Quick Actions</DropdownMenuLabel>
                                  {canConfirm(transaction) && (
                                    <DropdownMenuItem 
                                      onClick={() => handleConfirmTransaction(transaction.id)}
                                      className="text-emerald-600"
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
                                        className="text-red-600"
                                      >
                                        <AlertTriangle className="h-4 w-4 mr-2" />
                                        Report Issue
                                      </DropdownMenuItem>
                                    </>
                                  )}
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem>
                                    <Phone className="h-4 w-4 mr-2" />
                                    Contact Support
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>

                {getFilteredTransactions().length === 0 && (
                  <div className="p-12 text-center">
                    <Shield className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-semibold text-lg text-foreground mb-2">
                      No {activeTab === "all" ? "transactions" : activeTab} found
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      {activeTab === "all" 
                        ? "Start your first secure transaction today"
                        : `No ${activeTab} transactions available`
                      }
                    </p>
                    {showCreateButton && activeTab === "all" && (
                      <Button onClick={() => setShowPaymentFlow(true)}>
                        <Shield className="h-4 w-4 mr-2" />
                        Create Escrow Transaction
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Payment Flow Dialog */}
      <Dialog open={showPaymentFlow} onOpenChange={setShowPaymentFlow}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Escrow Transaction</DialogTitle>
            <DialogDescription>
              Secure your Nigerian real estate and service transactions
            </DialogDescription>
          </DialogHeader>
          <EscrowPaymentFlow
            onSuccess={(transactionId) => {
              setShowPaymentFlow(false);
              refreshTransactions();
            }}
            onCancel={() => setShowPaymentFlow(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Dispute Form Dialog */}
      <Dialog open={showDisputeForm} onOpenChange={setShowDisputeForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Report Transaction Issue</DialogTitle>
            <DialogDescription>
              Our Nigerian support team will investigate and resolve the issue within 24-48 hours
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