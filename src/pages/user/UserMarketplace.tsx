import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ShoppingCart, Search, Heart, Star } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const UserMarketplace = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  // Real data will be fetched from hooks
  const products: any[] = [];
  const categories: string[] = [];
  const cartItems: any[] = [];
  const cartTotal = 0;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Marketplace</h1>
          <p className="text-muted-foreground">Shop for home essentials and furniture</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate('/dashboard/user/marketplace/wishlist')}>
            <Heart className="h-4 w-4 mr-2" />
            Wishlist
          </Button>
          <Button onClick={() => navigate('/dashboard/user/marketplace/cart')}>
            <ShoppingCart className="h-4 w-4 mr-2" />
            Cart ({cartItems.length})
          </Button>
        </div>
      </div>

      {/* Search and Categories */}
      <Card>
        <CardContent className="p-4">
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant="outline"
                  size="sm"
                  className="text-xs"
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Order Summary */}
      {cartItems.length > 0 && (
        <Card className="bg-green-50 border-green-200">
          <CardHeader>
            <CardTitle className="text-green-800">Order Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Items in cart:</span>
                <span className="font-medium">{cartItems.length} items</span>
              </div>
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="font-medium">{formatCurrency(cartTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery:</span>
                <span className="font-medium">{formatCurrency(5000)}</span>
              </div>
              <div className="border-t pt-2 flex justify-between font-bold">
                <span>Total:</span>
                <span>{formatCurrency(cartTotal + 5000)}</span>
              </div>
            </div>
            <Button className="w-full mt-4" onClick={() => navigate('/dashboard/user/marketplace/checkout')}>
              Proceed to Checkout
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.length === 0 ? (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            <ShoppingCart className="h-16 w-16 mx-auto mb-4" />
            <p className="text-lg">No products available</p>
            <p className="text-sm">Check back later for new items</p>
          </div>
        ) : (
          products.map((product) => (
            <Card key={product.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="relative">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-48 object-cover"
                />
                <Button
                  size="sm"
                  variant="secondary"
                  className="absolute top-2 right-2"
                >
                  <Heart className="h-4 w-4" />
                </Button>
                <div className="absolute bottom-2 left-2">
                  <span className="bg-primary text-primary-foreground px-2 py-1 rounded text-xs font-medium">
                    {product.category}
                  </span>
                </div>
              </div>
              <CardContent className="p-4">
                <h3 className="font-semibold text-lg mb-2">{product.name}</h3>
                <div className="flex items-center mb-2">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < Math.floor(product.rating)
                            ? 'text-yellow-400 fill-current'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-muted-foreground ml-2">
                    {product.rating} ({product.reviews} reviews)
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-primary">
                    {formatCurrency(product.price)}
                  </span>
                  <Button
                    size="sm"
                    variant={product.inCart ? "secondary" : "default"}
                  >
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    {product.inCart ? "In Cart" : "Add to Cart"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Order History */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <ShoppingCart className="h-12 w-12 mx-auto mb-4" />
            <p>No recent orders</p>
            <p className="text-sm">Your order history will appear here</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default UserMarketplace;