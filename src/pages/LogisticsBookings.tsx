import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useLogisticsBookings } from '@/hooks/useLogisticsBookings';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { 
  Truck, 
  Package, 
  MapPin, 
  Clock, 
  Phone,
  MessageSquare,
  Eye,
  Filter,
  Search,
  ArrowRight,
  CheckCircle,
  AlertCircle,
  XCircle,
  Star,
  MoreHorizontal,
  Download,
  RefreshCw,
  CalendarIcon,
  Loader2
} from 'lucide-react';

const LogisticsBookings = () => {
  const { 
    bookings, 
    loading, 
    filters, 
    setFilters, 
    updateBookingStatus,
    cancelBooking,
    refetchBookings,
    stats 
  } = useLogisticsBookings();
  
  const { toast } = useToast();
  
  // New booking modal state
  const [isNewBookingOpen, setIsNewBookingOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    serviceType: '',
    pickupLocation: '',
    destinationLocation: '',
    scheduledDate: undefined as Date | undefined,
    scheduledTime: '',
    items: '',
    specialInstructions: '',
    vehicleType: '',
    priority: 'standard'
  });

  const serviceTypes = [
    'Residential Moving',
    'Office Relocation',
    'Same Day Delivery',
    'Express Shipping',
    'Commercial Moving',
    'Storage Solutions',
    'Packing Services',
    'Specialized Transport'
  ];
  
  const vehicleTypes = [
    'Small Van',
    'Medium Truck',
    'Large Truck',
    'Pickup Truck',
    'Motorcycle',
    'Container Truck'
  ];
  
  const timeSlots = [
    '08:00', '09:00', '10:00', '11:00', '12:00',
    '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'
  ];
  const bookingStats = [
    { label: 'Total Bookings', value: stats.total.toString(), icon: Package, change: '+12%', color: 'text-primary' },
    { label: 'Active Moves', value: stats.active.toString(), icon: Truck, change: '+8%', color: 'text-warning' },
    { label: 'Completed', value: stats.completed.toString(), icon: CheckCircle, change: '+15%', color: 'text-success' },
    { label: 'Avg Rating', value: stats.avgRating, icon: Star, change: '+0.2', color: 'text-accent' }
  ];

  const handleCreateBooking = async () => {
    if (!bookingForm.serviceType || !bookingForm.pickupLocation || 
        !bookingForm.destinationLocation || !bookingForm.scheduledDate) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Simulate API call - in production, this would create a real booking
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast({
        title: "Booking Created",
        description: `Your ${bookingForm.serviceType.toLowerCase()} booking has been created successfully.`,
      });
      
      setIsNewBookingOpen(false);
      setBookingForm({
        serviceType: '',
        pickupLocation: '',
        destinationLocation: '',
        scheduledDate: undefined,
        scheduledTime: '',
        items: '',
        specialInstructions: '',
        vehicleType: '',
        priority: 'standard'
      });
      
      // Refresh bookings list
      refetchBookings();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create booking. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price).replace('NGN', '₦');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-success text-success-foreground';
      case 'in_transit': return 'bg-warning text-warning-foreground';
      case 'scheduled': return 'bg-info text-info-foreground';
      case 'cancelled': return 'bg-destructive text-destructive-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return CheckCircle;
      case 'in_transit': return Truck;
      case 'scheduled': return Clock;
      case 'cancelled': return XCircle;
      default: return AlertCircle;
    }
  };

  // Loading state component
  const BookingSkeleton = () => (
    <Card className="animate-pulse">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex gap-3">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-6 w-24" />
          </div>
          <Skeleton className="h-6 w-20" />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-between">
          <div className="space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-32" />
          </div>
          <div className="flex items-center gap-3">
            <Skeleton className="w-10 h-10 rounded-full" />
            <div className="space-y-1">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-16" />
            </div>
          </div>
        </div>
        <Skeleton className="h-20 w-full rounded-lg" />
        <div className="flex justify-between">
          <div className="space-y-1">
            <Skeleton className="h-4 w-16" />
            <div className="flex gap-1">
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-5 w-16" />
            </div>
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-8 w-20" />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">My Logistics Bookings</h1>
          <p className="text-muted-foreground">Track and manage your moving and delivery bookings</p>
        </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={refetchBookings} disabled={loading}>
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <Dialog open={isNewBookingOpen} onOpenChange={setIsNewBookingOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Package className="w-4 h-4 mr-2" />
                  New Booking
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Create New Logistics Booking</DialogTitle>
                  <DialogDescription>
                    Fill in the details below to create a new logistics booking
                  </DialogDescription>
                </DialogHeader>
                
                <div className="grid gap-6 py-4">
                  {/* Service Type */}
                  <div className="grid gap-2">
                    <Label htmlFor="serviceType">Service Type *</Label>
                    <Select 
                      value={bookingForm.serviceType} 
                      onValueChange={(value) => setBookingForm(prev => ({ ...prev, serviceType: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select service type" />
                      </SelectTrigger>
                      <SelectContent>
                        {serviceTypes.map((service) => (
                          <SelectItem key={service} value={service}>
                            {service}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {/* Locations */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="pickup">Pickup Location *</Label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                        <Input
                          id="pickup"
                          placeholder="Enter pickup address"
                          value={bookingForm.pickupLocation}
                          onChange={(e) => setBookingForm(prev => ({ ...prev, pickupLocation: e.target.value }))}
                          className="pl-10"
                        />
                      </div>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="destination">Destination *</Label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                        <Input
                          id="destination"
                          placeholder="Enter destination address"
                          value={bookingForm.destinationLocation}
                          onChange={(e) => setBookingForm(prev => ({ ...prev, destinationLocation: e.target.value }))}
                          className="pl-10"
                        />
                      </div>
                    </div>
                  </div>
                  
                  {/* Date and Time */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label>Scheduled Date *</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={`w-full justify-start text-left font-normal ${
                              !bookingForm.scheduledDate && "text-muted-foreground"
                            }`}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {bookingForm.scheduledDate ? format(bookingForm.scheduledDate, "PPP") : "Select date"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={bookingForm.scheduledDate}
                            onSelect={(date) => setBookingForm(prev => ({ ...prev, scheduledDate: date }))}
                            disabled={(date) => date < new Date()}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="time">Preferred Time</Label>
                      <Select 
                        value={bookingForm.scheduledTime} 
                        onValueChange={(value) => setBookingForm(prev => ({ ...prev, scheduledTime: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select time" />
                        </SelectTrigger>
                        <SelectContent>
                          {timeSlots.map((time) => (
                            <SelectItem key={time} value={time}>
                              {time}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  {/* Vehicle Type and Priority */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="vehicleType">Vehicle Type</Label>
                      <Select 
                        value={bookingForm.vehicleType} 
                        onValueChange={(value) => setBookingForm(prev => ({ ...prev, vehicleType: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select vehicle type" />
                        </SelectTrigger>
                        <SelectContent>
                          {vehicleTypes.map((vehicle) => (
                            <SelectItem key={vehicle} value={vehicle}>
                              {vehicle}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="priority">Priority</Label>
                      <Select 
                        value={bookingForm.priority} 
                        onValueChange={(value) => setBookingForm(prev => ({ ...prev, priority: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="standard">Standard</SelectItem>
                          <SelectItem value="urgent">Urgent</SelectItem>
                          <SelectItem value="express">Express</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  {/* Items */}
                  <div className="grid gap-2">
                    <Label htmlFor="items">Items to Move</Label>
                    <Input
                      id="items"
                      placeholder="e.g., Furniture, Electronics, Documents"
                      value={bookingForm.items}
                      onChange={(e) => setBookingForm(prev => ({ ...prev, items: e.target.value }))}
                    />
                  </div>
                  
                  {/* Special Instructions */}
                  <div className="grid gap-2">
                    <Label htmlFor="instructions">Special Instructions</Label>
                    <Textarea
                      id="instructions"
                      placeholder="Any special handling requirements, floor level, etc."
                      value={bookingForm.specialInstructions}
                      onChange={(e) => setBookingForm(prev => ({ ...prev, specialInstructions: e.target.value }))}
                      rows={3}
                    />
                  </div>
                </div>
                
                <DialogFooter>
                  <Button 
                    variant="outline" 
                    onClick={() => setIsNewBookingOpen(false)}
                    disabled={isSubmitting}
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleCreateBooking}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <Package className="mr-2 h-4 w-4" />
                        Create Booking
                      </>
                    )}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {bookingStats.map((stat, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                  <p className={`text-xs ${stat.color}`}>
                    {stat.change} from last month
                  </p>
                </div>
                <stat.icon className={`w-8 h-8 ${stat.color}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search bookings by ID, service, or provider..."
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Select value={filters.status} onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}>
                <SelectTrigger className="w-[150px]">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="in_transit">In Transit</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
               <Select value={filters.dateRange} onValueChange={(value) => setFilters(prev => ({ ...prev, dateRange: value }))}>
                <SelectTrigger className="w-[150px]">
                  <CalendarIcon className="w-4 h-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Dates</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Bookings List */}
      <div className="space-y-4">
        {loading ? (
          // Show loading skeletons
          Array.from({ length: 3 }).map((_, index) => (
            <BookingSkeleton key={index} />
          ))
        ) : (
          bookings.map((booking) => {
          const StatusIcon = getStatusIcon(booking.status);
          
          return (
            <Card key={booking.id} className="hover:shadow-lg transition-all duration-300">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="font-mono">
                      {booking.id}
                    </Badge>
                    <Badge className={getStatusColor(booking.status)}>
                      <StatusIcon className="w-3 h-3 mr-1" />
                      {booking.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-primary">{formatPrice(booking.price)}</span>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {/* Service and Provider Info */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg text-foreground">{booking.service_type}</h3>
                     <div className="flex items-center gap-2 text-sm text-muted-foreground">
                       <CalendarIcon className="w-4 h-4" />
                       {booking.scheduled_date} at {booking.scheduled_time}
                     </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={booking.provider.avatar} />
                      <AvatarFallback>{booking.provider.name.slice(0, 2)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-foreground">{booking.provider.name}</p>
                      <div className="flex items-center gap-1 text-sm">
                        <Star className="w-4 h-4 text-warning fill-current" />
                        <span className="text-muted-foreground">{booking.provider.rating}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Route Information */}
                <div className="bg-muted/50 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-primary rounded-full"></div>
                      <span className="text-sm font-medium">{booking.route.from}</span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground" />
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-accent rounded-full"></div>
                      <span className="text-sm font-medium">{booking.route.to}</span>
                    </div>
                  </div>
                  
                  {booking.status === 'in_transit' && (
                    <div className="mt-3">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="text-foreground">{booking.progress}%</span>
                      </div>
                      <Progress value={booking.progress} className="h-2" />
                      <p className="text-xs text-muted-foreground mt-1">
                        Est. arrival: {booking.estimated_arrival}
                      </p>
                    </div>
                  )}
                </div>

                {/* Items and Actions */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">Items:</p>
                    <div className="flex flex-wrap gap-1">
                      {booking.items.map((item, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {item}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4 mr-2" />
                      View Details
                    </Button>
                    <Button variant="outline" size="sm">
                      <MessageSquare className="w-4 h-4 mr-2" />
                      Contact
                    </Button>
                    {booking.status === 'in_transit' && (
                      <Button variant="outline" size="sm">
                        <MapPin className="w-4 h-4 mr-2" />
                        Track Live
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })
        )}
      </div>

      {!loading && bookings.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No bookings found</h3>
            <p className="text-muted-foreground mb-4">
              {filters.search || filters.status !== 'all' 
                ? "Try adjusting your search or filter criteria"
                : "You haven't made any logistics bookings yet"}
            </p>
            <Button>
              <Package className="w-4 h-4 mr-2" />
              Create New Booking
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default LogisticsBookings;