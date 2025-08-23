import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  FileText, Search, Filter, Eye, AlertTriangle, Pause, Play,
  DollarSign, TrendingUp, Users, Building2, Shield, Clock,
  CheckCircle2, XCircle, Download, RefreshCw, Ban
} from 'lucide-react';
import { useRentToOwn } from '@/hooks/useRentToOwn';
import { usePayToOwn } from '@/hooks/usePayToOwn';
import { useState, useMemo } from 'react';
import { ContractDetailsModal } from '@/components/ContractDetailsModal';

export const AdminContractsManagement = () => {
  const { contracts: rentContracts, loading: rentLoading, formatCurrency } = useRentToOwn();
  const { contracts: payContracts, loading: payLoading } = usePayToOwn();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [developerFilter, setDeveloperFilter] = useState('all');

  // Combine all contracts for admin view
  const allContracts = useMemo(() => [
    ...rentContracts.map(c => ({ ...c, contract_type: 'rent-to-own' as const })),
    ...payContracts.map(c => ({ ...c, contract_type: 'pay-to-own' as const }))
  ], [rentContracts, payContracts]);

  // Filter contracts
  const filteredContracts = useMemo(() => {
    return allContracts.filter(contract => {
      const matchesSearch = 
        contract.properties?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contract.properties?.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contract.id.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || contract.status === statusFilter;
      const matchesType = typeFilter === 'all' || contract.contract_type === typeFilter;
      
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [allContracts, searchTerm, statusFilter, typeFilter]);

  // Calculate global metrics
  const globalMetrics = useMemo(() => {
    const totalContracts = allContracts.length;
    const activeContracts = allContracts.filter(c => c.status === 'active').length;
    const completedContracts = allContracts.filter(c => c.status === 'completed').length;
    const defaultedContracts = allContracts.filter(c => c.status === 'defaulted').length;
    
    const totalPropertyValue = allContracts.reduce((sum, c) => sum + c.property_value, 0);
    const totalPaymentsCollected = allContracts.reduce((sum, c) => sum + (c.total_paid || 0), 0);
    
    // Assume 5% platform commission
    const platformCommission = 0.05;
    const totalRevenue = totalPaymentsCollected * platformCommission;
    
    // Calculate escrow balance (funds waiting to be released)
    const totalEscrowBalance = allContracts
      .filter(c => c.status === 'active')
      .reduce((sum, c) => sum + (c.total_paid || 0), 0);

    const overdueContracts = allContracts.filter(c => {
      if (c.status !== 'active') return false;
      const dueDate = new Date(c.next_payment_due);
      return dueDate < new Date();
    }).length;

    return {
      totalContracts,
      activeContracts,
      completedContracts,
      defaultedContracts,
      overdueContracts,
      totalPropertyValue,
      totalPaymentsCollected,
      totalRevenue,
      totalEscrowBalance,
      complianceRate: activeContracts > 0 ? ((activeContracts - overdueContracts) / activeContracts * 100) : 100
    };
  }, [allContracts]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <Clock className="h-4 w-4 text-blue-500" />;
      case 'completed':
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'defaulted':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: string, isOverdue = false) => {
    if (isOverdue) {
      return <Badge variant="destructive">Overdue</Badge>;
    }

    const variants = {
      active: 'default',
      completed: 'secondary',
      defaulted: 'destructive',
    } as const;

    return (
      <Badge variant={variants[status as keyof typeof variants] || 'outline'}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const isOverdue = (contract: any) => {
    if (contract.status !== 'active') return false;
    const dueDate = new Date(contract.next_payment_due);
    return dueDate < new Date();
  };

  const getProgress = (contract: any) => {
    if (contract.contract_type === 'rent-to-own') {
      return (contract.total_paid || 0) / contract.property_value * 100;
    } else {
      return (contract.installments_paid || 0) / (contract.total_installments || 1) * 100;
    }
  };

  const handleContractAction = async (contractId: string, action: 'suspend' | 'resume' | 'terminate') => {
    // This would call an admin edge function to handle contract actions
    console.log(`Admin action: ${action} on contract ${contractId}`);
    // TODO: Implement admin contract management edge function
  };

  if (rentLoading || payLoading) {
    return (
      <div className="space-y-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-32 bg-muted animate-pulse rounded-lg"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Global Overview Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
        <Card className="bg-gradient-to-br from-blue-50 to-white border-blue-100">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-700">
              Total Contracts
            </CardTitle>
            <FileText className="h-5 w-5 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-900">{globalMetrics.totalContracts}</div>
            <p className="text-xs text-blue-600">
              {globalMetrics.activeContracts} active, {globalMetrics.completedContracts} completed
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-white border-purple-100">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-purple-700">
              Property Value
            </CardTitle>
            <Building2 className="h-5 w-5 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-900">
              {formatCurrency(globalMetrics.totalPropertyValue)}
            </div>
            <p className="text-xs text-purple-600">Under financing</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-white border-green-100">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-700">
              Payments Collected
            </CardTitle>
            <DollarSign className="h-5 w-5 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-900">
              {formatCurrency(globalMetrics.totalPaymentsCollected)}
            </div>
            <p className="text-xs text-green-600">Total user payments</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-white border-orange-100">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-orange-700">
              Escrow Balance
            </CardTitle>
            <Shield className="h-5 w-5 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-900">
              {formatCurrency(globalMetrics.totalEscrowBalance)}
            </div>
            <p className="text-xs text-orange-600">Awaiting release</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-50 to-white border-emerald-100">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-emerald-700">
              Platform Revenue
            </CardTitle>
            <TrendingUp className="h-5 w-5 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-900">
              {formatCurrency(globalMetrics.totalRevenue)}
            </div>
            <p className="text-xs text-emerald-600">5% commission earned</p>
          </CardContent>
        </Card>
      </div>

      {/* Performance Overview */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Payment Compliance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>On-Time Payments</span>
                <span className="font-semibold">{globalMetrics.complianceRate.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-secondary rounded-full h-3">
                <div 
                  className="bg-green-500 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${globalMetrics.complianceRate}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Contract Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  Active
                </span>
                <span className="font-semibold">{globalMetrics.activeContracts}</span>
              </div>
              <div className="flex justify-between">
                <span className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  Overdue
                </span>
                <span className="font-semibold">{globalMetrics.overdueContracts}</span>
              </div>
              <div className="flex justify-between">
                <span className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  Completed
                </span>
                <span className="font-semibold">{globalMetrics.completedContracts}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Risk Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">High Risk Contracts</span>
                <Badge variant="destructive">{globalMetrics.overdueContracts}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Defaulted Contracts</span>
                <Badge variant="outline">{globalMetrics.defaultedContracts}</Badge>
              </div>
              <Button variant="outline" size="sm" className="w-full">
                <AlertTriangle className="h-4 w-4 mr-2" />
                Review Risk Cases
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Contract Management Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Contract Management
              </CardTitle>
              <CardDescription>
                Monitor and manage all financing contracts across the platform
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export All
              </Button>
              <Button variant="outline" size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Filters */}
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by property, ID, or location..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="defaulted">Defaulted</SelectItem>
              </SelectContent>
            </Select>

            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="rent-to-own">Rent-to-Own</SelectItem>
                <SelectItem value="pay-to-own">Pay-to-Own</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Contracts Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Contract ID</TableHead>
                  <TableHead>Property</TableHead>
                  <TableHead>Developer</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Progress</TableHead>
                  <TableHead>Amount Paid</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredContracts.map((contract) => {
                  const progress = getProgress(contract);
                  const overdue = isOverdue(contract);
                  
                  return (
                    <TableRow key={contract.id}>
                      <TableCell className="font-mono text-sm">
                        {contract.id.slice(0, 8)}...
                      </TableCell>
                      
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={contract.properties?.images?.[0]} />
                            <AvatarFallback>{contract.properties?.title?.charAt(0) || 'P'}</AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium text-sm">{contract.properties?.title || 'Property'}</div>
                            <div className="text-xs text-muted-foreground">
                              {contract.properties?.location}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      
                      <TableCell>
                        <div className="text-sm">
                          <div className="font-medium">Developer Name</div>
                          <div className="text-muted-foreground">ID: {contract.developer_id?.slice(0, 8)}</div>
                        </div>
                      </TableCell>
                      
                      <TableCell>
                        <div className="text-sm">
                          <div className="font-medium">User Name</div>
                          <div className="text-muted-foreground">ID: {contract.user_id?.slice(0, 8)}</div>
                        </div>
                      </TableCell>
                      
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {contract.contract_type.replace('-', ' ')}
                        </Badge>
                      </TableCell>
                      
                      <TableCell>
                        <div className="space-y-1 min-w-[100px]">
                          <div className="text-xs text-right">{progress.toFixed(1)}%</div>
                          <div className="w-full bg-secondary rounded-full h-2">
                            <div 
                              className="bg-primary h-2 rounded-full transition-all"
                              style={{ width: `${Math.min(progress, 100)}%` }}
                            />
                          </div>
                        </div>
                      </TableCell>
                      
                      <TableCell className="font-medium">
                        {formatCurrency(contract.total_paid || 0)}
                      </TableCell>
                      
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getStatusIcon(contract.status)}
                          {getStatusBadge(contract.status, overdue)}
                        </div>
                      </TableCell>
                      
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <ContractDetailsModal 
                            contract={contract}
                            trigger={
                              <Button variant="outline" size="sm">
                                <Eye className="h-4 w-4" />
                              </Button>
                            }
                          />
                          
                          {contract.status === 'active' && (
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleContractAction(contract.id, 'suspend')}
                            >
                              <Pause className="h-4 w-4" />
                            </Button>
                          )}
                          
                          {overdue && (
                            <Button 
                              variant="destructive" 
                              size="sm"
                              onClick={() => handleContractAction(contract.id, 'terminate')}
                            >
                              <Ban className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {filteredContracts.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No contracts found matching your criteria.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};