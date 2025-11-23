import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  CreditCard, 
  Search, 
  DollarSign, 
  TrendingUp, 
  AlertCircle,
  CheckCircle,
  RefreshCw,
  MoreHorizontal,
  Loader2
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Payment {
  id: string;
  type: string;
  amount: number;
  user: string;
  status: "completed" | "pending" | "failed" | "refunded";
  method: string;
  date: string;
  reference: string;
  commission: number;
}

export function AdminPaymentManagement() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [filteredPayments, setFilteredPayments] = useState<Payment[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Fetch payments from database
  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      
      // Fetch transactions
      const { data: transactions, error: txnError } = await supabase
        .from('wallet_transactions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

      if (txnError) throw txnError;

      // Get unique user IDs
      const userIds = [...new Set(transactions?.map(t => t.user_id) || [])];
      
      // Fetch user profiles
      const { data: profiles, error: profileError } = await supabase
        .from('profiles')
        .select('user_id, full_name')
        .in('user_id', userIds);

      if (profileError) throw profileError;

      // Create a map of user_id to full_name
      const userMap = new Map(profiles?.map(p => [p.user_id, p.full_name]) || []);

      const formattedPayments: Payment[] = (transactions || []).map(txn => ({
        id: txn.id,
        type: txn.description || 'Wallet Transaction',
        amount: Number(txn.amount),
        user: userMap.get(txn.user_id) || 'Unknown User',
        status: txn.status as any,
        method: txn.payment_method || 'N/A',
        date: txn.created_at,
        reference: txn.reference,
        commission: Number(txn.commission_amount || 0)
      }));

      setPayments(formattedPayments);
      setFilteredPayments(formattedPayments);
    } catch (error: any) {
      console.error('Error fetching payments:', error);
      toast({
        title: "Error",
        description: "Failed to load payments",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let filtered = payments;

    if (searchTerm) {
      filtered = filtered.filter(payment => 
        payment.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
        payment.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
        payment.type.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter(payment => payment.status === statusFilter);
    }

    if (typeFilter !== "all") {
      filtered = filtered.filter(payment => payment.type === typeFilter);
    }

    setFilteredPayments(filtered);
  }, [searchTerm, statusFilter, typeFilter, payments]);

  const handlePaymentAction = async (paymentId: string, action: string) => {
    try {
      if (action === "complete") {
        const { error } = await supabase
          .from('wallet_transactions')
          .update({ status: 'completed', updated_at: new Date().toISOString() })
          .eq('id', paymentId);
        
        if (error) throw error;
        toast({ title: "Success", description: "Payment marked as completed" });
      } else if (action === "refund") {
        const { error } = await supabase
          .from('wallet_transactions')
          .update({ 
            status: 'refunded', 
            commission_amount: 0,
            updated_at: new Date().toISOString() 
          })
          .eq('id', paymentId);
        
        if (error) throw error;
        toast({ title: "Success", description: "Payment refunded" });
      }
      
      // Refresh the list
      await fetchPayments();
    } catch (error: any) {
      console.error('Error updating payment:', error);
      toast({
        title: "Error",
        description: "Failed to update payment",
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-success/10 text-success border-success/20">Completed</Badge>;
      case "pending":
        return <Badge variant="secondary">Pending</Badge>;
      case "failed":
        return <Badge variant="destructive">Failed</Badge>;
      case "refunded":
        return <Badge className="bg-accent/10 text-accent border-accent/20">Refunded</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getTypeColor = (type: string) => {
    const colors = {
      "Rent Payment": "bg-primary/10 text-primary border-primary/20",
      "Service Booking": "bg-accent/10 text-accent border-accent/20",
      "Insurance Premium": "bg-success/10 text-success border-success/20",
      "Utility Bill": "bg-muted text-muted-foreground border-muted-foreground/20",
      "Marketplace Purchase": "bg-primary/10 text-primary border-primary/20"
    };
    
    return colors[type as keyof typeof colors] || "";
  };

  const totalRevenue = payments.reduce((sum, payment) => 
    payment.status === "completed" ? sum + payment.amount : sum, 0
  );
  
  const totalCommissions = payments.reduce((sum, payment) => 
    payment.status === "completed" ? sum + payment.commission : sum, 0
  );

  return (
    <div className="space-y-6">
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                <p className="text-2xl font-bold">₦{totalRevenue.toLocaleString()}</p>
              </div>
              <DollarSign className="h-8 w-8 text-success" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Commissions</p>
                <p className="text-2xl font-bold">₦{totalCommissions.toLocaleString()}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold">{payments.filter(p => p.status === "pending").length}</p>
              </div>
              <RefreshCw className="h-8 w-8 text-accent" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Failed</p>
                <p className="text-2xl font-bold">{payments.filter(p => p.status === "failed").length}</p>
              </div>
              <AlertCircle className="h-8 w-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payment Management Table */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Payment Management
          </CardTitle>
          <CardDescription>
            Monitor all transactions, handle refunds, and manage commission rates
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by user, reference, or type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
                <SelectItem value="refunded">Refunded</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Rent Payment">Rent</SelectItem>
                <SelectItem value="Service Booking">Services</SelectItem>
                <SelectItem value="Insurance Premium">Insurance</SelectItem>
                <SelectItem value="Utility Bill">Utilities</SelectItem>
                <SelectItem value="Marketplace Purchase">Marketplace</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Payments Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reference</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Commission</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPayments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell className="font-mono text-sm">{payment.reference}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={getTypeColor(payment.type)}>
                        {payment.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">{payment.user}</TableCell>
                    <TableCell className="font-medium">
                      ₦{payment.amount.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-sm">
                      ₦{payment.commission.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-sm">{payment.method}</TableCell>
                    <TableCell>{getStatusBadge(payment.status)}</TableCell>
                    <TableCell className="text-sm">
                      {new Date(payment.date).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem>
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          {payment.status === "failed" && (
                            <DropdownMenuItem 
                              onClick={() => handlePaymentAction(payment.id, "retry")}
                            >
                              <RefreshCw className="h-4 w-4 mr-2" />
                              Retry Payment
                            </DropdownMenuItem>
                          )}
                          {payment.status === "pending" && (
                            <DropdownMenuItem 
                              onClick={() => handlePaymentAction(payment.id, "complete")}
                              className="text-success"
                            >
                              <CheckCircle className="h-4 w-4 mr-2" />
                              Mark Complete
                            </DropdownMenuItem>
                          )}
                          {payment.status === "completed" && (
                            <DropdownMenuItem 
                              onClick={() => handlePaymentAction(payment.id, "refund")}
                              className="text-destructive"
                            >
                              <RefreshCw className="h-4 w-4 mr-2" />
                              Process Refund
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                 ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
        </>
      )}
    </div>
  );
}