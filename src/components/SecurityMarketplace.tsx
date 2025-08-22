import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  Shield, 
  Camera, 
  Lock, 
  ShieldAlert, 
  Radar, 
  Key, 
  Flame, 
  Lightbulb, 
  Phone,
  Star,
  ShoppingCart,
  Search,
  Filter
} from 'lucide-react';
import { useSecurity } from '@/hooks/useSecurity';
import { SecurityProduct } from '@/hooks/useSecurity';

const categoryIcons = {
  Camera,
  Lock,
  ShieldAlert,
  Radar,
  Key,
  Flame,
  Lightbulb,
  Phone,
};

interface SecurityProductCardProps {
  product: SecurityProduct;
  onOrderClick: (product: SecurityProduct) => void;
}

const SecurityProductCard = ({ product, onOrderClick }: SecurityProductCardProps) => {
  const { formatCurrency } = useSecurity();

  return (
    <Card className="overflow-hidden transition-all duration-300 hover:shadow-lg">
      <div className="relative">
        {product.images && product.images.length > 0 ? (
          <img 
            src={product.images[0]} 
            alt={product.name}
            className="w-full h-48 object-cover"
          />
        ) : (
          <div className="w-full h-48 bg-muted flex items-center justify-center">
            <Shield className="w-16 h-16 text-muted-foreground" />
          </div>
        )}
        {product.is_featured && (
          <Badge className="absolute top-2 right-2 bg-primary text-primary-foreground">
            Featured
          </Badge>
        )}
        {product.discount_price && (
          <Badge className="absolute top-2 left-2 bg-destructive text-destructive-foreground">
            Sale
          </Badge>
        )}
      </div>
      
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg line-clamp-2">{product.name}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {product.vendor?.company_name}
            </p>
          </div>
          {product.vendor?.is_verified && (
            <Badge variant="secondary" className="text-xs">
              <Shield className="w-3 h-3 mr-1" />
              Verified
            </Badge>
          )}
        </div>

        {product.rating > 0 && (
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <span className="text-sm font-medium">{product.rating.toFixed(1)}</span>
            <span className="text-sm text-muted-foreground">
              ({product.total_reviews} reviews)
            </span>
          </div>
        )}
      </CardHeader>

      <CardContent className="pt-0">
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground line-clamp-2">
            {product.description}
          </p>

          <div className="flex items-center justify-between">
            <div>
              {product.discount_price ? (
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold text-primary">
                    {formatCurrency(product.discount_price)}
                  </span>
                  <span className="text-sm text-muted-foreground line-through">
                    {formatCurrency(product.price)}
                  </span>
                </div>
              ) : (
                <span className="text-2xl font-bold text-primary">
                  {formatCurrency(product.price)}
                </span>
              )}
            </div>
            <div className="text-right">
              <div className="text-sm text-muted-foreground">
                Stock: {product.stock_quantity}
              </div>
              {product.installation_required && (
                <div className="text-xs text-amber-600">
                  + Installation: {formatCurrency(product.installation_fee)}
                </div>
              )}
            </div>
          </div>

          {product.warranty_period && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Shield className="w-4 h-4" />
              <span>{product.warranty_period} warranty</span>
            </div>
          )}

          <Button 
            className="w-full" 
            onClick={() => onOrderClick(product)}
            disabled={product.stock_quantity === 0}
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            {product.stock_quantity === 0 ? 'Out of Stock' : 'Order Now'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

interface SecurityMarketplaceProps {
  onProductOrder?: (product: SecurityProduct) => void;
}

export const SecurityMarketplace = ({ onProductOrder }: SecurityMarketplaceProps) => {
  const { categories, products, loading, fetchProducts } = useSecurity();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [selectedProduct, setSelectedProduct] = useState<SecurityProduct | null>(null);
  const [showProductDialog, setShowProductDialog] = useState(false);

  useEffect(() => {
    const categoryId = selectedCategory === 'all' ? undefined : selectedCategory;
    fetchProducts(categoryId);
  }, [selectedCategory]);

  const handleCategoryFilter = (categoryId: string) => {
    setSelectedCategory(categoryId);
  };

  const handleProductOrder = (product: SecurityProduct) => {
    if (onProductOrder) {
      onProductOrder(product);
    } else {
      setSelectedProduct(product);
      setShowProductDialog(true);
    }
  };

  const filteredProducts = products
    .filter(product => 
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.vendor?.company_name.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return (a.discount_price || a.price) - (b.discount_price || b.price);
        case 'price-high':
          return (b.discount_price || b.price) - (a.discount_price || a.price);
        case 'rating':
          return b.rating - a.rating;
        case 'newest':
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        default: // featured
          return b.is_featured ? 1 : -1;
      }
    });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Security Products & Services</h2>
          <p className="text-muted-foreground">
            Protect your property with verified security solutions
          </p>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Search security products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-[180px]">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="featured">Featured First</SelectItem>
            <SelectItem value="price-low">Price: Low to High</SelectItem>
            <SelectItem value="price-high">Price: High to Low</SelectItem>
            <SelectItem value="rating">Highest Rated</SelectItem>
            <SelectItem value="newest">Newest First</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Tabs value={selectedCategory} onValueChange={handleCategoryFilter}>
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 lg:grid-cols-5">
          <TabsTrigger value="all">All Products</TabsTrigger>
          {categories.slice(0, 4).map((category) => {
            const IconComponent = categoryIcons[category.icon_name as keyof typeof categoryIcons] || Shield;
            return (
              <TabsTrigger key={category.id} value={category.id} className="flex items-center gap-2">
                <IconComponent className="w-4 h-4" />
                <span className="hidden sm:inline">{category.name}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        <TabsContent value={selectedCategory} className="mt-6">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <div className="w-full h-48 bg-muted animate-pulse" />
                  <CardHeader>
                    <div className="space-y-2">
                      <div className="h-4 bg-muted animate-pulse rounded" />
                      <div className="h-3 bg-muted animate-pulse rounded w-2/3" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="h-3 bg-muted animate-pulse rounded" />
                      <div className="h-3 bg-muted animate-pulse rounded w-3/4" />
                      <div className="h-10 bg-muted animate-pulse rounded" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <SecurityProductCard
                  key={product.id}
                  product={product}
                  onOrderClick={handleProductOrder}
                />
              ))}
            </div>
          )}

          {!loading && filteredProducts.length === 0 && (
            <div className="text-center py-12">
              <Shield className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No products found</h3>
              <p className="text-muted-foreground">
                Try adjusting your search or filter criteria
              </p>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Product Details Dialog */}
      <Dialog open={showProductDialog} onOpenChange={setShowProductDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedProduct?.name}</DialogTitle>
          </DialogHeader>
          {selectedProduct && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedProduct.images && selectedProduct.images.length > 0 ? (
                  <img 
                    src={selectedProduct.images[0]} 
                    alt={selectedProduct.name}
                    className="w-full h-64 object-cover rounded-lg"
                  />
                ) : (
                  <div className="w-full h-64 bg-muted flex items-center justify-center rounded-lg">
                    <Shield className="w-16 h-16 text-muted-foreground" />
                  </div>
                )}
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold">Vendor</h4>
                    <p className="text-muted-foreground">{selectedProduct.vendor?.company_name}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold">Price</h4>
                    <p className="text-2xl font-bold text-primary">
                      ₦{(selectedProduct.discount_price || selectedProduct.price).toLocaleString()}
                    </p>
                  </div>
                  {selectedProduct.installation_required && (
                    <div>
                      <h4 className="font-semibold">Installation</h4>
                      <p className="text-muted-foreground">
                        Required (+₦{selectedProduct.installation_fee.toLocaleString()})
                      </p>
                    </div>
                  )}
                </div>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Description</h4>
                <p className="text-muted-foreground">{selectedProduct.description}</p>
              </div>
              <Button 
                className="w-full"
                disabled={selectedProduct.stock_quantity === 0}
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                {selectedProduct.stock_quantity === 0 ? 'Out of Stock' : 'Order Now'}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};