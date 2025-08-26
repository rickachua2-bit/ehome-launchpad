import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, MapPin, Package, Users, Phone, MessageCircle } from "lucide-react";
import { VendorTierBadge, type VendorTier } from "@/components/VendorTierBadge";
import { cn } from "@/lib/utils";

interface VendorMarketplaceCardProps {
  id: string;
  businessName: string;
  username: string;
  logo?: string;
  bio?: string;
  location?: string;
  rating: number;
  totalReviews: number;
  productsCount: number;
  ordersCompleted: number;
  tier: 'tier_1_basic' | 'tier_2_verified' | 'tier_3_trusted';
  category?: string;
  isVerified?: boolean;
  isFeatured?: boolean;
  onViewStorefront: (username: string) => void;
  onContactVendor?: (vendorId: string) => void;
  className?: string;
}

// Map the database tier values to our component tier types
const mapTierToComponentTier = (tier: 'tier_1_basic' | 'tier_2_verified' | 'tier_3_trusted'): VendorTier => {
  return tier as VendorTier;
};

export const VendorMarketplaceCard = ({
  id,
  businessName,
  username,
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
}: VendorMarketplaceCardProps) => {
  const handleViewStorefront = () => {
    onViewStorefront(username);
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
        isFeatured && "ring-2 ring-primary/30 shadow-md",
        className
      )}
      onClick={handleViewStorefront}
    >
      <CardContent className="p-0">
        {/* Header with Logo and Featured Badge */}
        <div className="relative">
          {isFeatured && (
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5 z-0" />
          )}
          
          <div className="relative p-4 pb-3">
            {isFeatured && (
              <Badge className="absolute top-3 right-3 bg-primary text-primary-foreground shadow-sm z-10">
                Featured Vendor
              </Badge>
            )}
            
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                <img 
                  src={logo || '/placeholder.svg'} 
                  alt={businessName}
                  className="w-14 h-14 rounded-xl object-cover border-2 border-border shadow-sm"
                />
              </div>
              
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-foreground text-lg truncate group-hover:text-primary transition-colors mb-1">
                  {businessName}
                </h3>
                
                {/* Tier Badge and Category */}
                <div className="flex items-center gap-2 mb-2">
                  <VendorTierBadge tier={mapTierToComponentTier(tier)} size="sm" />
                  {category && (
                    <Badge variant="outline" className="text-xs">
                      {category}
                    </Badge>
                  )}
                  {isVerified && (
                    <Badge variant="outline" className="text-xs bg-success/10 text-success border-success/20">
                      Verified
                    </Badge>
                  )}
                </div>
                
                {/* Bio */}
                {bio && (
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                    {bio}
                  </p>
                )}
                
                {/* Location */}
                {location && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3" />
                    <span>{location}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="px-4 py-3 bg-muted/30 border-t border-border/50">
          <div className="grid grid-cols-3 gap-3 text-center">
            {/* Rating */}
            <div className="space-y-1">
              <div className="flex items-center justify-center gap-1">
                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                <span className="text-sm font-semibold text-foreground">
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
                <span className="text-sm font-semibold text-foreground">
                  {productsCount}
                </span>
              </div>
              <div className="text-xs text-muted-foreground">Products</div>
            </div>

            {/* Orders */}
            <div className="space-y-1">
              <div className="flex items-center justify-center gap-1">
                <Users className="h-3 w-3 text-primary" />
                <span className="text-sm font-semibold text-foreground">
                  {ordersCompleted}+
                </span>
              </div>
              <div className="text-xs text-muted-foreground">Orders</div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="p-4 pt-3 border-t border-border/50">
          <div className="flex gap-2">
            <Button 
              className="flex-1" 
              size="sm"
              onClick={handleViewStorefront}
            >
              Visit Store
            </Button>
            {onContactVendor && (
              <div className="flex gap-1">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={handleContactVendor}
                  className="p-2"
                >
                  <Phone className="h-3 w-3" />
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={handleContactVendor}
                  className="p-2"
                >
                  <MessageCircle className="h-3 w-3" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};