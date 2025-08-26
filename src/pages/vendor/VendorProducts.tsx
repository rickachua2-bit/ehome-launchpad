import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Filter, 
  Upload,
  AlertTriangle,
  Package,
  Star,
  Eye,
  EyeOff,
  Grid3X3,
  List,
  SortAsc,
  MoreVertical,
  TrendingUp,
  Zap,
  Crown,
  RefreshCw,
  BarChart3
} from 'lucide-react';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock_quantity: number;
  is_available: boolean;
  is_featured: boolean;
  images: string[];
  brand: string;
  total_sold: number;
  rating: number;
  total_reviews: number;
  created_at: string;
}

interface ProductCategory {
  id: string;
  name: string;
}

export default function VendorProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [vendorTier, setVendorTier] = useState<string>('tier_1_basic');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'newest' | 'price' | 'stock' | 'sold'>('newest');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock_quantity: '',
    brand: '',
    category_id: '',
    images: [] as string[]
  });

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    fetchVendorInfo();
  }, []);

  const fetchVendorInfo = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: vendor } = await supabase
        .from('vendors')
        .select('tier')
        .eq('user_id', user.id)
        .single();

      if (vendor) {
        setVendorTier(vendor.tier);
      }
    } catch (error) {
      console.error('Error fetching vendor info:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: vendor } = await supabase
        .from('vendors')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (!vendor) return;

      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('vendor_id', vendor.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProducts(data || []);
    } catch (error: any) {
      toast({
        title: "Error fetching products",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('product_categories')
        .select('id, name')
        .order('name');

      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const getTierLimits = (tier: string) => {
    switch (tier) {
      case 'tier_1_basic': return 20;
      case 'tier_2_verified': return 50;
      case 'tier_3_trusted': return Infinity;
      default: return 20;
    }
  };

  const canAddProduct = () => {
    const limit = getTierLimits(vendorTier);
    return products.length < limit;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!canAddProduct() && !editingProduct) {
      toast({
        title: "Product limit reached",
        description: "Upgrade your tier to add more products.",
        variant: "destructive"
      });
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: vendor } = await supabase
        .from('vendors')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (!vendor) return;

      const productData = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        stock_quantity: parseInt(formData.stock_quantity),
        brand: formData.brand,
        category_id: formData.category_id,
        images: formData.images,
        vendor_id: vendor.id,
        is_available: true,
        is_featured: false
      };

      let error;
      if (editingProduct) {
        const { error: updateError } = await supabase
          .from('products')
          .update(productData)
          .eq('id', editingProduct.id);
        error = updateError;
      } else {
        const { error: insertError } = await supabase
          .from('products')
          .insert([productData]);
        error = insertError;
      }

      if (error) throw error;

      toast({
        title: editingProduct ? "Product updated" : "Product added",
        description: `${formData.name} has been ${editingProduct ? 'updated' : 'added'} successfully.`
      });

      setShowAddProduct(false);
      setEditingProduct(null);
      setFormData({
        name: '',
        description: '',
        price: '',
        stock_quantity: '',
        brand: '',
        category_id: '',
        images: []
      });
      fetchProducts();

    } catch (error: any) {
      toast({
        title: "Error saving product",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      stock_quantity: product.stock_quantity.toString(),
      brand: product.brand || '',
      category_id: '', // You might need to fetch this from a join
      images: product.images || []
    });
    setShowAddProduct(true);
  };

  const toggleAvailability = async (product: Product) => {
    try {
      const { error } = await supabase
        .from('products')
        .update({ is_available: !product.is_available })
        .eq('id', product.id);

      if (error) throw error;

      toast({
        title: "Product updated",
        description: `${product.name} is now ${!product.is_available ? 'available' : 'unavailable'}.`
      });

      fetchProducts();
    } catch (error: any) {
      toast({
        title: "Error updating product",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const deleteProduct = async (product: Product) => {
    if (!confirm(`Are you sure you want to delete ${product.name}?`)) return;

    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', product.id);

      if (error) throw error;

      toast({
        title: "Product deleted",
        description: `${product.name} has been deleted successfully.`
      });

      fetchProducts();
    } catch (error: any) {
      toast({
        title: "Error deleting product",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchProducts();
    setIsRefreshing(false);
    toast({
      title: "Products refreshed",
      description: "Your product list has been updated.",
      variant: "default"
    });
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.brand?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || !selectedCategory || product.brand === selectedCategory;
    return matchesSearch && matchesCategory;
  }).sort((a, b) => {
    switch (sortBy) {
      case 'price':
        return a.price - b.price;
      case 'stock':
        return b.stock_quantity - a.stock_quantity;
      case 'sold':
        return (b.total_sold || 0) - (a.total_sold || 0);
      case 'newest':
      default:
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    }
  });

  const tierLimit = getTierLimits(vendorTier);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
        <div className="p-4 md:p-6 space-y-8 animate-fade-in">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-gradient-to-r from-primary to-primary-dark rounded-xl animate-pulse" />
            <div className="space-y-2">
              <div className="h-8 bg-muted rounded-lg w-48 animate-pulse" />
              <div className="h-4 bg-muted rounded w-32 animate-pulse" />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <Card key={i} className="overflow-hidden border-0 shadow-medium animate-pulse">
                <div className="aspect-square bg-muted" />
                <CardContent className="p-4 space-y-3">
                  <div className="h-6 bg-muted rounded w-3/4" />
                  <div className="h-4 bg-muted rounded w-full" />
                  <div className="h-4 bg-muted rounded w-2/3" />
                  <div className="flex gap-2 mt-4">
                    <div className="h-8 bg-muted rounded flex-1" />
                    <div className="h-8 w-8 bg-muted rounded" />
                    <div className="h-8 w-8 bg-muted rounded" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="p-4 md:p-6 space-y-8 animate-fade-in">
        {/* Header */}
        <div className="space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-r from-primary to-primary-dark rounded-xl flex items-center justify-center shadow-primary">
                  <Package className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-foreground">Products</h1>
                  <p className="text-muted-foreground">
                    Manage your product catalog and inventory
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <Badge className="bg-gradient-to-r from-primary/10 to-primary/5 text-primary border-primary/20 px-3 py-1">
                  <Package className="w-3 h-3 mr-1" />
                  {products.length}/{tierLimit === Infinity ? '∞' : tierLimit} products
                </Badge>
                <Badge variant="outline" className="px-3 py-1">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  {products.filter(p => p.is_available).length} active
                </Badge>
                {vendorTier === 'tier_1_basic' && (
                  <Badge className="bg-gradient-to-r from-accent/10 to-accent/5 text-accent border-accent/20 px-3 py-1">
                    <Crown className="w-3 h-3 mr-1" />
                    Upgrade for more
                  </Badge>
                )}
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <Button variant="outline" className="shadow-soft border-0 bg-card">
                <Upload className="w-4 h-4 mr-2" />
                Bulk Upload
              </Button>
              <Button
                variant="outline"
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="shadow-soft border-0 bg-card"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Dialog open={showAddProduct} onOpenChange={setShowAddProduct}>
                <DialogTrigger asChild>
                  <Button 
                    disabled={!canAddProduct()}
                    className={`shadow-primary ${!canAddProduct() ? 'opacity-60 cursor-not-allowed' : 'bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary'}`}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Product
                  </Button>
                </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3 text-xl">
                  <div className="p-2 rounded-lg bg-gradient-to-r from-primary to-primary-dark">
                    <Package className="w-5 h-5 text-white" />
                  </div>
                  {editingProduct ? 'Edit Product' : 'Add New Product'}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Product Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="brand">Brand</Label>
                    <Input
                      id="brand"
                      value={formData.brand}
                      onChange={(e) => setFormData({...formData, brand: e.target.value})}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    required
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="price">Price (₦)</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => setFormData({...formData, price: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="stock">Stock Quantity</Label>
                    <Input
                      id="stock"
                      type="number"
                      value={formData.stock_quantity}
                      onChange={(e) => setFormData({...formData, stock_quantity: e.target.value})}
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select value={formData.category_id} onValueChange={(value) => setFormData({...formData, category_id: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.filter(category => {
                        console.log('Category:', category);
                        return category.id && category.id.trim() !== '';
                      }).map(category => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-end space-x-3 pt-6 border-t border-border">
                  <Button type="button" variant="outline" onClick={() => {
                    setShowAddProduct(false);
                    setEditingProduct(null);
                    setFormData({
                      name: '',
                      description: '',
                      price: '',
                      stock_quantity: '',
                      brand: '',
                      category_id: '',
                      images: []
                    });
                  }} className="shadow-soft">
                    Cancel
                  </Button>
                  <Button 
                    type="submit"
                    className="bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary shadow-primary"
                  >
                    {editingProduct ? (
                      <>
                        <Edit className="w-4 h-4 mr-2" />
                        Update Product
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Product
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

        {/* Filters & Controls */}
        <Card className="shadow-large border-0 bg-gradient-to-r from-card via-card to-muted/10">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search products, brands, descriptions..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 border-0 shadow-soft bg-background"
                  />
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-3">
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-full sm:w-48 border-0 shadow-soft bg-background">
                    <Filter className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="All Brands" />
                  </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Brands</SelectItem>
                      {[...new Set(products.map(p => p.brand).filter(Boolean))].filter(brand => {
                        console.log('Brand:', brand);
                        return brand && brand.trim() !== '';
                      }).map(brand => (
                        <SelectItem key={brand} value={brand!}>{brand}</SelectItem>
                      ))}
                    </SelectContent>
                </Select>
                
                <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                  <SelectTrigger className="w-full sm:w-48 border-0 shadow-soft bg-background">
                    <SortAsc className="w-4 h-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest First</SelectItem>
                    <SelectItem value="price">Price: Low to High</SelectItem>
                    <SelectItem value="stock">Stock: High to Low</SelectItem>
                    <SelectItem value="sold">Most Sold</SelectItem>
                  </SelectContent>
                </Select>
                
                <div className="flex border border-border/50 rounded-lg p-1 bg-background shadow-soft">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setViewMode('grid')}
                    className={`p-2 ${viewMode === 'grid' ? 'bg-primary text-white' : 'text-muted-foreground'}`}
                  >
                    <Grid3X3 className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setViewMode('list')}
                    className={`p-2 ${viewMode === 'list' ? 'bg-primary text-white' : 'text-muted-foreground'}`}
                  >
                    <List className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        </div>

        {/* Products Display */}
        {filteredProducts.length > 0 ? (
          <div className={`gap-6 ${viewMode === 'grid' 
            ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3' 
            : 'flex flex-col space-y-4'
          }`}>
            {filteredProducts.map((product, index) => (
              <Card 
                key={product.id} 
                className={`group border-0 shadow-medium hover:shadow-large transition-all duration-300 hover:-translate-y-1 bg-gradient-to-br from-card to-muted/20 overflow-hidden animate-scale-in ${
                  viewMode === 'list' ? 'flex flex-row' : ''
                }`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className={`relative bg-gradient-to-br from-muted/20 to-muted/40 ${
                  viewMode === 'grid' ? 'aspect-square' : 'w-32 h-32'
                } overflow-hidden`}>
                  <img 
                    src={product.images?.[0] || '/placeholder.svg'} 
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                  
                  {/* Status Badges */}
                  <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                    {product.is_featured && (
                      <Badge className="bg-gradient-to-r from-accent to-accent/80 text-white shadow-soft">
                        <Zap className="w-3 h-3 mr-1" />
                        Featured
                      </Badge>
                    )}
                    {!product.is_available && (
                      <Badge variant="secondary" className="bg-muted text-muted-foreground shadow-soft">
                        Unavailable
                      </Badge>
                    )}
                    {product.stock_quantity <= 5 && product.stock_quantity > 0 && (
                      <Badge className="bg-gradient-to-r from-accent/90 to-accent text-white shadow-soft">
                        <AlertTriangle className="w-3 h-3 mr-1" />
                        Low Stock
                      </Badge>
                    )}
                    {product.stock_quantity === 0 && (
                      <Badge variant="destructive" className="shadow-soft">
                        Out of Stock
                      </Badge>
                    )}
                  </div>
                </div>
                
                <CardContent className={`${viewMode === 'grid' ? 'p-6' : 'p-4 flex-1'}`}>
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                      {product.name}
                    </h3>
                    <div className="flex items-center ml-2 bg-gradient-to-r from-accent/10 to-accent/5 px-2 py-1 rounded-full">
                      <Star className="w-4 h-4 text-accent fill-current" />
                      <span className="text-sm text-accent ml-1 font-medium">
                        {product.rating?.toFixed(1) || '0.0'}
                      </span>
                    </div>
                  </div>
                  
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                    {product.description}
                  </p>
                  
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-xl font-bold bg-gradient-to-r from-primary to-primary-dark bg-clip-text text-transparent">
                      ₦{product.price.toLocaleString()}
                    </div>
                    <div className="text-sm text-muted-foreground bg-muted/50 px-2 py-1 rounded-full">
                      Stock: {product.stock_quantity}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm text-muted-foreground mb-6">
                    <div className="flex items-center gap-1">
                      <BarChart3 className="w-3 h-3" />
                      <span>{product.total_sold || 0} sold</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="w-3 h-3" />
                      <span>{product.total_reviews || 0} reviews</span>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleAvailability(product)}
                      className={`flex-1 shadow-soft border-0 transition-all duration-200 ${
                        product.is_available 
                          ? 'bg-success/10 text-success hover:bg-success/20' 
                          : 'bg-muted text-muted-foreground hover:bg-muted/80'
                      }`}
                    >
                      {product.is_available ? (
                        <>
                          <Eye className="w-4 h-4 mr-2" />
                          Active
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-4 h-4 mr-2" />
                          Hidden
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(product)}
                      className="shadow-soft border-0 bg-primary/10 text-primary hover:bg-primary/20"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deleteProduct(product)}
                      className="shadow-soft border-0 bg-destructive/10 text-destructive hover:bg-destructive/20"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="shadow-large border-0 bg-gradient-to-br from-card to-muted/20">
            <CardContent className="text-center py-16">
              <div className="w-20 h-20 bg-gradient-to-r from-primary/10 to-primary/5 rounded-xl flex items-center justify-center mx-auto mb-6">
                <Package className="w-10 h-10 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">
                {searchTerm || selectedCategory ? 'No products found' : 'No products yet'}
              </h3>
              <p className="text-muted-foreground mb-8 max-w-md mx-auto">
                {searchTerm || selectedCategory 
                  ? 'Try adjusting your search terms or clearing the filters to see more results'
                  : 'Start building your catalog by adding your first product to the eHomes marketplace'
                }
              </p>
              {!searchTerm && !selectedCategory && canAddProduct() && (
                <Button 
                  onClick={() => setShowAddProduct(true)}
                  className="bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary shadow-primary"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Add Your First Product
                </Button>
              )}
              {(searchTerm || selectedCategory) && (
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('');
                  }}
                  className="shadow-soft border-0 bg-background"
                >
                  Clear Filters
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}