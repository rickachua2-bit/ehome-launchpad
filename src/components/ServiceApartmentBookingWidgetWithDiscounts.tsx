import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { CalendarIcon, Users, Bed, MapPin, Tag, Percent } from "lucide-react";
import { format, differenceInDays, addDays } from "date-fns";
import { Property } from "@/hooks/useProperties";
import { usePromotions, AppliedDiscount } from "@/hooks/usePromotions";

interface ServiceApartmentBookingWidgetWithDiscountsProps {
  property: Property;
  onBookingInitiated?: (bookingData: any) => void;
}

export const ServiceApartmentBookingWidgetWithDiscounts: React.FC<ServiceApartmentBookingWidgetWithDiscountsProps> = ({
  property,
  onBookingInitiated
}) => {
  const [checkInDate, setCheckInDate] = useState<Date>();
  const [checkOutDate, setCheckOutDate] = useState<Date>();
  const [pricingResult, setPricingResult] = useState<any>(null);
  const [activePromotions, setActivePromotions] = useState<any[]>([]);

  const { calculateDiscountedPrice, getActivePromotionsByProperty } = usePromotions();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
    }).format(amount);
  };

  const serviceDetails = property.service_apartment_details;
  const baseDailyRate = serviceDetails?.daily_rate || property.price || 0;
  const cautionFee = serviceDetails?.caution_fee || 0;
  const inspectionFee = 0; // This can be added as needed

  const calculatePricing = async () => {
    if (!checkInDate || !checkOutDate) return;

    // Use the new discounted pricing function
    const result = await calculateDiscountedPrice(
      property.id,
      format(checkInDate, 'yyyy-MM-dd'),
      format(checkOutDate, 'yyyy-MM-dd'),
      baseDailyRate,
      property.weekday_rate || undefined,
      property.weekend_rate || undefined,
      cautionFee,
      inspectionFee
    );

    setPricingResult(result);
  };

  const loadActivePromotions = async () => {
    const promotions = await getActivePromotionsByProperty(property.id);
    setActivePromotions(promotions);
  };

  useEffect(() => {
    calculatePricing();
  }, [checkInDate, checkOutDate]);

  useEffect(() => {
    loadActivePromotions();
  }, [property.id]);

  const handleBookingInitiate = () => {
    if (!checkInDate || !checkOutDate || !pricingResult) return;

    const bookingData = {
      property_id: property.id,
      check_in_date: format(checkInDate, 'yyyy-MM-dd'),
      check_out_date: format(checkOutDate, 'yyyy-MM-dd'),
      total_nights: pricingResult.total_nights,
      rent_amount: pricingResult.rent_amount,
      discounted_rent_amount: pricingResult.discounted_rent_amount,
      total_discount_amount: pricingResult.total_discount_amount,
      applicable_promotions: pricingResult.applicable_promotions,
      caution_fee: cautionFee,
      inspection_fee: inspectionFee,
      total_amount: pricingResult.total_amount,
      pricing_breakdown: pricingResult.pricing_breakdown
    };

    onBookingInitiated?.(bookingData);
  };

  if (!serviceDetails) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bed className="h-5 w-5" />
          Service Apartment Booking
        </CardTitle>
        <CardDescription>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            <span>{property.bedrooms} beds • {property.bathrooms} baths</span>
            <MapPin className="h-4 w-4 ml-2" />
            <span>{property.location}</span>
          </div>
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Active Promotions Banner */}
        {activePromotions.length > 0 && (
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              {activePromotions.slice(0, 3).map((promo) => (
                <Badge key={promo.id} variant="secondary" className="bg-green-100 text-green-800 border-green-200">
                  <Tag className="h-3 w-3 mr-1" />
                  {promo.promotion_type === 'percentage' && `${promo.percentage_off}% OFF`}
                  {promo.promotion_type === 'fixed_amount' && `₦${promo.fixed_amount_off} OFF`}
                  {promo.promotion_type === 'length_of_stay' && `Stay ${promo.min_nights_required}, Get ${promo.free_nights_offered} Free`}
                  {promo.promotion_type === 'early_bird' && 'Early Bird Discount'}
                  {promo.promotion_type === 'last_minute' && 'Last Minute Deal'}
                </Badge>
              ))}
              {activePromotions.length > 3 && (
                <Badge variant="outline">
                  +{activePromotions.length - 3} more
                </Badge>
              )}
            </div>
            {activePromotions[0]?.description && (
              <p className="text-xs text-muted-foreground">{activePromotions[0].description}</p>
            )}
          </div>
        )}

        {/* Date Selection */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Check-in Date</label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !checkInDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {checkInDate ? format(checkInDate, "PPP") : "Select date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={checkInDate}
                  onSelect={setCheckInDate}
                  disabled={(date) => date < new Date()}
                  initialFocus
                  className="p-3 pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Check-out Date</label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !checkOutDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {checkOutDate ? format(checkOutDate, "PPP") : "Select date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={checkOutDate}
                  onSelect={setCheckOutDate}
                  disabled={(date) => !checkInDate || date <= checkInDate}
                  initialFocus
                  className="p-3 pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>

        {/* Pricing Breakdown */}
        {pricingResult && (
          <div className="space-y-4">
            <div className="bg-muted/50 p-4 rounded-lg">
              <h3 className="font-semibold mb-3">Pricing Breakdown</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Total Nights</span>
                  <span>{pricingResult.total_nights}</span>
                </div>
                {pricingResult.weekday_nights > 0 && (
                  <div className="flex justify-between">
                    <span>Weekday Nights ({pricingResult.weekday_nights})</span>
                    <span>{formatCurrency(pricingResult.weekday_rate_total)}</span>
                  </div>
                )}
                {pricingResult.weekend_nights > 0 && (
                  <div className="flex justify-between">
                    <span>Weekend Nights ({pricingResult.weekend_nights})</span>
                    <span>{formatCurrency(pricingResult.weekend_rate_total)}</span>
                  </div>
                )}
                {pricingResult.peak_nights > 0 && (
                  <div className="flex justify-between">
                    <span>Peak Season Nights ({pricingResult.peak_nights})</span>
                    <span>{formatCurrency(pricingResult.peak_rate_total)}</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between font-medium">
                  <span>Base Rent Amount</span>
                  <span>{formatCurrency(pricingResult.rent_amount)}</span>
                </div>

                {/* Applied Promotions */}
                {pricingResult.applicable_promotions && pricingResult.applicable_promotions.length > 0 && (
                  <>
                    <div className="space-y-1">
                      {pricingResult.applicable_promotions.map((promo: AppliedDiscount, index: number) => (
                        <div key={index} className="flex justify-between text-green-600">
                          <span className="flex items-center">
                            <Percent className="h-3 w-3 mr-1" />
                            {promo.name}
                          </span>
                          <span>-{formatCurrency(promo.discount_amount)}</span>
                        </div>
                      ))}
                    </div>
                    <Separator />
                    <div className="flex justify-between font-medium text-green-600">
                      <span>Total Discount</span>
                      <span>-{formatCurrency(pricingResult.total_discount_amount)}</span>
                    </div>
                    <div className="flex justify-between font-medium">
                      <span>Discounted Rent</span>
                      <span>{formatCurrency(pricingResult.discounted_rent_amount)}</span>
                    </div>
                  </>
                )}

                <div className="flex justify-between">
                  <span>Caution Fee</span>
                  <span>{formatCurrency(cautionFee)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Inspection Fee</span>
                  <span>{formatCurrency(inspectionFee)}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-bold text-lg">
                  <span>Total Amount</span>
                  <span>{formatCurrency(pricingResult.total_amount)}</span>
                </div>

                {/* Savings Alert */}
                {pricingResult.total_discount_amount > 0 && (
                  <Alert className="border-green-200 bg-green-50 mt-2">
                    <Tag className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-green-800">
                      Congratulations! You're saving <strong>{formatCurrency(pricingResult.total_discount_amount)}</strong> with applied promotions.
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            </div>
          </div>
        )}

        {checkInDate && checkOutDate && (
          <div className="flex gap-2">
            <Button 
              onClick={handleBookingInitiate}
              disabled={!pricingResult}
              className="w-full"
              size="lg"
            >
              Book Now - {pricingResult ? formatCurrency(pricingResult.total_amount) : 'Calculate Price'}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};