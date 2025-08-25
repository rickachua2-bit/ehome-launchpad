import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Download, Filter, DollarSign, TrendingUp } from 'lucide-react';
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface CommissionTransaction {
  id: string;
  booking_reference: string;
  agent_name: string;
  property_title: string;
  total_amount: number;
  commission_amount: number;
  net_amount: number;
  created_at: string;
  release_type: string;
}

interface DateRange {
  from: Date;
  to: Date;
}

export const CommissionReportsView = () => {
  const [transactions, setTransactions] = useState<CommissionTransaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<CommissionTransaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange>({
    from: startOfMonth(new Date()),
    to: endOfMonth(new Date())
  });
  const [agentFilter, setAgentFilter] = useState('');
  const [releaseTypeFilter, setReleaseTypeFilter] = useState('');
  const [agents, setAgents] = useState<Array<{ id: string; name: string }>>([]);

  useEffect(() => {
    fetchTransactions();
    fetchAgents();
  }, [dateRange]);

  useEffect(() => {
    applyFilters();
  }, [transactions, agentFilter, releaseTypeFilter]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('escrow_releases')
        .select(`
          *,
          inspection_bookings!inner(
            booking_reference,
            agent_id
          )
        `)
        .gte('created_at', dateRange.from.toISOString())
        .lte('created_at', dateRange.to.toISOString())
        .gt('platform_commission', 0)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedTransactions: CommissionTransaction[] = data?.map((release: any) => ({
        id: release.id,
        booking_reference: release.inspection_bookings?.booking_reference || 'N/A',
        agent_name: `Agent ${release.inspection_bookings?.agent_id?.slice(-4) || ''}`,
        property_title: 'Inspection Property',
        total_amount: release.amount || 0,
        commission_amount: release.platform_commission || 0,
        net_amount: release.net_amount || 0,
        created_at: release.created_at,
        release_type: release.release_type || 'unknown'
      })) || [];

      setTransactions(formattedTransactions);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      toast({
        title: "Error",
        description: "Failed to load commission reports",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchAgents = async () => {
    try {
      const { data, error } = await supabase
        .from('agents')
        .select('id, name')
        .order('name');

      if (error) throw error;
      setAgents(data || []);
    } catch (error) {
      console.error('Error fetching agents:', error);
    }
  };

  const applyFilters = () => {
    let filtered = [...transactions];

    if (agentFilter) {
      filtered = filtered.filter(t => t.agent_name.toLowerCase().includes(agentFilter.toLowerCase()));
    }

    if (releaseTypeFilter) {
      filtered = filtered.filter(t => t.release_type === releaseTypeFilter);
    }

    setFilteredTransactions(filtered);
  };

  const getTotalCommission = () => {
    return filteredTransactions.reduce((sum, t) => sum + t.commission_amount, 0);
  };

  const getTotalTransactions = () => {
    return filteredTransactions.length;
  };

  const getAverageCommission = () => {
    const total = getTotalCommission();
    const count = getTotalTransactions();
    return count > 0 ? total / count : 0;
  };

  const exportToCSV = () => {
    const headers = [
      'Date',
      'Booking Reference', 
      'Agent Name',
      'Property Title',
      'Total Amount',
      'Commission Amount',
      'Net Amount to Agent',
      'Release Type'
    ];

    const rows = filteredTransactions.map(t => [
      format(new Date(t.created_at), 'yyyy-MM-dd HH:mm'),
      t.booking_reference,
      t.agent_name,
      t.property_title,
      t.total_amount.toFixed(2),
      t.commission_amount.toFixed(2),
      t.net_amount.toFixed(2),
      t.release_type
    ]);

    const csvContent = [headers, ...rows]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `commission-report-${format(dateRange.from, 'yyyy-MM-dd')}-to-${format(dateRange.to, 'yyyy-MM-dd')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const setQuickDateRange = (range: 'thisMonth' | 'lastMonth' | 'last3Months') => {
    const now = new Date();
    
    switch (range) {
      case 'thisMonth':
        setDateRange({
          from: startOfMonth(now),
          to: endOfMonth(now)
        });
        break;
      case 'lastMonth':
        const lastMonth = subMonths(now, 1);
        setDateRange({
          from: startOfMonth(lastMonth),
          to: endOfMonth(lastMonth)
        });
        break;
      case 'last3Months':
        setDateRange({
          from: startOfMonth(subMonths(now, 2)),
          to: endOfMonth(now)
        });
        break;
    }
  };

  const getReleaseTypeBadge = (type: string) => {
    const variants: Record<string, any> = {
      'completion': 'default',
      'auto_release': 'secondary',
      'dispute_resolution': 'destructive',
      'cancellation_refund': 'outline'
    };
    
    return (
      <Badge variant={variants[type] || 'outline'}>
        {type.replace('_', ' ')}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-green-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total Commission</p>
                <p className="text-lg font-bold">₦{getTotalCommission().toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Transactions</p>
                <p className="text-lg font-bold">{getTotalTransactions()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-purple-600" />
              <div>
                <p className="text-sm text-muted-foreground">Average Commission</p>
                <p className="text-lg font-bold">₦{getAverageCommission().toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters & Date Range
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Quick Date Ranges */}
          <div>
            <Label>Quick Select</Label>
            <div className="flex gap-2 mt-2">
              <Button variant="outline" size="sm" onClick={() => setQuickDateRange('thisMonth')}>
                This Month
              </Button>
              <Button variant="outline" size="sm" onClick={() => setQuickDateRange('lastMonth')}>
                Last Month
              </Button>
              <Button variant="outline" size="sm" onClick={() => setQuickDateRange('last3Months')}>
                Last 3 Months
              </Button>
            </div>
          </div>

          {/* Custom Date Range */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>From Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal mt-1",
                      !dateRange.from && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateRange.from ? format(dateRange.from, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={dateRange.from}
                    onSelect={(date) => date && setDateRange(prev => ({ ...prev, from: date }))}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div>
              <Label>To Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal mt-1",
                      !dateRange.to && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateRange.to ? format(dateRange.to, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={dateRange.to}
                    onSelect={(date) => date && setDateRange(prev => ({ ...prev, to: date }))}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Agent and Type Filters */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Filter by Agent</Label>
              <Input
                placeholder="Search agent name..."
                value={agentFilter}
                onChange={(e) => setAgentFilter(e.target.value)}
                className="mt-1"
              />
            </div>

            <div>
              <Label>Release Type</Label>
              <Select value={releaseTypeFilter} onValueChange={setReleaseTypeFilter}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="All types" />
                </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="completion">Completion</SelectItem>
                    <SelectItem value="auto_release">Auto Release</SelectItem>
                  <SelectItem value="dispute_resolution">Dispute Resolution</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button onClick={exportToCSV} className="w-full">
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transactions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Commission Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <DollarSign className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No commission transactions found for the selected period</p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Booking Ref</TableHead>
                    <TableHead>Agent</TableHead>
                    <TableHead>Property</TableHead>
                    <TableHead className="text-right">Total Amount</TableHead>
                    <TableHead className="text-right">Commission</TableHead>
                    <TableHead className="text-right">Net to Agent</TableHead>
                    <TableHead>Type</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTransactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell>
                        {format(new Date(transaction.created_at), 'MMM dd, yyyy HH:mm')}
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {transaction.booking_reference}
                      </TableCell>
                      <TableCell>{transaction.agent_name}</TableCell>
                      <TableCell className="max-w-[200px] truncate">
                        {transaction.property_title}
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        ₦{transaction.total_amount.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right font-medium text-green-600">
                        ₦{transaction.commission_amount.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right font-medium text-blue-600">
                        ₦{transaction.net_amount.toLocaleString()}
                      </TableCell>
                      <TableCell>
                        {getReleaseTypeBadge(transaction.release_type)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};