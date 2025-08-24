import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from "recharts";
import {
  FileText,
  Shield,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Download,
  Search,
  Calendar,
  Users,
  DollarSign,
  Flag
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface LegalServiceRequest {
  id: string;
  user_id: string;
  service_type: string;
  pricing_tier: string;
  status: string;
  pricing_amount: number;
  created_at: string;
  completed_at?: string;
  user_name?: string;
  admin_remarks?: string;
  payment_status: string;
  document_type: string;
  request_reference: string;
}

interface LegalMetrics {
  totalRequests: number;
  completedRequests: number;
  pendingRequests: number;
  rejectedRequests: number;
  suspiciousCases: number;
  totalRevenue: number;
  monthlyRevenue: number;
  averageProcessingTime: number;
}

const revenueByTierData = [
  { tier: "Basic (₦25k)", amount: 2500000, count: 100, color: "hsl(var(--primary))" },
  { tier: "Standard (₦50k)", amount: 4000000, count: 80, color: "hsl(var(--accent))" },
  { tier: "Premium (₦100k)", amount: 3000000, count: 30, color: "hsl(var(--success))" }
];

const monthlyTrendData = [
  { month: "Aug", requests: 45, fraud: 3, revenue: 2250000 },
  { month: "Sep", requests: 67, fraud: 5, revenue: 3350000 },
  { month: "Oct", requests: 89, fraud: 7, revenue: 4450000 },
  { month: "Nov", requests: 134, fraud: 12, revenue: 6700000 },
  { month: "Dec", requests: 156, fraud: 8, revenue: 7800000 },
  { month: "Jan", requests: 210, fraud: 15, revenue: 9500000 }
];

export function AdminLegalServicesReports() {
  const [requests, setRequests] = useState<LegalServiceRequest[]>([]);
  const [metrics, setMetrics] = useState<LegalMetrics>({
    totalRequests: 0,
    completedRequests: 0,
    pendingRequests: 0,
    rejectedRequests: 0,
    suspiciousCases: 0,
    totalRevenue: 0,
    monthlyRevenue: 0,
    averageProcessingTime: 0
  });
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const { toast } = useToast();

  useEffect(() => {
    fetchLegalServicesData();
  }, [dateRange]);

  const fetchLegalServicesData = async () => {
    try {
      setLoading(true);
      
      // Calculate date range
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - parseInt(dateRange));

      // Fetch legal services requests
      let query = supabase
        .from('legal_services_requests')
        .select('*')
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString())
        .order('created_at', { ascending: false });

      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter);
      }

      const { data: requestsData, error } = await query;

      if (error) throw error;

      // Fetch user profiles separately to get names
      const userIds = [...new Set(requestsData?.map(r => r.user_id) || [])];
      const { data: profilesData } = await supabase
        .from('profiles')
        .select('user_id, full_name')
        .in('user_id', userIds);

      const profilesMap = new Map(profilesData?.map(p => [p.user_id, p.full_name]) || []);

      // Process requests data
      const processedRequests = requestsData?.map(request => ({
        ...request,
        user_name: profilesMap.get(request.user_id) || 'Unknown User'
      })) || [];

      setRequests(processedRequests);

      // Calculate metrics
      const totalRequests = processedRequests.length;
      const completedRequests = processedRequests.filter(r => r.status === 'completed').length;
      const pendingRequests = processedRequests.filter(r => r.status === 'pending' || r.status === 'in_review').length;
      const rejectedRequests = processedRequests.filter(r => r.status === 'rejected').length;
      // Count suspicious cases based on admin remarks containing fraud-related keywords
      const suspiciousCases = processedRequests.filter(r => 
        r.admin_remarks?.toLowerCase().includes('fraud') || 
        r.admin_remarks?.toLowerCase().includes('suspicious') ||
        r.admin_remarks?.toLowerCase().includes('invalid')
      ).length;
      
      const totalRevenue = processedRequests
        .filter(r => r.status === 'completed')
        .reduce((sum, r) => sum + r.pricing_amount, 0);

      // Calculate monthly revenue (last 30 days)
      const monthStart = new Date();
      monthStart.setDate(monthStart.getDate() - 30);
      const monthlyRevenue = processedRequests
        .filter(r => r.status === 'completed' && new Date(r.created_at) >= monthStart)
        .reduce((sum, r) => sum + r.pricing_amount, 0);

      // Calculate average processing time for completed requests
      const completedWithTime = processedRequests.filter(r => r.status === 'completed');
      const averageProcessingTime = completedWithTime.length > 0 
        ? completedWithTime.reduce((sum, r) => {
            const days = Math.floor((new Date().getTime() - new Date(r.created_at).getTime()) / (1000 * 3600 * 24));
            return sum + days;
          }, 0) / completedWithTime.length 
        : 0;

      setMetrics({
        totalRequests,
        completedRequests,
        pendingRequests,
        rejectedRequests,
        suspiciousCases,
        totalRevenue,
        monthlyRevenue,
        averageProcessingTime
      });

    } catch (error) {
      console.error('Error fetching legal services data:', error);
      toast({
        title: "Error",
        description: "Failed to fetch legal services data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = () => {
    const csvData = requests.map(request => ({
      'Request ID': request.id,
      'Reference': request.request_reference,
      'User Name': request.user_name,
      'Service Type': request.service_type,
      'Document Type': request.document_type,
      'Pricing Tier': request.pricing_tier,
      'Amount': request.pricing_amount,
      'Status': request.status,
      'Payment Status': request.payment_status,
      'Date Submitted': new Date(request.created_at).toLocaleDateString(),
      'Admin Remarks': request.admin_remarks || ''
    }));

    const csvContent = [
      Object.keys(csvData[0] || {}).join(','),
      ...csvData.map(row => Object.values(row).map(value => `"${value}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `legal_services_report_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Export Complete",
      description: "Legal services report has been exported to CSV",
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-success text-success-foreground">Completed</Badge>;
      case 'pending':
        return <Badge className="bg-warning text-warning-foreground">Pending</Badge>;
      case 'in_review':
        return <Badge className="bg-info text-info-foreground">In Review</Badge>;
      case 'rejected':
        return <Badge className="bg-destructive text-destructive-foreground">Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const filteredRequests = requests.filter(request =>
    request.user_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    request.service_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
    request.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Legal Services Reports</h2>
          <p className="text-muted-foreground">Analytics and insights for document preparation & verification services</p>
        </div>
        <div className="flex items-center gap-4">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
              <SelectItem value="365">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={exportToCSV} variant="outline" className="gap-2">
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        <Card className="card-elevated">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalRequests.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">{metrics.completedRequests.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {metrics.totalRequests > 0 ? ((metrics.completedRequests / metrics.totalRequests) * 100).toFixed(1) : 0}% completion rate
            </p>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">{metrics.pendingRequests.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Awaiting review</p>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rejected</CardTitle>
            <XCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{metrics.rejectedRequests.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Not approved</p>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Suspicious Cases</CardTitle>
            <Flag className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{metrics.suspiciousCases.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {metrics.totalRequests > 0 ? ((metrics.suspiciousCases / metrics.totalRequests) * 100).toFixed(1) : 0}% suspicious rate
            </p>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">₦{(metrics.totalRevenue / 100).toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              ₦{(metrics.monthlyRevenue / 100).toLocaleString()} this month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue by Tier */}
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle>Revenue by Pricing Tier</CardTitle>
            <CardDescription>Revenue distribution across service tiers</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={revenueByTierData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="amount"
                >
                  {revenueByTierData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => [`₦${(value / 100).toLocaleString()}`, "Revenue"]}
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px"
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Monthly Trend */}
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle>Monthly Requests Trend</CardTitle>
            <CardDescription>Request volume and fraud detection over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px"
                  }}
                />
                <Line type="monotone" dataKey="requests" stroke="hsl(var(--primary))" strokeWidth={2} />
                <Line type="monotone" dataKey="fraud" stroke="hsl(var(--destructive))" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Requests Table */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle>Recent Legal Requests</CardTitle>
          <CardDescription>Latest document preparation and verification requests</CardDescription>
          <div className="flex items-center gap-4 mt-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search requests..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in_review">In Review</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Service Type</TableHead>
                <TableHead>Document</TableHead>
                <TableHead>Tier</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8">
                    Loading legal services data...
                  </TableCell>
                </TableRow>
              ) : filteredRequests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    No requests found matching your criteria
                  </TableCell>
                </TableRow>
              ) : (
                filteredRequests.slice(0, 50).map((request) => (
                  <TableRow key={request.id}>
                    <TableCell className="font-medium">{request.user_name}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{request.service_type}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{request.document_type}</Badge>
                    </TableCell>
                    <TableCell>{request.pricing_tier}</TableCell>
                    <TableCell className="font-mono">₦{(request.pricing_amount / 100).toLocaleString()}</TableCell>
                    <TableCell>{getStatusBadge(request.status)}</TableCell>
                    <TableCell>
                      {request.payment_status === 'paid' ? (
                        <Badge className="bg-success text-success-foreground">Paid</Badge>
                      ) : request.payment_status === 'pending' ? (
                        <Badge className="bg-warning text-warning-foreground">Pending</Badge>
                      ) : (
                        <Badge className="bg-destructive text-destructive-foreground">Failed</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(request.created_at).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}