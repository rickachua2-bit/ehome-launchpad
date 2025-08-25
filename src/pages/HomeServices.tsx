import { useState, useEffect } from 'react';
import { Search, Filter, Grid, List, ShoppingCart } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { ProductCard } from '@/components/ProductCard';
import { ServiceCard } from '@/components/ServiceCard';
import { CartSidebar } from '@/components/CartSidebar';
import { CheckoutFlow } from '@/components/CheckoutFlow';
import { ServiceBookingForm } from '@/components/ServiceBookingForm';
import { useHomeServices, Service } from '@/hooks/useHomeServices';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const HomeServices = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProductCategory, setSelectedProductCategory] = useState<string>('');
  const [selectedServiceCategory, setSelectedServiceCategory] = useState<string>('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeTab, setActiveTab] = useState('products');
  const [showCheckout, setShowCheckout] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  const {
    products,
    services,
    productCategories,
    serviceCategories,
    loading,
    fetchProducts,
    fetchServices,
    getCartItemCount
  } = useHomeServices();

  const cartItemCount = getCartItemCount();

  // Fetch data when filters change
  useEffect(() => {
    if (activeTab === 'products') {
      fetchProducts(selectedProductCategory || undefined, searchTerm || undefined);
    } else {
      fetchServices(selectedServiceCategory || undefined);
    }
  }, [activeTab, selectedProductCategory, selectedServiceCategory, searchTerm]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTab === 'products') {
      fetchProducts(selectedProductCategory || undefined, searchTerm || undefined);
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedProductCategory('');
    setSelectedServiceCategory('');
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Home Services & Furnishing</h1>
              <p className="text-muted-foreground mt-2">
                Discover quality furniture, appliances, and professional home services
              </p>
            </div>
            <CartSidebar onCheckout={() => setShowCheckout(true)} />
          </div>

          {/* Search and Filters */}
          <div className="space-y-4">
            <form onSubmit={handleSearch} className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search products and services..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-3 text-lg"
              />
            </form>

            <div className="flex flex-wrap items-center gap-4">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
                <TabsList className="grid w-full max-w-md grid-cols-2">
                  <TabsTrigger value="products">Products</TabsTrigger>
                  <TabsTrigger value="services">Services</TabsTrigger>
                </TabsList>
              </Tabs>

              <div className="flex items-center gap-2">
                <Button
                  variant={viewMode === 'grid' ? 'secondary' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                >
                  <Grid className="w-4 h-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'secondary' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          {/* Products Tab */}
          <TabsContent value="products" className="space-y-6">
            {/* Product Filters */}
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Filter by:</span>
                  </div>

                  <Select value={selectedProductCategory} onValueChange={setSelectedProductCategory}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {productCategories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {(selectedProductCategory || searchTerm) && (
                    <Button variant="outline" size="sm" onClick={clearFilters}>
                      Clear Filters
                    </Button>
                  )}

                  <div className="ml-auto">
                    <Badge variant="secondary">
                      {products.length} products found
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Product Categories Grid */}
            {!selectedProductCategory && !searchTerm && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold mb-4">Shop by Category</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
                  {productCategories.map((category) => (
                    <Card
                      key={category.id}
                      className="cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => setSelectedProductCategory(category.id)}
                    >
                      <CardContent className="p-4 text-center">
                        <div className="w-12 h-12 mx-auto mb-2 bg-primary/10 rounded-full flex items-center justify-center">
                          <div className="text-2xl">🏠</div>
                        </div>
                        <h3 className="font-medium text-sm">{category.name}</h3>
                        {category.description && (
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                            {category.description}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Products Grid */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {Array.from({ length: 8 }).map((_, index) => (
                  <Card key={index} className="animate-pulse">
                    <div className="aspect-square bg-gray-200"></div>
                    <CardContent className="p-4 space-y-2">
                      <div className="h-4 bg-gray-200 rounded"></div>
                      <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                      <div className="h-6 bg-gray-200 rounded w-1/2"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : products.length > 0 ? (
              <div className={`grid gap-6 ${
                viewMode === 'grid' 
                  ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
                  : 'grid-cols-1'
              }`}>
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onViewDetails={(product) => {
                      // Navigate to product detail page
                      console.log('View product details:', product);
                    }}
                  />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <div className="text-6xl mb-4">📦</div>
                  <h3 className="text-xl font-semibold mb-2">No products found</h3>
                  <p className="text-muted-foreground mb-4">
                    Try adjusting your search criteria or browse different categories
                  </p>
                  <Button onClick={clearFilters}>Clear Filters</Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Services Tab */}
          <TabsContent value="services" className="space-y-6">
            {/* Service Filters */}
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Filter by:</span>
                  </div>

                  <Select value={selectedServiceCategory} onValueChange={setSelectedServiceCategory}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Select service type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Services</SelectItem>
                      {serviceCategories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {selectedServiceCategory && (
                    <Button variant="outline" size="sm" onClick={clearFilters}>
                      Clear Filters
                    </Button>
                  )}

                  <div className="ml-auto">
                    <Badge variant="secondary">
                      {services.length} services available
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Service Categories Grid */}
            {!selectedServiceCategory && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold mb-4">Service Categories</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {serviceCategories.map((category) => (
                    <Card
                      key={category.id}
                      className="cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => setSelectedServiceCategory(category.id)}
                    >
                      <CardContent className="p-6">
                        <div className="w-16 h-16 mx-auto mb-4 bg-primary/10 rounded-full flex items-center justify-center">
                          <div className="text-3xl">🔧</div>
                        </div>
                        <h3 className="font-semibold text-center mb-2">{category.name}</h3>
                        {category.description && (
                          <p className="text-sm text-muted-foreground text-center mb-3">
                            {category.description}
                          </p>
                        )}
                        {category.hourly_rate_range && (
                          <div className="text-center">
                            <Badge variant="outline" className="text-xs">
                              {category.hourly_rate_range}
                            </Badge>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Services Grid */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, index) => (
                  <Card key={index} className="animate-pulse">
                    <div className="aspect-video bg-gray-200"></div>
                    <CardContent className="p-4 space-y-2">
                      <div className="h-4 bg-gray-200 rounded"></div>
                      <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                      <div className="h-6 bg-gray-200 rounded w-1/2"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : services.length > 0 ? (
              <div className={`grid gap-6 ${
                viewMode === 'grid' 
                  ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' 
                  : 'grid-cols-1'
              }`}>
                {services.map((service) => (
                  <ServiceCard
                    key={service.id}
                    service={service}
                    onBookService={(service) => {
                      setSelectedService(service);
                    }}
                    onViewProfile={(service) => {
                      // Navigate to provider profile
                      console.log('View provider profile:', service);
                    }}
                  />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <div className="text-6xl mb-4">🔧</div>
                  <h3 className="text-xl font-semibold mb-2">No services found</h3>
                  <p className="text-muted-foreground mb-4">
                    Try browsing different service categories
                  </p>
                  <Button onClick={clearFilters}>View All Services</Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Checkout Flow Modal */}
      {showCheckout && (
        <CheckoutFlow
          onClose={() => setShowCheckout(false)}
          onSuccess={() => {
            console.log('Order placed successfully');
          }}
        />
      )}

      {/* Service Booking Modal */}
      {selectedService && (
        <ServiceBookingForm
          service={selectedService}
          onClose={() => setSelectedService(null)}
          onSuccess={() => {
            console.log('Service booked successfully');
          }}
        />
      )}
      
      <Footer />
    </div>
  );
};