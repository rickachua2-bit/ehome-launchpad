import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { useAgentSubscription } from '@/hooks/useAgentSubscription';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, X, Plus, AlertTriangle } from 'lucide-react';
import { GoogleMapsAddressAutocomplete } from '@/components/GoogleMapsAddressAutocomplete';

interface PropertyFormData {
  title: string;
  description: string;
  price: number;
  location: string;
  property_type: string;
  listing_type: string;
  bedrooms: number;
  bathrooms: number;
  size_sqft: number;
  latitude: number;
  longitude: number;
  amenities: string[];
  images: string[];
  inspection_fee: number;
  // For Rent specific fields
  rent_details?: {
    rent_amount: number;
    payment_frequency: string;
    security_deposit?: number;
  };
  // For Sale specific fields
  sale_details?: {
    sale_price: number;
  };
  // Rent-to-Own specific fields
  rent_to_own_details?: {
    monthly_rent: number;
    equity_percentage: number;
    duration_years: number;
    default_penalty?: number;
  };
  // Pay-to-Own specific fields
  pay_to_own_details?: {
    down_payment_percentage: number;
    installment_duration_months: number;
    interest_rate_3_months: number;
    interest_rate_6_months: number;
    interest_rate_12_months: number;
    default_policy?: string;
  };
  // Service Apartment specific fields
  service_apartment_details?: {
    daily_rate: number;
    weekly_rate?: number;
    monthly_rate?: number;
    caution_fee: number;
    min_stay_duration?: number;
  };
  // Dynamic pricing fields
  weekday_rate?: number;
  weekend_rate?: number;
}

const PropertyForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useCustomAuth();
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
    listing_type: 'for_rent',
    bedrooms: 0,
    bathrooms: 0,
    size_sqft: 0,
    latitude: 0,
    longitude: 0,
    amenities: [],
    images: [],
    inspection_fee: 0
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

  const listingTypeOptions = [
    { value: 'for_rent', label: '🏠 For Rent', emoji: '🏠' },
    { value: 'for_sale', label: '🏢 For Sale', emoji: '🏢' },
    { value: 'rent_to_own', label: '🔄 Rent-to-Own', emoji: '🔄' },
    { value: 'pay_to_own', label: '💳 Pay-to-Own', emoji: '💳' },
    { value: 'service_apartment', label: '🏨 Service Apartment', emoji: '🏨' }
  ];

  const paymentFrequencyOptions = [
    { value: 'monthly', label: 'Monthly' },
    { value: 'quarterly', label: 'Quarterly' },
    { value: 'yearly', label: 'Yearly' }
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
          listing_type: data.availability || 'for_rent', // Map old availability to listing_type
          bedrooms: data.bedrooms || 0,
          bathrooms: data.bathrooms || 0,
          size_sqft: data.size_sqft || 0,
          latitude: data.latitude || 0,
          longitude: data.longitude || 0,
          amenities: data.amenities || [],
          images: data.images || [],
          inspection_fee: 0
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

    // Listing type specific validation
    if (formData.listing_type === 'rent_to_own' && (!formData.rent_to_own_details || 
        !formData.rent_to_own_details.monthly_rent || 
        !formData.rent_to_own_details.equity_percentage || 
        !formData.rent_to_own_details.duration_years)) {
      toast({
        title: "Validation Error",
        description: "Please fill out Rent-to-Own financing details before publishing.",
        variant: "destructive"
      });
      return;
    }

    if (formData.listing_type === 'pay_to_own' && (!formData.pay_to_own_details || 
        !formData.pay_to_own_details.down_payment_percentage || 
        !formData.pay_to_own_details.installment_duration_months)) {
      toast({
        title: "Validation Error",
        description: "Please fill out Pay-to-Own financing details before publishing.",
        variant: "destructive"
      });
      return;
    }

    if (formData.listing_type === 'for_rent' && (!formData.rent_details || !formData.rent_details.rent_amount)) {
      toast({
        title: "Validation Error",
        description: "Please fill out rental details before publishing.",
        variant: "destructive"
      });
      return;
    }

    if (formData.listing_type === 'service_apartment' && (!formData.service_apartment_details || 
        !formData.service_apartment_details.daily_rate || 
        !formData.service_apartment_details.caution_fee)) {
      toast({
        title: "Validation Error",
        description: "Please fill out service apartment details before publishing.",
        variant: "destructive"
      });
      return;
    }

    try {
      setLoading(true);

      const propertyData = {
        ...formData,
        availability: formData.listing_type, // Map listing_type to availability for DB
        agent_id: user.id,
        // Store service apartment details in service_apartment_details JSONB column
        service_apartment_details: formData.listing_type === 'service_apartment' 
          ? formData.service_apartment_details 
          : null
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
                <Label htmlFor="price">Base Price (₦) *</Label>
                <Input
                  id="price"
                  type="number"
                  value={formData.price}
                  onChange={(e) => handleInputChange('price', Number(e.target.value))}
                  placeholder="0"
                  required
                  min="0"
                />
                <p className="text-sm text-muted-foreground mt-1">
                  Property value (used for calculations in financing options)
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Location & Listing Type */}
        <Card>
          <CardHeader>
            <CardTitle>Location & Listing Type</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <GoogleMapsAddressAutocomplete
              value={formData.location}
              onChange={(value) => handleInputChange('location', value)}
              onLocationSelect={(lat, lng, address) => {
                handleInputChange('latitude', lat);
                handleInputChange('longitude', lng);
                handleInputChange('location', address);
              }}
              placeholder="e.g., Victoria Island, Lagos"
              label="Property Address"
              required
            />

            <div>
              <Label htmlFor="listing_type">Property Listing Type *</Label>
              <Select
                value={formData.listing_type}
                onValueChange={(value) => handleInputChange('listing_type', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {listingTypeOptions.map(option => (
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

        {/* Inspection Fee */}
        <Card>
          <CardHeader>
            <CardTitle>Inspection Settings</CardTitle>
          </CardHeader>
          <CardContent>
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
          </CardContent>
        </Card>

        {/* Dynamic Listing Type Fields */}
        {formData.listing_type === 'for_rent' && (
          <Card>
            <CardHeader>
              <CardTitle>🏠 Rental Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="rent_amount">Rent Amount (₦) *</Label>
                  <Input
                    id="rent_amount"
                    type="number"
                    value={formData.rent_details?.rent_amount || 0}
                    onChange={(e) => 
                      handleInputChange('rent_details', {
                        ...formData.rent_details,
                        rent_amount: Number(e.target.value),
                        payment_frequency: formData.rent_details?.payment_frequency || 'monthly'
                      })
                    }
                    placeholder="0"
                    min="0"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="payment_frequency">Payment Frequency *</Label>
                  <Select
                    value={formData.rent_details?.payment_frequency || 'monthly'}
                    onValueChange={(value) => 
                      handleInputChange('rent_details', {
                        ...formData.rent_details,
                        rent_amount: formData.rent_details?.rent_amount || 0,
                        payment_frequency: value
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {paymentFrequencyOptions.map(option => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="security_deposit">Security Deposit (₦) - Optional</Label>
                <Input
                  id="security_deposit"
                  type="number"
                  value={formData.rent_details?.security_deposit || 0}
                  onChange={(e) => 
                    handleInputChange('rent_details', {
                      ...formData.rent_details,
                      rent_amount: formData.rent_details?.rent_amount || 0,
                      payment_frequency: formData.rent_details?.payment_frequency || 'monthly',
                      security_deposit: Number(e.target.value)
                    })
                  }
                  placeholder="0"
                  min="0"
                />
              </div>
            </CardContent>
          </Card>
        )}

        {formData.listing_type === 'for_sale' && (
          <Card>
            <CardHeader>
              <CardTitle>🏢 Sale Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div>
                <Label htmlFor="sale_price">Sale Price (₦) *</Label>
                <Input
                  id="sale_price"
                  type="number"
                  value={formData.sale_details?.sale_price || formData.price}
                  onChange={(e) => {
                    const salePrice = Number(e.target.value);
                    handleInputChange('sale_details', {
                      sale_price: salePrice
                    });
                    handleInputChange('price', salePrice); // Keep price in sync
                  }}
                  placeholder="0"
                  min="0"
                  required
                />
                <p className="text-sm text-muted-foreground mt-1">
                  One-time payment for full ownership
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {formData.listing_type === 'rent_to_own' && (
          <Card>
            <CardHeader>
              <CardTitle>🔄 Rent-to-Own Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  Please fill out all Rent-to-Own financing details before publishing.
                </AlertDescription>
              </Alert>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="rto_monthly_rent">Monthly Rent Amount (₦) *</Label>
                  <Input
                    id="rto_monthly_rent"
                    type="number"
                    value={formData.rent_to_own_details?.monthly_rent || 0}
                    onChange={(e) => 
                      handleInputChange('rent_to_own_details', {
                        ...formData.rent_to_own_details,
                        monthly_rent: Number(e.target.value),
                        equity_percentage: formData.rent_to_own_details?.equity_percentage || 40,
                        duration_years: formData.rent_to_own_details?.duration_years || 3
                      })
                    }
                    placeholder="0"
                    min="0"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="equity_percentage">Equity Portion per Payment (%) *</Label>
                  <Input
                    id="equity_percentage"
                    type="number"
                    value={formData.rent_to_own_details?.equity_percentage || 0}
                    onChange={(e) => 
                      handleInputChange('rent_to_own_details', {
                        ...formData.rent_to_own_details,
                        monthly_rent: formData.rent_to_own_details?.monthly_rent || 0,
                        equity_percentage: Number(e.target.value),
                        duration_years: formData.rent_to_own_details?.duration_years || 3
                      })
                    }
                    placeholder="40"
                    min="10"
                    max="100"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="duration_years">Duration (Years) *</Label>
                  <Select
                    value={formData.rent_to_own_details?.duration_years?.toString() || '3'}
                    onValueChange={(value) => 
                      handleInputChange('rent_to_own_details', {
                        ...formData.rent_to_own_details,
                        monthly_rent: formData.rent_to_own_details?.monthly_rent || 0,
                        equity_percentage: formData.rent_to_own_details?.equity_percentage || 40,
                        duration_years: Number(value)
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 Year</SelectItem>
                      <SelectItem value="2">2 Years</SelectItem>
                      <SelectItem value="3">3 Years</SelectItem>
                      <SelectItem value="4">4 Years</SelectItem>
                      <SelectItem value="5">5 Years</SelectItem>
                      <SelectItem value="7">7 Years</SelectItem>
                      <SelectItem value="10">10 Years</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="default_penalty">Default Penalty (%) - Optional</Label>
                  <Input
                    id="default_penalty"
                    type="number"
                    value={formData.rent_to_own_details?.default_penalty || 0}
                    onChange={(e) => 
                      handleInputChange('rent_to_own_details', {
                        ...formData.rent_to_own_details,
                        monthly_rent: formData.rent_to_own_details?.monthly_rent || 0,
                        equity_percentage: formData.rent_to_own_details?.equity_percentage || 40,
                        duration_years: formData.rent_to_own_details?.duration_years || 3,
                        default_penalty: Number(e.target.value)
                      })
                    }
                    placeholder="5"
                    min="0"
                    max="25"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {formData.listing_type === 'pay_to_own' && (
          <Card>
            <CardHeader>
              <CardTitle>💳 Pay-to-Own Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  Please fill out all Pay-to-Own financing details before publishing.
                </AlertDescription>
              </Alert>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="down_payment">Down Payment (%) *</Label>
                  <Input
                    id="down_payment"
                    type="number"
                    value={formData.pay_to_own_details?.down_payment_percentage || 0}
                    onChange={(e) => 
                      handleInputChange('pay_to_own_details', {
                        ...formData.pay_to_own_details,
                        down_payment_percentage: Number(e.target.value),
                        installment_duration_months: formData.pay_to_own_details?.installment_duration_months || 12,
                        interest_rate_3_months: formData.pay_to_own_details?.interest_rate_3_months || 0,
                        interest_rate_6_months: formData.pay_to_own_details?.interest_rate_6_months || 5,
                        interest_rate_12_months: formData.pay_to_own_details?.interest_rate_12_months || 10
                      })
                    }
                    placeholder="20"
                    min="10"
                    max="50"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="installment_duration">Installment Plan Duration *</Label>
                  <Select
                    value={formData.pay_to_own_details?.installment_duration_months?.toString() || '12'}
                    onValueChange={(value) => 
                      handleInputChange('pay_to_own_details', {
                        ...formData.pay_to_own_details,
                        down_payment_percentage: formData.pay_to_own_details?.down_payment_percentage || 20,
                        installment_duration_months: Number(value),
                        interest_rate_3_months: formData.pay_to_own_details?.interest_rate_3_months || 0,
                        interest_rate_6_months: formData.pay_to_own_details?.interest_rate_6_months || 5,
                        interest_rate_12_months: formData.pay_to_own_details?.interest_rate_12_months || 10
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="3">3 Months</SelectItem>
                      <SelectItem value="6">6 Months</SelectItem>
                      <SelectItem value="12">12 Months</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-4">
                <h4 className="font-medium">Interest Rate Configuration</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="rate_3m">0-3 Months Rate (%)</Label>
                    <Input
                      id="rate_3m"
                      type="number"
                      value={formData.pay_to_own_details?.interest_rate_3_months || 0}
                      onChange={(e) => 
                        handleInputChange('pay_to_own_details', {
                          ...formData.pay_to_own_details,
                          down_payment_percentage: formData.pay_to_own_details?.down_payment_percentage || 20,
                          installment_duration_months: formData.pay_to_own_details?.installment_duration_months || 12,
                          interest_rate_3_months: Number(e.target.value),
                          interest_rate_6_months: formData.pay_to_own_details?.interest_rate_6_months || 5,
                          interest_rate_12_months: formData.pay_to_own_details?.interest_rate_12_months || 10
                        })
                      }
                      placeholder="0"
                      min="0"
                      max="25"
                    />
                  </div>
                  <div>
                    <Label htmlFor="rate_6m">3-6 Months Rate (%)</Label>
                    <Input
                      id="rate_6m"
                      type="number"
                      value={formData.pay_to_own_details?.interest_rate_6_months || 0}
                      onChange={(e) => 
                        handleInputChange('pay_to_own_details', {
                          ...formData.pay_to_own_details,
                          down_payment_percentage: formData.pay_to_own_details?.down_payment_percentage || 20,
                          installment_duration_months: formData.pay_to_own_details?.installment_duration_months || 12,
                          interest_rate_3_months: formData.pay_to_own_details?.interest_rate_3_months || 0,
                          interest_rate_6_months: Number(e.target.value),
                          interest_rate_12_months: formData.pay_to_own_details?.interest_rate_12_months || 10
                        })
                      }
                      placeholder="5"
                      min="0"
                      max="25"
                    />
                  </div>
                  <div>
                    <Label htmlFor="rate_12m">6-12 Months Rate (%)</Label>
                    <Input
                      id="rate_12m"
                      type="number"
                      value={formData.pay_to_own_details?.interest_rate_12_months || 0}
                      onChange={(e) => 
                        handleInputChange('pay_to_own_details', {
                          ...formData.pay_to_own_details,
                          down_payment_percentage: formData.pay_to_own_details?.down_payment_percentage || 20,
                          installment_duration_months: formData.pay_to_own_details?.installment_duration_months || 12,
                          interest_rate_3_months: formData.pay_to_own_details?.interest_rate_3_months || 0,
                          interest_rate_6_months: formData.pay_to_own_details?.interest_rate_6_months || 5,
                          interest_rate_12_months: Number(e.target.value)
                        })
                      }
                      placeholder="10"
                      min="0"
                      max="25"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="default_policy">Default Policy - Optional</Label>
                  <Textarea
                    id="default_policy"
                    value={formData.pay_to_own_details?.default_policy || ''}
                    onChange={(e) => 
                      handleInputChange('pay_to_own_details', {
                        ...formData.pay_to_own_details,
                        down_payment_percentage: formData.pay_to_own_details?.down_payment_percentage || 20,
                        installment_duration_months: formData.pay_to_own_details?.installment_duration_months || 12,
                        interest_rate_3_months: formData.pay_to_own_details?.interest_rate_3_months || 0,
                        interest_rate_6_months: formData.pay_to_own_details?.interest_rate_6_months || 5,
                        interest_rate_12_months: formData.pay_to_own_details?.interest_rate_12_months || 10,
                        default_policy: e.target.value
                      })
                    }
                    placeholder="Describe what happens if buyer stops paying..."
                    rows={3}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {formData.listing_type === 'service_apartment' && (
          <div>
            <Card>
              <CardHeader>
                <CardTitle>🏨 Service Apartment Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    Please fill out all Service Apartment pricing details before publishing.
                  </AlertDescription>
                </Alert>
                
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Base Rates</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="sa_daily_rate">Base Daily Rate (₦) *</Label>
                      <Input
                        id="sa_daily_rate"
                        type="number"
                        value={formData.service_apartment_details?.daily_rate || 0}
                        onChange={(e) => 
                          handleInputChange('service_apartment_details', {
                            ...formData.service_apartment_details,
                            daily_rate: Number(e.target.value),
                            caution_fee: formData.service_apartment_details?.caution_fee || 0
                          })
                        }
                        placeholder="e.g., 15000"
                        min="0"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="sa_caution_fee">Caution Fee (₦) *</Label>
                      <Input
                        id="sa_caution_fee"
                        type="number"
                        value={formData.service_apartment_details?.caution_fee || 0}
                        onChange={(e) => 
                          handleInputChange('service_apartment_details', {
                            ...formData.service_apartment_details,
                            daily_rate: formData.service_apartment_details?.daily_rate || 0,
                            caution_fee: Number(e.target.value)
                          })
                        }
                        placeholder="e.g., 30000"
                        min="0"
                        required
                      />
                      <p className="text-sm text-muted-foreground mt-1">
                        Refundable security deposit
                      </p>
                    </div>

                    <div>
                      <Label htmlFor="sa_weekly_rate">Weekly Rate (₦)</Label>
                      <Input
                        id="sa_weekly_rate"
                        type="number"
                        value={formData.service_apartment_details?.weekly_rate || 0}
                        onChange={(e) => 
                          handleInputChange('service_apartment_details', {
                            ...formData.service_apartment_details,
                            daily_rate: formData.service_apartment_details?.daily_rate || 0,
                            weekly_rate: Number(e.target.value) || undefined,
                            caution_fee: formData.service_apartment_details?.caution_fee || 0
                          })
                        }
                        placeholder="e.g., 90000"
                        min="0"
                      />
                      <p className="text-sm text-muted-foreground mt-1">
                        Optional: Better rates for 7+ day stays
                      </p>
                    </div>

                    <div>
                      <Label htmlFor="sa_monthly_rate">Monthly Rate (₦)</Label>
                      <Input
                        id="sa_monthly_rate"
                        type="number"
                        value={formData.service_apartment_details?.monthly_rate || 0}
                        onChange={(e) => 
                          handleInputChange('service_apartment_details', {
                            ...formData.service_apartment_details,
                            daily_rate: formData.service_apartment_details?.daily_rate || 0,
                            monthly_rate: Number(e.target.value) || undefined,
                            caution_fee: formData.service_apartment_details?.caution_fee || 0
                          })
                        }
                        placeholder="e.g., 350000"
                        min="0"
                      />
                      <p className="text-sm text-muted-foreground mt-1">
                        Optional: Best rates for 30+ day stays
                      </p>
                    </div>

                    <div>
                      <Label htmlFor="sa_min_stay">Minimum Stay (days)</Label>
                      <Input
                        id="sa_min_stay"
                        type="number"
                        value={formData.service_apartment_details?.min_stay_duration || 1}
                        onChange={(e) => 
                          handleInputChange('service_apartment_details', {
                            ...formData.service_apartment_details,
                            daily_rate: formData.service_apartment_details?.daily_rate || 0,
                            caution_fee: formData.service_apartment_details?.caution_fee || 0,
                            min_stay_duration: Number(e.target.value)
                          })
                        }
                        placeholder="e.g., 1"
                        min="1"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Dynamic Pricing (Optional)</h3>
                  <p className="text-sm text-muted-foreground">
                    Set different rates for weekdays and weekends to optimize your earnings.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="weekday_rate">Weekday Rate (Mon-Thu)</Label>
                      <Input
                        id="weekday_rate"
                        type="number"
                        value={formData.weekday_rate || 0}
                        onChange={(e) => handleInputChange('weekday_rate', Number(e.target.value) || undefined)}
                        placeholder="e.g., 12000"
                        min="0"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Leave empty to use base daily rate for weekdays
                      </p>
                    </div>

                    <div>
                      <Label htmlFor="weekend_rate">Weekend Rate (Fri-Sun)</Label>
                      <Input
                        id="weekend_rate"
                        type="number"
                        value={formData.weekend_rate || 0}
                        onChange={(e) => handleInputChange('weekend_rate', Number(e.target.value) || undefined)}
                        placeholder="e.g., 18000"
                        min="0"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Leave empty to use base daily rate for weekends
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2">💡 Pricing Tips</h4>
                  <ul className="text-sm text-blue-700 space-y-1">
                    <li>• Set competitive daily rates for short stays (1-6 days)</li>
                    <li>• Offer weekly discounts to attract longer bookings</li>
                    <li>• Monthly rates should be significantly lower per day</li>
                    <li>• Use dynamic pricing: higher weekend rates, lower weekday rates</li>
                    <li>• Caution fee covers potential damages or cleaning</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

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