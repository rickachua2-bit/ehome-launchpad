import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Truck, MapPin, Clock, Package, Loader2, CheckCircle } from 'lucide-react';

interface BookingData {
  pickupAddress: string;
  deliveryAddress: string;
  pickupDate: string;
  pickupTime: string;
  vehicleType: string;
  loadDescription: string;
  estimatedWeight: string;
  pickupContactName: string;
  pickupContactPhone: string;
  deliveryContactName: string;
  deliveryContactPhone: string;
  specialInstructions: string;
}

const vehicleTypes = [
  { id: 'motorcycle', name: 'Motorcycle', capacity: '50kg', icon: '🏍️' },
  { id: 'van', name: 'Van', capacity: '500kg', icon: '🚐' },
  { id: 'pickup', name: 'Pickup Truck', capacity: '1000kg', icon: '🛻' },
  { id: 'truck', name: 'Truck', capacity: '5000kg', icon: '🚚' },
];

export const LogisticsBookingWidget = () => {
  const [bookingData, setBookingData] = useState<BookingData>({
    pickupAddress: '',
    deliveryAddress: '',
    pickupDate: '',
    pickupTime: '',
    vehicleType: '',
    loadDescription: '',
    estimatedWeight: '',
    pickupContactName: '',
    pickupContactPhone: '',
    deliveryContactName: '',
    deliveryContactPhone: '',
    specialInstructions: '',
  });
  
  const [loading, setLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [estimatedCost, setEstimatedCost] = useState<number | null>(null);
  
  const { toast } = useToast();

  const handleInputChange = (field: keyof BookingData, value: string) => {
    setBookingData(prev => ({ ...prev, [field]: value }));
  };

  const calculateEstimate = () => {
    // Simple estimation logic
    const basePrice = vehicleTypes.find(v => v.id === bookingData.vehicleType)?.id === 'motorcycle' ? 1000 : 
                      vehicleTypes.find(v => v.id === bookingData.vehicleType)?.id === 'van' ? 2500 :
                      vehicleTypes.find(v => v.id === bookingData.vehicleType)?.id === 'pickup' ? 4000 : 6000;
    
    const weight = parseInt(bookingData.estimatedWeight) || 0;
    const weightFactor = weight > 100 ? weight * 5 : 0;
    
    return basePrice + weightFactor;
  };

  const handleBooking = async () => {
    // Basic validation
    if (!bookingData.pickupAddress || !bookingData.deliveryAddress || !bookingData.vehicleType) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    try {
      setLoading(true);
      
      const mappedVehicleType = (() => {
        switch (bookingData.vehicleType) {
          case 'van':
            return 'van';
          case 'pickup':
            return 'pickup';
          case 'truck':
            return 'truck';
          case 'motorcycle':
            return 'pickup';
          default:
            return 'van';
        }
      })();
      
      const { data, error } = await supabase.functions.invoke('logistics-booking', {
        body: {
          pickup_address: bookingData.pickupAddress,
          delivery_address: bookingData.deliveryAddress,
          pickup_date: bookingData.pickupDate,
          pickup_time: bookingData.pickupTime,
          service_type: 'delivery',
          vehicle_type: mappedVehicleType,
          items_description: bookingData.loadDescription,
          estimated_weight: parseInt(bookingData.estimatedWeight) || undefined,
          contact_name: bookingData.pickupContactName || 'Customer',
          contact_phone: bookingData.pickupContactPhone || '',
          special_instructions: bookingData.specialInstructions,
        }
      });

      if (error) throw error;

      if (data?.success) {
        setBookingSuccess(true);
        setEstimatedCost(data.pricing?.total_amount ?? null);
        toast({
          title: "Booking Successful",
          description: `Your booking reference is ${data.booking_reference}`,
        });
      } else {
        throw new Error(data?.error || 'Booking failed');
      }

    } catch (error) {
      console.error('Booking error:', error);
      toast({
        title: "Booking Failed",
        description: "Unable to process booking. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  if (bookingSuccess) {
    return (
      <Card className="card-elevated max-w-2xl mx-auto">
        <CardContent className="text-center py-8">
          <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Booking Confirmed!</h3>
          <p className="text-muted-foreground mb-4">
            Your logistics booking has been successfully created
          </p>
          {estimatedCost && (
            <div className="bg-muted p-4 rounded-lg mb-4">
              <p className="text-sm text-muted-foreground">Estimated Cost</p>
              <p className="text-2xl font-bold">₦{estimatedCost.toLocaleString()}</p>
            </div>
          )}
          <Button onClick={() => {
            setBookingSuccess(false);
            setBookingData({
              pickupAddress: '',
              deliveryAddress: '',
              pickupDate: '',
              pickupTime: '',
              vehicleType: '',
              loadDescription: '',
              estimatedWeight: '',
              pickupContactName: '',
              pickupContactPhone: '',
              deliveryContactName: '',
              deliveryContactPhone: '',
              specialInstructions: '',
            });
          }}>
            Make Another Booking
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="card-elevated max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Truck className="w-5 h-5" />
          Nigerian Logistics Booking
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex gap-2 mb-4">
          <Badge variant="secondary" className="flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            Same Day
          </Badge>
          <Badge variant="secondary" className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            Scheduled
          </Badge>
          <Badge variant="secondary" className="flex items-center gap-1">
            <Package className="w-3 h-3" />
            Tracked
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="pickup">Pickup Address *</Label>
            <Input
              id="pickup"
              value={bookingData.pickupAddress}
              onChange={(e) => handleInputChange('pickupAddress', e.target.value)}
              placeholder="Enter pickup location"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="delivery">Delivery Address *</Label>
            <Input
              id="delivery"
              value={bookingData.deliveryAddress}
              onChange={(e) => handleInputChange('deliveryAddress', e.target.value)}
              placeholder="Enter delivery location"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="date">Pickup Date</Label>
            <Input
              id="date"
              type="date"
              value={bookingData.pickupDate}
              onChange={(e) => handleInputChange('pickupDate', e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="time">Pickup Time</Label>
            <Input
              id="time"
              type="time"
              value={bookingData.pickupTime}
              onChange={(e) => handleInputChange('pickupTime', e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="vehicle">Vehicle Type *</Label>
          <Select value={bookingData.vehicleType} onValueChange={(value) => handleInputChange('vehicleType', value)}>
            <SelectTrigger>
              <SelectValue placeholder="Choose vehicle type" />
            </SelectTrigger>
            <SelectContent>
              {vehicleTypes.map((vehicle) => (
                <SelectItem key={vehicle.id} value={vehicle.id}>
                  <div className="flex items-center gap-2">
                    <span>{vehicle.icon}</span>
                    <div>
                      <p>{vehicle.name}</p>
                      <p className="text-xs text-muted-foreground">Max: {vehicle.capacity}</p>
                    </div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="description">Load Description</Label>
            <Input
              id="description"
              value={bookingData.loadDescription}
              onChange={(e) => handleInputChange('loadDescription', e.target.value)}
              placeholder="What are you shipping?"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="weight">Est. Weight (kg)</Label>
            <Input
              id="weight"
              type="number"
              value={bookingData.estimatedWeight}
              onChange={(e) => handleInputChange('estimatedWeight', e.target.value)}
              placeholder="Estimated weight"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="pickup-contact">Pickup Contact Name</Label>
            <Input
              id="pickup-contact"
              value={bookingData.pickupContactName}
              onChange={(e) => handleInputChange('pickupContactName', e.target.value)}
              placeholder="Contact person name"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="pickup-phone">Pickup Contact Phone</Label>
            <Input
              id="pickup-phone"
              type="tel"
              value={bookingData.pickupContactPhone}
              onChange={(e) => handleInputChange('pickupContactPhone', e.target.value)}
              placeholder="Phone number"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="delivery-contact">Delivery Contact Name</Label>
            <Input
              id="delivery-contact"
              value={bookingData.deliveryContactName}
              onChange={(e) => handleInputChange('deliveryContactName', e.target.value)}
              placeholder="Contact person name"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="delivery-phone">Delivery Contact Phone</Label>
            <Input
              id="delivery-phone"
              type="tel"
              value={bookingData.deliveryContactPhone}
              onChange={(e) => handleInputChange('deliveryContactPhone', e.target.value)}
              placeholder="Phone number"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="instructions">Special Instructions</Label>
          <Textarea
            id="instructions"
            value={bookingData.specialInstructions}
            onChange={(e) => handleInputChange('specialInstructions', e.target.value)}
            placeholder="Any special handling requirements..."
            rows={3}
          />
        </div>

        {bookingData.vehicleType && bookingData.estimatedWeight && (
          <div className="p-4 bg-muted rounded-lg">
            <div className="flex justify-between">
              <span className="font-medium">Estimated Cost:</span>
              <span className="font-bold text-lg">₦{calculateEstimate().toLocaleString()}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Final cost may vary based on actual distance and additional services
            </p>
          </div>
        )}

        <Button 
          onClick={handleBooking} 
          className="w-full"
          disabled={loading}
        >
          {loading ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Truck className="w-4 h-4 mr-2" />
          )}
          Book Logistics Service
        </Button>

        <p className="text-xs text-muted-foreground text-center">
          Reliable logistics services across Nigeria with real-time tracking
        </p>
      </CardContent>
    </Card>
  );
};