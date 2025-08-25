import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Calendar as CalendarIcon, 
  Clock, 
  CreditCard, 
  Wallet, 
  User, 
  MapPin, 
  DollarSign,
  CheckCircle,
  AlertCircle,
  Loader2
} from "lucide-react";
import { format, isSameDay, isPast, isBefore, addDays } from 'date-fns';
import { useAgentAvailability } from '@/hooks/useAgentAvailability';
import { useInspections } from '@/hooks/useInspections';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface EnhancedBookingWidgetProps {
  propertyId: string;
  agentId: string;
  agentName: string;
  propertyTitle: string;
  propertyAddress: string;
  inspectionFee: number;
  onClose?: () => void;
  propertyAvailability?: {
    has_custom_availability: boolean;
    inspection_duration_minutes: number;
    custom_availability_days: string[];
    custom_availability_start_time: string;
    custom_availability_end_time: string;
    allow_weekend_inspections: boolean;
  };
}

interface TimeSlot {
  time: string;
  available: boolean;
  reason?: string;
}

export const EnhancedBookingWidget = ({
  propertyId,
  agentId,
  agentName,
  propertyTitle,
  propertyAddress,
  inspectionFee,
  onClose,
  propertyAvailability
}: EnhancedBookingWidgetProps) => {
  const { toast } = useToast();
  const { getAvailableSlots } = useAgentAvailability();
  const { createInspectionBooking } = useInspections();
  
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'wallet' | 'paystack'>('wallet');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [slotsLoading, setSlotsLoading] = useState(false);

  // Fetch available slots when date changes
  useEffect(() => {
    if (selectedDate && agentId) {
      fetchSlotsForDate(selectedDate);
    }
  }, [selectedDate, agentId]);

  const fetchSlotsForDate = async (date: Date) => {
    setSlotsLoading(true);
    setSelectedSlot('');
    
    try {
      const dateStr = format(date, 'yyyy-MM-dd');
      const slots = await getAvailableSlots(agentId, dateStr);
      
      // Convert to TimeSlot format
      const timeSlots: TimeSlot[] = slots.map(slot => ({
        time: slot.slot_start,
        available: slot.is_available,
        reason: slot.is_available ? undefined : 'Already booked'
      }));
      
      setAvailableSlots(timeSlots);
    } catch (error) {
      console.error('Error fetching slots:', error);
      toast({
        title: "Error",
        description: "Failed to load available time slots",
        variant: "destructive",
      });
      setAvailableSlots([]);
    } finally {
      setSlotsLoading(false);
    }
  };

  const handleBooking = async () => {
    if (!selectedDate || !selectedSlot) {
      toast({
        title: "Missing Information",
        description: "Please select a date and time slot",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const bookingData = {
        propertyId,
        agentId,
        scheduledDate: format(selectedDate, 'yyyy-MM-dd'),
        scheduledTime: selectedSlot,
        paymentMethod,
        notes: notes.trim() || undefined
      };

      const result = await createInspectionBooking(bookingData);

      if ('url' in result) {
        // Paystack payment - redirect to payment page
        window.location.href = result.url;
      } else {
        // Wallet payment or booking created successfully
        toast({
          title: "Booking Confirmed!",
          description: "Your inspection has been scheduled successfully",
        });
        onClose?.();
      }
    } catch (error: any) {
      console.error('Booking error:', error);
      toast({
        title: "Booking Failed", 
        description: error.message || "Failed to create booking",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const isDateDisabled = useCallback((date: Date) => {
    // Disable past dates
    if (isPast(date) && !isSameDay(date, new Date())) {
      return true;
    }

    // If property has custom availability, check against those settings
    if (propertyAvailability?.has_custom_availability) {
      const dayOfWeek = date.getDay().toString();
      
      // Check if day is in available days
      if (!propertyAvailability.custom_availability_days.includes(dayOfWeek)) {
        return true;
      }

      // Check weekend restrictions
      if (!propertyAvailability.allow_weekend_inspections && (dayOfWeek === '0' || dayOfWeek === '6')) {
        return true;
      }
    }

    return false;
  }, [propertyAvailability]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  return (
    <div className="space-y-6">
      {/* Property Information */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-lg">
            <CalendarIcon className="h-5 w-5" />
            Book Property Inspection
          </CardTitle>
          <CardDescription>
            Schedule a viewing with {agentName} for this property
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-semibold text-base line-clamp-2">{propertyTitle}</h3>
            <div className="flex items-center text-sm text-muted-foreground">
              <MapPin className="w-4 h-4 mr-1" />
              {propertyAddress}
            </div>
            <div className="flex items-center text-sm">
              <User className="w-4 h-4 mr-1 text-muted-foreground" />
              <span className="font-medium">{agentName}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Date Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Select Date</CardTitle>
        </CardHeader>
        <CardContent>
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={setSelectedDate}
            disabled={isDateDisabled}
            fromDate={new Date()}
            toDate={addDays(new Date(), 30)}
            className="rounded-md border w-full"
          />
        </CardContent>
      </Card>

      {/* Time Slot Selection */}
      {selectedDate && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Available Times - {format(selectedDate, 'PPP')}
            </CardTitle>
            <CardDescription>
              Select your preferred inspection time
            </CardDescription>
          </CardHeader>
          <CardContent>
            {slotsLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin" />
                <span className="ml-2 text-sm text-muted-foreground">Loading available times...</span>
              </div>
            ) : availableSlots.length === 0 ? (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  No available time slots for this date. Please select a different date.
                </AlertDescription>
              </Alert>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {availableSlots.map((slot) => (
                  <Button
                    key={slot.time}
                    variant={selectedSlot === slot.time ? "default" : "outline"}
                    disabled={!slot.available}
                    onClick={() => setSelectedSlot(slot.time)}
                    className={cn(
                      "h-12 text-sm",
                      !slot.available && "opacity-50 cursor-not-allowed"
                    )}
                  >
                    <Clock className="w-4 h-4 mr-2" />
                    {formatTime(slot.time)}
                  </Button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Payment Method */}
      {selectedSlot && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Payment Method</CardTitle>
            <CardDescription>
              Choose how you'd like to pay for the inspection fee
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RadioGroup value={paymentMethod} onValueChange={(value: 'wallet' | 'paystack') => setPaymentMethod(value)}>
              <div className="flex items-center space-x-2 p-4 border rounded-lg">
                <RadioGroupItem value="wallet" id="wallet" />
                <Label htmlFor="wallet" className="flex-1 cursor-pointer">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Wallet className="h-4 w-4" />
                      <span>eHomes Wallet</span>
                    </div>
                    <Badge variant="secondary">Recommended</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Pay instantly from your wallet balance
                  </p>
                </Label>
              </div>

              <div className="flex items-center space-x-2 p-4 border rounded-lg">
                <RadioGroupItem value="paystack" id="paystack" />
                <Label htmlFor="paystack" className="flex-1 cursor-pointer">
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4" />
                    <span>Card Payment (Paystack)</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Pay with your debit/credit card
                  </p>
                </Label>
              </div>
            </RadioGroup>
          </CardContent>
        </Card>
      )}

      {/* Additional Notes */}
      {selectedSlot && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Additional Notes (Optional)</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder="Any specific requirements or questions for the agent..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="min-h-[100px] resize-none"
              maxLength={500}
            />
            <p className="text-xs text-muted-foreground mt-2">
              {notes.length}/500 characters
            </p>
          </CardContent>
        </Card>
      )}

      {/* Booking Summary & Action */}
      {selectedSlot && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Booking Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Date:</span>
                <span className="font-medium">{format(selectedDate!, 'PPP')}</span>
              </div>
              <div className="flex justify-between">
                <span>Time:</span>
                <span className="font-medium">{formatTime(selectedSlot)}</span>
              </div>
              <Separator />
              <div className="flex justify-between items-center text-base">
                <span className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4" />
                  Inspection Fee:
                </span>
                <span className="font-bold">{formatCurrency(inspectionFee)}</span>
              </div>
            </div>

            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>Secure Payment:</strong> Your payment is held in escrow and only released after the inspection is completed.
              </AlertDescription>
            </Alert>

            <div className="flex gap-3 pt-2">
              <Button variant="outline" onClick={onClose} className="flex-1">
                Cancel
              </Button>
              <Button 
                onClick={handleBooking} 
                disabled={loading} 
                className="flex-1"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Book Inspection
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};