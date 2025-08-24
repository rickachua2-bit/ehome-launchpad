import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Star, 
  Calendar,
  DollarSign,
  Clock,
  Crown,
  CheckCircle2
} from "lucide-react";
import { useFeaturedListings } from "@/hooks/useFeaturedListings";
import { useToast } from "@/hooks/use-toast";

interface FeaturedListingButtonProps {
  listingId: string;
  listingType: 'property' | 'service' | 'product' | 'vehicle';
  providerId: string;
  providerType: string;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'default' | 'sm' | 'lg';
  className?: string;
}

export function FeaturedListingButton({
  listingId,
  listingType,
  providerId,
  providerType,
  variant = "outline",
  size = "sm",
  className
}: FeaturedListingButtonProps) {
  const [selectedDuration, setSelectedDuration] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [processing, setProcessing] = useState(false);
  const { 
    featuredPricing, 
    isListingFeatured, 
    getFeaturedListingDetails,
    getDaysRemaining,
    createFeaturedListing,
    getPricing 
  } = useFeaturedListings(providerType, providerId);
  const { toast } = useToast();

  const isFeatured = isListingFeatured(listingId, listingType);
  const featuredDetails = getFeaturedListingDetails(listingId, listingType);
  const daysRemaining = featuredDetails ? getDaysRemaining(featuredDetails) : 0;

  const dailyPricing = getPricing(listingType, 'daily');
  const weeklyPricing = getPricing(listingType, 'weekly');
  const monthlyPricing = getPricing(listingType, 'monthly');

  const selectedPricing = getPricing(listingType, selectedDuration);

  const handleFeatureListing = async () => {
    if (!selectedPricing) {
      toast({
        title: "Error",
        description: "Pricing not available for selected duration",
        variant: "destructive"
      });
      return;
    }

    setProcessing(true);
    
    try {
      // Generate a mock payment reference (in production, this would come from payment processor)
      const paymentReference = `FT${Date.now()}${Math.floor(Math.random() * 1000)}`;
      
      const success = await createFeaturedListing(
        listingId,
        listingType,
        selectedDuration,
        paymentReference
      );

      if (success) {
        setIsDialogOpen(false);
      }
    } catch (error) {
      console.error('Error featuring listing:', error);
      toast({
        title: "Error",
        description: "Failed to feature listing",
        variant: "destructive"
      });
    } finally {
      setProcessing(false);
    }
  };

  // If already featured, show status
  if (isFeatured) {
    return (
      <Badge className="bg-accent/10 text-accent border-accent/20 gap-1">
        <Star className="h-3 w-3" />
        Featured ({daysRemaining}d)
      </Badge>
    );
  }

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger asChild>
        <Button variant={variant} size={size} className={className}>
          <Star className="h-4 w-4 mr-2" />
          Feature This
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Star className="h-5 w-5 text-accent" />
            Feature Your {listingType}
          </DialogTitle>
          <DialogDescription>
            Featured listings appear at the top of search results and on the homepage with a special badge
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Duration Selection */}
          <div>
            <label className="text-sm font-medium mb-2 block">Select Duration</label>
            <Select value={selectedDuration} onValueChange={(value: string) => setSelectedDuration(value as 'daily' | 'weekly' | 'monthly')}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {dailyPricing && (
                  <SelectItem value="daily">
                    Daily - ₦{dailyPricing.price.toLocaleString()}
                  </SelectItem>
                )}
                {weeklyPricing && (
                  <SelectItem value="weekly">
                    Weekly - ₦{weeklyPricing.price.toLocaleString()}
                  </SelectItem>
                )}
                {monthlyPricing && (
                  <SelectItem value="monthly">
                    Monthly - ₦{monthlyPricing.price.toLocaleString()}
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Pricing Details */}
          {selectedPricing && (
            <Card>
              <CardContent className="p-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Duration</span>
                    <span className="font-medium capitalize">{selectedDuration}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Price</span>
                    <span className="font-bold text-lg">₦{selectedPricing.price.toLocaleString()}</span>
                  </div>
                  <div className="pt-2 border-t">
                    <div className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="h-4 w-4 text-success mt-0.5" />
                      <span>Top position in search results</span>
                    </div>
                    <div className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="h-4 w-4 text-success mt-0.5" />
                      <span>Featured badge on listing</span>
                    </div>
                    <div className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="h-4 w-4 text-success mt-0.5" />
                      <span>Homepage featured section</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Feature Benefits */}
          <div className="bg-accent/5 rounded-lg p-4 border border-accent/20">
            <h4 className="font-medium text-accent mb-2 flex items-center gap-2">
              <Crown className="h-4 w-4" />
              Why Feature Your Listing?
            </h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• 5x more visibility than regular listings</li>
              <li>• Appears first in relevant searches</li>
              <li>• Highlighted with premium badge</li>
              <li>• Shown on homepage featured section</li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button 
              variant="outline" 
              onClick={() => setIsDialogOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleFeatureListing}
              disabled={processing || !selectedPricing}
              className="flex-1"
            >
              {processing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Processing...
                </>
              ) : (
                <>
                  <DollarSign className="h-4 w-4 mr-2" />
                  Pay ₦{selectedPricing?.price.toLocaleString()}
                </>
              )}
            </Button>
          </div>

          <p className="text-xs text-muted-foreground text-center">
            This is a demo. In production, you would be redirected to payment gateway.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}