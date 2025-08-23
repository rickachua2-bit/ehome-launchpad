import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Calendar, Clock, DollarSign, MapPin, Shield, CheckCircle, XCircle, AlertTriangle, MessageCircle, Ban } from "lucide-react";
import { format, isAfter, parseISO, differenceInHours } from "date-fns";

interface EscrowBooking {
  id: string;
  property_id: string;
  user_id: string;
  agent_id: string;
  scheduled_date: string;
  scheduled_time: string;
  fee_amount: number;
  payment_status: string;
  booking_status: string;
  escrow_status: string;
  booking_reference: string;
  completion_confirmed_by_user: boolean;
  completion_confirmed_by_agent: boolean;
  auto_release_at: string;
  dispute_raised: boolean;
  refund_amount: number;
  created_at: string;
  updated_at: string;
  cancelled_at?: string;
  completed_at?: string;
}

export const EscrowBookingManagement = () => {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [bookings, setBookings] = useState<EscrowBooking[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<EscrowBooking | null>(null);
  const [actionType, setActionType] = useState<'complete' | 'cancel' | 'dispute' | null>(null);
  const [disputeForm, setDisputeForm] = useState({
    dispute_type: '',
    description: '',
    evidence_urls: [] as string[]
  });

  const fetchBookings = async () => {
    if (!user || !profile) return;

    setLoading(true);
    try {
      let query = supabase
        .from('inspection_bookings')
        .select('*')
        .neq('booking_status', 'draft')
        .order('scheduled_date', { ascending: true });

      // Filter based on user role
      if (profile.primary_role === 'agent' || profile.primary_role === 'admin') {
        query = query.eq('agent_id', user.id);
      } else {
        query = query.eq('user_id', user.id);
      }

      const { data, error } = await query;

      if (error) throw error;
      setBookings(data || []);
    } catch (error: any) {
      console.error('Error fetching bookings:', error);
      toast({
        title: "Error",
        description: "Failed to load inspection bookings",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [user, profile]);

  const handleEscrowAction = async (action: 'confirm_completion' | 'cancel_booking' | 'raise_dispute', bookingId: string, additionalData?: any) => {
    setActionLoading(bookingId);
    try {
      const { data, error } = await supabase.functions.invoke('escrow-management', {
        body: {
          action,
          booking_id: bookingId,
          ...additionalData
        }
      });

      if (error) throw error;

      toast({
        title: "Success",
        description: data.message,
      });

      fetchBookings();
      setDialogOpen(false);
      setSelectedBooking(null);
      setActionType(null);
      setDisputeForm({ dispute_type: '', description: '', evidence_urls: [] });
    } catch (error: any) {
      console.error('Error processing escrow action:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to process action",
        variant: "destructive",
      });
    } finally {
      setActionLoading(null);
    }
  };

  const openActionDialog = (booking: EscrowBooking, action: 'complete' | 'cancel' | 'dispute') => {
    setSelectedBooking(booking);
    setActionType(action);
    setDialogOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'default';
      case 'completed': return 'default';
      case 'cancelled': return 'destructive';
      case 'disputed': return 'secondary';
      default: return 'secondary';
    }
  };

  const getEscrowStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'secondary';
      case 'released': return 'default';
      case 'disputed': return 'destructive';
      case 'cancelled': return 'secondary';
      default: return 'secondary';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  };

  const formatDateTime = (date: string, time: string) => {
    try {
      const dateTime = parseISO(`${date}T${time}`);
      return {
        date: format(dateTime, 'MMM dd, yyyy'),
        time: format(dateTime, 'HH:mm'),
        isPast: !isAfter(dateTime, new Date()),
        dateTime
      };
    } catch (error) {
      return {
        date: date,
        time: time,
        isPast: false,
        dateTime: new Date()
      };
    }
  };

  const canCancelWithFullRefund = (booking: EscrowBooking) => {
    const inspectionDateTime = parseISO(`${booking.scheduled_date}T${booking.scheduled_time}`);
    const hoursUntil = differenceInHours(inspectionDateTime, new Date());
    return hoursUntil > 24;
  };

  const getTimeUntilAutoRelease = (autoReleaseAt: string) => {
    const releaseTime = parseISO(autoReleaseAt);
    const now = new Date();
    const hoursUntil = differenceInHours(releaseTime, now);
    
    if (hoursUntil <= 0) return "Auto-release time passed";
    if (hoursUntil < 24) return `${hoursUntil}h until auto-release`;
    return `${Math.floor(hoursUntil / 24)}d ${hoursUntil % 24}h until auto-release`;
  };

  const activeBookings = bookings.filter(booking => 
    booking.booking_status === 'scheduled' && booking.escrow_status !== 'cancelled'
  );

  const completedBookings = bookings.filter(booking => 
    booking.booking_status === 'completed' || booking.booking_status === 'cancelled'
  );

  const disputedBookings = bookings.filter(booking => booking.dispute_raised);

  const BookingCard = ({ booking }: { booking: EscrowBooking }) => {
    const dateTime = formatDateTime(booking.scheduled_date, booking.scheduled_time);
    const isUserView = profile?.primary_role !== 'agent' && profile?.primary_role !== 'admin';
    const canComplete = booking.booking_status === 'scheduled' && !booking.dispute_raised;
    const canCancel = booking.booking_status === 'scheduled' && !booking.completion_confirmed_by_user && !booking.completion_confirmed_by_agent;
    const canDispute = booking.booking_status === 'scheduled' && !booking.dispute_raised;

    return (
      <Card className="mb-4">
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h3 className="font-medium">Booking {booking.booking_reference}</h3>
                <Badge variant={getStatusColor(booking.booking_status)}>
                  {booking.booking_status}
                </Badge>
                <Badge variant={getEscrowStatusColor(booking.escrow_status)}>
                  <Shield className="h-3 w-3 mr-1" />
                  {booking.escrow_status}
                </Badge>
              </div>
              
              <div className="flex items-center gap-4 text-sm mb-2">
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className={dateTime.isPast ? 'text-muted-foreground' : ''}>
                    {dateTime.date}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className={dateTime.isPast ? 'text-muted-foreground' : ''}>
                    {dateTime.time}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span>{formatCurrency(booking.fee_amount)}</span>
                </div>
              </div>

              {/* Escrow Status Info */}
              {booking.escrow_status === 'pending' && booking.auto_release_at && (
                <div className="text-xs text-muted-foreground mb-2">
                  {getTimeUntilAutoRelease(booking.auto_release_at)}
                </div>
              )}

              {/* Completion Status */}
              {booking.booking_status === 'scheduled' && (
                <div className="flex gap-2 text-xs">
                  {booking.completion_confirmed_by_user && (
                    <Badge variant="secondary" className="text-xs">User Confirmed</Badge>
                  )}
                  {booking.completion_confirmed_by_agent && (
                    <Badge variant="secondary" className="text-xs">Agent Confirmed</Badge>
                  )}
                </div>
              )}

              {/* Refund Info */}
              {booking.refund_amount > 0 && (
                <div className="text-sm text-green-600 mt-2">
                  Refund: {formatCurrency(booking.refund_amount)}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2">
              {canComplete && (
                <Button
                  size="sm"
                  onClick={() => openActionDialog(booking, 'complete')}
                  disabled={actionLoading === booking.id}
                  className="text-xs"
                >
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Confirm Complete
                </Button>
              )}
              
              {canCancel && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => openActionDialog(booking, 'cancel')}
                  disabled={actionLoading === booking.id}
                  className="text-xs"
                >
                  <XCircle className="h-3 w-3 mr-1" />
                  Cancel
                </Button>
              )}
              
              {canDispute && (
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => openActionDialog(booking, 'dispute')}
                  disabled={actionLoading === booking.id}
                  className="text-xs"
                >
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  Dispute
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Escrow-Protected Inspections
          </CardTitle>
          <CardDescription>
            Manage your inspection bookings with secure escrow protection
          </CardDescription>
        </CardHeader>
      </Card>

      <Tabs defaultValue="active" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="active" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Active ({activeBookings.length})
          </TabsTrigger>
          <TabsTrigger value="completed" className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4" />
            Completed ({completedBookings.length})
          </TabsTrigger>
          <TabsTrigger value="disputed" className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            Disputed ({disputedBookings.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active">
          {activeBookings.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No Active Inspections</h3>
                <p className="text-muted-foreground">
                  Your scheduled inspections will appear here.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {activeBookings.map((booking) => (
                <BookingCard key={booking.id} booking={booking} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="completed">
          {completedBookings.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <CheckCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No Completed Inspections</h3>
                <p className="text-muted-foreground">
                  Completed and cancelled inspections will appear here.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {completedBookings.map((booking) => (
                <BookingCard key={booking.id} booking={booking} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="disputed">
          {disputedBookings.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <AlertTriangle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No Disputed Inspections</h3>
                <p className="text-muted-foreground">
                  Inspections with raised disputes will appear here.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {disputedBookings.map((booking) => (
                <BookingCard key={booking.id} booking={booking} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Action Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {actionType === 'complete' && 'Confirm Inspection Completion'}
              {actionType === 'cancel' && 'Cancel Inspection'}
              {actionType === 'dispute' && 'Raise Dispute'}
            </DialogTitle>
            <DialogDescription>
              {actionType === 'complete' && 'Confirming completion will release the escrow payment to the agent.'}
              {actionType === 'cancel' && `Cancel this inspection. ${selectedBooking && canCancelWithFullRefund(selectedBooking) ? 'Full refund available.' : 'Partial refund may apply.'}`}
              {actionType === 'dispute' && 'Raise a dispute to escalate this issue to admin review.'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {actionType === 'complete' && selectedBooking && (
              <Alert>
                <Shield className="h-4 w-4" />
                <AlertDescription>
                  By confirming completion, the escrow payment of {formatCurrency(selectedBooking.fee_amount)} 
                  will be released to the agent. This action cannot be undone.
                </AlertDescription>
              </Alert>
            )}

            {actionType === 'cancel' && selectedBooking && (
              <Alert>
                <Ban className="h-4 w-4" />
                <AlertDescription>
                  {canCancelWithFullRefund(selectedBooking) 
                    ? `Full refund of ${formatCurrency(selectedBooking.fee_amount)} will be processed.`
                    : `Partial refund may apply based on cancellation timing.`
                  }
                </AlertDescription>
              </Alert>
            )}

            {actionType === 'dispute' && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="dispute_type">Dispute Type</Label>
                  <Select
                    value={disputeForm.dispute_type}
                    onValueChange={(value) => setDisputeForm(prev => ({ ...prev, dispute_type: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select dispute type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="no_show">Agent No-Show</SelectItem>
                      <SelectItem value="incomplete_inspection">Incomplete Inspection</SelectItem>
                      <SelectItem value="quality_issue">Quality Issue</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe the issue in detail..."
                    value={disputeForm.description}
                    onChange={(e) => setDisputeForm(prev => ({ ...prev, description: e.target.value }))}
                    rows={4}
                  />
                </div>

                <Alert>
                  <MessageCircle className="h-4 w-4" />
                  <AlertDescription>
                    Admin will review your dispute and make a decision on escrow release. 
                    Both parties will be notified of the outcome.
                  </AlertDescription>
                </Alert>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  if (!selectedBooking) return;
                  
                  if (actionType === 'complete') {
                    handleEscrowAction('confirm_completion', selectedBooking.id);
                  } else if (actionType === 'cancel') {
                    handleEscrowAction('cancel_booking', selectedBooking.id, { reason: 'User cancellation' });
                  } else if (actionType === 'dispute') {
                    if (!disputeForm.dispute_type || !disputeForm.description) {
                      toast({
                        title: "Missing Information",
                        description: "Please select dispute type and provide description",
                        variant: "destructive",
                      });
                      return;
                    }
                    handleEscrowAction('raise_dispute', selectedBooking.id, {
                      dispute_type: disputeForm.dispute_type,
                      reason: disputeForm.description,
                      evidence_urls: disputeForm.evidence_urls
                    });
                  }
                }}
                disabled={actionLoading === selectedBooking?.id}
                variant={actionType === 'dispute' ? 'destructive' : 'default'}
              >
                {actionLoading === selectedBooking?.id ? 'Processing...' : (
                  actionType === 'complete' ? 'Confirm Completion' :
                  actionType === 'cancel' ? 'Cancel Booking' :
                  'Raise Dispute'
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};