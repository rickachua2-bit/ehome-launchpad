import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, DollarSign, MapPin, User, CreditCard, Wallet } from "lucide-react";
import { useInspections } from "@/hooks/useInspections";
import { toast } from "@/hooks/use-toast";

interface InspectionBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  property: {
    id: string;
    title: string;
    location: string;
    images: string[];
    agent?: {
      id: string;
      name: string;
      phone: string;
    };
  };
  inspectionFee: {
    id: string;
    fee_amount: number;
    currency: string;
  };
}

export const InspectionBookingModal = ({
  isOpen,
  onClose,
  property,
  inspectionFee
}: InspectionBookingModalProps) => {
  const { createInspectionBooking, loading } = useInspections();
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'stripe' | 'wallet'>('stripe');

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  };

  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  const getTimeSlots = () => {
    const slots = [];
    for (let hour = 9; hour <= 17; hour++) {
      slots.push(`${hour.toString().padStart(2, '0')}:00`);
      if (hour < 17) {
        slots.push(`${hour.toString().padStart(2, '0')}:30`);
      }
    }
    return slots;
  };

  const handleBookInspection = async () => {
    if (!selectedDate || !selectedTime) {
      toast({
        title: "Missing Information",
        description: "Please select both date and time for the inspection",
        variant: "destructive",
      });
      return;
    }

    if (!property.agent?.id) {
      toast({
        title: "Error",
        description: "Agent information is missing",
        variant: "destructive",
      });
      return;
    }

    try {
      const result = await createInspectionBooking({
        propertyId: property.id,
        agentId: property.agent.id,
        scheduledDate: selectedDate,
        scheduledTime: selectedTime,
        notes: notes.trim()
      });

      if (result?.url) {
        // Redirect to Stripe checkout
        window.open(result.url, '_blank');
        onClose();
      }
    } catch (error) {
      // Error is handled in the hook
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Schedule Property Inspection
          </DialogTitle>
          <DialogDescription>
            Book an inspection for this property and pay the required fee
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Property Details */}
          <div className="rounded-lg border p-4 space-y-3">
            <div className="flex gap-3">
              <img
                src={property.images?.[0] || "/placeholder.svg"}
                alt={property.title}
                className="w-16 h-16 rounded-lg object-cover"
              />
              <div className="flex-1">
                <h3 className="font-semibold line-clamp-1">{property.title}</h3>
                <div className="flex items-center text-sm text-muted-foreground">
                  <MapPin className="w-4 h-4 mr-1" />
                  {property.location}
                </div>
                {property.agent && (
                  <div className="flex items-center text-sm text-muted-foreground mt-1">
                    <User className="w-4 h-4 mr-1" />
                    {property.agent.name}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Inspection Fee */}
          <div className="rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-primary" />
                <span className="font-medium">Inspection Fee</span>
              </div>
              <Badge variant="secondary" className="text-lg font-semibold">
                {formatCurrency(inspectionFee.fee_amount)}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              This fee is required to schedule an inspection with the agent
            </p>
          </div>

          {/* Date Selection */}
          <div className="space-y-2">
            <Label htmlFor="date">Preferred Date</Label>
            <Input
              id="date"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              min={getMinDate()}
            />
          </div>

          {/* Time Selection */}
          <div className="space-y-2">
            <Label htmlFor="time">Preferred Time</Label>
            <select
              id="time"
              value={selectedTime}
              onChange={(e) => setSelectedTime(e.target.value)}
              className="w-full p-2 border border-input rounded-md bg-background"
            >
              <option value="">Select a time slot</option>
              {getTimeSlots().map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Additional Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any specific requirements or questions for the agent..."
              rows={3}
            />
          </div>

          {/* Payment Method */}
          <div className="space-y-2">
            <Label>Payment Method</Label>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant={paymentMethod === 'stripe' ? 'default' : 'outline'}
                onClick={() => setPaymentMethod('stripe')}
                className="flex items-center gap-2"
              >
                <CreditCard className="w-4 h-4" />
                Card Payment
              </Button>
              <Button
                variant={paymentMethod === 'wallet' ? 'default' : 'outline'}
                onClick={() => setPaymentMethod('wallet')}
                className="flex items-center gap-2"
                disabled
              >
                <Wallet className="w-4 h-4" />
                Wallet (Coming Soon)
              </Button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button 
              onClick={handleBookInspection} 
              className="flex-1"
              disabled={loading || !selectedDate || !selectedTime}
            >
              {loading ? (
                "Processing..."
              ) : (
                <>
                  <Calendar className="w-4 h-4 mr-2" />
                  Book & Pay {formatCurrency(inspectionFee.fee_amount)}
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};