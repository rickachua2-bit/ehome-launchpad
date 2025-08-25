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
  XCircle, BarChart3, PieChart, Filter, Search, ArrowUpDown,
  Plus, Activity, Zap
} from 'lucide-react';
import { useRentToOwn } from '@/hooks/useRentToOwn';
import { usePayToOwn } from '@/hooks/usePayToOwn';
import { ContractDetailsModal } from '@/components/ContractDetailsModal';
import { DeveloperStatementsOverview } from '@/components/DeveloperStatementsOverview';
import { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ModernStatsCard } from '@/components/ModernStatsCard';
import { ActivityFeed } from '@/components/ActivityFeed';
import { KycProgressBar } from '@/components/KycProgressBar';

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
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary/10 via-primary/5 to-accent/5 p-6 lg:p-8">
        <div className="relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-primary/20 backdrop-blur-sm">
                  <Building2 className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gradient">Developer Dashboard</h1>
                  <p className="text-muted-foreground text-lg">
                    Manage your property financing portfolio and track earnings
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <Button className="bg-primary hover:bg-primary-dark">
                <Plus className="h-4 w-4 mr-2" />
                New Contract
              </Button>
            </div>
          </div>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute -top-4 -right-4 w-24 h-24 bg-primary/10 rounded-full blur-2xl"></div>
        <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-accent/10 rounded-full blur-2xl"></div>
      </div>

      {/* Modern Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <ModernStatsCard
          title="Active Contracts"
          value={portfolioMetrics.totalContracts.toString()}
          change={`${portfolioMetrics.activeContracts} active, ${portfolioMetrics.completedContracts} completed`}
          changeType="neutral"
          icon={Building2}
          gradient="from-primary/10 to-primary/5"
        />

        <ModernStatsCard
          title="Portfolio Value"
          value={formatCurrency(portfolioMetrics.totalValue)}
          change="Total contract value"
          changeType="neutral"
          icon={DollarSign}
          gradient="from-accent/10 to-accent/5"
        />

        <ModernStatsCard
          title="Earnings to Date"
          value={formatCurrency(portfolioMetrics.totalEarnings)}
          change="After 5% platform fee"
          changeType="increase"
          icon={TrendingUp}
          gradient="from-emerald-50 to-emerald-25"
        />

        <ModernStatsCard
          title="Pending Escrow"
          value={formatCurrency(portfolioMetrics.pendingEscrow)}
          change="Awaiting release"
          changeType="neutral"
          icon={Shield}
          gradient="from-blue-50 to-blue-25"
        />
      </div>

      {/* KYC Progress */}
      <Card className="border-0 shadow-soft bg-gradient-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary" />
            Developer Verification Status
          </CardTitle>
          <CardDescription>
            Complete verification to unlock advanced developer features
          </CardDescription>
        </CardHeader>
        <CardContent>
          <KycProgressBar currentTier="2" />
        </CardContent>
      </Card>

      {/* Activity Feed */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <ActivityFeed 
            activities={[
              {
                id: '1',
                title: 'Contract payment received',
                description: `Payment of ${formatCurrency(250000)} received for Victoria Island property`,
                timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
                type: 'payment'
              },
              {
                id: '2',
                title: 'New rent-to-own contract',
                description: 'Contract signed for 3-bedroom apartment in Lekki',
                timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
                type: 'payment'
              }
            ]}
          />
        </div>

        <div className="space-y-6">
          <Card className="border-0 shadow-soft">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                Portfolio Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">This Month</span>
                <Badge variant="secondary" className="bg-primary/10 text-primary">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  +18%
                </Badge>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm">On-Time Payments</span>
                  <span className="font-semibold">{portfolioMetrics.onTimePaymentRate.toFixed(0)}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Active Contracts</span>
                  <span className="font-semibold">{portfolioMetrics.activeContracts}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Completed Contracts</span>
                  <span className="font-semibold">{portfolioMetrics.completedContracts}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 bg-muted/50 backdrop-blur-sm">
          <TabsTrigger value="overview" className="data-[state=active]:bg-primary data-[state=active]:text-white">
            Portfolio Overview
          </TabsTrigger>
          <TabsTrigger value="statements" className="data-[state=active]:bg-primary data-[state=active]:text-white">
            Monthly Statements
          </TabsTrigger>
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