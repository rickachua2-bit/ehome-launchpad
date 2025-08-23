import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, User, MapPin, Phone, MoreHorizontal } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday } from 'date-fns';
import { cn } from '@/lib/utils';
import { useInspections } from '@/hooks/useInspections';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

interface InspectionCalendarViewProps {
  agentView?: boolean;
}

export const InspectionCalendarView = ({ agentView = false }: InspectionCalendarViewProps) => {
  const { inspectionBookings, loading, cancelBooking, rescheduleBooking } = useInspections();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Get bookings for a specific date
  const getBookingsForDate = (date: Date) => {
    return inspectionBookings.filter(booking => 
      isSameDay(new Date(booking.scheduled_date), date) &&
      booking.booking_status !== 'cancelled'
    );
  };

  // Get booking status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'confirmed': return 'bg-green-100 text-green-800 border-green-200';
      case 'completed': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
      case 'no_show': return 'bg-orange-100 text-orange-800 border-orange-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Get payment status color
  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'text-green-600';
      case 'pending': return 'text-yellow-600';
      case 'failed': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const selectedDateBookings = getBookingsForDate(selectedDate);

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev => {
      const newMonth = new Date(prev);
      if (direction === 'prev') {
        newMonth.setMonth(prev.getMonth() - 1);
      } else {
        newMonth.setMonth(prev.getMonth() + 1);
      }
      return newMonth;
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Inspection Calendar
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Calendar Header */}
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigateMonth('prev')}
            >
              Previous
            </Button>
            <h2 className="text-lg font-semibold">
              {format(currentMonth, 'MMMM yyyy')}
            </h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigateMonth('next')}
            >
              Next
            </Button>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-2">
            {/* Day Headers */}
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="p-2 text-center text-sm font-medium text-muted-foreground">
                {day}
              </div>
            ))}

            {/* Calendar Days */}
            {monthDays.map(day => {
              const dayBookings = getBookingsForDate(day);
              const isSelected = isSameDay(day, selectedDate);
              const isCurrentDay = isToday(day);

              return (
                <button
                  key={day.toISOString()}
                  onClick={() => setSelectedDate(day)}
                  className={cn(
                    'p-2 text-sm border rounded-lg min-h-[60px] flex flex-col items-start hover:bg-muted/50 transition-colors',
                    isSelected && 'border-primary bg-primary/5',
                    isCurrentDay && 'bg-primary text-primary-foreground',
                    dayBookings.length > 0 && 'bg-blue-50 border-blue-200'
                  )}
                >
                  <span className={cn(
                    'mb-1',
                    isCurrentDay && 'font-bold'
                  )}>
                    {format(day, 'd')}
                  </span>
                  {dayBookings.length > 0 && (
                    <div className="w-full">
                      {dayBookings.slice(0, 2).map((booking, index) => (
                        <div
                          key={booking.id}
                          className="text-xs p-1 mb-1 rounded bg-primary/10 text-primary truncate"
                        >
                          {booking.scheduled_time}
                        </div>
                      ))}
                      {dayBookings.length > 2 && (
                        <div className="text-xs text-muted-foreground">
                          +{dayBookings.length - 2} more
                        </div>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Selected Date Bookings */}
      <Card>
        <CardHeader>
          <CardTitle>
            Inspections for {format(selectedDate, 'PPP')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : selectedDateBookings.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Calendar className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No inspections scheduled for this date</p>
            </div>
          ) : (
            <div className="space-y-4">
              {selectedDateBookings.map(booking => (
                <div key={booking.id} className="p-4 border rounded-lg">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge className={cn('text-xs', getStatusColor(booking.booking_status))}>
                          {booking.booking_status.replace('_', ' ')}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          <Clock className="h-3 w-3 mr-1" />
                          {booking.scheduled_time}
                        </Badge>
                        <span className={cn('text-xs font-medium', getPaymentStatusColor(booking.payment_status))}>
                          Payment: {booking.payment_status}
                        </span>
                      </div>

                      <div className="space-y-1">
                        {booking.property && (
                          <p className="flex items-center gap-2 text-sm">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium">{booking.property.title}</span>
                          </p>
                        )}

                        {agentView ? (
                          booking.user_profile && (
                            <p className="flex items-center gap-2 text-sm text-muted-foreground">
                              <User className="h-4 w-4" />
                              Client: {booking.user_profile.full_name}
                              {booking.user_profile.phone && (
                                <span className="flex items-center gap-1 ml-2">
                                  <Phone className="h-3 w-3" />
                                  {booking.user_profile.phone}
                                </span>
                              )}
                            </p>
                          )
                        ) : (
                          booking.agent && (
                            <p className="flex items-center gap-2 text-sm text-muted-foreground">
                              <User className="h-4 w-4" />
                              Agent: {booking.agent.name}
                            </p>
                          )
                        )}

                        <p className="text-sm text-muted-foreground">
                          Ref: {booking.booking_reference}
                        </p>
                        
                        {booking.notes && (
                          <p className="text-sm text-muted-foreground italic">
                            "{booking.notes}"
                          </p>
                        )}

                        <p className="text-sm font-medium">
                          Fee: ₦{booking.fee_amount?.toLocaleString()}
                          {booking.escrow_status && (
                            <span className="ml-2 text-xs text-muted-foreground">
                              (Escrow: {booking.escrow_status})
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Actions Menu */}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem
                          onClick={() => {/* Handle reschedule */}}
                        >
                          Reschedule
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => cancelBooking(booking.id)}
                          className="text-red-600"
                        >
                          Cancel
                        </DropdownMenuItem>
                        {booking.booking_status === 'scheduled' && agentView && (
                          <DropdownMenuItem
                            onClick={() => {/* Handle mark as completed */}}
                          >
                            Mark Completed
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};