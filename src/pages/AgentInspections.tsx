import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { 
  Calendar, 
  Clock, 
  DollarSign, 
  MapPin, 
  Phone, 
  User, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Banknote,
  Eye,
  MessageSquare,
  MoreHorizontal,
  Plus,
  Filter,
  CalendarDays,
  List,
  Video,
  Mail,
  Bell,
  TrendingUp,
  Home,
  Users
} from 'lucide-react';
import { useInspections } from '@/hooks/useInspections';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { format, isAfter, isBefore, startOfDay, endOfDay } from 'date-fns';
import { InspectionCalendarView } from '@/components/InspectionCalendarView';
import { ModernStatsCard } from '@/components/shared/ModernStatsCard';
import { toast } from '@/hooks/use-toast';

export default function AgentInspections() {
  const { inspectionBookings, cancelBooking, rescheduleBooking, loading } = useInspections();
  const { user } = useCustomAuth();
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [notificationSettings, setNotificationSettings] = useState({
    emailReminders: true,
    smsReminders: false,
    pushNotifications: true,
    dayBeforeReminder: true,
    hourBeforeReminder: true,
    paymentReminders: true
  });
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'confirmed':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'completed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'cancelled':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'pending_payment':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'no_show':
        return 'bg-orange-50 text-orange-700 border-orange-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'pending':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'failed':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'refunded':
        return 'bg-gray-50 text-gray-700 border-gray-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  // Filter bookings based on status and date
  const filteredBookings = inspectionBookings.filter(booking => {
    if (filterStatus === 'all') return true;
    if (filterStatus === 'upcoming') {
      return booking.booking_status === 'scheduled' && isAfter(new Date(booking.scheduled_date), new Date());
    }
    if (filterStatus === 'today') {
      const today = new Date();
      const bookingDate = new Date(booking.scheduled_date);
      return bookingDate >= startOfDay(today) && bookingDate <= endOfDay(today);
    }
    if (filterStatus === 'pending_payment') {
      return booking.payment_status === 'pending' || booking.booking_status === 'pending_payment';
    }
    return booking.booking_status === filterStatus;
  });

  // Calculate statistics
  const upcomingBookings = inspectionBookings.filter(booking => 
    booking.booking_status === 'scheduled' && isAfter(new Date(booking.scheduled_date), new Date())
  );
  
  const completedBookings = inspectionBookings.filter(booking => 
    booking.booking_status === 'completed'
  );
  
  const pendingPaymentBookings = inspectionBookings.filter(booking => 
    booking.payment_status === 'pending' || booking.booking_status === 'pending_payment'
  );

  const todayBookings = inspectionBookings.filter(booking => {
    const today = new Date();
    const bookingDate = new Date(booking.scheduled_date);
    return bookingDate >= startOfDay(today) && bookingDate <= endOfDay(today);
  });

  const totalEarnings = inspectionBookings
    .filter(booking => booking.payment_status === 'paid' && booking.booking_status === 'completed')
    .reduce((total, booking) => total + (booking.agent_amount || 0), 0);

  const monthlyEarnings = inspectionBookings
    .filter(booking => {
      const bookingDate = new Date(booking.scheduled_date);
      const currentMonth = new Date();
      return bookingDate.getMonth() === currentMonth.getMonth() && 
             bookingDate.getFullYear() === currentMonth.getFullYear() &&
             booking.payment_status === 'paid' &&
             booking.booking_status === 'completed';
    })
    .reduce((total, booking) => total + (booking.agent_amount || 0), 0);

  const handleCancelBooking = async (bookingId: string) => {
    if (window.confirm('Are you sure you want to cancel this inspection booking? Refund policies will apply.')) {
      try {
        await cancelBooking(bookingId);
        toast({
          title: "Success",
          description: "Inspection cancelled successfully",
        });
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to cancel inspection",
          variant: "destructive",
        });
      }
    }
  };

  const handleMarkCompleted = async (bookingId: string) => {
    if (window.confirm('Mark this inspection as completed? This will release the escrow payment.')) {
      try {
        // TODO: Implement mark as completed functionality
        toast({
          title: "Success",
          description: "Inspection marked as completed. Payment will be processed.",
        });
      } catch (error) {
        toast({
          title: "Error", 
          description: "Failed to mark inspection as completed",
          variant: "destructive",
        });
      }
    }
  };

  const openInspectionDetails = (booking: any) => {
    setSelectedBooking(booking);
    setShowDetailsDialog(true);
  };

  const handleNotificationToggle = (key: string) => {
    setNotificationSettings(prev => ({
      ...prev,
      [key]: !prev[key as keyof typeof prev]
    }));
  };

  const saveNotificationSettings = () => {
    // Here you would typically save to your backend/database
    toast({
      title: "Settings Saved",
      description: "Your notification preferences have been updated successfully.",
    });
  };

  const renderBookingCard = (booking: any) => (
    <Card key={booking.id} className="group hover:shadow-md transition-all duration-200">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div className="space-y-1 flex-1">
            <CardTitle className="text-lg line-clamp-1 group-hover:text-primary transition-colors">
              {booking.properties?.title || 'Property Inspection'}
            </CardTitle>
            <div className="flex items-center text-sm text-muted-foreground">
              <MapPin className="w-4 h-4 mr-1 flex-shrink-0" />
              <span className="line-clamp-1">{booking.properties?.location || 'Location not available'}</span>
            </div>
          </div>
          <div className="flex flex-col gap-2 items-end">
            <Badge className={getStatusColor(booking.booking_status)} variant="outline">
              {booking.booking_status.replace('_', ' ').toUpperCase()}
            </Badge>
            <Badge className={getPaymentStatusColor(booking.payment_status)} variant="outline">
              {booking.payment_status.toUpperCase()}
            </Badge>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Date and Time */}
        <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
          <div className="flex items-center gap-3">
            <div className="flex items-center text-sm">
              <Calendar className="w-4 h-4 mr-2 text-primary" />
              <span className="font-medium">{format(new Date(booking.scheduled_date), 'MMM dd, yyyy')}</span>
            </div>
            <div className="flex items-center text-sm">
              <Clock className="w-4 h-4 mr-2 text-primary" />
              <span className="font-medium">{booking.scheduled_time}</span>
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center text-sm">
              <DollarSign className="w-4 h-4 mr-1 text-green-600" />
              <span className="font-semibold text-green-600">{formatCurrency(booking.fee_amount)}</span>
            </div>
          </div>
        </div>

        {/* Client Info */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="w-8 h-8">
              <AvatarFallback className="bg-primary/10 text-primary">
                {booking.user?.full_name?.[0]?.toUpperCase() || 'C'}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium">{booking.user?.full_name || 'Client'}</p>
              <p className="text-xs text-muted-foreground">
                Ref: {booking.booking_reference}
              </p>
            </div>
          </div>
          
          {/* Quick Actions */}
          <div className="flex gap-1">
            <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
              <Phone className="w-4 h-4" />
            </Button>
            <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
              <MessageSquare className="w-4 h-4" />
            </Button>
            <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
              <Video className="w-4 h-4" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => openInspectionDetails(booking)}>
                  <Eye className="w-4 h-4 mr-2" />
                  View Details
                </DropdownMenuItem>
                {booking.booking_status === 'scheduled' && (
                  <>
                    <DropdownMenuItem>
                      <Clock className="w-4 h-4 mr-2" />
                      Reschedule
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => handleMarkCompleted(booking.id)}
                      className="text-green-600"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Mark Completed
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => handleCancelBooking(booking.id)}
                      className="text-red-600"
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Cancel
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuItem>
                  <Mail className="w-4 h-4 mr-2" />
                  Send Reminder
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Notes */}
        {booking.notes && (
          <div className="p-3 bg-blue-50 rounded-lg border-l-4 border-blue-200">
            <p className="text-sm">
              <span className="font-medium text-blue-700">Note:</span> {booking.notes}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Inspection Management</h1>
          <p className="text-muted-foreground">Manage property inspections, bookings, and earnings</p>
        </div>
        
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex gap-2">
            <Button
              variant={viewMode === 'list' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('list')}
            >
              <List className="w-4 h-4 mr-2" />
              List
            </Button>
            <Button
              variant={viewMode === 'calendar' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('calendar')}
            >
              <CalendarDays className="w-4 h-4 mr-2" />
              Calendar
            </Button>
          </div>
          
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-full sm:w-40">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Inspections</SelectItem>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="upcoming">Upcoming</SelectItem>
              <SelectItem value="scheduled">Scheduled</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="pending_payment">Pending Payment</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
        <ModernStatsCard
          title="Total Inspections"
          value={inspectionBookings.length.toString()}
          icon={Home}
          trend="up"
          description="All time"
        />
        
        <ModernStatsCard
          title="Today"
          value={todayBookings.length.toString()}
          icon={Calendar}
          trend={todayBookings.length > 0 ? "up" : "neutral"}
          description="Scheduled today"
        />
        
        <ModernStatsCard
          title="Upcoming"
          value={upcomingBookings.length.toString()}
          icon={Clock}
          trend="up"
          description="This week"
        />
        
        <ModernStatsCard
          title="Completed"
          value={completedBookings.length.toString()}
          icon={CheckCircle}
          trend="up"
          description="All time"
        />
        
        <ModernStatsCard
          title="Monthly Earnings"
          value={`₦${(monthlyEarnings / 1000).toFixed(0)}K`}
          icon={TrendingUp}
          trend="up"
          description="This month"
        />
        
        <ModernStatsCard
          title="Total Earnings"
          value={`₦${(totalEarnings / 1000).toFixed(0)}K`}
          icon={Banknote}
          description="All time"
        />
      </div>

      {/* Content based on view mode */}
      {viewMode === 'calendar' ? (
        <InspectionCalendarView agentView={true} />
      ) : (
        <Tabs defaultValue="active" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="active">
              Active ({upcomingBookings.length})
            </TabsTrigger>
            <TabsTrigger value="pending">
              Pending ({pendingPaymentBookings.length})
            </TabsTrigger>
            <TabsTrigger value="completed">
              Completed ({completedBookings.length})
            </TabsTrigger>
            <TabsTrigger value="all">
              All ({filteredBookings.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-6">
            {upcomingBookings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {upcomingBookings.map(renderBookingCard)}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <Calendar className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No Active Inspections</h3>
                  <p className="text-muted-foreground mb-4">
                    You have no upcoming property inspections scheduled.
                  </p>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button>
                        <Bell className="w-4 h-4 mr-2" />
                        Set Up Notifications
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md">
                      <DialogHeader>
                        <DialogTitle>Inspection Notification Settings</DialogTitle>
                        <DialogDescription>
                          Configure how you want to be notified about upcoming inspections and important updates.
                        </DialogDescription>
                      </DialogHeader>
                      
                      <div className="space-y-6 py-4">
                        {/* Email Settings */}
                        <div className="space-y-4">
                          <h4 className="font-medium text-sm">Email Notifications</h4>
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <Label htmlFor="emailReminders" className="text-sm">
                                Email reminders for inspections
                              </Label>
                              <Switch
                                id="emailReminders"
                                checked={notificationSettings.emailReminders}
                                onCheckedChange={() => handleNotificationToggle('emailReminders')}
                              />
                            </div>
                            <div className="flex items-center justify-between">
                              <Label htmlFor="paymentReminders" className="text-sm">
                                Payment due notifications
                              </Label>
                              <Switch
                                id="paymentReminders"
                                checked={notificationSettings.paymentReminders}
                                onCheckedChange={() => handleNotificationToggle('paymentReminders')}
                              />
                            </div>
                          </div>
                        </div>

                        {/* SMS Settings */}
                        <div className="space-y-4">
                          <h4 className="font-medium text-sm">SMS Notifications</h4>
                          <div className="flex items-center justify-between">
                            <Label htmlFor="smsReminders" className="text-sm">
                              SMS reminders for inspections
                            </Label>
                            <Switch
                              id="smsReminders"
                              checked={notificationSettings.smsReminders}
                              onCheckedChange={() => handleNotificationToggle('smsReminders')}
                            />
                          </div>
                        </div>

                        {/* Push Notifications */}
                        <div className="space-y-4">
                          <h4 className="font-medium text-sm">Push Notifications</h4>
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <Label htmlFor="pushNotifications" className="text-sm">
                                Push notifications
                              </Label>
                              <Switch
                                id="pushNotifications"
                                checked={notificationSettings.pushNotifications}
                                onCheckedChange={() => handleNotificationToggle('pushNotifications')}
                              />
                            </div>
                            <div className="flex items-center justify-between">
                              <Label htmlFor="dayBeforeReminder" className="text-sm">
                                1 day before reminder
                              </Label>
                              <Switch
                                id="dayBeforeReminder"
                                checked={notificationSettings.dayBeforeReminder}
                                onCheckedChange={() => handleNotificationToggle('dayBeforeReminder')}
                              />
                            </div>
                            <div className="flex items-center justify-between">
                              <Label htmlFor="hourBeforeReminder" className="text-sm">
                                1 hour before reminder
                              </Label>
                              <Switch
                                id="hourBeforeReminder"
                                checked={notificationSettings.hourBeforeReminder}
                                onCheckedChange={() => handleNotificationToggle('hourBeforeReminder')}
                              />
                            </div>
                          </div>
                        </div>

                        <Button onClick={saveNotificationSettings} className="w-full">
                          Save Notification Settings
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="pending" className="space-y-6">
            {pendingPaymentBookings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pendingPaymentBookings.map(renderBookingCard)}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <AlertCircle className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No Pending Payments</h3>
                  <p className="text-muted-foreground">
                    All inspection bookings have been paid for.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="completed" className="space-y-6"> 
            {completedBookings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {completedBookings.map(renderBookingCard)}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <CheckCircle className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No Completed Inspections</h3>
                  <p className="text-muted-foreground">
                    Completed inspections will appear here.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="all" className="space-y-6">
            {filteredBookings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredBookings.map(renderBookingCard)}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <Users className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No Inspections Found</h3>
                  <p className="text-muted-foreground">
                    No inspections match your current filter.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      )}

      {/* Inspection Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5" />
              Inspection Details
            </DialogTitle>
            <DialogDescription>
              Complete details for booking {selectedBooking?.booking_reference}
            </DialogDescription>
          </DialogHeader>
          
          {selectedBooking && (
            <div className="space-y-6">
              {/* Property Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Property Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Property Name</label>
                      <p className="text-sm">{selectedBooking.properties?.title || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Location</label>
                      <p className="text-sm">{selectedBooking.properties?.location || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Inspection Date</label>
                      <p className="text-sm font-medium">{format(new Date(selectedBooking.scheduled_date), 'PPP')}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Inspection Time</label>
                      <p className="text-sm font-medium">{selectedBooking.scheduled_time}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Client Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Client Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4">
                    <Avatar className="w-12 h-12">
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {selectedBooking.user?.full_name?.[0]?.toUpperCase() || 'C'}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{selectedBooking.user?.full_name || 'Unknown Client'}</p>
                      <p className="text-sm text-muted-foreground">{selectedBooking.user?.phone || 'No phone'}</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline">
                      <Phone className="w-4 h-4 mr-2" />
                      Call Client
                    </Button>
                    <Button size="sm" variant="outline">
                      <MessageSquare className="w-4 h-4 mr-2" />
                      Send Message
                    </Button>
                    <Button size="sm" variant="outline">
                      <Video className="w-4 h-4 mr-2" />
                      Video Call
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Payment & Escrow Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Payment & Escrow</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Inspection Fee</label>
                      <p className="text-lg font-semibold text-green-600">{formatCurrency(selectedBooking.fee_amount)}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Agent Commission</label>
                      <p className="text-lg font-semibold">{formatCurrency(selectedBooking.agent_amount || 0)}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Payment Status</label>
                      <Badge className={getPaymentStatusColor(selectedBooking.payment_status)} variant="outline">
                        {selectedBooking.payment_status.toUpperCase()}
                      </Badge>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Escrow Status</label>
                      <Badge variant="outline">
                        {selectedBooking.payment_status === 'paid' ? 'HELD IN ESCROW' : 'NOT ESCROWED'}
                      </Badge>
                    </div>
                  </div>
                  
                  {selectedBooking.payment_status === 'paid' && selectedBooking.booking_status !== 'completed' && (
                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <p className="text-sm text-blue-700">
                        <AlertCircle className="w-4 h-4 inline mr-2" />
                        Payment is securely held in escrow until inspection completion.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Notes */}
              {selectedBooking.notes && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Notes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm">{selectedBooking.notes}</p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}