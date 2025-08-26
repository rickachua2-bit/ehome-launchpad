import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, MapPin, Package, Users } from "lucide-react";
import { VendorTierBadge, type VendorTier } from "@/components/VendorTierBadge";
import { cn } from "@/lib/utils";

interface VendorCardProps {
  id: string;
  businessName: string;
  logo?: string;
  bio?: string;
  location?: string;
  rating: number;
  totalReviews: number;
  productsCount: number;
  ordersCompleted: number;
  tier: VendorTier;
  category?: string;
  isVerified?: boolean;
  isFeatured?: boolean;
  onViewStorefront: (vendorId: string) => void;
  onContactVendor?: (vendorId: string) => void;
  className?: string;
}

export const VendorCard = ({
  id,
  businessName,
  logo,
  bio,
  location,
  rating,
  totalReviews,
  productsCount,
  ordersCompleted,
  tier,
  category,
  isVerified,
  isFeatured,
  onViewStorefront,
  onContactVendor,
  className
}: VendorCardProps) => {
  const handleViewStorefront = () => {
    onViewStorefront(id);
  };

  const handleContactVendor = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onContactVendor) {
      onContactVendor(id);
    }
  };

  return (
    <Card 
      className={cn(
        "group hover:shadow-lg transition-all duration-200 cursor-pointer overflow-hidden",
        isFeatured && "ring-2 ring-primary/20",
        className
      )}
      onClick={handleViewStorefront}
    >
      <CardContent className="p-0">
        {/* Header with Logo and Featured Badge */}
        <div className="relative p-4 pb-2">
          {isFeatured && (
            <Badge className="absolute top-2 right-2 bg-primary text-primary-foreground shadow-sm">
              Featured
            </Badge>
          )}
          
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0">
              <img 
                src={logo || '/placeholder.svg'} 
                alt={businessName}
                className="w-12 h-12 rounded-lg object-cover border border-border"
              />
            </div>
            
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground text-base truncate group-hover:text-primary transition-colors">
                {businessName}
              </h3>
              
              {/* Tier Badge and Category */}
              <div className="flex items-center gap-2 mt-1">
                <VendorTierBadge tier={tier} size="sm" />
                {category && (
                  <Badge variant="outline" className="text-xs">
                    {category}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bio */}
        {bio && (
          <div className="px-4 pb-2">
            <p className="text-sm text-muted-foreground line-clamp-2">
              {bio}
            </p>
          </div>
        )}

        {/* Location */}
        {location && (
          <div className="px-4 pb-2">
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3" />
              <span>{location}</span>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="px-4 py-2 border-t border-border/50">
          <div className="grid grid-cols-3 gap-3 text-center">
            {/* Rating */}
            <div className="space-y-1">
              <div className="flex items-center justify-center gap-1">
                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                <span className="text-sm font-medium text-foreground">
                  {rating.toFixed(1)}
                </span>
              </div>
              <div className="text-xs text-muted-foreground">
                {totalReviews} reviews
              </div>
            </div>

            {/* Products */}
            <div className="space-y-1">
              <div className="flex items-center justify-center gap-1">
                <Package className="h-3 w-3 text-primary" />
                <span className="text-sm font-medium text-foreground">
                  {productsCount}
                </span>
              </div>
              <div className="text-xs text-muted-foreground">Products</div>
            </div>

            {/* Orders */}
            <div className="space-y-1">
              <div className="flex items-center justify-center gap-1">
                <Users className="h-3 w-3 text-primary" />
                <span className="text-sm font-medium text-foreground">
                  {ordersCompleted}
                </span>
              </div>
              <div className="text-xs text-muted-foreground">Orders</div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="p-4 pt-2 border-t border-border/50">
          <div className="flex gap-2">
            <Button 
              className="flex-1" 
              size="sm"
              onClick={handleViewStorefront}
            >
              View Storefront
            </Button>
            {onContactVendor && (
              <Button 
                variant="outline" 
                size="sm"
                onClick={handleContactVendor}
              >
                Contact
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};