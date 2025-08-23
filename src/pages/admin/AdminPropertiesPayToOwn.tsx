import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Search, Eye, DollarSign, Calendar, Users, TrendingUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface PayToOwnContract {
  id: string;
  property_id: string;
  user_id: string;
  developer_id: string;
  status: string;
  installment_amount: number;
  total_installments: number;
  installments_paid: number;
  installments_remaining: number;
  property_value: number;
  remaining_balance: number;
  next_payment_due: string;
  interest_rate: number;
  created_at: string;
  auto_debit_enabled: boolean;
  contract_reference: string;
  property: {
    title: string;
    location: string;
    property_type: string;
  } | null;
  user_profile: {
    full_name: string;
  } | null;
  developer_profile: {
    full_name: string;
  } | null;
}

export default function AdminPropertiesPayToOwn() {
  const [contracts, setContracts] = useState<PayToOwnContract[]>([]);
  const [filteredContracts, setFilteredContracts] = useState<PayToOwnContract[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [typeFilter, setTypeFilter] = useState<string>("");
  const { toast } = useToast();

  useEffect(() => {
    fetchPayToOwnContracts();
  }, []);

  useEffect(() => {
    filterContracts();
  }, [contracts, searchTerm, statusFilter, typeFilter]);

  const fetchPayToOwnContracts = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('pay_to_own_contracts')
        .select(`
          *,
          property:properties (
            title,
            location,
            property_type
          ),
          user_profile:profiles!pay_to_own_contracts_user_id_fkey (
            full_name
          ),
          developer_profile:profiles!pay_to_own_contracts_developer_id_fkey (
            full_name
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setContracts((data as any) || []);
    } catch (error) {
      console.error('Error fetching pay-to-own contracts:', error);
      toast({
        title: "Error",
        description: "Failed to fetch pay-to-own contracts",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const filterContracts = () => {
    let filtered = contracts;

    if (searchTerm) {
      filtered = filtered.filter(contract =>
        contract.property?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contract.property?.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contract.user_profile?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contract.developer_profile?.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter && statusFilter !== "all-statuses") {
      filtered = filtered.filter(contract => contract.status === statusFilter);
    }

    if (typeFilter && typeFilter !== "all-types") {
      filtered = filtered.filter(contract => contract.property?.property_type === typeFilter);
    }

    setFilteredContracts(filtered);
  };

  const handleStatusChange = async (contractId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('pay_to_own_contracts')
        .update({ status: newStatus })
        .eq('id', contractId);

      if (error) throw error;

      setContracts(prev => prev.map(contract => 
        contract.id === contractId 
          ? { ...contract, status: newStatus }
          : contract
      ));

      toast({
        title: "Success",
        description: "Contract status updated successfully"
      });
    } catch (error) {
      console.error('Error updating contract status:', error);
      toast({
        title: "Error",
        description: "Failed to update contract status",
        variant: "destructive"
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const statusColors = {
      'active': 'bg-success text-success-foreground',
      'completed': 'bg-secondary text-secondary-foreground',
      'defaulted': 'bg-destructive text-destructive-foreground',
      'pending': 'bg-warning text-warning-foreground',
      'paused': 'bg-muted text-muted-foreground'
    };

    return (
      <Badge className={statusColors[status as keyof typeof statusColors] || statusColors.pending}>
        {status}
      </Badge>
    );
  };

  const calculateStats = () => {
    const activeContracts = contracts.filter(c => c.status === 'active');
    const completedContracts = contracts.filter(c => c.status === 'completed');
    const totalValue = contracts.reduce((sum, c) => sum + c.property_value, 0);
    const totalOutstanding = activeContracts.reduce((sum, c) => sum + c.remaining_balance, 0);
    const avgProgress = activeContracts.length > 0 
      ? activeContracts.reduce((sum, c) => sum + ((c.installments_paid / c.total_installments) * 100), 0) / activeContracts.length 
      : 0;

    return {
      total: contracts.length,
      active: activeContracts.length,
      completed: completedContracts.length,
      totalValue,
      totalOutstanding,
      avgProgress
    };
  };

  const stats = calculateStats();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="border-b pb-4">
          <h1 className="text-2xl font-bold text-foreground">Pay-to-Own Contracts</h1>
          <p className="text-muted-foreground">Manage pay-to-own property contracts and track payment progress</p>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="animate-pulse">Loading pay-to-own contracts...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Pay-to-Own Contracts</h1>
        <p className="text-muted-foreground">Manage pay-to-own property contracts and track payment progress</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Contracts</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.active}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.completed}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Value</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦{stats.totalValue.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Outstanding</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦{stats.totalOutstanding.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Progress</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.avgProgress.toFixed(1)}%</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by property, buyer, or developer..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all-statuses">All Statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="defaulted">Defaulted</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="paused">Paused</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all-types">All Types</SelectItem>
                <SelectItem value="apartment">Apartment</SelectItem>
                <SelectItem value="house">House</SelectItem>
                <SelectItem value="studio">Studio</SelectItem>
                <SelectItem value="duplex">Duplex</SelectItem>
                <SelectItem value="bungalow">Bungalow</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Contracts Table */}
      <Card>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Property</TableHead>
                <TableHead>Buyer</TableHead>
                <TableHead>Developer</TableHead>
                <TableHead>Installment</TableHead>
                <TableHead>Progress</TableHead>
                <TableHead>Remaining</TableHead>
                <TableHead>Next Payment</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredContracts.map((contract) => (
                <TableRow key={contract.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{contract.property?.title || 'N/A'}</div>
                      <div className="text-sm text-muted-foreground">{contract.property?.location || 'N/A'}</div>
                      <div className="text-xs text-muted-foreground capitalize">
                        {contract.property?.property_type || 'N/A'}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{contract.user_profile?.full_name || 'Unknown'}</div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{contract.developer_profile?.full_name || 'Unknown'}</div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">₦{contract.installment_amount.toLocaleString()}</div>
                      <div className="text-xs text-muted-foreground">
                        {contract.interest_rate}% interest
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{contract.installments_paid}/{contract.total_installments}</div>
                      <div className="text-xs text-muted-foreground">
                        {((contract.installments_paid / contract.total_installments) * 100).toFixed(1)}%
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">₦{contract.remaining_balance.toLocaleString()}</div>
                      <div className="text-xs text-muted-foreground">
                        {contract.installments_remaining} payments
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      {new Date(contract.next_payment_due).toLocaleDateString()}
                    </div>
                  </TableCell>
                  <TableCell>{getStatusBadge(contract.status)}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem 
                          onClick={() => handleStatusChange(contract.id, 'active')}
                        >
                          Mark Active
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleStatusChange(contract.id, 'paused')}
                        >
                          Pause Contract
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleStatusChange(contract.id, 'defaulted')}
                        >
                          Mark Defaulted
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleStatusChange(contract.id, 'completed')}
                        >
                          Mark Completed
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {filteredContracts.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No pay-to-own contracts found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}