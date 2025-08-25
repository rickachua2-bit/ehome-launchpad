import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  User,
  ShoppingBag,
  Clock,
  MessageSquare,
  FileText,
  DollarSign,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Calendar,
  Paperclip,
  Activity,
  Shield,
  ArrowRight
} from 'lucide-react';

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
  buyer_name?: string;
  buyer_email?: string;
  vendor_name?: string;
  vendor_email?: string;
  order_total?: number;
}

interface TimelineEvent {
  id: string;
  event_type: string;
  event_description: string;
  created_by_type: string;
  created_by_id?: string;
  created_at: string;
  metadata?: any;
}

interface DisputeDetailModalProps {
  dispute: Dispute;
  isOpen: boolean;
  onClose: () => void;
  onStatusUpdate: (disputeId: string, newStatus: string, adminNotes?: string, resolutionType?: string, refundAmount?: number) => Promise<void>;
  onRefresh: () => void;
}

export function DisputeDetailModal({ dispute, isOpen, onClose, onStatusUpdate, onRefresh }: DisputeDetailModalProps) {
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [adminNotes, setAdminNotes] = useState(dispute.admin_notes || '');
  const [resolutionType, setResolutionType] = useState(dispute.resolution_type || '');
  const [refundAmount, setRefundAmount] = useState(dispute.refund_amount?.toString() || '');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen && dispute.id) {
      fetchTimeline();
    }
  }, [isOpen, dispute.id]);

  const fetchTimeline = async () => {
    try {
      const { data, error } = await supabase
        .from('dispute_timeline')
        .select('*')
        .eq('dispute_id', dispute.id)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setTimeline(data || []);
    } catch (error) {
      console.error('Error fetching timeline:', error);
      toast({
        title: "Error",
        description: "Failed to load dispute timeline.",
        variant: "destructive",
      });
    }
  };

  const handleStatusUpdate = async (newStatus: string) => {
    setLoading(true);
    try {
      await onStatusUpdate(
        dispute.id, 
        newStatus, 
        adminNotes,
        resolutionType || undefined,
        refundAmount ? parseFloat(refundAmount) : undefined
      );
      onRefresh();
      onClose();
    } catch (error) {
      console.error('Error updating status:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'open':
        return { label: 'Open', color: 'bg-warning/10 text-warning border-warning/20', icon: Clock };
      case 'under_review':
        return { label: 'Under Review', color: 'bg-blue-500/10 text-blue-500 border-blue-500/20', icon: Activity };
      case 'resolved_buyer_favor':
        return { label: 'Resolved (Buyer Favor)', color: 'bg-success/10 text-success border-success/20', icon: CheckCircle };
      case 'resolved_vendor_favor':
        return { label: 'Resolved (Vendor Favor)', color: 'bg-success/10 text-success border-success/20', icon: CheckCircle };
      case 'escalated':
        return { label: 'Escalated', color: 'bg-destructive/10 text-destructive border-destructive/20', icon: AlertTriangle };
      case 'closed':
        return { label: 'Closed', color: 'bg-muted text-muted-foreground border-muted', icon: XCircle };
      default:
        return { label: 'Unknown', color: 'bg-muted text-muted-foreground border-muted', icon: Clock };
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

  const getEventIcon = (eventType: string, createdByType: string) => {
    if (eventType === 'status_change') return ArrowRight;
    if (createdByType === 'admin') return Shield;
    if (createdByType === 'buyer') return User;
    if (createdByType === 'vendor') return ShoppingBag;
    return Activity;
  };

  const statusBadge = getStatusBadge(dispute.status);
  const StatusIcon = statusBadge.icon;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Dispute Details - {dispute.dispute_id}
          </DialogTitle>
          <DialogDescription>
            Comprehensive dispute information and resolution tools
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Status and Priority Header */}
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-4">
              <Badge variant="outline" className={`${statusBadge.color} flex items-center gap-1`}>
                <StatusIcon className="w-3 h-3" />
                {statusBadge.label}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {getCategoryLabel(dispute.category)}
              </Badge>
              <Badge variant="outline" className={`text-xs ${
                dispute.priority_level === 'urgent' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                dispute.priority_level === 'high' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' :
                'bg-blue-500/10 text-blue-500 border-blue-500/20'
              }`}>
                {dispute.priority_level.toUpperCase()} Priority
              </Badge>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Created</p>
              <p className="font-medium">{new Date(dispute.created_at).toLocaleDateString()}</p>
            </div>
          </div>

          <Tabs defaultValue="details" className="space-y-4">
            <TabsList>
              <TabsTrigger value="details">Details</TabsTrigger>
              <TabsTrigger value="timeline">Timeline</TabsTrigger>
              <TabsTrigger value="actions">Admin Actions</TabsTrigger>
            </TabsList>

            <TabsContent value="details" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Order Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <FileText className="w-4 h-4" />
                      Order Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <Label className="text-sm font-medium">Order ID</Label>
                      <p className="text-sm text-muted-foreground">{dispute.order_id}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Order Total</Label>
                      <p className="text-lg font-bold text-primary">₦{dispute.order_total?.toLocaleString()}</p>
                    </div>
                    {dispute.refund_amount && (
                      <div>
                        <Label className="text-sm font-medium">Refund Amount</Label>
                        <p className="text-lg font-bold text-success">₦{dispute.refund_amount.toLocaleString()}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Parties Involved */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <User className="w-4 h-4" />
                      Parties Involved
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                      <User className="w-8 h-8 text-blue-500" />
                      <div>
                        <p className="font-medium">Buyer</p>
                        <p className="text-sm text-muted-foreground">{dispute.buyer_name}</p>
                        <p className="text-xs text-muted-foreground">{dispute.buyer_email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                      <ShoppingBag className="w-8 h-8 text-green-500" />
                      <div>
                        <p className="font-medium">Vendor</p>
                        <p className="text-sm text-muted-foreground">{dispute.vendor_name}</p>
                        <p className="text-xs text-muted-foreground">{dispute.vendor_email}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Complaint and Response */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <MessageSquare className="w-4 h-4" />
                      Buyer Complaint
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed bg-muted/50 p-3 rounded">
                      {dispute.buyer_complaint}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <MessageSquare className="w-4 h-4" />
                      Vendor Response
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {dispute.vendor_response ? (
                      <p className="text-sm leading-relaxed bg-muted/50 p-3 rounded">
                        {dispute.vendor_response}
                      </p>
                    ) : (
                      <p className="text-sm text-muted-foreground italic p-3">
                        No response from vendor yet
                      </p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="timeline" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-4 h-4" />
                    Dispute Timeline
                  </CardTitle>
                  <CardDescription>
                    Complete history of all dispute-related events
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {timeline.map((event, index) => {
                      const EventIcon = getEventIcon(event.event_type, event.created_by_type);
                      return (
                        <div key={event.id} className="flex gap-3">
                          <div className="flex flex-col items-center">
                            <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                              <EventIcon className="w-4 h-4" />
                            </div>
                            {index < timeline.length - 1 && (
                              <div className="w-px h-8 bg-border mt-2" />
                            )}
                          </div>
                          <div className="flex-1 pb-4">
                            <div className="flex items-center justify-between">
                              <p className="font-medium text-sm">{event.event_description}</p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(event.created_at).toLocaleString()}
                              </p>
                            </div>
                            <p className="text-xs text-muted-foreground capitalize">
                              By {event.created_by_type}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="actions" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="w-4 h-4" />
                    Admin Resolution Actions
                  </CardTitle>
                  <CardDescription>
                    Take action to resolve this dispute with full audit trail
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <Label htmlFor="admin-notes">Admin Notes</Label>
                    <Textarea
                      id="admin-notes"
                      placeholder="Add your resolution notes here..."
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      rows={3}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="resolution-type">Resolution Type</Label>
                      <Select value={resolutionType} onValueChange={setResolutionType}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select resolution type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="full_refund">Full Refund</SelectItem>
                          <SelectItem value="partial_refund">Partial Refund</SelectItem>
                          <SelectItem value="replacement">Replacement</SelectItem>
                          <SelectItem value="store_credit">Store Credit</SelectItem>
                          <SelectItem value="no_action">No Action</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="refund-amount">Refund Amount (₦)</Label>
                      <Input
                        id="refund-amount"
                        type="number"
                        placeholder="0.00"
                        value={refundAmount}
                        onChange={(e) => setRefundAmount(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-4">
                    {dispute.status === 'open' && (
                      <Button
                        onClick={() => handleStatusUpdate('under_review')}
                        disabled={loading}
                        className="flex items-center gap-2"
                      >
                        <Clock className="w-4 h-4" />
                        Move to Review
                      </Button>
                    )}
                    
                    {dispute.status === 'under_review' && (
                      <>
                        <Button
                          onClick={() => handleStatusUpdate('resolved_buyer_favor')}
                          disabled={loading}
                          variant="default"
                          className="flex items-center gap-2"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Resolve - Buyer Favor
                        </Button>
                        <Button
                          onClick={() => handleStatusUpdate('resolved_vendor_favor')}
                          disabled={loading}
                          variant="default"
                          className="flex items-center gap-2"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Resolve - Vendor Favor
                        </Button>
                        <Button
                          onClick={() => handleStatusUpdate('escalated')}
                          disabled={loading}
                          variant="destructive"
                          className="flex items-center gap-2"
                        >
                          <AlertTriangle className="w-4 h-4" />
                          Escalate
                        </Button>
                      </>
                    )}

                    {(dispute.status === 'resolved_buyer_favor' || dispute.status === 'resolved_vendor_favor') && (
                      <Button
                        onClick={() => handleStatusUpdate('closed')}
                        disabled={loading}
                        variant="outline"
                        className="flex items-center gap-2"
                      >
                        <XCircle className="w-4 h-4" />
                        Close Dispute
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}