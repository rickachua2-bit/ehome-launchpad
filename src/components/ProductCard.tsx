import { useState } from 'react';
import { Heart, ShoppingCart, Star, Eye } from 'lucide-react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useHomeServices, Product } from '@/hooks/useHomeServices';
import { useFavorites } from '@/hooks/useFavorites';

interface ProductCardProps {
  product: Product;
  onViewDetails?: (product: Product) => void;
}

export const ProductCard = ({ product, onViewDetails }: ProductCardProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const { addToCart, formatCurrency } = useHomeServices();
  const { addToFavorites, removeFromFavorites, isFavorite } = useFavorites();

  const handleAddToCart = async () => {
    setIsLoading(true);
    await addToCart(product.id, 1);
    setIsLoading(false);
  };

  const handleToggleFavorite = () => {
    if (isFavorite(product.id)) {
      removeFromFavorites(product.id);
    } else {
      addToFavorites(product.id);
    }
  };

  const displayPrice = product.discount_price || product.price;
  const hasDiscount = product.discount_price && product.discount_price < product.price;

  return (
    <Card className="group overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <div className="relative">
        {/* Product Image */}
        <div className="aspect-square overflow-hidden bg-muted">
          {product.images && product.images.length > 0 ? (
            <img
              src={product.images[0]}
              alt={`${product.name} by ${product.vendor?.business_name ?? 'vendor'} in ${product.category?.name ?? 'Home & Living'}`}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-muted">
              <div className="text-4xl">🏠</div>
            </div>
          )}
        </div>

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {hasDiscount && (
            <Badge variant="destructive" className="text-xs px-2 py-1">
              {Math.round(((product.price - product.discount_price!) / product.price) * 100)}% OFF
            </Badge>
          )}
          {product.is_featured && (
            <Badge className="text-xs px-2 py-1 bg-primary">
              Featured
            </Badge>
          )}
          {product.stock_quantity < 5 && product.stock_quantity > 0 && (
            <Badge variant="outline" className="text-xs px-2 py-1">
              Only {product.stock_quantity} left
            </Badge>
          )}
        </div>

        {/* Quick Actions */}
        <div className="absolute top-2 right-2 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <Button
            size="sm"
            variant="outline"
            className="w-8 h-8 p-0 bg-white/80 backdrop-blur-sm"
            onClick={handleToggleFavorite}
          >
            <Heart 
              className={`w-4 h-4 ${isFavorite(product.id) ? 'fill-red-500 text-red-500' : 'text-gray-600'}`} 
            />
          </Button>
          {onViewDetails && (
            <Button
              size="sm"
              variant="outline"
              className="w-8 h-8 p-0 bg-white/80 backdrop-blur-sm"
              onClick={() => onViewDetails(product)}
            >
              <Eye className="w-4 h-4 text-gray-600" />
            </Button>
          )}
        </div>

        {/* Out of Stock Overlay */}
        {product.stock_quantity === 0 && (
          <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
            <Badge variant="secondary" className="text-sm px-4 py-2">
              Out of Stock
            </Badge>
          </div>
        )}
      </div>

      <CardContent className="p-4">
        {/* Vendor */}
        {product.vendor && (
          <div className="flex items-center gap-1 mb-2">
            <span className="text-xs text-muted-foreground">by</span>
            <span className="text-xs font-medium text-primary">
              {product.vendor.business_name}
            </span>
            {product.vendor.rating > 0 && (
              <div className="flex items-center gap-1">
                <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                <span className="text-xs text-muted-foreground">
                  {product.vendor.rating}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Product Name */}
        <h3 className="font-semibold text-sm mb-2 line-clamp-2 group-hover:text-primary transition-colors">
          {product.name}
        </h3>

        {/* Category */}
        {product.category && (
          <Badge variant="outline" className="text-xs mb-3">
            {product.category.name}
          </Badge>
        )}

        {/* Rating & Reviews */}
        {product.rating > 0 && (
          <div className="flex items-center gap-2 mb-3">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span className="text-sm font-medium">{product.rating}</span>
            </div>
            <span className="text-xs text-muted-foreground">
              ({product.total_reviews} reviews)
            </span>
          </div>
        )}

        {/* Price */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-lg font-bold text-primary">
            {formatCurrency(displayPrice)}
          </span>
          {hasDiscount && (
            <span className="text-sm text-muted-foreground line-through">
              {formatCurrency(product.price)}
            </span>
          )}
        </div>

        {/* Product Details */}
        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
          {product.color_options && product.color_options.length > 0 && (
            <span>{product.color_options.length} colors</span>
          )}
          {product.material && (
            <span>• {product.material}</span>
          )}
          {product.brand && (
            <span>• {product.brand}</span>
          )}
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <Button
          onClick={handleAddToCart}
          disabled={isLoading || product.stock_quantity === 0}
          className="w-full"
          size="sm"
        >
          {isLoading ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
              Adding...
            </>
          ) : (
            <>
              <ShoppingCart className="w-4 h-4 mr-2" />
              Add to Cart
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
};