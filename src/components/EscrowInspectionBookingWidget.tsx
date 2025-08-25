import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useCustomAuth } from "@/hooks/useCustomAuth";
import { Calendar, Clock, DollarSign, Wallet, CreditCard, MapPin, Shield, AlertCircle, Info } from "lucide-react";
import { format } from "date-fns";

interface EscrowInspectionBookingWidgetProps {
  propertyId: string;
  agentId: string;
  propertyTitle: string;
  propertyLocation: string;
  isOpen: boolean;
  onClose: () => void;
}

interface InspectionFee {
  id: string;
  fee_amount: number;
  currency: string;
}

interface WalletBalance {
  balance: number;
  currency: string;
}

export const EscrowInspectionBookingWidget = ({
  propertyId,
  agentId,
  propertyTitle,
  propertyLocation,
  isOpen,
  onClose
}: EscrowInspectionBookingWidgetProps) => {
  const { user } = useCustomAuth();
  const { toast } = useToast();
  const [inspectionFee, setInspectionFee] = useState<InspectionFee | null>(null);
  const [walletBalance, setWalletBalance] = useState<WalletBalance | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState(1); // 1: DateTime, 2: Payment, 3: Confirmation

  const [formData, setFormData] = useState({
    scheduled_date: '',
    scheduled_time: '',
    payment_method: 'wallet' as 'wallet' | 'paystack',
    notes: ''
  });

  // Get tomorrow's date as minimum date
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = format(tomorrow, 'yyyy-MM-dd');

  const fetchInspectionFee = async () => {
    if (!propertyId || !agentId) return;

    setLoading(true);
    try {
      const { data: feeData, error: feeError } = await supabase
        .from('inspection_fees')
        .select('id, fee_amount, currency')
        .eq('property_id', propertyId)
        .eq('agent_id', agentId)
        .eq('is_active', true)
        .maybeSingle();

      if (feeError) {
        throw new Error("Error fetching inspection fee");
      }

      if (!feeData) {
        throw new Error("No inspection fee set for this property");
      }

      setInspectionFee(feeData);

      // Fetch user's wallet balance if logged in
      if (user) {
        const { data: walletData, error: walletError } = await supabase
          .from('wallets')
          .select('balance, currency')
          .eq('user_id', user.id)
          .maybeSingle();

        if (!walletError && walletData) {
          setWalletBalance(walletData);
        }
      }
    } catch (error: any) {
      console.error('Error fetching inspection fee:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to load inspection details",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchInspectionFee();
      setStep(1);
      setFormData({
        scheduled_date: '',
        scheduled_time: '',
        payment_method: 'wallet',
        notes: ''
      });
    }
  }, [isOpen, propertyId, agentId, user]);

  const handleDateTimeNext = () => {
    if (!formData.scheduled_date || !formData.scheduled_time) {
      toast({
        title: "Required Fields",
        description: "Please select both date and time for the inspection",
        variant: "destructive",
      });
      return;
    }

    // Check if selected date/time is at least 24 hours from now
    const selectedDateTime = new Date(`${formData.scheduled_date}T${formData.scheduled_time}`);
    const now = new Date();
    const hoursDiff = (selectedDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (hoursDiff < 24) {
      toast({
        title: "Invalid Time",
        description: "Inspection must be scheduled at least 24 hours in advance",
        variant: "destructive",
      });
      return;
    }

    setStep(2);
  };

  const handleBookingSubmit = async () => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to book an inspection",
        variant: "destructive",
      });
      return;
    }

    if (!inspectionFee) {
      toast({
        title: "Error",
        description: "Inspection fee information not available",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke('inspection-booking', {
        body: {
          property_id: propertyId,
          agent_id: agentId,
          scheduled_date: formData.scheduled_date,
          scheduled_time: formData.scheduled_time,
          payment_method: formData.payment_method,
          notes: formData.notes
        }
      });

      if (error) throw error;

      if (data.payment_url) {
        // Paystack payment - redirect to payment page
        window.open(data.payment_url, '_blank');
        onClose();
      } else if (data.success) {
        // Wallet payment - show success
        setStep(3);
        toast({
          title: "Inspection Booked!",
          description: data.message,
        });
      }
    } catch (error: any) {
      console.error('Error booking inspection:', error);
      toast({
        title: "Booking Failed",
        description: error.message || "Failed to book inspection. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  };

  const canUseWallet = walletBalance && inspectionFee && walletBalance.balance >= inspectionFee.fee_amount;

  if (loading) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[500px]">
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (!inspectionFee) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Inspection Not Available</DialogTitle>
            <DialogDescription>
              This property does not have inspection booking enabled.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end pt-4">
            <Button onClick={onClose}>Close</Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-green-600" />
            Schedule Secure Inspection
          </DialogTitle>
          <DialogDescription>
            Book with escrow protection - your payment is held securely until inspection is completed.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Escrow Protection Info */}
          <Alert>
            <Shield className="h-4 w-4" />
            <AlertDescription>
              <strong>Escrow Protection:</strong> Your payment is securely held until inspection completion. 
              Full refund if agent cancels or no-shows. Automatic release 24h after inspection.
            </AlertDescription>
          </Alert>

          {/* Property Info */}
          <Card className="bg-muted/50">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <h3 className="font-medium">{propertyTitle}</h3>
                  <p className="text-sm text-muted-foreground">{propertyLocation}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="outline" className="flex items-center gap-1">
                      <DollarSign className="h-3 w-3" />
                      Inspection Fee: {formatCurrency(inspectionFee.fee_amount)}
                    </Badge>
                    <Badge variant="secondary" className="flex items-center gap-1">
                      <Shield className="h-3 w-3" />
                      Escrow Protected
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="date">Preferred Date</Label>
                  <Input
                    id="date"
                    type="date"
                    min={minDate}
                    value={formData.scheduled_date}
                    onChange={(e) => setFormData(prev => ({ ...prev, scheduled_date: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="time">Preferred Time</Label>
                  <Input
                    id="time"
                    type="time"
                    value={formData.scheduled_time}
                    onChange={(e) => setFormData(prev => ({ ...prev, scheduled_time: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="notes">Special Requests (Optional)</Label>
                <Textarea
                  id="notes"
                  placeholder="Any specific areas you'd like to focus on or questions you have..."
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  className="resize-none"
                  rows={3}
                />
              </div>

              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  <strong>Cancellation Policy:</strong> Full refund if you cancel 24+ hours before inspection. 
                  50% refund for cancellations within 24 hours. No refund after completion.
                </AlertDescription>
              </Alert>

              <div className="flex justify-between pt-4">
                <Button variant="outline" onClick={onClose}>
                  Cancel
                </Button>
                <Button onClick={handleDateTimeNext}>
                  Next: Payment
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              {/* Booking Summary */}
              <Card className="bg-background">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Booking Summary</CardTitle>
                </CardHeader>
                <CardContent className="pt-0 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      Date & Time:
                    </span>
                    <span className="font-medium">
                      {format(new Date(formData.scheduled_date), 'MMM dd, yyyy')} at {formData.scheduled_time}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Inspection Fee:</span>
                    <span className="font-medium">{formatCurrency(inspectionFee.fee_amount)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Escrow Protection:</span>
                    <span className="font-medium">✓ Enabled</span>
                  </div>
                </CardContent>
              </Card>

              {/* Payment Method Selection */}
              <div>
                <Label className="text-base font-medium">Choose Payment Method</Label>
                <RadioGroup
                  value={formData.payment_method}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, payment_method: value as 'wallet' | 'paystack' }))}
                  className="mt-3"
                >
                  <div className={`flex items-center space-x-2 p-4 border rounded-lg ${canUseWallet ? '' : 'opacity-50'}`}>
                    <RadioGroupItem value="wallet" id="wallet" disabled={!canUseWallet} />
                    <div className="flex-1">
                      <label htmlFor="wallet" className="flex items-center gap-2 cursor-pointer">
                        <Wallet className="h-4 w-4" />
                        <span className="font-medium">Pay from Wallet</span>
                      </label>
                      <p className="text-sm text-muted-foreground">
                        Balance: {walletBalance ? formatCurrency(walletBalance.balance) : 'Loading...'}
                        {!canUseWallet && ' (Insufficient funds)'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2 p-4 border rounded-lg">
                    <RadioGroupItem value="paystack" id="paystack" />
                    <div className="flex-1">
                      <label htmlFor="paystack" className="flex items-center gap-2 cursor-pointer">
                        <CreditCard className="h-4 w-4" />
                        <span className="font-medium">Pay with Card</span>
                      </label>
                      <p className="text-sm text-muted-foreground">
                        Secure payment via Paystack
                      </p>
                    </div>
                  </div>
                </RadioGroup>
              </div>

              <div className="flex justify-between pt-4">
                <Button variant="outline" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button 
                  onClick={handleBookingSubmit} 
                  disabled={submitting}
                  className="min-w-[120px]"
                >
                  {submitting ? 'Processing...' : `Pay ${formatCurrency(inspectionFee.fee_amount)}`}
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto">
                <Shield className="h-8 w-8 text-success" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-success">Inspection Booked Successfully!</h3>
                <p className="text-muted-foreground mt-2">
                  Your payment is held in escrow until inspection completion on {format(new Date(formData.scheduled_date), 'MMMM dd, yyyy')} at {formData.scheduled_time}.
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  You'll receive confirmation and the agent will contact you soon.
                </p>
              </div>
              <Alert>
                <Shield className="h-4 w-4" />
                <AlertDescription>
                  Your payment is secure! It will only be released to the agent after you confirm inspection completion, 
                  or automatically 24 hours after the scheduled time.
                </AlertDescription>
              </Alert>
              <Button onClick={onClose} className="w-full">
                View My Bookings
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};