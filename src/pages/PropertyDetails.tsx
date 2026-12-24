import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  ArrowLeft, MapPin, Bed, Bath, Square, Calendar, Eye, MessageSquare, 
  Phone, Share2, Heart, Camera, Video, Play, Shield, Users, Calculator,
  Star, Verified, DollarSign, Percent, Clock, Home, Banknote, CreditCard, Sparkles
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { useAddonSubscriptions } from '@/hooks/useAddonSubscriptions';

interface Property {
  id: string;
  title: string;
  description: string;
  price: number;
  location: string;
  property_type: string;
  listing_type: string;
  availability: string;
  bedrooms: number;
  bathrooms: number;
  size_sqft: number;
  property_status: string;
  created_at: string;
  updated_at: string;
  agent_id: string;
  images: string[];
  amenities: string[];
  // Additional fields for dynamic pricing
  annual_rent?: number;
  legal_fee_percentage?: number;
  agency_fee_percentage?: number;
  caution_fee?: number;
  service_charge?: number;
  base_sale_price?: number;
  agency_fee_percentage_sale?: number;
  daily_rate?: number;
  weekly_rate?: number;
  monthly_rate?: number;
}

interface Agent {
  id: string;
  name: string;
  email: string;
  phone?: string;
  profile_image?: string;
  is_verified: boolean;
  rating?: number;
  total_reviews?: number;
}

const PropertyDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useCustomAuth();
  const { hasAddon } = useAddonSubscriptions();
  const [property, setProperty] = useState<Property | null>(null);
  const [agent, setAgent] = useState<Agent | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFavorited, setIsFavorited] = useState(false);
  const [showBookingDialog, setShowBookingDialog] = useState(false);
  const [showNegotiationDialog, setShowNegotiationDialog] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  // Service apartment calculator states
  const [stayDuration, setStayDuration] = useState(1);
  const [stayUnit, setStayUnit] = useState('days');
  
  // Negotiation states
  const [counterOffer, setCounterOffer] = useState('');

  useEffect(() => {
    if (id) {
      fetchPropertyDetails();
    }
  }, [id]);

  const fetchPropertyDetails = async () => {
    try {
      // Fetch property with agent details
      const { data: propertyData, error: propertyError } = await supabase
        .from('properties')
        .select(`
          *,
          agents (*)
        `)
        .eq('id', id)
        .single();

      if (propertyError) throw propertyError;
      
      setProperty(propertyData);
      setAgent(propertyData.agents);
    } catch (error) {
      console.error('Error fetching property:', error);
      toast.error('Failed to load property details');
    } finally {
      setLoading(false);
    }
  };

  // Pricing calculations
  const calculateRentTotals = useCallback(() => {
    if (!property || property.listing_type !== 'rent') return null;
    
    const rent = property.annual_rent || property.price || 0;
    const legalFee = rent * ((property.legal_fee_percentage || 10) / 100);
    const agencyFee = rent * ((property.agency_fee_percentage || 10) / 100);
    const caution = property.caution_fee || 0;
    const serviceCharge = property.service_charge || 0;
    
    return {
      rent,
      legalFee,
      agencyFee,
      caution,
      serviceCharge,
      totalMoveInCost: rent + legalFee + agencyFee + caution + serviceCharge
    };
  }, [property]);

  const calculateSaleTotals = useCallback(() => {
    if (!property || property.listing_type !== 'sale') return null;
    
    const basePrice = property.base_sale_price || property.price || 0;
    const agencyFee = basePrice * ((property.agency_fee_percentage_sale || 5) / 100);
    
    return {
      basePrice,
      agencyFee,
      finalPrice: basePrice + agencyFee
    };
  }, [property]);

  const calculateServiceApartmentCost = useCallback(() => {
    if (!property || property.listing_type !== 'service-apartment') return null;
    
    let rate = 0;
    if (stayUnit === 'days') {
      rate = property.daily_rate || 0;
    } else if (stayUnit === 'weeks') {
      rate = property.weekly_rate || (property.daily_rate || 0) * 7;
    } else if (stayUnit === 'months') {
      rate = property.monthly_rate || (property.daily_rate || 0) * 30;
    }
    
    const totalStayCost = rate * stayDuration;
    const cautionFee = property.caution_fee || 0;
    const serviceCharge = property.service_charge || 0;
    
    return {
      rate,
      totalStayCost,
      cautionFee,
      serviceCharge,
      totalCost: totalStayCost + cautionFee + serviceCharge
    };
  }, [property, stayDuration, stayUnit]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const handleBookInspection = () => {
    if (!user) {
      toast.error('Please log in to book an inspection');
      return;
    }
    // TODO: Implement booking functionality
    toast.success('Inspection booking functionality coming soon!');
  };

  const handleStartVirtualTour = () => {
    // TODO: Implement virtual tour
    toast.info('Virtual tour starting...');
  };

  const handleChatWithAgent = () => {
    if (!user) {
      toast.error('Please log in to chat with agent');
      return;
    }
    // TODO: Implement chat functionality
    toast.success('Chat functionality coming soon!');
  };

  const handleSubmitCounterOffer = async () => {
    if (!counterOffer || !user) return;
    
    try {
      // TODO: Implement negotiation system
      toast.success('Counter offer submitted successfully!');
      setShowNegotiationDialog(false);
      setCounterOffer('');
    } catch (error) {
      toast.error('Failed to submit counter offer');
    }
  };

  const handleToggleFavorite = () => {
    if (!user) {
      toast.error('Please log in to save properties');
      return;
    }
    setIsFavorited(!isFavorited);
    toast.success(isFavorited ? 'Removed from favorites' : 'Added to favorites');
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: property?.title,
          text: `Check out this property: ${property?.title}`,
          url: window.location.href,
        });
      } catch (error) {
        // User cancelled or share failed
      }
    } else {
      // Fallback - copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      toast.success('Property link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-background/50">
        <div className="container mx-auto p-4 lg:p-6">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading property details...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-background/50">
        <div className="container mx-auto p-4 lg:p-6">
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold mb-4">Property Not Found</h2>
            <p className="text-muted-foreground mb-6">The property you're looking for doesn't exist.</p>
            <Button onClick={() => navigate(-1)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Go Back
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const rentTotals = calculateRentTotals();
  const saleTotals = calculateSaleTotals();
  const serviceApartmentCost = calculateServiceApartmentCost();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-background/50">
      {/* Sticky Header */}
      <div className="sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b">
        <div className="container mx-auto p-4 lg:p-6">
          <div className="flex items-center justify-between">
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
              <div className="min-w-0">
                <h1 className="text-xl lg:text-2xl font-bold truncate">{property.title}</h1>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-3 w-3 shrink-0" />
                  <span className="truncate">{property.location}</span>
                </div>
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              {hasAddon('ai_360_tour') && user && (
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => navigate(`/dashboard/agent/addons/360-tours/create/${id}`)}
                >
                  <Sparkles className="h-4 w-4 mr-1" />
                  Create 360° Tour
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={handleToggleFavorite}
                className={isFavorited ? "text-red-500 border-red-200" : ""}
              >
                <Heart className={`h-4 w-4 ${isFavorited ? "fill-current" : ""}`} />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleShare}
              >
                <Share2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto p-4 lg:p-6 max-w-7xl">
        <div className="grid gap-6 lg:grid-cols-5">
          {/* Main Content - Left Column */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* Property Gallery */}
            <Card className="shadow-soft border-0 overflow-hidden">
              <CardContent className="p-0">
                <div className="aspect-video bg-gradient-to-br from-primary/5 to-accent/5 flex items-center justify-center relative">
                  {property.images && property.images.length > 0 ? (
                    <div className="w-full h-full">
                      {/* TODO: Implement image carousel */}
                      <div className="w-full h-full bg-muted flex items-center justify-center">
                        <Camera className="h-16 w-16 text-muted-foreground" />
                      </div>
                    </div>
                  ) : (
                    <div className="text-center">
                      <Camera className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">Property images will appear here</p>
                    </div>
                  )}
                  
                  {/* Media Controls */}
                  <div className="absolute top-4 right-4 flex gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      className="bg-background/80 backdrop-blur-sm"
                      onClick={handleStartVirtualTour}
                    >
                      <Play className="h-4 w-4 mr-1" />
                      Virtual Tour
                    </Button>
                    <Badge className="bg-background/80 text-foreground">
                      <Camera className="h-3 w-3 mr-1" />
                      {property.images?.length || 0} Photos
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Key Information */}
            <Card className="shadow-soft border-0">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Home className="h-5 w-5" />
                    Property Overview
                  </CardTitle>
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <Shield className="h-3 w-3" />
                    Property Details
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Price Display */}
                <div className="flex items-center justify-between p-4 bg-primary/5 rounded-lg">
                  <div>
                    <p className="text-2xl lg:text-3xl font-bold text-primary">
                      {formatCurrency(property.price)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {property.listing_type === 'rent' && 'Per Year'}
                      {property.listing_type === 'service-apartment' && 'Daily Rate'}
                      {property.listing_type === 'sale' && 'Total Price'}
                    </p>
                  </div>
                  <Badge 
                    variant={property.property_status === 'available' ? 'default' : 'secondary'}
                    className="px-3 py-1"
                  >
                    {property.property_status === 'available' ? 'Available' : property.property_status}
                  </Badge>
                </div>

                {/* Property Features Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-3 bg-background border rounded-lg">
                    <Bed className="h-6 w-6 text-primary mx-auto mb-2" />
                    <p className="font-semibold">{property.bedrooms}</p>
                    <p className="text-xs text-muted-foreground">Bedrooms</p>
                  </div>
                  <div className="text-center p-3 bg-background border rounded-lg">
                    <Bath className="h-6 w-6 text-primary mx-auto mb-2" />
                    <p className="font-semibold">{property.bathrooms}</p>
                    <p className="text-xs text-muted-foreground">Bathrooms</p>
                  </div>
                  <div className="text-center p-3 bg-background border rounded-lg">
                    <Square className="h-6 w-6 text-primary mx-auto mb-2" />
                    <p className="font-semibold">{property.size_sqft.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">Sq Ft</p>
                  </div>
                  <div className="text-center p-3 bg-background border rounded-lg">
                    <Calendar className="h-6 w-6 text-primary mx-auto mb-2" />
                    <p className="font-semibold">
                      {new Date(property.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </p>
                    <p className="text-xs text-muted-foreground">Listed</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Dynamic Pricing Section Based on Listing Type */}
            {property.listing_type && (
              <Card className="shadow-soft border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calculator className="h-5 w-5" />
                    {property.listing_type === 'rent' && 'Rental Cost Breakdown'}
                    {property.listing_type === 'sale' && 'Sale Price Details'}
                    {property.listing_type === 'rent-to-own' && 'Rent-to-Own Plan'}
                    {property.listing_type === 'pay-to-own' && 'Payment Plan'}
                    {property.listing_type === 'service-apartment' && 'Booking Calculator'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  
                  {/* RENT PRICING */}
                  {property.listing_type === 'rent' && rentTotals && (
                    <div className="space-y-4">
                      <div className="grid gap-3 text-sm">
                        <div className="flex justify-between py-2">
                          <span>Annual Rent:</span>
                          <span className="font-medium">{formatCurrency(rentTotals.rent)}</span>
                        </div>
                        <div className="flex justify-between py-2">
                          <span>Legal Agreement Fee ({property.legal_fee_percentage || 10}%):</span>
                          <span className="font-medium">{formatCurrency(rentTotals.legalFee)}</span>
                        </div>
                        <div className="flex justify-between py-2">
                          <span>Agency/Service Fee ({property.agency_fee_percentage || 10}%):</span>
                          <span className="font-medium">{formatCurrency(rentTotals.agencyFee)}</span>
                        </div>
                        <div className="flex justify-between py-2">
                          <span>Caution Fee (Refundable):</span>
                          <span className="font-medium">{formatCurrency(rentTotals.caution)}</span>
                        </div>
                        <div className="flex justify-between py-2">
                          <span>Service Charge:</span>
                          <span className="font-medium">{formatCurrency(rentTotals.serviceCharge)}</span>
                        </div>
                        <Separator />
                        <div className="flex justify-between py-3 text-lg font-bold text-primary">
                          <span>Total Move-In Cost:</span>
                          <span>{formatCurrency(rentTotals.totalMoveInCost)}</span>
                        </div>
                      </div>
                      
                      <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
                        <div className="flex items-start gap-3">
                          <Shield className="h-5 w-5 text-blue-600 mt-0.5 shrink-0" />
                          <div>
                            <p className="font-medium text-blue-900 dark:text-blue-100">Before You Pay</p>
                            <p className="text-sm text-blue-700 dark:text-blue-300">
                              Review all rental terms and confirm the payment arrangements with the listing agent
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SALE PRICING */}
                  {property.listing_type === 'sale' && saleTotals && (
                    <div className="space-y-4">
                      <div className="grid gap-3 text-sm">
                        <div className="flex justify-between py-2">
                          <span>Base Sale Price:</span>
                          <span className="font-medium">{formatCurrency(saleTotals.basePrice)}</span>
                        </div>
                        <div className="flex justify-between py-2">
                          <span>Agency Fee ({property.agency_fee_percentage_sale || 5}%):</span>
                          <span className="font-medium">{formatCurrency(saleTotals.agencyFee)}</span>
                        </div>
                        <Separator />
                        <div className="flex justify-between py-3 text-lg font-bold text-primary">
                          <span>Final Sale Price:</span>
                          <span>{formatCurrency(saleTotals.finalPrice)}</span>
                        </div>
                      </div>
                      
                      <div className="flex gap-3">
                        <Dialog open={showNegotiationDialog} onOpenChange={setShowNegotiationDialog}>
                          <DialogTrigger asChild>
                            <Button variant="outline" className="flex-1">
                              <DollarSign className="h-4 w-4 mr-2" />
                              Make Offer
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Submit Counter Offer</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <Label htmlFor="counter-offer">Your Offer (₦)</Label>
                                <Input
                                  id="counter-offer"
                                  type="number"
                                  value={counterOffer}
                                  onChange={(e) => setCounterOffer(e.target.value)}
                                  placeholder="Enter your offer amount"
                                />
                              </div>
                              <div className="flex gap-3">
                                <Button variant="outline" onClick={() => setShowNegotiationDialog(false)} className="flex-1">
                                  Cancel
                                </Button>
                                <Button onClick={handleSubmitCounterOffer} className="flex-1">
                                  Submit Offer
                                </Button>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                        <Badge variant="secondary" className="px-3 py-2">
                          Negotiable
                        </Badge>
                      </div>
                    </div>
                  )}

                  {/* SERVICE APARTMENT CALCULATOR */}
                  {property.listing_type === 'service-apartment' && (
                    <div className="space-y-4">
                      {/* Booking Calculator */}
                      <div className="p-4 bg-primary/5 rounded-lg border">
                        <h4 className="font-medium mb-3">Calculate Your Stay Cost</h4>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <Label htmlFor="duration">Duration</Label>
                            <Input
                              id="duration"
                              type="number"
                              value={stayDuration}
                              onChange={(e) => setStayDuration(parseInt(e.target.value) || 1)}
                              min="1"
                            />
                          </div>
                          <div>
                            <Label htmlFor="unit">Unit</Label>
                            <Select value={stayUnit} onValueChange={setStayUnit}>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="days">Days</SelectItem>
                                <SelectItem value="weeks">Weeks</SelectItem>
                                <SelectItem value="months">Months</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </div>

                      {serviceApartmentCost && (
                        <div className="grid gap-3 text-sm">
                          <div className="flex justify-between py-2">
                            <span>{stayDuration} {stayUnit} @ {formatCurrency(serviceApartmentCost.rate)} per {stayUnit.slice(0, -1)}:</span>
                            <span className="font-medium">{formatCurrency(serviceApartmentCost.totalStayCost)}</span>
                          </div>
                          <div className="flex justify-between py-2">
                            <span>Caution Fee (Refundable):</span>
                            <span className="font-medium">{formatCurrency(serviceApartmentCost.cautionFee)}</span>
                          </div>
                          <div className="flex justify-between py-2">
                            <span>Service Charge:</span>
                            <span className="font-medium">{formatCurrency(serviceApartmentCost.serviceCharge)}</span>
                          </div>
                          <Separator />
                          <div className="flex justify-between py-3 text-lg font-bold text-primary">
                            <span>Total Cost:</span>
                            <span>{formatCurrency(serviceApartmentCost.totalCost)}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Property Description */}
            <Card className="shadow-soft border-0">
              <CardHeader>
                <CardTitle>About This Property</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  {property.description || 'No description provided for this property.'}
                </p>
                
                {/* Amenities */}
                {property.amenities && property.amenities.length > 0 && (
                  <div className="mt-6">
                    <h4 className="font-medium mb-3">Amenities</h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {property.amenities.map((amenity, index) => (
                        <div key={index} className="flex items-center gap-2 text-sm">
                          <div className="w-2 h-2 bg-primary rounded-full"></div>
                          <span>{amenity}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Sidebar */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Action Buttons Card */}
            <Card className="shadow-soft border-0">
              <CardContent className="p-6 space-y-3">
                <Dialog open={showBookingDialog} onOpenChange={setShowBookingDialog}>
                  <DialogTrigger asChild>
                    <Button className="w-full h-12 text-base">
                      <Calendar className="h-5 w-5 mr-2" />
                      Book Inspection
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Book Property Inspection</DialogTitle>
                    </DialogHeader>
                    <div className="text-center py-6">
                      <Calendar className="h-12 w-12 text-primary mx-auto mb-4" />
                      <p className="text-muted-foreground">Inspection booking system coming soon!</p>
                    </div>
                  </DialogContent>
                </Dialog>

                <Button variant="outline" className="w-full h-12 text-base" onClick={handleStartVirtualTour}>
                  <Play className="h-5 w-5 mr-2" />
                  Start Virtual Tour
                </Button>
                
                <Button variant="outline" className="w-full h-12 text-base" onClick={handleChatWithAgent}>
                  <MessageSquare className="h-5 w-5 mr-2" />
                  Chat with Agent
                </Button>
              </CardContent>
            </Card>

            {/* Agent Information */}
            {agent && (
              <Card className="shadow-soft border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Listed By
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                      {agent.profile_image ? (
                        <img src={agent.profile_image} alt={agent.name} className="w-full h-full rounded-full object-cover" />
                      ) : (
                        <Users className="h-8 w-8 text-primary" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold truncate">{agent.name}</h4>
                        {agent.is_verified && (
                          <Verified className="h-4 w-4 text-blue-500 shrink-0" />
                        )}
                      </div>
                      {agent.rating && (
                        <div className="flex items-center gap-1 mb-2">
                          <Star className="h-4 w-4 text-yellow-500 fill-current" />
                          <span className="text-sm font-medium">{agent.rating.toFixed(1)}</span>
                          <span className="text-xs text-muted-foreground">
                            ({agent.total_reviews || 0} reviews)
                          </span>
                        </div>
                      )}
                      <div className="space-y-2">
                        <Button variant="outline" size="sm" className="w-full">
                          <Phone className="h-4 w-4 mr-2" />
                          Call Agent
                        </Button>
                        <Button variant="outline" size="sm" className="w-full">
                          <MessageSquare className="h-4 w-4 mr-2" />
                          Send Message
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Location & Map */}
            <Card className="shadow-soft border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Location
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">{property.location}</p>
                <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Interactive map coming soon</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Similar Properties */}
            <Card className="shadow-soft border-0">
              <CardHeader>
                <CardTitle>Similar Properties</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Home className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-sm text-muted-foreground">
                    AI-powered recommendations coming soon
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetails;