import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Users, 
  TrendingUp, 
  Shield, 
  Check, 
  X, 
  Clock, 
  Search,
  Filter,
  Eye,
  UserCheck,
  AlertCircle,
  FileText,
  Download
} from 'lucide-react';
import { KycTierBadge } from './KycTierBadge';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { KycTier } from '@/hooks/useKycTiers';

interface KycUpgradeRequest {
  id: string;
  user_id: string;
  current_tier: KycTier;
  requested_tier: KycTier;
  request_status: string;
  uploaded_documents: any;
  rejection_reason?: string;
  created_at: string;
  users: {
    name: string;
    email: string;
    phone?: string;
  };
}

interface KycStats {
  total_users: number;
  tier_1_count: number;
  tier_2_count: number;
  tier_3_count: number;
  tier_4_count: number;
  pending_requests: number;
}

export const AdminKycTierManagement = () => {
  const [upgradeRequests, setUpgradeRequests] = useState<KycUpgradeRequest[]>([]);
  const [stats, setStats] = useState<KycStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedRequest, setSelectedRequest] = useState<KycUpgradeRequest | null>(null);
  const [reviewAction, setReviewAction] = useState<'approve' | 'reject' | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    await Promise.all([loadUpgradeRequests(), loadStats()]);
  };

  const loadUpgradeRequests = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('kyc_tier_upgrade_requests')
        .select(`
          *,
          users!kyc_tier_upgrade_requests_user_id_fkey (
            name,
            email,
            phone
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUpgradeRequests(data || []);
    } catch (err) {
      console.error('Error loading upgrade requests:', err);
      toast.error('Failed to load upgrade requests');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      // Mock stats for now since we need to create the RPC function
      setStats({
        total_users: 1250,
        tier_1_count: 800,
        tier_2_count: 250,
        tier_3_count: 150,
        tier_4_count: 50,
        pending_requests: upgradeRequests.filter(r => r.request_status === 'pending').length
      });
    } catch (err) {
      console.error('Error loading stats:', err);
      // Fallback stats
      setStats({
        total_users: 0,
        tier_1_count: 0,
        tier_2_count: 0,
        tier_3_count: 0,
        tier_4_count: 0,
        pending_requests: 0
      });
    }
  };

  const handleRequestAction = async (requestId: string, action: 'approve' | 'reject', reason?: string) => {
    try {
      setProcessing(true);

      if (action === 'approve') {
        // Update the request status and user's tier
        const request = upgradeRequests.find(r => r.id === requestId);
        if (!request) throw new Error('Request not found');

        // Update user's tier
        const { error: userError } = await supabase
          .from('users')
          .update({
            kyc_tier: request.requested_tier,
            kyc_tier_updated_at: new Date().toISOString(),
            kyc_tier_updated_by: (await supabase.auth.getUser()).data.user?.id
          })
          .eq('id', request.user_id);

        if (userError) throw userError;

        // Update request status
        const { error: requestError } = await supabase
          .from('kyc_tier_upgrade_requests')
          .update({
            request_status: 'approved',
            reviewed_by: (await supabase.auth.getUser()).data.user?.id,
            reviewed_at: new Date().toISOString()
          })
          .eq('id', requestId);

        if (requestError) throw requestError;

        toast.success('Upgrade request approved successfully');

      } else {
        // Reject the request
        const { error } = await supabase
          .from('kyc_tier_upgrade_requests')
          .update({
            request_status: 'rejected',
            rejection_reason: reason,
            reviewed_by: (await supabase.auth.getUser()).data.user?.id,
            reviewed_at: new Date().toISOString()
          })
          .eq('id', requestId);

        if (error) throw error;

        toast.success('Upgrade request rejected');
      }

      await loadData();
      setSelectedRequest(null);
      setReviewAction(null);
      setRejectionReason('');
    } catch (err) {
      console.error('Error processing request:', err);
      toast.error('Failed to process request');
    } finally {
      setProcessing(false);
    }
  };

  const filteredRequests = upgradeRequests.filter(request => {
    const matchesSearch = request.users.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.users.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || request.request_status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { label: 'Pending', variant: 'secondary' as const, icon: Clock },
      under_review: { label: 'Under Review', variant: 'default' as const, icon: Eye },
      approved: { label: 'Approved', variant: 'default' as const, icon: Check },
      rejected: { label: 'Rejected', variant: 'destructive' as const, icon: X }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="w-3 h-3" />
        {config.label}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Users className="w-8 h-8 text-blue-600" />
                <div>
                  <div className="text-2xl font-bold">{stats.total_users}</div>
                  <div className="text-sm text-muted-foreground">Total Users</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Shield className="w-8 h-8 text-gray-600" />
                <div>
                  <div className="text-2xl font-bold">{stats.tier_1_count}</div>
                  <div className="text-sm text-muted-foreground">Tier 1 Basic</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <TrendingUp className="w-8 h-8 text-blue-600" />
                <div>
                  <div className="text-2xl font-bold">{stats.tier_2_count}</div>
                  <div className="text-sm text-muted-foreground">Tier 2 Business</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <UserCheck className="w-8 h-8 text-green-600" />
                <div>
                  <div className="text-2xl font-bold">{stats.tier_3_count}</div>
                  <div className="text-sm text-muted-foreground">Tier 3 Verified</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Shield className="w-8 h-8 text-purple-600" />
                <div>
                  <div className="text-2xl font-bold">{stats.tier_4_count}</div>
                  <div className="text-sm text-muted-foreground">Tier 4 Enterprise</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Upgrade Requests Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            KYC Tier Upgrade Requests
          </CardTitle>
          <CardDescription>
            Review and manage user tier upgrade requests
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="under_review">Under Review</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Requests List */}
          <div className="space-y-3">
            {filteredRequests.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No upgrade requests found
              </div>
            ) : (
              filteredRequests.map((request) => (
                <Card key={request.id} className="border">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div>
                          <div className="font-medium">{request.users.name}</div>
                          <div className="text-sm text-muted-foreground">{request.users.email}</div>
                        </div>
                      </div>
                      {getStatusBadge(request.request_status)}
                    </div>

                    <div className="flex items-center gap-4 mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">From:</span>
                        <KycTierBadge tier={request.current_tier} size="sm" />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">To:</span>
                        <KycTierBadge tier={request.requested_tier} size="sm" />
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {new Date(request.created_at).toLocaleDateString()}
                      </div>
                    </div>

                    {request.rejection_reason && (
                      <div className="mb-3 p-2 bg-red-50 dark:bg-red-950/30 rounded border border-red-200 dark:border-red-800">
                        <div className="flex items-center gap-2 text-red-700 dark:text-red-300">
                          <AlertCircle className="w-4 h-4" />
                          <span className="text-sm font-medium">Rejection Reason:</span>
                        </div>
                        <div className="text-sm text-red-600 dark:text-red-400 mt-1">
                          {request.rejection_reason}
                        </div>
                      </div>
                    )}

                    {request.request_status === 'pending' && (
                      <div className="flex gap-2">
                        <Dialog open={selectedRequest?.id === request.id && reviewAction === 'approve'} onOpenChange={() => setSelectedRequest(null)}>
                          <DialogTrigger asChild>
                            <Button 
                              size="sm" 
                              className="bg-green-600 hover:bg-green-700"
                              onClick={() => {
                                setSelectedRequest(request);
                                setReviewAction('approve');
                              }}
                            >
                              <Check className="w-4 h-4 mr-1" />
                              Approve
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Approve Tier Upgrade</DialogTitle>
                              <DialogDescription>
                                Are you sure you want to approve {request.users.name}'s upgrade to {' '}
                                <KycTierBadge tier={request.requested_tier} size="sm" />?
                              </DialogDescription>
                            </DialogHeader>
                            <div className="flex justify-end gap-3 mt-4">
                              <Button variant="outline" onClick={() => setSelectedRequest(null)}>
                                Cancel
                              </Button>
                              <Button
                                onClick={() => handleRequestAction(request.id, 'approve')}
                                disabled={processing}
                                className="bg-green-600 hover:bg-green-700"
                              >
                                {processing ? 'Processing...' : 'Confirm Approval'}
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>

                        <Dialog open={selectedRequest?.id === request.id && reviewAction === 'reject'} onOpenChange={() => setSelectedRequest(null)}>
                          <DialogTrigger asChild>
                            <Button 
                              size="sm" 
                              variant="destructive"
                              onClick={() => {
                                setSelectedRequest(request);
                                setReviewAction('reject');
                              }}
                            >
                              <X className="w-4 h-4 mr-1" />
                              Reject
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Reject Tier Upgrade</DialogTitle>
                              <DialogDescription>
                                Please provide a reason for rejecting {request.users.name}'s upgrade request.
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4 mt-4">
                              <div>
                                <Label htmlFor="rejection-reason">Rejection Reason</Label>
                                <Textarea
                                  id="rejection-reason"
                                  placeholder="Please explain why this request is being rejected..."
                                  value={rejectionReason}
                                  onChange={(e) => setRejectionReason(e.target.value)}
                                  rows={4}
                                />
                              </div>
                              <div className="flex justify-end gap-3">
                                <Button variant="outline" onClick={() => {
                                  setSelectedRequest(null);
                                  setRejectionReason('');
                                }}>
                                  Cancel
                                </Button>
                                <Button
                                  variant="destructive"
                                  onClick={() => handleRequestAction(request.id, 'reject', rejectionReason)}
                                  disabled={processing || !rejectionReason.trim()}
                                >
                                  {processing ? 'Processing...' : 'Confirm Rejection'}
                                </Button>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>

                        <Button size="sm" variant="outline">
                          <Eye className="w-4 h-4 mr-1" />
                          View Documents
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};