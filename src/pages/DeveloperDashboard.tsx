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
  Plus, Activity, Zap, Wallet, Bell, ArrowUpRight, Crown
} from 'lucide-react';
import { useRentToOwn } from '@/hooks/useRentToOwn';
import { usePayToOwn } from '@/hooks/usePayToOwn';
import { ContractDetailsModal } from '@/components/ContractDetailsModal';
import { DeveloperStatementsOverview } from '@/components/DeveloperStatementsOverview';
import { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ModernStatsCard } from '@/components/shared/ModernStatsCard';
import { KycProgressBar } from '@/components/KycProgressBar';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { useNavigate } from 'react-router-dom';

export const DeveloperDashboard = () => {
  const { user } = useCustomAuth();
  const navigate = useNavigate();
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
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/3">
      <div className="space-y-6 p-4 lg:p-6">
        
        {/* Top Section - Header Row */}
        <div className="grid gap-4 lg:grid-cols-12 lg:gap-6">
          {/* Greeting & Profile */}
          <div className="lg:col-span-6">
            <Card className="border-0 shadow-soft bg-gradient-to-r from-primary/10 via-primary/5 to-accent/5 h-full">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <Avatar className="h-14 w-14 border-2 border-primary/20">
                    <AvatarFallback className="bg-primary/10 text-primary font-semibold text-lg">
                      {user?.name?.charAt(0) || 'D'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h1 className="text-2xl font-bold text-gradient">Good morning!</h1>
                    <p className="text-foreground font-medium">{user?.name || 'Developer'}</p>
                    <Badge className="mt-2">Developer</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* KYC Tier Summary */}
          <div className="lg:col-span-3">
            <Card className="border-0 shadow-soft h-full">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <Shield className="h-5 w-5 text-primary" />
                  <span className="font-semibold">Tier 2 Developer</span>
                </div>
                <div className="space-y-2">
                  <Progress value={66} className="h-2" />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Advanced Verified</span>
                    <span>66%</span>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="w-full mt-3">
                  Upgrade Tier
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Wallet Balance */}
          <div className="lg:col-span-3">
            <Card className="border-0 shadow-soft bg-gradient-to-br from-primary/5 to-accent/5 h-full">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <Wallet className="h-5 w-5 text-primary" />
                  <Button variant="ghost" size="sm" className="h-auto p-1">
                    <ArrowUpRight className="h-4 w-4" />
                  </Button>
                </div>
                <div className="space-y-1">
                  <p className="text-2xl font-bold text-primary">{formatCurrency(portfolioMetrics.totalEarnings)}</p>
                  <p className="text-sm text-muted-foreground">Total Earnings</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Quick Actions - Large Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="group cursor-pointer overflow-hidden border-0 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-1">
            <CardContent className="p-6 text-center bg-gradient-to-br from-primary to-primary-dark text-white" onClick={() => navigate('/property-form')}>
              <div className="flex flex-col items-center gap-3">
                <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors">
                  <Plus className="h-8 w-8" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">New Contract</h3>
                  <p className="text-white/80 text-sm">Create new deal</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="group cursor-pointer overflow-hidden border-0 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-1">
            <CardContent className="p-6 text-center bg-gradient-to-br from-accent to-accent/80" onClick={() => navigate('/dashboard/developer/contracts')}>
              <div className="flex flex-col items-center gap-3">
                <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors">
                  <FileText className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-white">Contracts</h3>
                  <p className="text-white/80 text-sm">{portfolioMetrics.totalContracts} active</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="group cursor-pointer overflow-hidden border-0 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-1">
            <CardContent className="p-6 text-center bg-gradient-to-br from-blue-500 to-blue-600" onClick={() => navigate('/dashboard/developer/analytics')}>
              <div className="flex flex-col items-center gap-3">
                <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors">
                  <BarChart3 className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-white">Analytics</h3>
                  <p className="text-white/80 text-sm">Portfolio insights</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="group cursor-pointer overflow-hidden border-0 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-1">
            <CardContent className="p-6 text-center bg-gradient-to-br from-purple-500 to-purple-600" onClick={() => navigate('/dashboard/developer/profile')}>
              <div className="flex flex-col items-center gap-3">
                <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors">
                  <Crown className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-white">Upgrade</h3>
                  <p className="text-white/80 text-sm">Premium features</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Stats & Analytics Row */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <ModernStatsCard
            title="Active Contracts"
            value={portfolioMetrics.totalContracts.toString()}
            trend="neutral"
            description={`${portfolioMetrics.activeContracts} active`}
            icon={Building2}
            className="border-0 shadow-soft hover:shadow-medium transition-all duration-300"
          />

          <ModernStatsCard
            title="Portfolio Value"
            value={formatCurrency(portfolioMetrics.totalValue)}
            trend="up"
            description="Total contract value"
            icon={DollarSign}
            className="border-0 shadow-soft hover:shadow-medium transition-all duration-300"
          />

          <ModernStatsCard
            title="Completed Deals"
            value={portfolioMetrics.completedContracts.toString()}
            trend="up"
            description="Successfully completed"
            icon={CheckCircle2}
            className="border-0 shadow-soft hover:shadow-medium transition-all duration-300"
          />

          <ModernStatsCard
            title="Payment Rate"
            value={`${portfolioMetrics.onTimePaymentRate.toFixed(0)}%`}
            trend={portfolioMetrics.onTimePaymentRate > 90 ? "up" : "neutral"}
            description="On-time payments"
            icon={TrendingUp}
            className="border-0 shadow-soft hover:shadow-medium transition-all duration-300"
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Contract Portfolio - Left Column */}
          <div className="lg:col-span-8 space-y-6">
            {/* Performance Metrics */}
            <div className="grid gap-6 md:grid-cols-2">
              <Card className="border-0 shadow-soft">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Payment Performance
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">On-Time Payment Rate</span>
                    <span className="text-lg font-bold text-primary">
                      {portfolioMetrics.onTimePaymentRate.toFixed(1)}%
                    </span>
                  </div>
                  <Progress value={portfolioMetrics.onTimePaymentRate} className="h-3" />
                  
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary">{portfolioMetrics.activeContracts - portfolioMetrics.overdueContracts}</div>
                      <div className="text-muted-foreground">On Time</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-red-600">{portfolioMetrics.overdueContracts}</div>
                      <div className="text-muted-foreground">Overdue</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">{portfolioMetrics.completedContracts}</div>
                      <div className="text-muted-foreground">Completed</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-soft">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5" />
                    Earnings Overview
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Total Earnings</span>
                      <span className="font-semibold">{formatCurrency(portfolioMetrics.totalEarnings)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Pending Escrow</span>
                      <span className="font-semibold text-orange-600">{formatCurrency(portfolioMetrics.pendingEscrow)}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t">
                      <span className="text-sm font-medium">Available</span>
                      <span className="font-bold text-primary">{formatCurrency(portfolioMetrics.totalEarnings - portfolioMetrics.pendingEscrow)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Contracts */}
            <Card className="border-0 shadow-soft">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl">Recent Contracts</CardTitle>
                    <CardDescription>Your latest financing deals</CardDescription>
                  </div>
                  <Button size="sm" onClick={() => navigate('/property-form')}>
                    <Plus className="h-4 w-4 mr-2" />
                    New Contract
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {filteredContracts.length > 0 ? (
                  <div className="space-y-4">
                    {filteredContracts.slice(0, 5).map((contract) => (
                      <Card key={contract.id} className="border shadow-soft">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <Avatar className="h-10 w-10">
                                <AvatarFallback>{contract.properties?.title?.charAt(0) || 'P'}</AvatarFallback>
                              </Avatar>
                              <div>
                                <h4 className="font-semibold">{contract.properties?.title}</h4>
                                <p className="text-sm text-muted-foreground">
                                  {contract.contract_type === 'rent-to-own' ? 'Rent-to-Own' : 'Pay-to-Own'}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold">{formatCurrency(contract.property_value)}</p>
                              {getStatusBadge(contract.status, isOverdue(contract))}
                            </div>
                          </div>
                          <div className="mt-3">
                            <div className="flex justify-between text-sm mb-1">
                              <span>Progress</span>
                              <span>{getProgress(contract).toFixed(1)}%</span>
                            </div>
                            <Progress value={getProgress(contract)} className="h-2" />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No contracts yet</h3>
                    <p className="text-muted-foreground mb-4">Create your first financing contract</p>
                    <Button onClick={() => navigate('/property-form')}>
                      <Plus className="h-4 w-4 mr-2" />
                      New Contract
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            {/* Upcoming Payments */}
            <Card className="border-0 shadow-soft">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Upcoming Payments
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {upcomingPayments.slice(0, 4).map((contract) => (
                    <div key={contract.id} className="flex items-center justify-between p-3 border rounded-lg">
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
                  {upcomingPayments.length === 0 && (
                    <div className="text-center py-8">
                      <Calendar className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">No upcoming payments</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Notifications Panel */}
            <Card className="border-0 shadow-soft">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-center py-8">
                    <Bell className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">All caught up!</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeveloperDashboard;