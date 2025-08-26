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
      category_id: '',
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
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-800">
        <div className="p-4 md:p-6 space-y-8 animate-fade-in">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-2xl animate-pulse" />
            <div className="space-y-2">
              <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded-lg w-48 animate-pulse" />
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-32 animate-pulse" />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <Card key={i} className="overflow-hidden border-0 shadow-xl animate-pulse">
                <div className="aspect-square bg-slate-200 dark:bg-slate-700" />
                <CardContent className="p-4 space-y-3">
                  <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
                  <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full" />
                  <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-2/3" />
                  <div className="flex gap-2 mt-4">
                    <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded flex-1" />
                    <div className="h-8 w-8 bg-slate-200 dark:bg-slate-700 rounded" />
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-800">
      {/* Floating Header */}
      <div className="sticky top-0 z-40 backdrop-blur-xl bg-white/80 dark:bg-slate-900/80 border-b border-slate-200/50 dark:border-slate-700/50">
        <div className="p-4 md:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 rounded-2xl flex items-center justify-center shadow-lg shadow-green-500/25 animate-pulse">
                    <Package className="w-7 h-7 text-white" />
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center shadow-sm">
                    <BarChart3 className="w-3 h-3 text-white" />
                  </div>
                </div>
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                    Products
                  </h1>
                  <p className="text-slate-600 dark:text-slate-400 font-medium">
                    Your digital product catalog
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 flex-wrap">
                <div className="relative overflow-hidden rounded-full bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/50 dark:to-teal-950/50 px-4 py-2 backdrop-blur-sm">
                  <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 animate-pulse"></div>
                  <div className="relative flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
                    <Package className="w-4 h-4" />
                    <span className="font-semibold">{products.length}</span>
                    <span className="text-slate-500 dark:text-slate-400">/</span>
                    <span className="text-slate-600 dark:text-slate-300">{tierLimit === Infinity ? '∞' : tierLimit}</span>
                  </div>
                </div>
                
                <div className="relative overflow-hidden rounded-full bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/50 dark:to-indigo-950/50 px-4 py-2 backdrop-blur-sm">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 animate-pulse"></div>
                  <div className="relative flex items-center gap-2 text-blue-700 dark:text-blue-300">
                    <Zap className="w-4 h-4" />
                    <span className="font-semibold">{products.filter(p => p.is_available).length}</span>
                    <span className="text-slate-500 dark:text-slate-400 text-sm">active</span>
                  </div>
                </div>
                
                {vendorTier === 'tier_1_basic' && (
                  <div className="relative overflow-hidden rounded-full bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/50 dark:to-orange-950/50 px-4 py-2 backdrop-blur-sm hover:scale-105 transition-transform cursor-pointer">
                    <div className="absolute inset-0 bg-gradient-to-r from-amber-500/10 to-orange-500/10 animate-pulse"></div>
                    <div className="relative flex items-center gap-2 text-amber-700 dark:text-amber-300">
                      <Crown className="w-4 h-4" />
                      <span className="font-medium text-sm">Upgrade</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                variant="outline" 
                className="group relative overflow-hidden bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm border-slate-200/50 dark:border-slate-700/50 hover:bg-white dark:hover:bg-slate-800 shadow-sm hover:shadow-md transition-all duration-300"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-slate-500/10 to-slate-600/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <Upload className="w-4 h-4 mr-2 relative z-10" />
                <span className="relative z-10">Bulk Upload</span>
              </Button>
              
              <Button
                variant="outline"
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="group relative overflow-hidden bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm border-slate-200/50 dark:border-slate-700/50 hover:bg-white dark:hover:bg-slate-800 shadow-sm hover:shadow-md transition-all duration-300"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <RefreshCw className={`w-4 h-4 mr-2 relative z-10 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span className="relative z-10">Refresh</span>
              </Button>
              
              <Dialog open={showAddProduct} onOpenChange={setShowAddProduct}>
                <DialogTrigger asChild>
                  <Button 
                    disabled={!canAddProduct()}
                    className={`group relative overflow-hidden font-semibold shadow-lg hover:shadow-xl transition-all duration-300 ${
                      !canAddProduct() 
                        ? 'opacity-60 cursor-not-allowed bg-slate-400' 
                        : 'bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 hover:from-emerald-600 hover:via-green-600 hover:to-teal-600 shadow-green-500/25 hover:shadow-green-500/40 hover:scale-105'
                    }`}
                  >
                    {!canAddProduct() ? null : (
                      <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    )}
                    <Plus className="w-4 h-4 mr-2 relative z-10" />
                    <span className="relative z-10">Add Product</span>
                  </Button>
                </DialogTrigger>

                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-3 text-xl">
                      <div className="p-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500">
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
                          {categories.filter(category => category.id && category.id.trim() !== '').map(category => (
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
                        className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 shadow-lg"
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
        </div>
      </div>

      {/* Modern Search & Filter Bar */}
      <div className="px-4 md:px-6 pb-6">
        <div className="relative overflow-hidden rounded-2xl bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl border border-slate-200/50 dark:border-slate-700/50 shadow-xl shadow-slate-900/5 dark:shadow-slate-900/20">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 via-blue-500/5 to-purple-500/5"></div>
          <div className="relative p-6">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1">
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 to-blue-500/20 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity blur-xl"></div>
                  <div className="relative bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm rounded-xl border border-slate-200/50 dark:border-slate-700/50 shadow-sm group-hover:shadow-md transition-all duration-300">
                    <Search className="w-5 h-5 absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 group-hover:text-emerald-500 transition-colors" />
                    <Input
                      placeholder="Search products, brands, descriptions..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-12 pr-4 py-3 border-0 bg-transparent placeholder:text-slate-400 text-slate-700 dark:text-slate-300 focus:ring-0 focus:outline-none text-sm font-medium"
                    />
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity blur-xl"></div>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger className="relative w-full sm:w-48 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border border-slate-200/50 dark:border-slate-700/50 rounded-xl shadow-sm group-hover:shadow-md transition-all duration-300">
                      <Filter className="w-4 h-4 mr-2 text-slate-500 group-hover:text-blue-500 transition-colors" />
                      <SelectValue placeholder="All Brands" />
                    </SelectTrigger>
                    <SelectContent className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/50 dark:border-slate-700/50 rounded-xl shadow-xl">
                      <SelectItem value="all">All Brands</SelectItem>
                      {[...new Set(products.map(p => p.brand).filter(Boolean))].filter(brand => {
                        return brand && brand.trim() !== '';
                      }).map(brand => (
                        <SelectItem key={brand} value={brand!} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">{brand}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity blur-xl"></div>
                  <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                    <SelectTrigger className="relative w-full sm:w-48 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border border-slate-200/50 dark:border-slate-700/50 rounded-xl shadow-sm group-hover:shadow-md transition-all duration-300">
                      <SortAsc className="w-4 h-4 mr-2 text-slate-500 group-hover:text-purple-500 transition-colors" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/50 dark:border-slate-700/50 rounded-xl shadow-xl">
                      <SelectItem value="newest" className="hover:bg-slate-50 dark:hover:bg-slate-800/50">Newest First</SelectItem>
                      <SelectItem value="price" className="hover:bg-slate-50 dark:hover:bg-slate-800/50">Price: Low to High</SelectItem>
                      <SelectItem value="stock" className="hover:bg-slate-50 dark:hover:bg-slate-800/50">Stock: High to Low</SelectItem>
                      <SelectItem value="sold" className="hover:bg-slate-50 dark:hover:bg-slate-800/50">Most Sold</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-r from-slate-500/20 to-slate-600/20 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity blur-xl"></div>
                  <div className="relative flex bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border border-slate-200/50 dark:border-slate-700/50 rounded-xl p-1 shadow-sm group-hover:shadow-md transition-all duration-300">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setViewMode('grid')}
                      className={`relative px-4 py-2 rounded-lg transition-all duration-300 ${
                        viewMode === 'grid' 
                          ? 'bg-gradient-to-r from-emerald-500 to-green-500 text-white shadow-md shadow-emerald-500/25' 
                          : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300 hover:bg-slate-100/50 dark:hover:bg-slate-700/50'
                      }`}
                    >
                      <Grid3X3 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setViewMode('list')}
                      className={`relative px-4 py-2 rounded-lg transition-all duration-300 ${
                        viewMode === 'list' 
                          ? 'bg-gradient-to-r from-emerald-500 to-green-500 text-white shadow-md shadow-emerald-500/25' 
                          : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300 hover:bg-slate-100/50 dark:hover:bg-slate-700/50'
                      }`}
                    >
                      <List className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Products Display */}
      <div className="px-4 md:px-6">
        {filteredProducts.length > 0 ? (
          <div className={`gap-6 ${viewMode === 'grid' 
            ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3' 
            : 'flex flex-col space-y-4'
          }`}>
            {filteredProducts.map((product, index) => (
              <div
                key={product.id}
                className={`group relative overflow-hidden rounded-2xl bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl border border-slate-200/50 dark:border-slate-700/50 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 animate-scale-in ${
                  viewMode === 'list' ? 'flex flex-row' : ''
                }`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {/* Hover Effect Background */}
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                <div className={`relative ${
                  viewMode === 'grid' ? 'aspect-square' : 'w-40 h-40'
                } overflow-hidden`}>
                  <img 
                    src={product.images?.[0] || '/placeholder.svg'} 
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                  
                  {/* Status Badges */}
                  <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                    {product.is_featured && (
                      <div className="relative overflow-hidden rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 px-3 py-1 shadow-lg">
                        <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent"></div>
                        <div className="relative flex items-center gap-1 text-white text-xs font-semibold">
                          <Zap className="w-3 h-3" />
                          Featured
                        </div>
                      </div>
                    )}
                    {!product.is_available ? (
                      <div className="rounded-full bg-slate-500/90 backdrop-blur-sm px-3 py-1 shadow-sm">
                        <span className="text-white text-xs font-medium">Unavailable</span>
                      </div>
                    ) : product.stock_quantity <= 5 && product.stock_quantity > 0 ? (
                      <div className="relative overflow-hidden rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-1 shadow-lg">
                        <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent"></div>
                        <div className="relative flex items-center gap-1 text-white text-xs font-semibold">
                          <AlertTriangle className="w-3 h-3" />
                          Low Stock
                        </div>
                      </div>
                    ) : product.stock_quantity === 0 ? (
                      <div className="rounded-full bg-red-500/90 backdrop-blur-sm px-3 py-1 shadow-sm">
                        <span className="text-white text-xs font-medium">Out of Stock</span>
                      </div>
                    ) : null}
                  </div>
                </div>
                
                <div className={`relative z-10 ${viewMode === 'grid' ? 'p-6' : 'p-4 flex-1'}`}>
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-bold text-lg text-slate-900 dark:text-white line-clamp-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                      {product.name}
                    </h3>
                    <div className="flex items-center ml-2 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/50 dark:to-teal-950/50 px-3 py-1 rounded-full">
                      <Star className="w-4 h-4 text-emerald-600 dark:text-emerald-400 fill-current" />
                      <span className="text-sm text-emerald-700 dark:text-emerald-300 ml-1 font-semibold">
                        {product.rating?.toFixed(1) || '0.0'}
                      </span>
                    </div>
                  </div>
                  
                  <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 mb-4 leading-relaxed">
                    {product.description}
                  </p>
                  
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                      ₦{product.price.toLocaleString()}
                    </div>
                    <div className="text-sm text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 px-3 py-1 rounded-full font-medium">
                      Stock: {product.stock_quantity}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400 mb-6">
                    <div className="flex items-center gap-1">
                      <BarChart3 className="w-4 h-4" />
                      <span className="font-medium">{product.total_sold || 0} sold</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4" />
                      <span className="font-medium">{product.total_reviews || 0} reviews</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleAvailability(product)}
                      className={`flex-1 relative overflow-hidden font-medium transition-all duration-300 ${
                        product.is_available 
                          ? 'bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-950/50 dark:to-green-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 hover:from-emerald-100 hover:to-green-100 dark:hover:from-emerald-900/50 dark:hover:to-green-900/50' 
                          : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-600 hover:bg-slate-200 dark:hover:bg-slate-600'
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
                      className="relative overflow-hidden bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/50 dark:to-indigo-950/50 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800 hover:from-blue-100 hover:to-indigo-100 dark:hover:from-blue-900/50 dark:hover:to-indigo-900/50 transition-all duration-300"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deleteProduct(product)}
                      className="relative overflow-hidden bg-gradient-to-r from-red-50 to-pink-50 dark:from-red-950/50 dark:to-pink-950/50 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800 hover:from-red-100 hover:to-pink-100 dark:hover:from-red-900/50 dark:hover:to-pink-900/50 transition-all duration-300"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="relative overflow-hidden rounded-2xl bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl border border-slate-200/50 dark:border-slate-700/50 shadow-xl">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-blue-500/5 to-purple-500/5"></div>
            <div className="relative text-center py-20">
              <div className="w-24 h-24 bg-gradient-to-br from-emerald-500/10 to-teal-500/10 rounded-3xl flex items-center justify-center mx-auto mb-6 backdrop-blur-sm">
                <Package className="w-12 h-12 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
                {searchTerm || selectedCategory !== 'all' ? 'No products found' : 'No products yet'}
              </h3>
              <p className="text-slate-600 dark:text-slate-400 mb-8 max-w-md mx-auto leading-relaxed">
                {searchTerm || selectedCategory !== 'all'
                  ? 'Try adjusting your search terms or clearing the filters to see more results'
                  : 'Start building your catalog by adding your first product to the eHomes marketplace'
                }
              </p>
              {!searchTerm && selectedCategory === 'all' && canAddProduct() && (
                <Button 
                  onClick={() => setShowAddProduct(true)}
                  className="relative overflow-hidden bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 hover:from-emerald-600 hover:via-green-600 hover:to-teal-600 text-white font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 hover:opacity-100 transition-opacity"></div>
                  <Plus className="w-5 h-5 mr-2 relative z-10" />
                  <span className="relative z-10">Add Your First Product</span>
                </Button>
              )}
              {(searchTerm || selectedCategory !== 'all') && (
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('all');
                  }}
                  className="relative overflow-hidden bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-slate-200/50 dark:border-slate-700/50 hover:bg-white dark:hover:bg-slate-800 shadow-sm hover:shadow-md transition-all duration-300"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-slate-500/10 to-slate-600/10 opacity-0 hover:opacity-100 transition-opacity"></div>
                  <span className="relative z-10">Clear Filters</span>
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}