import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Eye, CheckCircle, XCircle, Clock, FileText } from 'lucide-react';
import { LogisticsKycTierBadge } from '@/components/logistics/LogisticsKycTierBadge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface TierUpgradeRequest {
  id: string;
  provider_id: string;
  requested_tier: number;
  current_tier: number;
  status: string;
  submitted_documents: string[];
  admin_notes: string | null;
  requested_at: string;
  reviewed_at: string | null;
  logistics_providers: {
    company_name: string;
    email: string;
    user_id: string;
  };
}

interface DocumentSubmission {
  id: string;
  document_type: string;
  document_url: string;
  status: string;
  uploaded_at: string;
  rejection_reason: string | null;
}

const DOCUMENT_LABELS = {
  government_id: 'Government ID',
  address_proof: 'Address Proof',
  vehicle_papers: 'Vehicle Papers',
  drivers_license: 'Driver\'s License',
  cac_certificate: 'CAC Certificate',
  tin_certificate: 'TIN Certificate',
  insurance_certificate: 'Insurance Certificate'
};

export function LogisticsKycTierReview() {
  const [requests, setRequests] = useState<TierUpgradeRequest[]>([]);
  const [documents, setDocuments] = useState<Record<string, DocumentSubmission[]>>({});
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<TierUpgradeRequest | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    loadUpgradeRequests();
  }, []);

  const loadUpgradeRequests = async () => {
    try {
      const { data, error } = await supabase
        .from('logistics_provider_tier_upgrades')
        .select(`
          *,
          logistics_providers (
            company_name,
            email,
            user_id
          )
        `)
        .order('requested_at', { ascending: false });

      if (error) throw error;

      setRequests((data as any[])?.map(item => ({
        ...item,
        submitted_documents: Array.isArray(item.submitted_documents) ? item.submitted_documents : []
      })) || []);

      // Load documents for each request
      if (data && data.length > 0) {
        const providerIds = data.map(req => req.provider_id);
        const { data: docsData, error: docsError } = await supabase
          .from('logistics_provider_documents')
          .select('*')
          .in('provider_id', providerIds);

        if (docsError) throw docsError;

        // Group documents by provider_id
        const groupedDocs = (docsData || []).reduce((acc, doc) => {
          if (!acc[doc.provider_id]) {
            acc[doc.provider_id] = [];
          }
          acc[doc.provider_id].push(doc);
          return acc;
        }, {} as Record<string, DocumentSubmission[]>);

        setDocuments(groupedDocs);
      }
    } catch (error) {
      console.error('Error loading upgrade requests:', error);
      toast({
        title: "Error",
        description: "Failed to load upgrade requests",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleReviewRequest = async (
    requestId: string,
    action: 'approve' | 'reject',
    notes: string,
    newTier?: number
  ) => {
    setProcessing(requestId);
    try {
      const { error: updateError } = await supabase
        .from('logistics_provider_tier_upgrades')
        .update({
          status: action === 'approve' ? 'approved' : 'rejected',
          admin_notes: notes,
          reviewed_at: new Date().toISOString(),
          reviewed_by: (await supabase.auth.getUser()).data.user?.id
        })
        .eq('id', requestId);

      if (updateError) throw updateError;

      // If approved, update the provider's tier
      if (action === 'approve' && newTier) {
        const request = requests.find(r => r.id === requestId);
        if (request) {
          const { error: tierError } = await supabase.rpc(
            'update_logistics_provider_tier',
            {
              p_provider_id: request.provider_id,
              p_new_tier: newTier
            }
          );

          if (tierError) throw tierError;
        }
      }

      await loadUpgradeRequests();
      setSelectedRequest(null);
      setAdminNotes('');

      toast({
        title: "Success",
        description: `Upgrade request ${action === 'approve' ? 'approved' : 'rejected'} successfully`
      });
    } catch (error) {
      console.error('Error reviewing request:', error);
      toast({
        title: "Error",
        description: "Failed to process review",
        variant: "destructive"
      });
    } finally {
      setProcessing(null);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'rejected':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'in_review':
        return <Clock className="h-4 w-4 text-blue-500" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const config: Record<string, { variant: any; label: string; className?: string }> = {
      pending: { variant: 'secondary' as const, label: 'Pending' },
      in_review: { variant: 'default' as const, label: 'In Review' },
      approved: { variant: 'default' as const, label: 'Approved', className: 'bg-green-100 text-green-800' },
      rejected: { variant: 'destructive' as const, label: 'Rejected' }
    };

    const statusConfig = config[status] || config.pending;
    return (
      <Badge 
        variant={statusConfig.variant} 
        className={statusConfig.className || ''}
      >
        {statusConfig.label}
      </Badge>
    );
  };

  const renderRequestCard = (request: TierUpgradeRequest) => {
    const providerDocs = documents[request.provider_id] || [];
    const submittedDocs = providerDocs.filter(doc => 
      request.submitted_documents.includes(doc.id)
    );

    return (
      <Card key={request.id} className="mb-4">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-lg font-semibold">
                  {request.logistics_providers.company_name}
                </h3>
                <div className="flex items-center gap-2">
                  <LogisticsKycTierBadge tier={request.current_tier} size="sm" />
                  <span className="text-muted-foreground">→</span>
                  <LogisticsKycTierBadge tier={request.requested_tier} size="sm" />
                </div>
              </div>
              <div className="text-sm text-muted-foreground mb-2">
                Email: {request.logistics_providers.email}
              </div>
              <div className="text-sm text-muted-foreground">
                Requested: {new Date(request.requested_at).toLocaleDateString()}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {getStatusIcon(request.status)}
              {getStatusBadge(request.status)}
            </div>
          </div>

          {/* Submitted Documents */}
          <div className="mb-4">
            <h4 className="text-sm font-medium mb-2">Submitted Documents:</h4>
            <div className="grid gap-2">
              {submittedDocs.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between p-2 border rounded">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    <span className="text-sm">
                      {DOCUMENT_LABELS[doc.document_type as keyof typeof DOCUMENT_LABELS] || doc.document_type}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={doc.status === 'approved' ? 'default' : doc.status === 'rejected' ? 'destructive' : 'secondary'}>
                      {doc.status}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => window.open(doc.document_url, '_blank')}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Admin Notes */}
          {request.admin_notes && (
            <div className="mb-4 p-3 bg-muted rounded-lg">
              <div className="text-sm font-medium mb-1">Admin Notes:</div>
              <div className="text-sm">{request.admin_notes}</div>
            </div>
          )}

          {/* Actions */}
          {request.status === 'pending' && (
            <div className="flex gap-2">
              <Dialog>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSelectedRequest(request);
                      setAdminNotes('');
                    }}
                  >
                    Review Request
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Review Tier Upgrade Request</DialogTitle>
                  </DialogHeader>
                  
                  {selectedRequest && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <span className="font-medium">{selectedRequest.logistics_providers.company_name}</span>
                        <LogisticsKycTierBadge tier={selectedRequest.current_tier} size="sm" />
                        <span className="text-muted-foreground">→</span>
                        <LogisticsKycTierBadge tier={selectedRequest.requested_tier} size="sm" />
                      </div>

                      <div>
                        <label className="text-sm font-medium mb-2 block">Admin Notes:</label>
                        <Textarea
                          value={adminNotes}
                          onChange={(e) => setAdminNotes(e.target.value)}
                          placeholder="Add notes about this review..."
                          rows={3}
                        />
                      </div>

                      <div className="flex gap-3">
                        <Button
                          onClick={() => handleReviewRequest(
                            selectedRequest.id,
                            'approve',
                            adminNotes,
                            selectedRequest.requested_tier
                          )}
                          disabled={processing === selectedRequest.id}
                          className="flex-1"
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Approve
                        </Button>
                        <Button
                          variant="destructive"
                          onClick={() => handleReviewRequest(
                            selectedRequest.id,
                            'reject',
                            adminNotes
                          )}
                          disabled={processing === selectedRequest.id}
                          className="flex-1"
                        >
                          <XCircle className="h-4 w-4 mr-2" />
                          Reject
                        </Button>
                      </div>
                    </div>
                  )}
                </DialogContent>
              </Dialog>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center">Loading upgrade requests...</div>
      </div>
    );
  }

  const pendingRequests = requests.filter(r => r.status === 'pending');
  const reviewedRequests = requests.filter(r => r.status !== 'pending');

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-2">Logistics KYC Tier Reviews</h1>
        <p className="text-muted-foreground">
          Review and approve tier upgrade requests from logistics providers
        </p>
      </div>

      <Tabs defaultValue="pending" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="pending">
            Pending Reviews ({pendingRequests.length})
          </TabsTrigger>
          <TabsTrigger value="reviewed">
            Reviewed ({reviewedRequests.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending">
          {pendingRequests.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-muted-foreground">No pending upgrade requests</div>
              </CardContent>
            </Card>
          ) : (
            <div>
              {pendingRequests.map(renderRequestCard)}
            </div>
          )}
        </TabsContent>

        <TabsContent value="reviewed">
          {reviewedRequests.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-muted-foreground">No reviewed requests yet</div>
              </CardContent>
            </Card>
          ) : (
            <div>
              {reviewedRequests.map(renderRequestCard)}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}