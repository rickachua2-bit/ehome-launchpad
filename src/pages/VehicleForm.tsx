import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Truck, Car, Bike, Package } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from '@/hooks/useCustomAuth';

interface VehicleFormData {
  name: string;
  type: string;
  capacity: string;
  plate_number: string;
  model: string;
  year: string;
  color: string;
  description: string;
  price_per_km: string;
  price_per_hour: string;
}

const VehicleForm = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useCustomAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<VehicleFormData>({
    name: '',
    type: '',
    capacity: '',
    plate_number: '',
    model: '',
    year: '',
    color: '',
    description: '',
    price_per_km: '',
    price_per_hour: ''
  });

  const vehicleTypes = [
    { value: 'motorcycle', label: 'Motorcycle', icon: Bike, description: 'Quick deliveries' },
    { value: 'car', label: 'Car', icon: Car, description: 'Personal transport' },
    { value: 'van', label: 'Van', icon: Package, description: 'Medium cargo' },
    { value: 'truck', label: 'Truck', icon: Truck, description: 'Heavy cargo' }
  ];

  const capacityOptions = {
    motorcycle: ['50kg', '100kg'],
    car: ['4 passengers', '5 passengers', '7 passengers'],
    van: ['500kg', '1 ton', '1.5 tons', '2 tons'],
    truck: ['3 tons', '5 tons', '10 tons', '15 tons', '20+ tons']
  };

  const handleInputChange = (field: keyof VehicleFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast({
        title: 'Authentication Required',
        description: 'Please log in to add a vehicle',
        variant: 'destructive'
      });
      return;
    }

    // Validation
    if (!formData.name || !formData.type || !formData.plate_number) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all required fields',
        variant: 'destructive'
      });
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('vehicles')
        .insert({
          provider_id: user.id,
          vehicle_type: formData.type,
          make_model: `${formData.model} - ${formData.name}`,
          license_plate: formData.plate_number,
          year: formData.year ? parseInt(formData.year) : null,
          capacity_weight_kg: formData.capacity.includes('kg') ? parseInt(formData.capacity) : null,
          capacity_volume_cbm: formData.capacity.includes('ton') ? parseFloat(formData.capacity.replace(' tons', '')) * 1000 : null,
          price_per_km: formData.price_per_km ? parseFloat(formData.price_per_km) : null,
          base_price: formData.price_per_hour ? parseFloat(formData.price_per_hour) : null,
          fuel_surcharge: 0,
          is_available: true,
          features: formData.description ? [formData.description] : [],
          images: []
        });

      if (error) throw error;

      toast({
        title: 'Vehicle Added Successfully',
        description: 'Your vehicle has been registered and is now available for bookings'
      });

      navigate('/dashboard/logistics');
    } catch (error) {
      console.error('Error adding vehicle:', error);
      toast({
        title: 'Error',
        description: 'Failed to add vehicle. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const getVehicleIcon = (type: string) => {
    const vehicleType = vehicleTypes.find(v => v.value === type);
    return vehicleType?.icon || Package;
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-6 px-4 max-w-2xl">
        <div className="flex items-center gap-4 mb-6">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => navigate('/dashboard/logistics')}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-bold">Add New Vehicle</CardTitle>
            <CardDescription>
              Register a new vehicle to your fleet for logistics services
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Vehicle Type Selection */}
              <div className="space-y-3">
                <Label htmlFor="type" className="text-sm font-medium">
                  Vehicle Type *
                </Label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {vehicleTypes.map((type) => {
                    const Icon = type.icon;
                    return (
                      <button
                        key={type.value}
                        type="button"
                        onClick={() => {
                          handleInputChange('type', type.value);
                          handleInputChange('capacity', ''); // Reset capacity when type changes
                        }}
                        className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                          formData.type === type.value
                            ? 'border-primary bg-primary/10 text-primary'
                            : 'border-border hover:border-primary/50'
                        }`}
                      >
                        <Icon className="h-6 w-6 mx-auto mb-2" />
                        <div className="text-sm font-medium">{type.label}</div>
                        <div className="text-xs text-muted-foreground">{type.description}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Basic Information */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Vehicle Name *</Label>
                  <Input
                    id="name"
                    placeholder="e.g., Toyota Hiace White"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="plate_number">Plate Number *</Label>
                  <Input
                    id="plate_number"
                    placeholder="e.g., ABC-123-XY"
                    value={formData.plate_number}
                    onChange={(e) => handleInputChange('plate_number', e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Vehicle Details */}
              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="model">Model</Label>
                  <Input
                    id="model"
                    placeholder="e.g., Hiace"
                    value={formData.model}
                    onChange={(e) => handleInputChange('model', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="year">Year</Label>
                  <Input
                    id="year"
                    type="number"
                    placeholder="e.g., 2020"
                    min="1990"
                    max={new Date().getFullYear()}
                    value={formData.year}
                    onChange={(e) => handleInputChange('year', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="color">Color</Label>
                  <Input
                    id="color"
                    placeholder="e.g., White"
                    value={formData.color}
                    onChange={(e) => handleInputChange('color', e.target.value)}
                  />
                </div>
              </div>

              {/* Capacity */}
              {formData.type && (
                <div className="space-y-2">
                  <Label htmlFor="capacity">Capacity</Label>
                  <Select value={formData.capacity} onValueChange={(value) => handleInputChange('capacity', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select capacity" />
                    </SelectTrigger>
                    <SelectContent>
                      {capacityOptions[formData.type as keyof typeof capacityOptions]?.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Pricing */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price_per_km">Price per KM (₦)</Label>
                  <Input
                    id="price_per_km"
                    type="number"
                    step="0.01"
                    placeholder="e.g., 50.00"
                    value={formData.price_per_km}
                    onChange={(e) => handleInputChange('price_per_km', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="price_per_hour">Price per Hour (₦)</Label>
                  <Input
                    id="price_per_hour"
                    type="number"
                    step="0.01"
                    placeholder="e.g., 500.00"
                    value={formData.price_per_hour}
                    onChange={(e) => handleInputChange('price_per_hour', e.target.value)}
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Additional details about your vehicle..."
                  rows={3}
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/dashboard/logistics')}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={loading}
                  className="flex-1"
                >
                  {loading ? 'Adding Vehicle...' : 'Add Vehicle'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Help Section */}
        <Card className="mt-6">
          <CardContent className="pt-6">
            <h3 className="font-semibold mb-3">Tips for Adding Your Vehicle</h3>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>• Ensure your plate number is accurate as it will be used for verification</p>
              <p>• Set competitive pricing to attract more bookings</p>
              <p>• Add a detailed description highlighting your vehicle's unique features</p>
              <p>• Keep your vehicle information updated for better customer trust</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default VehicleForm;