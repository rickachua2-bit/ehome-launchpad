import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, Save, Upload, X, Plus, Calculator, MapPin, Camera, Video, Home, DollarSign, Calendar, Percent, Sparkles } from 'lucide-react';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { PropertyAvailabilitySettings } from '@/components/PropertyAvailabilitySettings';
import { PropertyLocationInput } from '@/components/PropertyLocationInput';
import { useDuplicateDetection } from '@/hooks/useDuplicateDetection';
import { DuplicatePropertyDialog } from '@/components/DuplicatePropertyDialog';
import { useCobrokingMarketplace } from '@/hooks/useCobrokingMarketplace';

const PropertyForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useCustomAuth();
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(!!id);
  const [bypassDuplicateCheck, setBypassDuplicateCheck] = useState(false);
  const [generatingAI, setGeneratingAI] = useState(false);
  
  // Duplicate detection hook
  const { 
    checking: checkingDuplicates, 
    duplicates, 
    showDuplicateDialog, 
    setShowDuplicateDialog,
    checkForDuplicates, 
    clearDuplicates 
  } = useDuplicateDetection();
  
  // Co-broking hook for creating requests
  const { createRequest: createCobrokingRequest } = useCobrokingMarketplace();
  
  // Enhanced form state for all property types
  const [formData, setFormData] = useState({
    // Base Fields (All Types)
    title: '',
    property_category: '', // apartment, house, villa, duplex, land, commercial
    listing_type: '', // rent, sale, rent-to-own, pay-to-own, service-apartment
    location: '',
    latitude: null as number | null,
    longitude: null as number | null,
    description: '',
    bedrooms: '',
    bathrooms: '',
    parking_spaces: '',
    size_sqft: '',
    amenities: [] as string[],
    images: [] as File[],
    videos: [] as File[],
    inspection_fee: '',
    
    // Inspection Availability Settings
    has_custom_availability: false,
    inspection_duration_minutes: '60',
    custom_availability_days: [] as string[],
    custom_availability_start_time: '09:00',
    custom_availability_end_time: '17:00',
    allow_weekend_inspections: false,
    
    // Rent-specific fields
    annual_rent: '',
    legal_fee_percentage: '10', // Default 10%
    agency_fee_percentage: '10', // Default 10%
    caution_fee: '',
    service_charge: '',
    service_charge_frequency: 'monthly',
    
    // Sale-specific fields
    base_sale_price: '',
    agency_fee_percentage_sale: '5', // Default 5%
    
    // Rent-to-Own fields
    rent_to_own_price: '',
    rent_to_own_deposit: '',
    rent_to_own_annual_rent: '',
    equity_contribution_percentage: '20', // Default 20%
    rent_to_own_duration: '5', // Default 5 years
    
    // Pay-to-Own fields
    pay_to_own_price: '',
    pay_to_own_deposit: '',
    pay_to_own_duration: '',
    pay_to_own_duration_unit: 'months',
    interest_rate: '0', // Default 0%
    
    // Service Apartment fields
    daily_rate: '',
    weekly_rate: '',
    monthly_rate: '',
    service_apartment_caution_fee: '',
    service_apartment_service_charge: ''
  });

  // Available amenities
  const availableAmenities = [
    'Swimming Pool', 'Gym', 'Security', 'Generator', 'Parking', 'Garden',
    'Playground', 'CCTV', 'Elevator', 'Water Heater', 'Air Conditioning',
    'Fitted Kitchen', 'Balcony', 'Study Room', 'BQ', 'Pop Ceiling',
    'Tiled Floor', 'Water Treatment', 'Internet Access', 'Laundry'
  ];

  // Auto-save functionality
  useEffect(() => {
    const autoSave = setTimeout(() => {
      if (formData.title && formData.listing_type) {
        localStorage.setItem('property-draft', JSON.stringify(formData));
      }
    }, 5000);

    return () => clearTimeout(autoSave);
  }, [formData]);

  // Load draft on mount
  useEffect(() => {
    const draft = localStorage.getItem('property-draft');
    if (draft && !isEditing) {
      const parsedDraft = JSON.parse(draft);
      setFormData(parsedDraft);
      toast.info('Draft loaded from auto-save');
    }
  }, [isEditing]);

  const handleInputChange = (field: string, value: string | string[] | File[]) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addAmenity = (amenity: string) => {
    if (!formData.amenities.includes(amenity)) {
      handleInputChange('amenities', [...formData.amenities, amenity]);
    }
  };

  const removeAmenity = (amenity: string) => {
    handleInputChange('amenities', formData.amenities.filter(a => a !== amenity));
  };

  // Auto-calculation functions
  const calculateRentTotals = useCallback(() => {
    const rent = parseFloat(formData.annual_rent) || 0;
    const legalFee = (rent * (parseFloat(formData.legal_fee_percentage) / 100));
    const agencyFee = (rent * (parseFloat(formData.agency_fee_percentage) / 100));
    const caution = parseFloat(formData.caution_fee) || 0;
    const serviceCharge = parseFloat(formData.service_charge) || 0;
    
    const totalMoveInCost = rent + legalFee + agencyFee + caution + serviceCharge;
    
    return {
      legalFee,
      agencyFee,
      totalMoveInCost
    };
  }, [formData.annual_rent, formData.legal_fee_percentage, formData.agency_fee_percentage, formData.caution_fee, formData.service_charge]);

  const calculateSaleTotals = useCallback(() => {
    const basePrice = parseFloat(formData.base_sale_price) || 0;
    const agencyFee = (basePrice * (parseFloat(formData.agency_fee_percentage_sale) / 100));
    const finalPrice = basePrice + agencyFee;
    
    return {
      agencyFee,
      finalPrice
    };
  }, [formData.base_sale_price, formData.agency_fee_percentage_sale]);

  const calculateRentToOwnSchedule = useCallback(() => {
    const totalPrice = parseFloat(formData.rent_to_own_price) || 0;
    const deposit = parseFloat(formData.rent_to_own_deposit) || 0;
    const annualRent = parseFloat(formData.rent_to_own_annual_rent) || 0;
    const equityPercent = parseFloat(formData.equity_contribution_percentage) / 100;
    const duration = parseInt(formData.rent_to_own_duration) || 1;
    
    const remainingAfterDeposit = totalPrice - deposit;
    const annualEquity = annualRent * equityPercent;
    const totalEquityFromRent = annualEquity * duration;
    const balanceAfterRentPeriod = Math.max(0, remainingAfterDeposit - totalEquityFromRent);
    
    return {
      remainingAfterDeposit,
      annualEquity,
      totalEquityFromRent,
      balanceAfterRentPeriod
    };
  }, [formData.rent_to_own_price, formData.rent_to_own_deposit, formData.rent_to_own_annual_rent, formData.equity_contribution_percentage, formData.rent_to_own_duration]);

  const calculatePayToOwnSchedule = useCallback(() => {
    const totalPrice = parseFloat(formData.pay_to_own_price) || 0;
    const deposit = parseFloat(formData.pay_to_own_deposit) || 0;
    const duration = parseInt(formData.pay_to_own_duration) || 1;
    const interestRate = parseFloat(formData.interest_rate) / 100;
    
    const principalAmount = totalPrice - deposit;
    const interestAmount = principalAmount * interestRate;
    const totalDue = principalAmount + interestAmount;
    const monthlyPayment = duration > 0 ? totalDue / duration : 0;
    
    return {
      principalAmount,
      interestAmount,
      totalDue,
      monthlyPayment
    };
  }, [formData.pay_to_own_price, formData.pay_to_own_deposit, formData.pay_to_own_duration, formData.interest_rate]);

  // File upload handlers
  const handleFileUpload = (files: FileList | null, type: 'images' | 'videos') => {
    if (files) {
      const fileArray = Array.from(files);
      const currentFiles = formData[type] as File[];
      handleInputChange(type, [...currentFiles, ...fileArray]);
    }
  };

  const removeFile = (index: number, type: 'images' | 'videos') => {
    const currentFiles = formData[type] as File[];
    const updatedFiles = currentFiles.filter((_, i) => i !== index);
    handleInputChange(type, updatedFiles);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const handleGenerateAIContent = async () => {
    if (!user?.id) {
      toast.error('Please log in to use AI features');
      return;
    }

    // Basic validation
    if (!formData.property_category || !formData.listing_type || !formData.location) {
      toast.error('Please fill in property type, listing type, and location first');
      return;
    }

    setGeneratingAI(true);
    const toastId = toast.loading('AI is generating your property description...');

    try {
      const { data, error } = await supabase.functions.invoke('generate-listing-content', {
        body: {
          propertyData: {
            title: formData.title,
            type: formData.property_category,
            listingType: formData.listing_type,
            location: formData.location,
            price: formData.listing_type === 'rent' ? parseFloat(formData.annual_rent) || 0 :
                   formData.listing_type === 'sale' ? parseFloat(formData.base_sale_price) || 0 :
                   formData.listing_type === 'service-apartment' ? parseFloat(formData.daily_rate) || 0 : 0,
            bedrooms: parseInt(formData.bedrooms) || 0,
            bathrooms: parseInt(formData.bathrooms) || 0,
            amenities: formData.amenities,
            size: parseFloat(formData.size_sqft) || null,
          }
        }
      });

      toast.dismiss(toastId);

      if (error) {
        if (error.message.includes('activate the AI Listing Content Writer addon')) {
          toast.error('Please activate the AI Listing Content Writer addon first', {
            description: 'Visit the Add-ons marketplace to activate this feature'
          });
        } else if (error.message.includes('Rate limit')) {
          toast.error('Rate limit exceeded', {
            description: 'Please try again in a moment'
          });
        } else if (error.message.includes('credits exhausted')) {
          toast.error('AI credits exhausted', {
            description: 'Please add credits to your workspace'
          });
        } else {
          toast.error('Failed to generate content', {
            description: error.message
          });
        }
        return;
      }

      if (data?.generatedContent) {
        handleInputChange('description', data.generatedContent);
        toast.success('AI content generated successfully!', {
          description: 'You can now edit the generated description'
        });
      }
    } catch (error: any) {
      console.error('Error generating AI content:', error);
      toast.dismiss(toastId);
      toast.error('Failed to generate content', {
        description: error.message || 'An unexpected error occurred'
      });
    } finally {
      setGeneratingAI(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) {
      toast.error('Please log in to add a property');
      return;
    }

    // Validation
    if (!formData.title || !formData.listing_type || !formData.location) {
      toast.error('Please fill in all required fields');
      return;
    }

    // Check for duplicates (only for new properties and if not bypassing)
    if (!isEditing && !bypassDuplicateCheck) {
      const duplicateResult = await checkForDuplicates({
        location: formData.location,
        property_type: formData.property_category,
        bedrooms: parseInt(formData.bedrooms) || 0,
        bathrooms: parseInt(formData.bathrooms) || 0,
        latitude: formData.latitude,
        longitude: formData.longitude
      });

      // If duplicates found, stop submission and show dialog
      if (duplicateResult && duplicateResult.has_duplicates) {
        toast.warning(`Found ${duplicateResult.duplicate_count} similar propert${duplicateResult.duplicate_count === 1 ? 'y' : 'ies'}. Please review before continuing.`);
        return; // Stop submission
      }
    }

    setLoading(true);
    try {
      // Upload files first (placeholder for now)
      // TODO: Implement file upload to Supabase Storage
      
      const propertyData = {
        title: formData.title,
        description: formData.description,
        property_type: formData.property_category,
        listing_type: formData.listing_type,
        availability: formData.listing_type,
        location: formData.location,
        bedrooms: parseInt(formData.bedrooms) || 0,
        bathrooms: parseInt(formData.bathrooms) || 0,
        size_sqft: parseFloat(formData.size_sqft) || 0,
        amenities: formData.amenities,
        images: [], // TODO: Add uploaded image URLs
        agent_id: user.id,
        property_status: 'available',
        // Add type-specific pricing fields
        price: formData.listing_type === 'rent' ? parseFloat(formData.annual_rent) || 0 :
               formData.listing_type === 'sale' ? parseFloat(formData.base_sale_price) || 0 :
               formData.listing_type === 'service-apartment' ? parseFloat(formData.daily_rate) || 0 : 0,
        // Add inspection availability settings
        has_custom_availability: formData.has_custom_availability,
        inspection_duration_minutes: parseInt(formData.inspection_duration_minutes) || 60,
        custom_availability_days: formData.custom_availability_days,
        custom_availability_start_time: formData.custom_availability_start_time,
        custom_availability_end_time: formData.custom_availability_end_time,
        allow_weekend_inspections: formData.allow_weekend_inspections,
      };

      let result;
      if (isEditing) {
        result = await supabase
          .from('properties')
          .update(propertyData)
          .eq('id', id);
      } else {
        result = await supabase
          .from('properties')
          .insert(propertyData);
      }

      if (result.error) throw result.error;

      // Clear draft
      localStorage.removeItem('property-draft');
      
      toast.success(`Property ${isEditing ? 'updated' : 'added'} successfully!`);
      navigate('/dashboard/agent');
    } catch (error) {
      console.error('Error saving property:', error);
      toast.error(`Failed to ${isEditing ? 'update' : 'add'} property`);
    } finally {
      setLoading(false);
    }
  };

  // Get calculations based on listing type
  const rentTotals = formData.listing_type === 'rent' ? calculateRentTotals() : null;
  const saleTotals = formData.listing_type === 'sale' ? calculateSaleTotals() : null;
  const rentToOwnSchedule = formData.listing_type === 'rent-to-own' ? calculateRentToOwnSchedule() : null;
  const payToOwnSchedule = formData.listing_type === 'pay-to-own' ? calculatePayToOwnSchedule() : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-background/50">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b">
        <div className="container mx-auto p-4 lg:p-6">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => navigate(-1)}
              className="shrink-0"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                {isEditing ? 'Edit Property' : 'Add New Property'}
              </h1>
              <p className="text-sm text-muted-foreground truncate">
                {formData.title || 'Create a listing for the eHomes marketplace'}
              </p>
            </div>
            {formData.title && formData.listing_type && (
              <Badge variant="secondary" className="shrink-0">
                <Save className="h-3 w-3 mr-1" />
                Auto-saved
              </Badge>
            )}
          </div>
        </div>
      </div>

      <div className="container mx-auto p-4 lg:p-6 max-w-4xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Base Property Information */}
          <Card className="shadow-soft border-0">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2">
                <Home className="h-5 w-5" />
                Basic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Property Title */}
              <div className="space-y-2">
                <Label htmlFor="title" className="text-sm font-medium">Property Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="e.g., Modern 3BR Apartment in Lekki Phase 1"
                  className="h-11"
                  required
                />
              </div>

              {/* Property Category & Listing Type */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Property Category *</Label>
                  <Select value={formData.property_category} onValueChange={(value) => handleInputChange('property_category', value)}>
                    <SelectTrigger className="h-11">
                      <SelectValue placeholder="Select property category" />
                    </SelectTrigger>
                    <SelectContent className="bg-background z-50">
                      {/* Residential */}
                      <SelectItem value="apartment">Apartment</SelectItem>
                      <SelectItem value="flat">Flat</SelectItem>
                      <SelectItem value="house">House (Detached)</SelectItem>
                      <SelectItem value="semi-detached">Semi-Detached House</SelectItem>
                      <SelectItem value="terraced">Terraced House</SelectItem>
                      <SelectItem value="bungalow">Bungalow</SelectItem>
                      <SelectItem value="duplex">Duplex</SelectItem>
                      <SelectItem value="triplex">Triplex</SelectItem>
                      <SelectItem value="villa">Villa</SelectItem>
                      <SelectItem value="mansion">Mansion</SelectItem>
                      <SelectItem value="penthouse">Penthouse</SelectItem>
                      <SelectItem value="studio">Studio Apartment</SelectItem>
                      <SelectItem value="maisonette">Maisonette</SelectItem>
                      <SelectItem value="cottage">Cottage</SelectItem>
                      <SelectItem value="townhouse">Townhouse</SelectItem>
                      <SelectItem value="mini-flat">Mini Flat</SelectItem>
                      <SelectItem value="self-contain">Self Contain</SelectItem>
                      <SelectItem value="room-parlor">Room & Parlour</SelectItem>
                      <SelectItem value="boys-quarters">Boys Quarters (BQ)</SelectItem>
                      
                      {/* Commercial */}
                      <SelectItem value="office-space">Office Space</SelectItem>
                      <SelectItem value="shop">Shop/Retail Space</SelectItem>
                      <SelectItem value="warehouse">Warehouse</SelectItem>
                      <SelectItem value="plaza">Plaza/Shopping Complex</SelectItem>
                      <SelectItem value="factory">Factory</SelectItem>
                      <SelectItem value="hotel">Hotel/Guest House</SelectItem>
                      <SelectItem value="restaurant">Restaurant/Lounge</SelectItem>
                      <SelectItem value="event-center">Event Center</SelectItem>
                      <SelectItem value="filling-station">Filling Station</SelectItem>
                      <SelectItem value="hospital">Hospital/Clinic</SelectItem>
                      <SelectItem value="school">School Building</SelectItem>
                      <SelectItem value="commercial-building">Commercial Building</SelectItem>
                      
                      {/* Land */}
                      <SelectItem value="residential-land">Residential Land</SelectItem>
                      <SelectItem value="commercial-land">Commercial Land</SelectItem>
                      <SelectItem value="industrial-land">Industrial Land</SelectItem>
                      <SelectItem value="agricultural-land">Agricultural/Farm Land</SelectItem>
                      <SelectItem value="mixed-use-land">Mixed-Use Land</SelectItem>
                      
                      {/* Other */}
                      <SelectItem value="garage">Garage</SelectItem>
                      <SelectItem value="co-working-space">Co-working Space</SelectItem>
                      <SelectItem value="storage-facility">Storage Facility</SelectItem>
                      <SelectItem value="showroom">Showroom</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">Listing Type *</Label>
                  <Select value={formData.listing_type} onValueChange={(value) => handleInputChange('listing_type', value)}>
                    <SelectTrigger className="h-11">
                      <SelectValue placeholder="Select listing type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="rent">For Rent</SelectItem>
                      <SelectItem value="sale">For Sale</SelectItem>
                      <SelectItem value="rent-to-own">Rent-to-Own</SelectItem>
                      <SelectItem value="pay-to-own">Pay-to-Own</SelectItem>
                      <SelectItem value="service-apartment">Service Apartment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Location with Google Places + Mapbox */}
              <PropertyLocationInput
                value={formData.location}
                onChange={(address) => handleInputChange('location', address)}
                onCoordinatesChange={(lat, lng) => {
                  handleInputChange('latitude', lat.toString());
                  handleInputChange('longitude', lng.toString());
                }}
                placeholder="Start typing to search for address..."
                label="Property Location"
                required
              />

              {/* Property Details */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-2">
                  <Label htmlFor="bedrooms" className="text-sm font-medium">Bedrooms</Label>
                  <Input
                    id="bedrooms"
                    type="number"
                    value={formData.bedrooms}
                    onChange={(e) => handleInputChange('bedrooms', e.target.value)}
                    placeholder="0"
                    className="h-11"
                    min="0"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="bathrooms" className="text-sm font-medium">Bathrooms</Label>
                  <Input
                    id="bathrooms"
                    type="number"
                    value={formData.bathrooms}
                    onChange={(e) => handleInputChange('bathrooms', e.target.value)}
                    placeholder="0"
                    className="h-11"
                    min="0"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="parking_spaces" className="text-sm font-medium">Parking</Label>
                  <Input
                    id="parking_spaces"
                    type="number"
                    value={formData.parking_spaces}
                    onChange={(e) => handleInputChange('parking_spaces', e.target.value)}
                    placeholder="0"
                    className="h-11"
                    min="0"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="size_sqft" className="text-sm font-medium">Size (sq ft)</Label>
                  <Input
                    id="size_sqft"
                    type="number"
                    value={formData.size_sqft}
                    onChange={(e) => handleInputChange('size_sqft', e.target.value)}
                    placeholder="0"
                    className="h-11"
                    min="0"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="description" className="text-sm font-medium">Description</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleGenerateAIContent}
                    disabled={generatingAI || !formData.property_category || !formData.listing_type || !formData.location}
                    className="h-8"
                  >
                    <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                    {generatingAI ? 'Generating...' : 'Generate with AI'}
                  </Button>
                </div>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Describe your property, its features, and what makes it special... Or use AI to generate it!"
                  rows={4}
                  className="resize-none"
                />
                {!formData.property_category || !formData.listing_type || !formData.location ? (
                  <p className="text-xs text-muted-foreground">
                    Fill in property type, listing type, and location to use AI generation
                  </p>
                ) : null}
              </div>

              {/* Amenities */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">Amenities</Label>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                  {availableAmenities.map((amenity) => (
                    <Button
                      key={amenity}
                      type="button"
                      variant={formData.amenities.includes(amenity) ? "default" : "outline"}
                      size="sm"
                      onClick={() => 
                        formData.amenities.includes(amenity) 
                          ? removeAmenity(amenity)
                          : addAmenity(amenity)
                      }
                      className="h-8 text-xs justify-start"
                    >
                      {formData.amenities.includes(amenity) ? (
                        <X className="h-3 w-3 mr-1" />
                      ) : (
                        <Plus className="h-3 w-3 mr-1" />
                      )}
                      {amenity}
                    </Button>
                  ))}
                </div>
                {formData.amenities.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {formData.amenities.map((amenity) => (
                      <Badge key={amenity} variant="secondary" className="text-xs">
                        {amenity}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              {/* Optional Inspection Fee */}
              <div className="space-y-2">
                <Label htmlFor="inspection_fee" className="text-sm font-medium">Inspection Fee (₦) - Optional</Label>
                <Input
                  id="inspection_fee"
                  type="number"
                  value={formData.inspection_fee}
                  onChange={(e) => handleInputChange('inspection_fee', e.target.value)}
                  placeholder="0"
                  className="h-11"
                  min="0"
                />
              </div>
            </CardContent>
          </Card>

          {/* Property Inspection Availability */}
          <PropertyAvailabilitySettings 
            formData={formData}
            onDataChange={handleInputChange}
          />

          {/* Dynamic Pricing Section Based on Listing Type */}
          {formData.listing_type && (
            <Card className="shadow-soft border-0">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  {formData.listing_type === 'rent' && 'Rental Pricing'}
                  {formData.listing_type === 'sale' && 'Sale Pricing'}
                  {formData.listing_type === 'rent-to-own' && 'Rent-to-Own Terms'}
                  {formData.listing_type === 'pay-to-own' && 'Pay-to-Own Terms'}
                  {formData.listing_type === 'service-apartment' && 'Service Apartment Rates'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                
                {/* RENT FIELDS */}
                {formData.listing_type === 'rent' && (
                  <>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="annual_rent" className="text-sm font-medium">Annual Rent (₦) *</Label>
                        <Input
                          id="annual_rent"
                          type="number"
                          value={formData.annual_rent}
                          onChange={(e) => handleInputChange('annual_rent', e.target.value)}
                          placeholder="0"
                          className="h-11"
                          min="0"
                          required
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="caution_fee" className="text-sm font-medium">Caution Fee (₦) *</Label>
                        <Input
                          id="caution_fee"
                          type="number"
                          value={formData.caution_fee}
                          onChange={(e) => handleInputChange('caution_fee', e.target.value)}
                          placeholder="0"
                          className="h-11"
                          min="0"
                          required
                        />
                        <p className="text-xs text-muted-foreground">Refundable security deposit</p>
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="legal_fee_percentage" className="text-sm font-medium flex items-center gap-2">
                          <Percent className="h-4 w-4" />
                          Legal Agreement Fee (%)
                        </Label>
                        <Input
                          id="legal_fee_percentage"
                          type="number"
                          value={formData.legal_fee_percentage}
                          onChange={(e) => handleInputChange('legal_fee_percentage', e.target.value)}
                          placeholder="10"
                          className="h-11"
                          min="0"
                          max="100"
                          step="0.1"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="agency_fee_percentage" className="text-sm font-medium flex items-center gap-2">
                          <Percent className="h-4 w-4" />
                          Service/Agency Fee (%)
                        </Label>
                        <Input
                          id="agency_fee_percentage"
                          type="number"
                          value={formData.agency_fee_percentage}
                          onChange={(e) => handleInputChange('agency_fee_percentage', e.target.value)}
                          placeholder="10"
                          className="h-11"
                          min="0"
                          max="100"
                          step="0.1"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="service_charge" className="text-sm font-medium">Service Charge (₦)</Label>
                        <Input
                          id="service_charge"
                          type="number"
                          value={formData.service_charge}
                          onChange={(e) => handleInputChange('service_charge', e.target.value)}
                          placeholder="0"
                          className="h-11"
                          min="0"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label className="text-sm font-medium">Frequency</Label>
                        <Select value={formData.service_charge_frequency} onValueChange={(value) => handleInputChange('service_charge_frequency', value)}>
                          <SelectTrigger className="h-11">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="monthly">Monthly</SelectItem>
                            <SelectItem value="annual">Annual</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {rentTotals && (
                      <div className="mt-6 p-4 bg-primary/5 rounded-lg border border-primary/10">
                        <h4 className="font-medium mb-3 flex items-center gap-2">
                          <Calculator className="h-4 w-4" />
                          Rental Calculation Summary
                        </h4>
                        <div className="grid gap-2 text-sm">
                          <div className="flex justify-between">
                            <span>Annual Rent:</span>
                            <span className="font-medium">{formatCurrency(parseFloat(formData.annual_rent) || 0)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Legal Fee ({formData.legal_fee_percentage}%):</span>
                            <span className="font-medium">{formatCurrency(rentTotals.legalFee)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Agency Fee ({formData.agency_fee_percentage}%):</span>
                            <span className="font-medium">{formatCurrency(rentTotals.agencyFee)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Caution Fee:</span>
                            <span className="font-medium">{formatCurrency(parseFloat(formData.caution_fee) || 0)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Service Charge:</span>
                            <span className="font-medium">{formatCurrency(parseFloat(formData.service_charge) || 0)}</span>
                          </div>
                          <Separator />
                          <div className="flex justify-between text-base font-semibold text-primary">
                            <span>Total Move-In Cost:</span>
                            <span>{formatCurrency(rentTotals.totalMoveInCost)}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {/* SALE FIELDS */}
                {formData.listing_type === 'sale' && (
                  <>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="base_sale_price" className="text-sm font-medium">Base Sale Price (₦) *</Label>
                        <Input
                          id="base_sale_price"
                          type="number"
                          value={formData.base_sale_price}
                          onChange={(e) => handleInputChange('base_sale_price', e.target.value)}
                          placeholder="0"
                          className="h-11"
                          min="0"
                          required
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="agency_fee_percentage_sale" className="text-sm font-medium flex items-center gap-2">
                          <Percent className="h-4 w-4" />
                          Agency Fee (%)
                        </Label>
                        <Input
                          id="agency_fee_percentage_sale"
                          type="number"
                          value={formData.agency_fee_percentage_sale}
                          onChange={(e) => handleInputChange('agency_fee_percentage_sale', e.target.value)}
                          placeholder="5"
                          className="h-11"
                          min="0"
                          max="100"
                          step="0.1"
                        />
                      </div>
                    </div>

                    {saleTotals && (
                      <div className="mt-6 p-4 bg-primary/5 rounded-lg border border-primary/10">
                        <h4 className="font-medium mb-3 flex items-center gap-2">
                          <Calculator className="h-4 w-4" />
                          Sale Calculation Summary
                        </h4>
                        <div className="grid gap-2 text-sm">
                          <div className="flex justify-between">
                            <span>Base Sale Price:</span>
                            <span className="font-medium">{formatCurrency(parseFloat(formData.base_sale_price) || 0)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Agency Fee ({formData.agency_fee_percentage_sale}%):</span>
                            <span className="font-medium">{formatCurrency(saleTotals.agencyFee)}</span>
                          </div>
                          <Separator />
                          <div className="flex justify-between text-base font-semibold text-primary">
                            <span>Final Sale Price:</span>
                            <span>{formatCurrency(saleTotals.finalPrice)}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {/* RENT-TO-OWN FIELDS */}
                {formData.listing_type === 'rent-to-own' && (
                  <>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="rent_to_own_price" className="text-sm font-medium">Property Price (₦) *</Label>
                        <Input
                          id="rent_to_own_price"
                          type="number"
                          value={formData.rent_to_own_price}
                          onChange={(e) => handleInputChange('rent_to_own_price', e.target.value)}
                          placeholder="0"
                          className="h-11"
                          min="0"
                          required
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="rent_to_own_deposit" className="text-sm font-medium">Initial Deposit (₦) *</Label>
                        <Input
                          id="rent_to_own_deposit"
                          type="number"
                          value={formData.rent_to_own_deposit}
                          onChange={(e) => handleInputChange('rent_to_own_deposit', e.target.value)}
                          placeholder="0"
                          className="h-11"
                          min="0"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="rent_to_own_annual_rent" className="text-sm font-medium">Annual Rent Payment (₦) *</Label>
                        <Input
                          id="rent_to_own_annual_rent"
                          type="number"
                          value={formData.rent_to_own_annual_rent}
                          onChange={(e) => handleInputChange('rent_to_own_annual_rent', e.target.value)}
                          placeholder="0"
                          className="h-11"
                          min="0"
                          required
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="equity_contribution_percentage" className="text-sm font-medium flex items-center gap-2">
                          <Percent className="h-4 w-4" />
                          Equity Contribution (%)
                        </Label>
                        <Input
                          id="equity_contribution_percentage"
                          type="number"
                          value={formData.equity_contribution_percentage}
                          onChange={(e) => handleInputChange('equity_contribution_percentage', e.target.value)}
                          placeholder="20"
                          className="h-11"
                          min="0"
                          max="100"
                          step="0.1"
                        />
                        <p className="text-xs text-muted-foreground">% of annual rent applied toward ownership</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="rent_to_own_duration" className="text-sm font-medium flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        Payment Duration (Years)
                      </Label>
                      <Input
                        id="rent_to_own_duration"
                        type="number"
                        value={formData.rent_to_own_duration}
                        onChange={(e) => handleInputChange('rent_to_own_duration', e.target.value)}
                        placeholder="5"
                        className="h-11"
                        min="1"
                        max="30"
                      />
                    </div>

                    {rentToOwnSchedule && (
                      <div className="mt-6 p-4 bg-primary/5 rounded-lg border border-primary/10">
                        <h4 className="font-medium mb-3 flex items-center gap-2">
                          <Calculator className="h-4 w-4" />
                          Rent-to-Own Schedule
                        </h4>
                        <div className="grid gap-2 text-sm">
                          <div className="flex justify-between">
                            <span>Property Price:</span>
                            <span className="font-medium">{formatCurrency(parseFloat(formData.rent_to_own_price) || 0)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Initial Deposit:</span>
                            <span className="font-medium">{formatCurrency(parseFloat(formData.rent_to_own_deposit) || 0)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Remaining After Deposit:</span>
                            <span className="font-medium">{formatCurrency(rentToOwnSchedule.remainingAfterDeposit)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Annual Equity Build-up:</span>
                            <span className="font-medium">{formatCurrency(rentToOwnSchedule.annualEquity)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Total Equity from Rent ({formData.rent_to_own_duration} years):</span>
                            <span className="font-medium">{formatCurrency(rentToOwnSchedule.totalEquityFromRent)}</span>
                          </div>
                          <Separator />
                          <div className="flex justify-between text-base font-semibold text-primary">
                            <span>Balance After Rent Period:</span>
                            <span>{formatCurrency(rentToOwnSchedule.balanceAfterRentPeriod)}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {/* PAY-TO-OWN FIELDS */}
                {formData.listing_type === 'pay-to-own' && (
                  <>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="pay_to_own_price" className="text-sm font-medium">Property Price (₦) *</Label>
                        <Input
                          id="pay_to_own_price"
                          type="number"
                          value={formData.pay_to_own_price}
                          onChange={(e) => handleInputChange('pay_to_own_price', e.target.value)}
                          placeholder="0"
                          className="h-11"
                          min="0"
                          required
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="pay_to_own_deposit" className="text-sm font-medium">Initial Deposit (₦) *</Label>
                        <Input
                          id="pay_to_own_deposit"
                          type="number"
                          value={formData.pay_to_own_deposit}
                          onChange={(e) => handleInputChange('pay_to_own_deposit', e.target.value)}
                          placeholder="0"
                          className="h-11"
                          min="0"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                      <div className="space-y-2">
                        <Label htmlFor="pay_to_own_duration" className="text-sm font-medium">Payment Duration *</Label>
                        <Input
                          id="pay_to_own_duration"
                          type="number"
                          value={formData.pay_to_own_duration}
                          onChange={(e) => handleInputChange('pay_to_own_duration', e.target.value)}
                          placeholder="12"
                          className="h-11"
                          min="1"
                          required
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label className="text-sm font-medium">Duration Unit</Label>
                        <Select value={formData.pay_to_own_duration_unit} onValueChange={(value) => handleInputChange('pay_to_own_duration_unit', value)}>
                          <SelectTrigger className="h-11">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="months">Months</SelectItem>
                            <SelectItem value="years">Years</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="interest_rate" className="text-sm font-medium flex items-center gap-2">
                          <Percent className="h-4 w-4" />
                          Interest Rate (%)
                        </Label>
                        <Input
                          id="interest_rate"
                          type="number"
                          value={formData.interest_rate}
                          onChange={(e) => handleInputChange('interest_rate', e.target.value)}
                          placeholder="0"
                          className="h-11"
                          min="0"
                          max="100"
                          step="0.1"
                        />
                      </div>
                    </div>

                    {payToOwnSchedule && (
                      <div className="mt-6 p-4 bg-primary/5 rounded-lg border border-primary/10">
                        <h4 className="font-medium mb-3 flex items-center gap-2">
                          <Calculator className="h-4 w-4" />
                          Pay-to-Own Repayment Plan
                        </h4>
                        <div className="grid gap-2 text-sm">
                          <div className="flex justify-between">
                            <span>Property Price:</span>
                            <span className="font-medium">{formatCurrency(parseFloat(formData.pay_to_own_price) || 0)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Initial Deposit:</span>
                            <span className="font-medium">{formatCurrency(parseFloat(formData.pay_to_own_deposit) || 0)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Principal Amount:</span>
                            <span className="font-medium">{formatCurrency(payToOwnSchedule.principalAmount)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Interest Amount ({formData.interest_rate}%):</span>
                            <span className="font-medium">{formatCurrency(payToOwnSchedule.interestAmount)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Total Due:</span>
                            <span className="font-medium">{formatCurrency(payToOwnSchedule.totalDue)}</span>
                          </div>
                          <Separator />
                          <div className="flex justify-between text-base font-semibold text-primary">
                            <span>
                              {formData.pay_to_own_duration_unit === 'months' ? 'Monthly' : 'Annual'} Payment:
                            </span>
                            <span>{formatCurrency(payToOwnSchedule.monthlyPayment)}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {/* SERVICE APARTMENT FIELDS */}
                {formData.listing_type === 'service-apartment' && (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                      <div className="space-y-2">
                        <Label htmlFor="daily_rate" className="text-sm font-medium">Daily Rate (₦) *</Label>
                        <Input
                          id="daily_rate"
                          type="number"
                          value={formData.daily_rate}
                          onChange={(e) => handleInputChange('daily_rate', e.target.value)}
                          placeholder="0"
                          className="h-11"
                          min="0"
                          required
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="weekly_rate" className="text-sm font-medium">Weekly Rate (₦)</Label>
                        <Input
                          id="weekly_rate"
                          type="number"
                          value={formData.weekly_rate}
                          onChange={(e) => handleInputChange('weekly_rate', e.target.value)}
                          placeholder="0"
                          className="h-11"
                          min="0"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="monthly_rate" className="text-sm font-medium">Monthly Rate (₦)</Label>
                        <Input
                          id="monthly_rate"
                          type="number"
                          value={formData.monthly_rate}
                          onChange={(e) => handleInputChange('monthly_rate', e.target.value)}
                          placeholder="0"
                          className="h-11"
                          min="0"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="service_apartment_caution_fee" className="text-sm font-medium">Caution Fee (₦) *</Label>
                        <Input
                          id="service_apartment_caution_fee"
                          type="number"
                          value={formData.service_apartment_caution_fee}
                          onChange={(e) => handleInputChange('service_apartment_caution_fee', e.target.value)}
                          placeholder="0"
                          className="h-11"
                          min="0"
                          required
                        />
                        <p className="text-xs text-muted-foreground">Refundable security deposit</p>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="service_apartment_service_charge" className="text-sm font-medium">Service Charge (₦)</Label>
                        <Input
                          id="service_apartment_service_charge"
                          type="number"
                          value={formData.service_apartment_service_charge}
                          onChange={(e) => handleInputChange('service_apartment_service_charge', e.target.value)}
                          placeholder="0"
                          className="h-11"
                          min="0"
                        />
                      </div>
                    </div>

                    <div className="mt-6 p-4 bg-primary/5 rounded-lg border border-primary/10">
                      <h4 className="font-medium mb-3 flex items-center gap-2">
                        <Calculator className="h-4 w-4" />
                        Service Apartment Rates
                      </h4>
                      <div className="grid gap-2 text-sm">
                        <div className="flex justify-between">
                          <span>Daily Rate:</span>
                          <span className="font-medium">{formatCurrency(parseFloat(formData.daily_rate) || 0)}</span>
                        </div>
                        {formData.weekly_rate && (
                          <div className="flex justify-between">
                            <span>Weekly Rate:</span>
                            <span className="font-medium">{formatCurrency(parseFloat(formData.weekly_rate) || 0)}</span>
                          </div>
                        )}
                        {formData.monthly_rate && (
                          <div className="flex justify-between">
                            <span>Monthly Rate:</span>
                            <span className="font-medium">{formatCurrency(parseFloat(formData.monthly_rate) || 0)}</span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span>Caution Fee:</span>
                          <span className="font-medium">{formatCurrency(parseFloat(formData.service_apartment_caution_fee) || 0)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Service Charge:</span>
                          <span className="font-medium">{formatCurrency(parseFloat(formData.service_apartment_service_charge) || 0)}</span>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          {/* Media Upload Section */}
          <Card className="shadow-soft border-0">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2">
                <Camera className="h-5 w-5" />
                Property Media
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Image Upload */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">Property Images</Label>
                <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
                  <Camera className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Drop images here or click to upload</p>
                    <p className="text-xs text-muted-foreground">PNG, JPG, JPEG up to 10MB each</p>
                    <Button type="button" variant="outline" size="sm" className="mt-2">
                      <Upload className="h-4 w-4 mr-2" />
                      Choose Images
                    </Button>
                  </div>
                </div>
                {formData.images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mt-4">
                    {formData.images.map((file, index) => (
                      <div key={index} className="relative group">
                        <div className="aspect-square bg-muted rounded-lg flex items-center justify-center">
                          <Camera className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          className="absolute -top-2 -right-2 h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => removeFile(index, 'images')}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                        <p className="text-xs text-muted-foreground mt-1 truncate">{file.name}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Video Upload */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">Property Videos (Optional)</Label>
                <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
                  <Video className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Drop videos here or click to upload</p>
                    <p className="text-xs text-muted-foreground">MP4, MOV, AVI up to 100MB each</p>
                    <Button type="button" variant="outline" size="sm" className="mt-2">
                      <Upload className="h-4 w-4 mr-2" />
                      Choose Videos
                    </Button>
                  </div>
                </div>
                {formData.videos.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mt-4">
                    {formData.videos.map((file, index) => (
                      <div key={index} className="relative group">
                        <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                          <Video className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          className="absolute -top-2 -right-2 h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => removeFile(index, 'videos')}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                        <p className="text-xs text-muted-foreground mt-1 truncate">{file.name}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 pt-6">
            <Button 
              type="button" 
              variant="outline"
              onClick={() => navigate(-1)}
              className="order-2 sm:order-1"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={loading || checkingDuplicates || !formData.title || !formData.listing_type || !formData.location}
              className="order-1 sm:order-2 flex-1"
            >
              <Save className="h-4 w-4 mr-2" />
              {loading ? 'Saving...' : checkingDuplicates ? 'Checking...' : isEditing ? 'Update Property' : 'Save Property'}
            </Button>
          </div>
        </form>

        {/* Duplicate Property Dialog */}
        <DuplicatePropertyDialog
          open={showDuplicateDialog}
          onClose={() => {
            setShowDuplicateDialog(false);
            clearDuplicates();
          }}
          duplicates={duplicates}
          onContinueAnyway={async () => {
            // Set bypass flag and submit
            setBypassDuplicateCheck(true);
            setShowDuplicateDialog(false);
            clearDuplicates();
            // Trigger form submission again
            setTimeout(() => {
              const form = document.querySelector('form');
              if (form) {
                const event = new Event('submit', { bubbles: true, cancelable: true });
                form.dispatchEvent(event);
              }
            }, 100);
          }}
          onCreateCobrokingRequest={async (duplicate) => {
            try {
              // Close dialog first
              setShowDuplicateDialog(false);
              clearDuplicates();

              // Create co-broking request with the property details
              await createCobrokingRequest({
                title: `Co-broking Request: ${formData.title}`,
                description: `I'd like to collaborate on this property listing. Property: ${duplicate.property?.title || 'Unknown'}`,
                location: formData.location,
                property_type: formData.property_category,
                listing_type: formData.listing_type,
                total_commission_amount: 0, // Will be negotiated
                available_commission_percentage: 50, // Default 50/50 split
                posting_agent_commission_percentage: 50
              });

              toast.success('Co-broking request submitted successfully!');
              navigate('/dashboard/agent/co-broking');
            } catch (error) {
              console.error('Error creating co-broking request:', error);
              toast.error('Failed to create co-broking request');
            }
          }}
        />
      </div>
    </div>
  );
};

export default PropertyForm;