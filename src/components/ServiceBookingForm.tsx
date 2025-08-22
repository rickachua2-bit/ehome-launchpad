import { useState } from 'react';
import { Calendar, Clock, MapPin, Phone, User, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Service } from '@/hooks/useHomeServices';
import { useOrders } from '@/hooks/useOrders';
import { useWallet } from '@/hooks/useWallet';

interface ServiceBookingFormProps {
  service: Service;
  onClose: () => void;
  onSuccess?: () => void;
}

export const ServiceBookingForm = ({ service, onClose, onSuccess }: ServiceBookingFormProps) => {
  const [loading, setLoading] = useState(false);
  const [bookingType, setBookingType] = useState<'hourly' | 'daily' | 'fixed'>('hourly');
  
  const [bookingData, setBookingData] = useState({
    service_date: '',
    service_time: '09:00',
    duration_hours: service.duration_hours || 2,
    contact_name: '',
    customer_phone: '',
    street: '',
    city: '',
    state: '',
    special_requirements: ''
  });
  
  const [paymentMethod, setPaymentMethod] = useState<'wallet' | 'card' | 'bank_transfer' | 'mobile_money'>('wallet');

  const { createServiceBooking, formatCurrency } = useOrders();
  const { wallet } = useWallet();

  const calculateTotal = () => {
    if (bookingType === 'fixed') {
      return service.base_price;
    } else if (bookingType === 'daily' && service.daily_rate) {
      return service.daily_rate;
    } else if (service.hourly_rate) {
      return service.hourly_rate * bookingData.duration_hours;
    }
    return service.base_price;
  };

  const totalAmount = calculateTotal();
  const depositAmount = totalAmount * 0.5; // 50% deposit

  const canProceed = () => {
    return bookingData.service_date && bookingData.service_time && 
           bookingData.contact_name && bookingData.customer_phone &&
           bookingData.street && bookingData.city && bookingData.state;
  };

  const handleBookService = async () => {
    if (!canProceed()) return;

    setLoading(true);
    
    try {
      const booking = await createServiceBooking({
        service_id: service.id,
        vendor_id: service.vendor_id,
        service_date: bookingData.service_date,
        service_time: bookingData.service_time,
        duration_hours: bookingData.duration_hours,
        total_amount: totalAmount,
        deposit_amount: depositAmount,
        service_address: {
          street: bookingData.street,
          city: bookingData.city,
          state: bookingData.state,
          phone: bookingData.customer_phone,
          contact_name: bookingData.contact_name
        },
        special_requirements: bookingData.special_requirements,
        customer_phone: bookingData.customer_phone,
        payment_method: paymentMethod
      });

      if (booking) {
        onSuccess?.();
        onClose();
      }
    } catch (error) {
      console.error('Error booking service:', error);
    } finally {
      setLoading(false);
    }
  };

  const timeOptions = Array.from({ length: 12 }, (_, i) => {
    const hour = i + 8; // 8 AM to 7 PM
    return `${hour.toString().padStart(2, '0')}:00`;
  });

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={onClose}>
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div>
                <h2 className="text-2xl font-bold">Book Service</h2>
                <p className="text-muted-foreground">{service.name}</p>
              </div>
            </div>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Form */}
            <div className="lg:col-span-2 space-y-6">
              {/* Service Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Service Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Booking Type */}
                  <div>
                    <Label>Booking Type</Label>
                    <RadioGroup value={bookingType} onValueChange={(value) => setBookingType(value as typeof bookingType)}>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                        {service.hourly_rate && (
                          <div className="flex items-center space-x-2 p-3 border rounded-lg">
                            <RadioGroupItem value="hourly" id="hourly" />
                            <Label htmlFor="hourly" className="flex-1 cursor-pointer">
                              <div className="font-medium">Hourly</div>
                              <div className="text-sm text-muted-foreground">
                                {formatCurrency(service.hourly_rate)}/hour
                              </div>
                            </Label>
                          </div>
                        )}
                        {service.daily_rate && (
                          <div className="flex items-center space-x-2 p-3 border rounded-lg">
                            <RadioGroupItem value="daily" id="daily" />
                            <Label htmlFor="daily" className="flex-1 cursor-pointer">
                              <div className="font-medium">Daily</div>
                              <div className="text-sm text-muted-foreground">
                                {formatCurrency(service.daily_rate)}/day
                              </div>
                            </Label>
                          </div>
                        )}
                        <div className="flex items-center space-x-2 p-3 border rounded-lg">
                          <RadioGroupItem value="fixed" id="fixed" />
                          <Label htmlFor="fixed" className="flex-1 cursor-pointer">
                            <div className="font-medium">Fixed Price</div>
                            <div className="text-sm text-muted-foreground">
                              {formatCurrency(service.base_price)}
                            </div>
                          </Label>
                        </div>
                      </div>
                    </RadioGroup>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="service_date">Service Date *</Label>
                      <Input
                        id="service_date"
                        type="date"
                        value={bookingData.service_date}
                        onChange={(e) => setBookingData(prev => ({
                          ...prev, service_date: e.target.value
                        }))}
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>
                    <div>
                      <Label htmlFor="service_time">Start Time *</Label>
                      <Select
                        value={bookingData.service_time}
                        onValueChange={(value) => setBookingData(prev => ({
                          ...prev, service_time: value
                        }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {timeOptions.map((time) => (
                            <SelectItem key={time} value={time}>
                              {time}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    {bookingType === 'hourly' && (
                      <div>
                        <Label htmlFor="duration_hours">Duration (hours) *</Label>
                        <Select
                          value={bookingData.duration_hours.toString()}
                          onValueChange={(value) => setBookingData(prev => ({
                            ...prev, duration_hours: parseInt(value)
                          }))}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Array.from({ length: 8 }, (_, i) => i + 1).map((hours) => (
                              <SelectItem key={hours} value={hours.toString()}>
                                {hours} hour{hours > 1 ? 's' : ''}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Contact Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="w-5 h-5" />
                    Contact Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="contact_name">Contact Name *</Label>
                      <Input
                        id="contact_name"
                        value={bookingData.contact_name}
                        onChange={(e) => setBookingData(prev => ({
                          ...prev, contact_name: e.target.value
                        }))}
                        placeholder="Your full name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="customer_phone">Phone Number *</Label>
                      <Input
                        id="customer_phone"
                        value={bookingData.customer_phone}
                        onChange={(e) => setBookingData(prev => ({
                          ...prev, customer_phone: e.target.value
                        }))}
                        placeholder="+234 800 000 0000"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Service Location */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="w-5 h-5" />
                    Service Location
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="street">Street Address *</Label>
                    <Input
                      id="street"
                      value={bookingData.street}
                      onChange={(e) => setBookingData(prev => ({
                        ...prev, street: e.target.value
                      }))}
                      placeholder="House number and street name"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="city">City *</Label>
                      <Input
                        id="city"
                        value={bookingData.city}
                        onChange={(e) => setBookingData(prev => ({
                          ...prev, city: e.target.value
                        }))}
                        placeholder="City"
                      />
                    </div>
                    <div>
                      <Label htmlFor="state">State *</Label>
                      <Select
                        value={bookingData.state}
                        onValueChange={(value) => setBookingData(prev => ({
                          ...prev, state: value
                        }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select state" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="lagos">Lagos</SelectItem>
                          <SelectItem value="abuja">Abuja</SelectItem>
                          <SelectItem value="ogun">Ogun</SelectItem>
                          <SelectItem value="oyo">Oyo</SelectItem>
                          <SelectItem value="kaduna">Kaduna</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="special_requirements">Special Requirements</Label>
                    <Textarea
                      id="special_requirements"
                      value={bookingData.special_requirements}
                      onChange={(e) => setBookingData(prev => ({
                        ...prev, special_requirements: e.target.value
                      }))}
                      placeholder="Any special requirements or instructions..."
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Payment Method */}
              <Card>
                <CardHeader>
                  <CardTitle>Payment Method</CardTitle>
                </CardHeader>
                <CardContent>
                  <RadioGroup value={paymentMethod} onValueChange={(value) => setPaymentMethod(value as typeof paymentMethod)}>
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3 p-3 border rounded-lg">
                        <RadioGroupItem value="wallet" id="wallet" />
                        <Label htmlFor="wallet" className="flex-1 cursor-pointer">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="font-medium">Wallet Balance</div>
                              <div className="text-sm text-muted-foreground">
                                Pay deposit from your eHomes wallet
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-medium">
                                {formatCurrency(wallet?.balance || 0)}
                              </div>
                              {(wallet?.balance || 0) < depositAmount && (
                                <div className="text-xs text-red-600">
                                  Insufficient funds
                                </div>
                              )}
                            </div>
                          </div>
                        </Label>
                      </div>

                      <div className="flex items-center space-x-3 p-3 border rounded-lg">
                        <RadioGroupItem value="card" id="card" />
                        <Label htmlFor="card" className="flex-1 cursor-pointer">
                          <div className="font-medium">Credit/Debit Card</div>
                          <div className="text-sm text-muted-foreground">
                            Pay deposit with card
                          </div>
                        </Label>
                      </div>
                    </div>
                  </RadioGroup>
                </CardContent>
              </Card>
            </div>

            {/* Booking Summary */}
            <div>
              <Card>
                <CardHeader>
                  <CardTitle>Booking Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Service Info */}
                  <div className="space-y-2">
                    <h4 className="font-medium">{service.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      by {service.vendor?.business_name}
                    </p>
                    {service.vendor?.phone && (
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Phone className="w-3 h-3" />
                        {service.vendor.phone}
                      </div>
                    )}
                  </div>

                  <Separator />

                  {/* Booking Details */}
                  <div className="space-y-2">
                    {bookingData.service_date && (
                      <div className="flex justify-between text-sm">
                        <span>Date:</span>
                        <span>{new Date(bookingData.service_date).toLocaleDateString()}</span>
                      </div>
                    )}
                    {bookingData.service_time && (
                      <div className="flex justify-between text-sm">
                        <span>Time:</span>
                        <span>{bookingData.service_time}</span>
                      </div>
                    )}
                    {bookingType === 'hourly' && (
                      <div className="flex justify-between text-sm">
                        <span>Duration:</span>
                        <span>{bookingData.duration_hours} hour{bookingData.duration_hours > 1 ? 's' : ''}</span>
                      </div>
                    )}
                  </div>

                  <Separator />

                  {/* Cost Breakdown */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Service Cost:</span>
                      <span>{formatCurrency(totalAmount)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>Deposit Required (50%):</span>
                      <span>{formatCurrency(depositAmount)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>Remaining (due after service):</span>
                      <span>{formatCurrency(totalAmount - depositAmount)}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-semibold">
                      <span>Total Service Cost:</span>
                      <span>{formatCurrency(totalAmount)}</span>
                    </div>
                  </div>

                  {/* Book Button */}
                  <div className="pt-4">
                    <Button
                      onClick={handleBookService}
                      disabled={loading || !canProceed()}
                      className="w-full"
                      size="lg"
                    >
                      {loading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                          Booking Service...
                        </>
                      ) : (
                        <>
                          <Calendar className="w-4 h-4 mr-2" />
                          Book Service - Pay {formatCurrency(depositAmount)}
                        </>
                      )}
                    </Button>
                  </div>

                  <div className="text-xs text-muted-foreground mt-2">
                    * You'll pay {formatCurrency(depositAmount)} now and the remaining {formatCurrency(totalAmount - depositAmount)} after service completion.
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};