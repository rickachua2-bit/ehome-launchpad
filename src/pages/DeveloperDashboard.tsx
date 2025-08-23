import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Building2, DollarSign, TrendingUp, AlertTriangle, Calendar, 
  Users, Download, Eye, FileText, Shield, Clock, CheckCircle2,
  XCircle, BarChart3, PieChart, Filter, Search, ArrowUpDown
} from 'lucide-react';
import { useRentToOwn } from '@/hooks/useRentToOwn';
import { usePayToOwn } from '@/hooks/usePayToOwn';
import { ContractDetailsModal } from '@/components/ContractDetailsModal';
import { DeveloperStatementsOverview } from '@/components/DeveloperStatementsOverview';
import { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export const DeveloperDashboard = () => {
  const { contracts: rentContracts, loading: rentLoading, formatCurrency } = useRentToOwn();
  const { contracts: payContracts, loading: payLoading } = usePayToOwn();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [contractTypeFilter, setContractTypeFilter] = useState('all');

  // Combine all contracts with type information
  const allContracts = useMemo(() => [
    ...rentContracts.map(c => ({ ...c, contract_type: 'rent-to-own' as const })),
    ...payContracts.map(c => ({ ...c, contract_type: 'pay-to-own' as const }))
  ], [rentContracts, payContracts]);

  // Filter contracts based on search and filters
  const filteredContracts = useMemo(() => {
    return allContracts.filter(contract => {
      const matchesSearch = contract.properties?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           contract.properties?.location?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || contract.status === statusFilter;
      const matchesType = contractTypeFilter === 'all' || contract.contract_type === contractTypeFilter;
      
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [allContracts, searchTerm, statusFilter, contractTypeFilter]);

  // Calculate portfolio metrics
  const portfolioMetrics = useMemo(() => {
    const totalContracts = allContracts.length;
    const totalValue = allContracts.reduce((sum, contract) => sum + contract.property_value, 0);
    const totalEarningsBeforeCommission = allContracts.reduce((sum, contract) => sum + (contract.total_paid || 0), 0);
    const platformCommissionRate = 0.05; // 5% platform commission
    const totalEarnings = totalEarningsBeforeCommission * (1 - platformCommissionRate);
    const pendingEscrow = allContracts
      .filter(c => c.status === 'active')
      .reduce((sum, contract) => sum + (contract.total_paid || 0), 0) * platformCommissionRate;
    
    const activeContracts = allContracts.filter(c => c.status === 'active');
    const completedContracts = allContracts.filter(c => c.status === 'completed');
    const overdueContracts = allContracts.filter(c => {
      if (c.status !== 'active') return false;
      const dueDate = new Date(c.next_payment_due);
      return dueDate < new Date();
    });

    return {
      totalContracts,
      totalValue,
      totalEarnings,
      pendingEscrow,
      activeContracts: activeContracts.length,
      completedContracts: completedContracts.length,
      overdueContracts: overdueContracts.length,
      onTimePaymentRate: activeContracts.length > 0 
        ? ((activeContracts.length - overdueContracts.length) / activeContracts.length) * 100
        : 100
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

  const getProgress = (contract: any) => {
    if (contract.contract_type === 'rent-to-own') {
      return (contract.total_paid || 0) / contract.property_value * 100;
    } else {
      return (contract.installments_paid || 0) / (contract.total_installments || 1) * 100;
    }
  };

  const isOverdue = (contract: any) => {
    if (contract.status !== 'active') return false;
    const dueDate = new Date(contract.next_payment_due);
    return dueDate < new Date();
  };

  const upcomingPayments = allContracts
    .filter(c => c.status === 'active')
    .sort((a, b) => new Date(a.next_payment_due).getTime() - new Date(b.next_payment_due).getTime())
    .slice(0, 5);

  if (rentLoading || payLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-32 bg-muted animate-pulse rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col space-y-2">
        <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
          Developer Dashboard
        </h1>
        <p className="text-muted-foreground text-lg">
          Manage your property financing portfolio and track earnings
        </p>
      </div>

      {/* Portfolio Overview */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-gradient-to-br from-blue-50 to-white border-blue-100 hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-700">
              Active Contracts
            </CardTitle>
            <Building2 className="h-5 w-5 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-900">{portfolioMetrics.totalContracts}</div>
            <p className="text-xs text-blue-600">
              {portfolioMetrics.activeContracts} active, {portfolioMetrics.completedContracts} completed
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-white border-green-100 hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-700">
              Portfolio Value
            </CardTitle>
            <DollarSign className="h-5 w-5 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-900">{formatCurrency(portfolioMetrics.totalValue)}</div>
            <p className="text-xs text-green-600">
              Total contract value
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-white border-purple-100 hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-purple-700">
              Earnings to Date
            </CardTitle>
            <TrendingUp className="h-5 w-5 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-900">{formatCurrency(portfolioMetrics.totalEarnings)}</div>
            <p className="text-xs text-purple-600">
              After 5% platform fee
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-white border-orange-100 hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-orange-700">
              Pending Escrow
            </CardTitle>
            <Shield className="h-5 w-5 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-900">{formatCurrency(portfolioMetrics.pendingEscrow)}</div>
            <p className="text-xs text-orange-600">
              Awaiting release
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="overview">Portfolio Overview</TabsTrigger>
          <TabsTrigger value="statements">Monthly Statements</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Performance Metrics */}
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Payment Performance
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">On-Time Payment Rate</span>
                  <span className="text-lg font-bold text-green-600">
                    {portfolioMetrics.onTimePaymentRate.toFixed(1)}%
                  </span>
                </div>
                <Progress value={portfolioMetrics.onTimePaymentRate} className="h-3" />
                
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{portfolioMetrics.activeContracts - portfolioMetrics.overdueContracts}</div>
                    <div className="text-muted-foreground">On Time</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-red-600">{portfolioMetrics.overdueContracts}</div>
                    <div className="text-muted-foreground">Overdue</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{portfolioMetrics.completedContracts}</div>
                    <div className="text-muted-foreground">Completed</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Upcoming Payments
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {upcomingPayments.slice(0, 4).map((contract) => (
                    <div key={contract.id} className="flex items-center justify-between p-2 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback>{contract.properties?.title?.charAt(0) || 'P'}</AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium text-sm">{contract.properties?.title}</div>
                          <div className="text-xs text-muted-foreground">
                            Due {new Date(contract.next_payment_due).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-sm">
                          {formatCurrency(
                            contract.contract_type === 'rent-to-own' 
                              ? (contract as any).monthly_rent 
                              : (contract as any).installment_amount
                          )}
                        </div>
                        {isOverdue(contract) && (
                          <Badge variant="destructive" className="text-xs">Overdue</Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Contract Management */}
          <Card>
            <CardHeader>
              <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Contract Management
                </CardTitle>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    Export Report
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
                      placeholder="Search properties..."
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

                <Select value={contractTypeFilter} onValueChange={setContractTypeFilter}>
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
                      <TableHead>Property</TableHead>
                      <TableHead>Contract Type</TableHead>
                      <TableHead>Progress</TableHead>
                      <TableHead>Amount Paid</TableHead>
                      <TableHead>Next Payment</TableHead>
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
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-10 w-10">
                                <AvatarImage src={contract.properties?.images?.[0]} />
                                <AvatarFallback>{contract.properties?.title?.charAt(0) || 'P'}</AvatarFallback>
                              </Avatar>
                              <div>
                                <div className="font-medium">{contract.properties?.title || 'Property'}</div>
                                <div className="text-sm text-muted-foreground">
                                  {contract.properties?.location}
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          
                          <TableCell>
                            <Badge variant="outline" className="capitalize">
                              {contract.contract_type.replace('-', ' ')}
                            </Badge>
                          </TableCell>
                          
                          <TableCell>
                            <div className="space-y-1 min-w-[120px]">
                              <div className="flex justify-between text-sm">
                                <span>{progress.toFixed(1)}%</span>
                              </div>
                              <Progress value={progress} className="h-2" />
                            </div>
                          </TableCell>
                          
                          <TableCell className="font-medium">
                            {formatCurrency(contract.total_paid || 0)}
                          </TableCell>
                          
                          <TableCell>
                            <div className="space-y-1">
                              <div className="text-sm">
                                {new Date(contract.next_payment_due).toLocaleDateString()}
                              </div>
                              <div className="font-medium">
                                {formatCurrency(
                                  contract.contract_type === 'rent-to-own' 
                                    ? (contract as any).monthly_rent 
                                    : (contract as any).installment_amount
                                )}
                              </div>
                            </div>
                          </TableCell>
                          
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getStatusIcon(contract.status)}
                              {getStatusBadge(contract.status, overdue)}
                            </div>
                          </TableCell>
                          
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <ContractDetailsModal 
                                contract={contract}
                                trigger={
                                  <Button variant="outline" size="sm">
                                    <Eye className="h-4 w-4 mr-1" />
                                    View
                                  </Button>
                                }
                              />
                              {overdue && (
                                <Button variant="destructive" size="sm">
                                  <AlertTriangle className="h-4 w-4 mr-1" />
                                  Flag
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
        </TabsContent>

        <TabsContent value="statements">
          <DeveloperStatementsOverview />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DeveloperDashboard;