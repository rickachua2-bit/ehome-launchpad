import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  AlertTriangle,
  Search,
  Filter,
  Eye,
  Clock,
  Users,
  CheckCircle,
  XCircle,
  TrendingUp,
  FileText,
  MessageSquare,
  DollarSign,
  Calendar,
  User,
  ShoppingBag,
  Flag,
  ArrowUpCircle,
  Shield
} from 'lucide-react';
import { DisputeDetailModal } from './DisputeDetailModal';
import { DisputeAnalyticsDashboard } from './DisputeAnalyticsDashboard';

interface Dispute {
  id: string;
  dispute_id: string;
  order_id: string;
  buyer_id: string;
  vendor_id: string;
  category: string;
  status: string;
  buyer_complaint: string;
  vendor_response?: string;
  admin_notes?: string;
  resolution_type?: string;
  refund_amount?: number;
  priority_level: string;
  created_at: string;
  updated_at: string;
  // Relations
  buyer_name?: string;
  buyer_email?: string;
  vendor_name?: string;
  vendor_email?: string;
  order_total?: number;
}

export function DisputeManagementPanel() {
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [selectedDispute, setSelectedDispute] = useState<Dispute | null>(null);
  const [processingAction, setProcessingAction] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchDisputes();
  }, []);

  const fetchDisputes = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('dispute_cases')
        .select(`
          *,
          vendor:vendor_id(id, email, business_name)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Get buyer details from profiles table since buyer_id should reference auth.users.id
      const disputesWithDetails = await Promise.all((data || []).map(async (dispute: any) => {
        // Get buyer info from profiles table (profiles.user_id should match dispute.buyer_id)
        const { data: buyerProfile } = await supabase
          .from('profiles')
          .select('full_name, user_id')
          .eq('user_id', dispute.buyer_id)
          .single();

        // Get order details if available
        const { data: order } = await supabase
          .from('orders')
          .select('total_amount')
          .eq('id', dispute.order_id)
          .single();

        return {
          ...dispute,
          buyer_name: buyerProfile?.full_name || 'Unknown Buyer',
          buyer_email: 'User ID: ' + dispute.buyer_id.slice(0, 8),
          vendor_name: dispute.vendor?.business_name || 'Unknown Vendor',
          vendor_email: dispute.vendor?.email || '',
          order_total: order?.total_amount || 0
        };
      }));

      setDisputes(disputesWithDetails);
    } catch (error) {
      console.error('Error fetching disputes:', error);
      toast({
        title: "Error",
        description: "Failed to load disputes. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (disputeId: string, newStatus: string, adminNotes?: string, resolutionType?: string, refundAmount?: number) => {
    try {
      setProcessingAction(disputeId);
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase.rpc('update_dispute_status', {
        p_dispute_id: disputeId,
        p_new_status: newStatus as any,
        p_admin_id: user.id,
        p_admin_notes: adminNotes,
        p_resolution_type: resolutionType as any,
        p_refund_amount: refundAmount
      });

      if (error) throw error;

      // Send notification
      await supabase.functions.invoke('dispute-notification', {
        body: { disputeId, newStatus, adminNotes }
      });

      await fetchDisputes();
      
      toast({
        title: "Success",
        description: `Dispute status updated to ${getStatusLabel(newStatus)}`,
      });
    } catch (error) {
      console.error('Error updating dispute:', error);
      toast({
        title: "Error",
        description: "Failed to update dispute status. Please try again.",
        variant: "destructive",
      });
    } finally {
      setProcessingAction(null);
    }
  };

  const filteredDisputes = disputes.filter(dispute => {
    const matchesSearch = dispute.dispute_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         dispute.buyer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         dispute.vendor_name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || dispute.status === statusFilter;
    const matchesCategory = categoryFilter === 'all' || dispute.category === categoryFilter;
    const matchesPriority = priorityFilter === 'all' || dispute.priority_level === priorityFilter;
    return matchesSearch && matchesStatus && matchesCategory && matchesPriority;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'open':
        return { label: 'Open', color: 'bg-warning/10 text-warning border-warning/20' };
      case 'under_review':
        return { label: 'Under Review', color: 'bg-blue-500/10 text-blue-500 border-blue-500/20' };
      case 'resolved_buyer_favor':
        return { label: 'Resolved (Buyer)', color: 'bg-success/10 text-success border-success/20' };
      case 'resolved_vendor_favor':
        return { label: 'Resolved (Vendor)', color: 'bg-success/10 text-success border-success/20' };
      case 'escalated':
        return { label: 'Escalated', color: 'bg-destructive/10 text-destructive border-destructive/20' };
      case 'closed':
        return { label: 'Closed', color: 'bg-muted text-muted-foreground border-muted' };
      default:
        return { label: 'Unknown', color: 'bg-muted text-muted-foreground border-muted' };
    }
  };

  const getStatusLabel = (status: string) => {
    const badge = getStatusBadge(status);
    return badge.label;
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return { label: 'Urgent', color: 'bg-red-500/10 text-red-500 border-red-500/20' };
      case 'high':
        return { label: 'High', color: 'bg-orange-500/10 text-orange-500 border-orange-500/20' };
      case 'medium':
        return { label: 'Medium', color: 'bg-blue-500/10 text-blue-500 border-blue-500/20' };
      case 'low':
        return { label: 'Low', color: 'bg-muted text-muted-foreground border-muted' };
      default:
        return { label: 'Medium', color: 'bg-blue-500/10 text-blue-500 border-blue-500/20' };
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'product_quality': return 'Product Quality';
      case 'delivery_issue': return 'Delivery Issue';
      case 'wrong_item': return 'Wrong Item';
      case 'damaged_goods': return 'Damaged Goods';
      case 'service_issue': return 'Service Issue';
      case 'payment_issue': return 'Payment Issue';
      case 'other': return 'Other';
      default: return category;
    }
  };

  // Summary stats
  const stats = {
    totalDisputes: disputes.length,
    openDisputes: disputes.filter(d => d.status === 'open').length,
    underReview: disputes.filter(d => d.status === 'under_review').length,
    resolved: disputes.filter(d => d.status.includes('resolved')).length,
    escalated: disputes.filter(d => d.status === 'escalated').length,
    urgent: disputes.filter(d => d.priority_level === 'urgent').length,
    avgResolutionTime: 'N/A',
    totalRefunds: disputes.reduce((sum, d) => sum + (d.refund_amount || 0), 0)
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded mb-4"></div>
          <div className="grid grid-cols-4 gap-4 mb-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-muted rounded"></div>
            ))}
          </div>
          <div className="h-64 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Disputes</p>
                <p className="text-2xl font-bold">{stats.totalDisputes}</p>
                <p className="text-xs text-muted-foreground">
                  {stats.openDisputes} open, {stats.resolved} resolved
                </p>
              </div>
              <AlertTriangle className="w-8 h-8 text-warning" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Under Review</p>
                <p className="text-2xl font-bold text-blue-500">{stats.underReview}</p>
                <p className="text-xs text-muted-foreground">
                  {stats.urgent} urgent priority
                </p>
              </div>
              <Clock className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Resolution Rate</p>
                <p className="text-2xl font-bold text-success">
                  {stats.totalDisputes > 0 ? Math.round((stats.resolved / stats.totalDisputes) * 100) : 0}%
                </p>
                <p className="text-xs text-muted-foreground">
                  Avg: {stats.avgResolutionTime}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Refunds</p>
                <p className="text-2xl font-bold">₦{stats.totalRefunds.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">
                  {stats.escalated} escalated cases
                </p>
              </div>
              <DollarSign className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="disputes" className="space-y-6">
        <TabsList>
          <TabsTrigger value="disputes">Dispute Management</TabsTrigger>
          <TabsTrigger value="analytics">Analytics Dashboard</TabsTrigger>
        </TabsList>

        <TabsContent value="disputes" className="space-y-6">
          {/* Filters and Search */}
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Dispute Management System
              </CardTitle>
              <CardDescription>
                Handle disputes between buyers and vendors fairly with complete audit trails
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col lg:flex-row gap-4 mb-6">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by dispute ID, buyer, or vendor..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full lg:w-40">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="under_review">Under Review</SelectItem>
                    <SelectItem value="resolved_buyer_favor">Resolved (Buyer)</SelectItem>
                    <SelectItem value="resolved_vendor_favor">Resolved (Vendor)</SelectItem>
                    <SelectItem value="escalated">Escalated</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-full lg:w-40">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="product_quality">Product Quality</SelectItem>
                    <SelectItem value="delivery_issue">Delivery Issue</SelectItem>
                    <SelectItem value="wrong_item">Wrong Item</SelectItem>
                    <SelectItem value="damaged_goods">Damaged Goods</SelectItem>
                    <SelectItem value="service_issue">Service Issue</SelectItem>
                    <SelectItem value="payment_issue">Payment Issue</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                  <SelectTrigger className="w-full lg:w-40">
                    <SelectValue placeholder="Priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priority</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Disputes Table */}
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Dispute Details</TableHead>
                      <TableHead>Parties</TableHead>
                      <TableHead>Category & Priority</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredDisputes.map((dispute) => {
                      const statusBadge = getStatusBadge(dispute.status);
                      const priorityBadge = getPriorityBadge(dispute.priority_level);
                      
                      return (
                        <TableRow key={dispute.id}>
                          <TableCell>
                            <div className="space-y-1">
                              <p className="font-medium">{dispute.dispute_id}</p>
                              <p className="text-sm text-muted-foreground">
                                Order: {dispute.order_id?.slice(0, 8)}...
                              </p>
                              <p className="text-xs text-muted-foreground line-clamp-2">
                                {dispute.buyer_complaint}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <User className="w-3 h-3 text-muted-foreground" />
                                <div>
                                  <p className="text-sm font-medium">{dispute.buyer_name}</p>
                                  <p className="text-xs text-muted-foreground">{dispute.buyer_email}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <ShoppingBag className="w-3 h-3 text-muted-foreground" />
                                <div>
                                  <p className="text-sm font-medium">{dispute.vendor_name}</p>
                                  <p className="text-xs text-muted-foreground">{dispute.vendor_email}</p>
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-2">
                              <Badge variant="outline" className="text-xs">
                                {getCategoryLabel(dispute.category)}
                              </Badge>
                              <Badge variant="outline" className={`text-xs ${priorityBadge.color}`}>
                                <Flag className="w-3 h-3 mr-1" />
                                {priorityBadge.label}
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={statusBadge.color}>
                              {statusBadge.label}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <p className="font-medium">₦{dispute.order_total?.toLocaleString()}</p>
                              {dispute.refund_amount && (
                                <p className="text-xs text-success">
                                  Refund: ₦{dispute.refund_amount.toLocaleString()}
                                </p>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <p className="text-sm">
                                {new Date(dispute.created_at).toLocaleDateString()}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(dispute.created_at).toLocaleTimeString()}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex gap-1 justify-end">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setSelectedDispute(dispute)}
                                className="h-8 px-2"
                              >
                                <Eye className="w-3 h-3" />
                              </Button>
                              {dispute.status === 'open' && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleStatusUpdate(dispute.id, 'under_review')}
                                  disabled={processingAction === dispute.id}
                                  className="h-8 px-2"
                                >
                                  <Clock className="w-3 h-3" />
                                </Button>
                              )}
                              {dispute.status === 'under_review' && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleStatusUpdate(dispute.id, 'escalated')}
                                  disabled={processingAction === dispute.id}
                                  className="h-8 px-2"
                                >
                                  <ArrowUpCircle className="w-3 h-3" />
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

              {filteredDisputes.length === 0 && (
                <div className="text-center py-8">
                  <AlertTriangle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No disputes found matching your criteria.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <DisputeAnalyticsDashboard />
        </TabsContent>
      </Tabs>

      {selectedDispute && (
        <DisputeDetailModal
          dispute={selectedDispute}
          isOpen={!!selectedDispute}
          onClose={() => setSelectedDispute(null)}
          onStatusUpdate={handleStatusUpdate}
          onRefresh={fetchDisputes}
        />
      )}
    </div>
  );
}