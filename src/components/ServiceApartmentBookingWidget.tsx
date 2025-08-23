import { useState, useEffect } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Loader2, Calendar as CalendarIcon, Clock, DollarSign, Wallet, CreditCard, Home } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useServiceApartments } from '@/hooks/useServiceApartments';
import { useWallet } from '@/hooks/useWallet';
import { Property } from '@/hooks/useProperties';

interface ServiceApartmentBookingWidgetProps {
  property: Property;
  isOpen: boolean;
  onClose: () => void;
}

export const ServiceApartmentBookingWidget = ({ property, isOpen, onClose }: ServiceApartmentBookingWidgetProps) => {
  const [checkInDate, setCheckInDate] = useState<Date>();
  const [checkOutDate, setCheckOutDate] = useState<Date>();
  const [paymentMethod, setPaymentMethod] = useState<'wallet' | 'paystack'>('wallet');
  const [currentStep, setCurrentStep] = useState<'dates' | 'payment' | 'confirmation'>('dates');
  const [loading, setLoading] = useState(false);
  
  const { createBooking } = useServiceApartments();
  const { wallet } = useWallet();
  
  const balance = wallet?.balance || 0;
  const serviceDetails = property.service_apartment_details;
  const inspectionFee = 0; // This should come from inspection_fees table or property

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const calculateBookingCosts = () => {
    if (!checkInDate || !checkOutDate || !serviceDetails) {
      return { 
        nights: 0, 
        rent: 0, 
        total: 0, 
        breakdown: { weekday: 0, weekend: 0, peak: 0 },
        details: [] as any[]
      };
    }

    const start = new Date(checkInDate);
    const end = new Date(checkOutDate);
    const nights = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

    if (nights <= 0) return { 
      nights: 0, 
      rent: 0, 
      total: 0, 
      breakdown: { weekday: 0, weekend: 0, peak: 0 },
      details: [] as any[]
    };

    // Simple calculation for now - we can enhance with dynamic pricing later
    let rent = 0;
    const baseRate = serviceDetails.daily_rate;
    const weekdayRate = property.weekday_rate || baseRate;
    const weekendRate = property.weekend_rate || baseRate;
    
    let weekdayNights = 0;
    let weekendNights = 0;
    
    // Calculate day-by-day pricing
    for (let d = new Date(start); d < end; d.setDate(d.getDate() + 1)) {
      const dayOfWeek = d.getDay(); // 0 = Sunday, 6 = Saturday
      
      if (dayOfWeek === 5 || dayOfWeek === 6 || dayOfWeek === 0) { // Fri, Sat, Sun
        weekendNights++;
        rent += weekendRate;
      } else { // Mon-Thu
        weekdayNights++;
        rent += weekdayRate;
      }
    }

    const total = rent + serviceDetails.caution_fee + inspectionFee;
    
    return { 
      nights, 
      rent, 
      total,
      breakdown: { 
        weekday: weekdayNights * weekdayRate, 
        weekend: weekendNights * weekendRate, 
        peak: 0 
      },
      details: [
        ...(weekdayNights > 0 ? [{
          type: 'weekday',
          nights: weekdayNights,
          rate: weekdayRate,
          total: weekdayNights * weekdayRate
        }] : []),
        ...(weekendNights > 0 ? [{
          type: 'weekend', 
          nights: weekendNights,
          rate: weekendRate,
          total: weekendNights * weekendRate
        }] : [])
      ]
    };
  };

  const costs = calculateBookingCosts();
  const canUseWallet = balance >= costs.total;
  const minStay = serviceDetails?.min_stay_duration || 1;

  const handleDateNext = () => {
    if (!checkInDate || !checkOutDate) return;
    
    if (costs.nights < minStay) {
      return;
    }

    setCurrentStep('payment');
  };

  const handleBookingSubmit = async () => {
    if (!checkInDate || !checkOutDate || !serviceDetails || !property.agent_id) return;

    try {
      setLoading(true);

      await createBooking({
        property_id: property.id,
        agent_id: property.agent_id,
        check_in_date: checkInDate.toISOString().split('T')[0],
        check_out_date: checkOutDate.toISOString().split('T')[0],
        duration_days: costs.nights,
        daily_rate: serviceDetails.daily_rate,
        weekly_rate: serviceDetails.weekly_rate,
        monthly_rate: serviceDetails.monthly_rate,
        caution_fee: serviceDetails.caution_fee,
        inspection_fee: inspectionFee,
        payment_method: paymentMethod
      });

      setCurrentStep('confirmation');
    } catch (error) {
      console.error('Booking failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setCheckInDate(undefined);
    setCheckOutDate(undefined);
    setCurrentStep('dates');
    setPaymentMethod('wallet');
    onClose();
  };

  if (!serviceDetails) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Home className="h-5 w-5" />
            Book Service Apartment
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Property Info */}
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-start gap-4">
                <div className="flex-1">
                  <h3 className="font-semibold">{property.title}</h3>
                  <p className="text-sm text-muted-foreground">{property.location}</p>
                  <div className="flex gap-4 mt-2 text-sm">
                    <span>{property.bedrooms} beds</span>
                    <span>{property.bathrooms} baths</span>
                    {property.size_sqft && <span>{property.size_sqft} sq ft</span>}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-blue-600">
                    {formatCurrency(serviceDetails.daily_rate)}/night
                  </div>
                  {serviceDetails.weekly_rate && (
                    <div className="text-sm text-muted-foreground">
                      {formatCurrency(serviceDetails.weekly_rate)}/week
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Step Progress */}
          <div className="flex items-center gap-2">
            <Badge variant={currentStep === 'dates' ? 'default' : 'secondary'}>
              1. Select Dates
            </Badge>
            <Badge variant={currentStep === 'payment' ? 'default' : 'secondary'}>
              2. Payment
            </Badge>
            <Badge variant={currentStep === 'confirmation' ? 'default' : 'secondary'}>
              3. Confirmation
            </Badge>
          </div>

          {/* Step Content */}
          {currentStep === 'dates' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Check-in Date</Label>
                  <Calendar
                    mode="single"
                    selected={checkInDate}
                    onSelect={setCheckInDate}
                    disabled={(date) => date < new Date()}
                    className="rounded-md border"
                  />
                </div>
                <div>
                  <Label>Check-out Date</Label>
                  <Calendar
                    mode="single"
                    selected={checkOutDate}
                    onSelect={setCheckOutDate}
                    disabled={(date) => date < (checkInDate || new Date())}
                    className="rounded-md border"
                  />
                </div>
              </div>

              {checkInDate && checkOutDate && (
                <div className="bg-blue-50 p-4 rounded-lg space-y-2">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-blue-600" />
                    <span className="font-medium">Stay Duration: {costs.nights} nights</span>
                  </div>
                  
                  {costs.nights < minStay && (
                    <Alert>
                      <AlertDescription>
                        Minimum stay requirement: {minStay} nights
                      </AlertDescription>
                    </Alert>
                  )}

                  <div className="space-y-3">
                    {costs.details.map((detail, index) => (
                      <div key={index} className="flex justify-between">
                        <span className="capitalize">
                          {detail.type} ({detail.nights} nights @ {formatCurrency(detail.rate)})
                        </span>
                        <span className="font-medium">{formatCurrency(detail.total)}</span>
                      </div>
                    ))}
                    {costs.details.length === 0 && (
                      <div className="flex justify-between">
                        <span>Accommodation ({costs.nights} nights)</span>
                        <span className="font-medium">{formatCurrency(costs.rent)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Caution Fee (Refundable):</span>
                      <span>{formatCurrency(serviceDetails.caution_fee)}</span>
                    </div>
                    {inspectionFee > 0 && (
                      <div className="flex justify-between">
                        <span>Inspection Fee:</span>
                        <span>{formatCurrency(inspectionFee)}</span>
                      </div>
                    )}
                    <hr className="my-2" />
                    <div className="flex justify-between font-semibold">
                      <span>Total Amount:</span>
                      <span>{formatCurrency(costs.total)}</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <Button variant="outline" onClick={handleClose} className="flex-1">
                  Cancel
                </Button>
                <Button 
                  onClick={handleDateNext} 
                  disabled={!checkInDate || !checkOutDate || costs.nights < minStay}
                  className="flex-1"
                >
                  Continue to Payment
                </Button>
              </div>
            </div>
          )}

          {currentStep === 'payment' && (
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold mb-2">Booking Summary</h3>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span>Check-in:</span>
                    <span>{checkInDate?.toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Check-out:</span>
                    <span>{checkOutDate?.toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Duration:</span>
                    <span>{costs.nights} nights</span>
                  </div>
                  <div className="flex justify-between font-semibold">
                    <span>Total:</span>
                    <span>{formatCurrency(costs.total)}</span>
                  </div>
                </div>
              </div>

              <div>
                <Label>Payment Method</Label>
                <Select value={paymentMethod} onValueChange={(value: 'wallet' | 'paystack') => setPaymentMethod(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="wallet" disabled={!canUseWallet}>
                      <div className="flex items-center gap-2">
                        <Wallet className="h-4 w-4" />
                        Wallet Balance ({formatCurrency(balance)})
                      </div>
                    </SelectItem>
                    <SelectItem value="paystack">
                      <div className="flex items-center gap-2">
                        <CreditCard className="h-4 w-4" />
                        Card Payment (Paystack)
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>

                {!canUseWallet && paymentMethod === 'wallet' && (
                  <Alert className="mt-2">
                    <AlertDescription>
                      Insufficient wallet balance. Please top up your wallet or use card payment.
                    </AlertDescription>
                  </Alert>
                )}
              </div>

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setCurrentStep('dates')} className="flex-1">
                  Back
                </Button>
                <Button 
                  onClick={handleBookingSubmit} 
                  disabled={loading || (!canUseWallet && paymentMethod === 'wallet')}
                  className="flex-1"
                >
                  {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Book Now
                </Button>
              </div>
            </div>
          )}

          {currentStep === 'confirmation' && (
            <div className="text-center space-y-4">
              <div className="text-green-600">
                <svg className="w-16 h-16 mx-auto mb-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold">Booking Confirmed!</h3>
              <p className="text-muted-foreground">
                Your service apartment booking has been confirmed. You'll receive a confirmation email shortly.
              </p>
              <Button onClick={handleClose} className="w-full">
                Close
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};