import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DatePickerWithRange } from '@/components/ui/date-range-picker';
import { useTransactionHistory } from '@/hooks/useTransactionHistory';
import { EndUserTransactions } from './transactions/EndUserTransactions';
import { AgentTransactions } from './transactions/AgentTransactions';
import { AdminTransactions } from './transactions/AdminTransactions';
import { Download, Filter, Search, TrendingUp, Wallet, Clock, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';

interface TransactionHistoryModuleProps {
  userRole: 'end_user' | 'agent' | 'developer' | 'super_admin';
}

export const TransactionHistoryModule = ({ userRole }: TransactionHistoryModuleProps) => {
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [dateRange, setDateRange] = useState<any>();

  const { 
    transactions, 
    summary, 
    loading, 
    fetchTransactions, 
    exportTransactions,
    downloadReceipt,
    releaseEscrow 
  } = useTransactionHistory(userRole);

  const handleFilterChange = () => {
    fetchTransactions({
      status: statusFilter,
      type: typeFilter,
      dateRange,
      searchTerm
    });
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      completed: { variant: 'default' as const, color: 'text-green-600', bg: 'bg-green-50' },
      escrow: { variant: 'secondary' as const, color: 'text-orange-600', bg: 'bg-orange-50' },
      pending: { variant: 'outline' as const, color: 'text-yellow-600', bg: 'bg-yellow-50' },
      refunded: { variant: 'destructive' as const, color: 'text-red-600', bg: 'bg-red-50' },
      cancelled: { variant: 'destructive' as const, color: 'text-gray-600', bg: 'bg-gray-50' }
    };

    const config = variants[status as keyof typeof variants] || variants.pending;
    
    return (
      <Badge variant={config.variant} className={`${config.bg} ${config.color}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const renderSummaryCards = () => {
    if (!summary || userRole === 'end_user') return null;

    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Earnings</p>
                <p className="text-2xl font-bold text-primary">₦{summary.total_earnings?.toLocaleString()}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Escrow</p>
                <p className="text-2xl font-bold text-orange-600">₦{summary.pending_escrow?.toLocaleString()}</p>
              </div>
              <Clock className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Withdrawable</p>
                <p className="text-2xl font-bold text-green-600">₦{summary.withdrawable_balance?.toLocaleString()}</p>
              </div>
              <Wallet className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">This Month</p>
                <p className="text-2xl font-bold text-primary">₦{summary.this_month_earnings?.toLocaleString()}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Transaction History</h1>
          <p className="text-muted-foreground mt-1">
            {userRole === 'end_user' && 'View your property transactions and receipts'}
            {(userRole === 'agent' || userRole === 'developer') && 'Track your earnings and commission payments'}
            {userRole === 'super_admin' && 'Manage all platform transactions and escrow'}
          </p>
        </div>
        <Button onClick={() => exportTransactions('csv')} variant="outline">
          <Download className="w-4 h-4 mr-2" />
          Export CSV
        </Button>
      </div>

      {renderSummaryCards()}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Transactions
            <div className="flex items-center gap-2">
              <Button onClick={handleFilterChange} variant="outline" size="sm">
                <Filter className="w-4 h-4 mr-2" />
                Apply Filters
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search transactions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="escrow">In Escrow</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="refunded">Refunded</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>

            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="escrow">Escrow</SelectItem>
                <SelectItem value="rent">Rent</SelectItem>
                <SelectItem value="sale">Sale</SelectItem>
                <SelectItem value="commission">Commission</SelectItem>
                <SelectItem value="inspection">Inspection</SelectItem>
              </SelectContent>
            </Select>

            <DatePickerWithRange 
              date={dateRange}
              onDateChange={setDateRange}
            />

            <Button onClick={() => exportTransactions('excel')} variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Excel
            </Button>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">All Transactions</TabsTrigger>
              <TabsTrigger value="escrow">Escrow Pending</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
              <TabsTrigger value="refunded">Refunded</TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab} className="mt-6">
              {userRole === 'end_user' && (
                <EndUserTransactions 
                  transactions={transactions.filter(t => 
                    activeTab === 'all' || t.status === activeTab
                  )}
                  onDownloadReceipt={downloadReceipt}
                  getStatusBadge={getStatusBadge}
                />
              )}
              
              {(userRole === 'agent' || userRole === 'developer') && (
                <AgentTransactions 
                  transactions={transactions.filter(t => 
                    activeTab === 'all' || t.status === activeTab
                  )}
                  onDownloadReceipt={downloadReceipt}
                  getStatusBadge={getStatusBadge}
                />
              )}
              
              {userRole === 'super_admin' && (
                <AdminTransactions 
                  transactions={transactions.filter(t => 
                    activeTab === 'all' || t.status === activeTab
                  )}
                  onDownloadReceipt={downloadReceipt}
                  onReleaseEscrow={releaseEscrow}
                  getStatusBadge={getStatusBadge}
                />
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};