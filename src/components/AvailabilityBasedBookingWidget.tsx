import { useState, useEffect } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { CalendarIcon, Clock, User, MapPin } from 'lucide-react';
import { format, addDays } from 'date-fns';
import { cn } from '@/lib/utils';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { useInspections } from '@/hooks/useInspections';
import { useAgentAvailability, type AvailableSlot } from '@/hooks/useAgentAvailability';
import { toast } from '@/hooks/use-toast';

interface AvailabilityBasedBookingWidgetProps {
  propertyId: string;
  agentId: string;
  agentName?: string;
  propertyTitle?: string;
  propertyAddress?: string;
  inspectionFee?: number;
  onClose?: () => void;
}

export const AvailabilityBasedBookingWidget = ({
  propertyId,
  agentId,
  agentName = "Agent",
  propertyTitle = "Property",
  propertyAddress,
  inspectionFee = 0,
  onClose
}: AvailabilityBasedBookingWidgetProps) => {
  const { user } = useCustomAuth();
  const { createInspectionBooking } = useInspections();
  const { getAvailableSlots } = useAgentAvailability();
  
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [availableSlots, setAvailableSlots] = useState<AvailableSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<AvailableSlot>();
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
    try {
      const dateStr = format(date, 'yyyy-MM-dd');
      const slots = await getAvailableSlots(agentId, dateStr);
      setAvailableSlots(slots);
      setSelectedSlot(undefined);
    } catch (error) {
      console.error('Error fetching slots:', error);
      toast({
        title: "Error",
        description: "Failed to load available time slots",
        variant: "destructive"
      });
    } finally {
      setSlotsLoading(false);
    }
  };

  const handleBooking = async () => {
    if (!selectedDate || !selectedSlot || !user?.id) return;

    setLoading(true);
    try {
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      
      await createInspectionBooking({
        propertyId,
        agentId,
        scheduledDate: dateStr,
        scheduledTime: selectedSlot.slot_start,
        paymentMethod,
        notes
      });

      toast({
        title: "Success",
        description: "Inspection booking created successfully!"
      });

      if (onClose) onClose();
    } catch (error) {
      console.error('Booking error:', error);
      toast({
        title: "Booking Failed",
        description: error instanceof Error ? error.message : "Failed to create booking",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const availableSlotsList = availableSlots.filter(slot => slot.is_available);
  const hasAvailableSlots = availableSlotsList.length > 0;

  // Disable dates in the past
  const minDate = new Date();
  const maxDate = addDays(new Date(), 60); // Allow booking up to 60 days in advance

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5" />
            Schedule Property Inspection
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Property & Agent Info */}
          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <h3 className="font-semibold flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  {propertyTitle}
                </h3>
                {propertyAddress && (
                  <p className="text-sm text-muted-foreground">{propertyAddress}</p>
                )}
                <p className="text-sm flex items-center gap-2 mt-1">
                  <User className="h-4 w-4" />
                  Agent: {agentName}
                </p>
                {inspectionFee > 0 && (
                  <p className="text-sm font-semibold mt-1">
                    Inspection Fee: ₦{inspectionFee.toLocaleString()}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Date Selection */}
          <div>
            <Label className="text-base font-semibold">Select Date</Label>
            <div className="mt-2">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                disabled={(date) => date < minDate || date > maxDate}
                className="rounded-md border pointer-events-auto"
              />
            </div>
          </div>

          {/* Time Slot Selection */}
          {selectedDate && (
            <div>
              <Label className="text-base font-semibold">
                Available Time Slots - {format(selectedDate, 'PPP')}
              </Label>
              <div className="mt-2">
                {slotsLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : !hasAvailableSlots ? (
                  <div className="text-center py-8">
                    <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground">No available slots for this date</p>
                    <p className="text-sm text-muted-foreground">Please select another date</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {availableSlotsList.map((slot, index) => (
                      <Button
                        key={index}
                        variant={selectedSlot === slot ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedSlot(slot)}
                        className="text-sm"
                      >
                        {slot.slot_start} - {slot.slot_end}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Payment Method */}
          {selectedSlot && (
            <div>
              <Label className="text-base font-semibold">Payment Method</Label>
              <div className="grid grid-cols-2 gap-2 mt-2">
                <Button
                  variant={paymentMethod === 'wallet' ? "default" : "outline"}
                  onClick={() => setPaymentMethod('wallet')}
                >
                  Wallet
                </Button>
                <Button
                  variant={paymentMethod === 'paystack' ? "default" : "outline"}
                  onClick={() => setPaymentMethod('paystack')}
                >
                  Paystack
                </Button>
              </div>
            </div>
          )}

          {/* Additional Notes */}
          {selectedSlot && (
            <div>
              <Label htmlFor="notes">Additional Notes (Optional)</Label>
              <Textarea
                id="notes"
                placeholder="Any special requirements or notes for the agent..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1"
              />
            </div>
          )}

          {/* Booking Summary */}
          {selectedSlot && (
            <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
              <h3 className="font-semibold text-primary mb-2">Booking Summary</h3>
              <div className="space-y-1 text-sm">
                <p><span className="font-medium">Date:</span> {format(selectedDate!, 'PPP')}</p>
                <p><span className="font-medium">Time:</span> {selectedSlot.slot_start} - {selectedSlot.slot_end}</p>
                <p><span className="font-medium">Agent:</span> {agentName}</p>
                <p><span className="font-medium">Payment:</span> {paymentMethod === 'wallet' ? 'Wallet' : 'Paystack'}</p>
                {inspectionFee > 0 && (
                  <p><span className="font-medium">Fee:</span> ₦{inspectionFee.toLocaleString()}</p>
                )}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2 pt-2">
            {onClose && (
              <Button variant="outline" onClick={onClose} className="flex-1">
                Cancel
              </Button>
            )}
            <Button
              onClick={handleBooking}
              disabled={!selectedSlot || loading}
              className="flex-1"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Processing...
                </>
              ) : (
                `Book Inspection${inspectionFee > 0 ? ` - ₦${inspectionFee.toLocaleString()}` : ''}`
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Information Card */}
      <Card>
        <CardContent className="p-4">
          <div className="space-y-2 text-sm text-muted-foreground">
            <p className="font-semibold text-foreground">Booking Information:</p>
            <div className="space-y-1">
              <p>• Inspection fee is held in escrow until completion</p>
              <p>• You can cancel &gt;24h before for full refund</p>
              <p>• Cancellation &lt;24h before gets 50% refund</p>
              <p>• Agent no-show results in full refund</p>
              <p>• Payment is released to agent after inspection completion</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};