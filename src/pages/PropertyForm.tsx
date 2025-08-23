import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useAgentSubscription } from '@/hooks/useAgentSubscription';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, X, Plus, Upload, AlertTriangle, MapPin } from 'lucide-react';

interface PropertyFormData {
  title: string;
  description: string;
  price: number;
  location: string;
  property_type: string;
  availability: string;
  bedrooms: number;
  bathrooms: number;
  size_sqft: number;
  latitude: number;
  longitude: number;
  amenities: string[];
  images: string[];
  // New fields for enhanced form
  inspection_fee: number;
  financing_options: {
    rent_to_own_available: boolean;
    pay_to_own_available: boolean;
    rent_to_own_terms?: {
      monthly_rent: number;
      equity_percentage: number;
      lease_duration_months: number;
    };
    pay_to_own_terms?: {
      down_payment_percentage: number;
      installment_months: number;
      interest_rate: number;
    };
  };
}

const PropertyForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const { checkSubscriptionLimit, canAddProperty } = useAgentSubscription();
  const [loading, setLoading] = useState(false);
  const [loadingProperty, setLoadingProperty] = useState(!!id);
  const [newAmenity, setNewAmenity] = useState('');
  
  const [formData, setFormData] = useState<PropertyFormData>({
    title: '',
    description: '',
    price: 0,
    location: '',
    property_type: 'apartment',
    availability: 'for_sale',
    bedrooms: 0,
    bathrooms: 0,
    size_sqft: 0,
    latitude: 0,
    longitude: 0,
    amenities: [],
    images: [],
    inspection_fee: 0,
    financing_options: {
      rent_to_own_available: false,
      pay_to_own_available: false
    }
  });

  const propertyTypes = [
    { value: 'apartment', label: 'Apartment' },
    { value: 'house', label: 'House' },
    { value: 'duplex', label: 'Duplex' },
    { value: 'bungalow', label: 'Bungalow' },
    { value: 'mansion', label: 'Mansion' },
    { value: 'office', label: 'Office Space' },
    { value: 'shop', label: 'Shop' },
    { value: 'warehouse', label: 'Warehouse' },
    { value: 'land', label: 'Land' }
  ];

  const availabilityOptions = [
    { value: 'for_sale', label: 'For Sale' },
    { value: 'for_rent', label: 'For Rent' },
    { value: 'sold', label: 'Sold' },
    { value: 'rented', label: 'Rented' }
  ];

  // Load existing property for editing
  useEffect(() => {
    if (id && user) {
      loadProperty();
    }
  }, [id, user]);

  const loadProperty = async () => {
    try {
      setLoadingProperty(true);
      const { data, error } = await supabase
        .from('properties')
        .select('*')
        .eq('id', id)
        .eq('agent_id', user?.id)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          toast({
            title: "Property not found",
            description: "You can only edit properties you created.",
            variant: "destructive"
          });
          navigate('/dashboard/agent/listings');
          return;
        }
        throw error;
      }

      if (data) {
        setFormData({
          title: data.title || '',
          description: data.description || '',
          price: data.price || 0,
          location: data.location || '',
          property_type: data.property_type || 'apartment',
          availability: data.availability || 'for_sale',
          bedrooms: data.bedrooms || 0,
          bathrooms: data.bathrooms || 0,
          size_sqft: data.size_sqft || 0,
          latitude: data.latitude || 0,
          longitude: data.longitude || 0,
          amenities: data.amenities || [],
          images: data.images || [],
          inspection_fee: 0, // Default for existing properties
          financing_options: {
            rent_to_own_available: false,
            pay_to_own_available: false
          }
        });
      }
    } catch (error) {
      console.error('Error loading property:', error);
      toast({
        title: "Error loading property",
        description: "Failed to load property details. Please try again.",
        variant: "destructive"
      });
      navigate('/dashboard/agent/listings');
    } finally {
      setLoadingProperty(false);
    }
  };

  const handleInputChange = (field: keyof PropertyFormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addAmenity = () => {
    if (newAmenity.trim() && !formData.amenities.includes(newAmenity.trim())) {
      setFormData(prev => ({
        ...prev,
        amenities: [...prev.amenities, newAmenity.trim()]
      }));
      setNewAmenity('');
    }
  };

  const removeAmenity = (amenity: string) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.filter(f => f !== amenity)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please log in to continue.",
        variant: "destructive"
      });
      return;
    }

    // Check subscription limits for new properties
    if (!id) {
      const limitCheck = checkSubscriptionLimit();
      if (!limitCheck.canAdd) {
        toast({
          title: "Subscription limit reached",
          description: limitCheck.message,
          variant: "destructive"
        });
        return;
      }
    }

    // Basic validation
    if (!formData.title.trim() || !formData.location.trim() || formData.price <= 0) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields and ensure price is greater than 0.",
        variant: "destructive"
      });
      return;
    }

    try {
      setLoading(true);

      const propertyData = {
        ...formData,
        agent_id: user.id
      };

      let result;
      if (id) {
        // Update existing property
        result = await supabase
          .from('properties')
          .update(propertyData)
          .eq('id', id)
          .eq('agent_id', user.id)
          .select()
          .single();
      } else {
        // Create new property
        result = await supabase
          .from('properties')
          .insert([propertyData])
          .select()
          .single();
      }

      if (result.error) throw result.error;

      toast({
        title: "Success",
        description: `Property ${id ? 'updated' : 'created'} successfully!`,
      });

      navigate('/dashboard/agent/listings');
    } catch (error) {
      console.error('Error saving property:', error);
      toast({
        title: "Error",
        description: `Failed to ${id ? 'update' : 'create'} property. Please try again.`,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  if (loadingProperty) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">{id ? 'Edit Property' : 'Add New Property'}</h1>
        <p className="text-muted-foreground">
          {id ? 'Update your property details' : 'Create a new property listing'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="title">Property Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                placeholder="e.g., Luxury 3BR Apartment in Victoria Island"
                required
              />
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Describe the property features, location benefits, and what makes it special..."
                rows={4}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="property_type">Property Type *</Label>
                <Select
                  value={formData.property_type}
                  onValueChange={(value) => handleInputChange('property_type', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {propertyTypes.map(type => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="price">Price (₦) *</Label>
                <Input
                  id="price"
                  type="number"
                  value={formData.price}
                  onChange={(e) => handleInputChange('price', Number(e.target.value))}
                  placeholder="0"
                  required
                  min="0"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Location & Availability */}
        <Card>
          <CardHeader>
            <CardTitle>Location & Availability</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="location">Area/City *</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => handleInputChange('location', e.target.value)}
                placeholder="e.g., Victoria Island, Lagos"
                required
              />
            </div>

            <div>
              <Label htmlFor="availability">Availability *</Label>
              <Select
                value={formData.availability}
                onValueChange={(value) => handleInputChange('availability', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {availabilityOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Property Details */}
        <Card>
          <CardHeader>
            <CardTitle>Property Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="bedrooms">Bedrooms</Label>
                <Input
                  id="bedrooms"
                  type="number"
                  value={formData.bedrooms}
                  onChange={(e) => handleInputChange('bedrooms', Number(e.target.value))}
                  min="0"
                />
              </div>

              <div>
                <Label htmlFor="bathrooms">Bathrooms</Label>
                <Input
                  id="bathrooms"
                  type="number"
                  value={formData.bathrooms}
                  onChange={(e) => handleInputChange('bathrooms', Number(e.target.value))}
                  min="0"
                />
              </div>

              <div>
                <Label htmlFor="size_sqft">Size (sq ft)</Label>
                <Input
                  id="size_sqft"
                  type="number"
                  value={formData.size_sqft}
                  onChange={(e) => handleInputChange('size_sqft', Number(e.target.value))}
                  min="0"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="latitude">Latitude (optional)</Label>
                <Input
                  id="latitude"
                  type="number"
                  step="any"
                  value={formData.latitude}
                  onChange={(e) => handleInputChange('latitude', Number(e.target.value))}
                />
              </div>

              <div>
                <Label htmlFor="longitude">Longitude (optional)</Label>
                <Input
                  id="longitude"
                  type="number"
                  step="any"
                  value={formData.longitude}
                  onChange={(e) => handleInputChange('longitude', Number(e.target.value))}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Amenities */}
        <Card>
          <CardHeader>
            <CardTitle>Amenities</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={newAmenity}
                onChange={(e) => setNewAmenity(e.target.value)}
                placeholder="Add an amenity (e.g., Swimming Pool, Parking)"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addAmenity();
                  }
                }}
              />
              <Button type="button" onClick={addAmenity} size="sm">
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              {formData.amenities.map((amenity, index) => (
                <Badge key={index} variant="secondary" className="flex items-center gap-1">
                  {amenity}
                  <X 
                    className="h-3 w-3 cursor-pointer" 
                    onClick={() => removeAmenity(amenity)}
                  />
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Inspection & Financing Options */}
        <Card>
          <CardHeader>
            <CardTitle>Inspection & Financing</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="inspection_fee">Inspection Fee (₦)</Label>
              <Input
                id="inspection_fee"
                type="number"
                value={formData.inspection_fee}
                onChange={(e) => handleInputChange('inspection_fee', Number(e.target.value))}
                placeholder="0"
                min="0"
              />
              <p className="text-sm text-muted-foreground mt-1">
                Fee charged for property inspections (optional)
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Switch
                  id="rent-to-own"
                  checked={formData.financing_options.rent_to_own_available}
                  onCheckedChange={(checked) => 
                    handleInputChange('financing_options', {
                      ...formData.financing_options,
                      rent_to_own_available: checked
                    })
                  }
                />
                <Label htmlFor="rent-to-own">Enable Rent-to-Own</Label>
              </div>

              {formData.financing_options.rent_to_own_available && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border rounded-lg bg-muted/20">
                  <div>
                    <Label htmlFor="monthly_rent">Monthly Rent (₦)</Label>
                    <Input
                      id="monthly_rent"
                      type="number"
                      value={formData.financing_options.rent_to_own_terms?.monthly_rent || 0}
                      onChange={(e) => 
                        handleInputChange('financing_options', {
                          ...formData.financing_options,
                          rent_to_own_terms: {
                            ...formData.financing_options.rent_to_own_terms,
                            monthly_rent: Number(e.target.value),
                            equity_percentage: formData.financing_options.rent_to_own_terms?.equity_percentage || 20,
                            lease_duration_months: formData.financing_options.rent_to_own_terms?.lease_duration_months || 24
                          }
                        })
                      }
                      placeholder="0"
                      min="0"
                    />
                  </div>
                  <div>
                    <Label htmlFor="equity_percentage">Equity % per payment</Label>
                    <Input
                      id="equity_percentage"
                      type="number"
                      value={formData.financing_options.rent_to_own_terms?.equity_percentage || 0}
                      onChange={(e) => 
                        handleInputChange('financing_options', {
                          ...formData.financing_options,
                          rent_to_own_terms: {
                            ...formData.financing_options.rent_to_own_terms,
                            monthly_rent: formData.financing_options.rent_to_own_terms?.monthly_rent || 0,
                            equity_percentage: Number(e.target.value),
                            lease_duration_months: formData.financing_options.rent_to_own_terms?.lease_duration_months || 24
                          }
                        })
                      }
                      placeholder="20"
                      min="1"
                      max="100"
                    />
                  </div>
                  <div>
                    <Label htmlFor="lease_duration">Lease Duration (months)</Label>
                    <Input
                      id="lease_duration"
                      type="number"
                      value={formData.financing_options.rent_to_own_terms?.lease_duration_months || 0}
                      onChange={(e) => 
                        handleInputChange('financing_options', {
                          ...formData.financing_options,
                          rent_to_own_terms: {
                            ...formData.financing_options.rent_to_own_terms,
                            monthly_rent: formData.financing_options.rent_to_own_terms?.monthly_rent || 0,
                            equity_percentage: formData.financing_options.rent_to_own_terms?.equity_percentage || 20,
                            lease_duration_months: Number(e.target.value)
                          }
                        })
                      }
                      placeholder="24"
                      min="6"
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center space-x-2">
                <Switch
                  id="pay-to-own"
                  checked={formData.financing_options.pay_to_own_available}
                  onCheckedChange={(checked) => 
                    handleInputChange('financing_options', {
                      ...formData.financing_options,
                      pay_to_own_available: checked
                    })
                  }
                />
                <Label htmlFor="pay-to-own">Enable Pay-to-Own</Label>
              </div>

              {formData.financing_options.pay_to_own_available && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border rounded-lg bg-muted/20">
                  <div>
                    <Label htmlFor="down_payment">Down Payment (%)</Label>
                    <Input
                      id="down_payment"
                      type="number"
                      value={formData.financing_options.pay_to_own_terms?.down_payment_percentage || 0}
                      onChange={(e) => 
                        handleInputChange('financing_options', {
                          ...formData.financing_options,
                          pay_to_own_terms: {
                            ...formData.financing_options.pay_to_own_terms,
                            down_payment_percentage: Number(e.target.value),
                            installment_months: formData.financing_options.pay_to_own_terms?.installment_months || 36,
                            interest_rate: formData.financing_options.pay_to_own_terms?.interest_rate || 5
                          }
                        })
                      }
                      placeholder="20"
                      min="5"
                      max="50"
                    />
                  </div>
                  <div>
                    <Label htmlFor="installment_months">Installment Period (months)</Label>
                    <Input
                      id="installment_months"
                      type="number"
                      value={formData.financing_options.pay_to_own_terms?.installment_months || 0}
                      onChange={(e) => 
                        handleInputChange('financing_options', {
                          ...formData.financing_options,
                          pay_to_own_terms: {
                            ...formData.financing_options.pay_to_own_terms,
                            down_payment_percentage: formData.financing_options.pay_to_own_terms?.down_payment_percentage || 20,
                            installment_months: Number(e.target.value),
                            interest_rate: formData.financing_options.pay_to_own_terms?.interest_rate || 5
                          }
                        })
                      }
                      placeholder="36"
                      min="6"
                      max="60"
                    />
                  </div>
                  <div>
                    <Label htmlFor="interest_rate">Interest Rate (%)</Label>
                    <Input
                      id="interest_rate"
                      type="number"
                      step="0.1"
                      value={formData.financing_options.pay_to_own_terms?.interest_rate || 0}
                      onChange={(e) => 
                        handleInputChange('financing_options', {
                          ...formData.financing_options,
                          pay_to_own_terms: {
                            ...formData.financing_options.pay_to_own_terms,
                            down_payment_percentage: formData.financing_options.pay_to_own_terms?.down_payment_percentage || 20,
                            installment_months: formData.financing_options.pay_to_own_terms?.installment_months || 36,
                            interest_rate: Number(e.target.value)
                          }
                        })
                      }
                      placeholder="5.0"
                      min="0"
                      max="25"
                    />
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Submit Buttons */}
        <div className="flex justify-end gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/dashboard/agent/listings')}
          >
            Cancel
          </Button>
          <Button 
            type="submit" 
            disabled={loading || (!id && !canAddProperty())}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {id ? 'Update Property' : 'Create Property'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default PropertyForm;