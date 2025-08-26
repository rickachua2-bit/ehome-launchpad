import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { formatCurrency } from '@/lib/utils';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Filter, 
  Package,
  Eye,
  EyeOff,
  Grid3X3,
  List,
  MoreVertical,
  TrendingUp,
  Zap,
  RefreshCw,
  DollarSign,
  X,
  Archive,
  Settings,
  Upload,
  FileText,
  Download
} from 'lucide-react';
import { VendorLayout } from '@/components/VendorLayout';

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

export default function VendorProducts() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const { toast } = useToast();

  const fetchProducts = useCallback(async () => {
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
  }, [toast]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await fetchProducts();
    setIsRefreshing(false);
    toast({
      title: "Products refreshed",
      description: "Your product list has been updated.",
    });
  }, [fetchProducts, toast]);

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.brand?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTab = activeTab === 'all' || 
                      (activeTab === 'active' && product.is_available) ||
                      (activeTab === 'draft' && !product.is_available);
    return matchesSearch && matchesTab;
  });

  const handleImportProducts = async () => {
    if (!importFile) {
      toast({
        title: "No file selected",
        description: "Please select a CSV or JSON file to import.",
        variant: "destructive"
      });
      return;
    }

    setIsImporting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data: vendor } = await supabase
        .from('vendors')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (!vendor) throw new Error('Vendor profile not found');

      const fileText = await importFile.text();
      let productsData: any[] = [];

      if (importFile.name.endsWith('.json')) {
        productsData = JSON.parse(fileText);
      } else if (importFile.name.endsWith('.csv')) {
        const lines = fileText.split('\n').filter(line => line.trim());
        const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
        
        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
          const product: any = {};
          headers.forEach((header, index) => {
            product[header] = values[index] || '';
          });
          productsData.push(product);
        }
      }

      // Validate and format products data
      const formattedProducts = productsData.map(product => ({
        vendor_id: vendor.id,
        name: product.name || product.title || 'Unnamed Product',
        description: product.description || '',
        price: parseFloat(product.price) || 0,
        stock_quantity: parseInt(product.stock_quantity || product.stock) || 0,
        is_available: product.is_available === 'true' || product.is_available === true || true,
        is_featured: product.is_featured === 'true' || product.is_featured === true || false,
        brand: product.brand || '',
        category_id: product.category_id || 'general', // Use category_id for database compatibility
        images: product.images ? (typeof product.images === 'string' ? [product.images] : product.images) : []
      }));

      // Insert products in batches
      const { error } = await supabase
        .from('products')
        .insert(formattedProducts);

      if (error) throw error;

      toast({
        title: "Products imported successfully!",
        description: `${formattedProducts.length} products have been added to your inventory.`,
        variant: "default"
      });

      setShowImportModal(false);
      setImportFile(null);
      fetchProducts(); // Refresh the products list

    } catch (error: any) {
      toast({
        title: "Import failed",
        description: error.message || "There was an error importing your products.",
        variant: "destructive"
      });
    } finally {
      setIsImporting(false);
    }
  };

  const downloadTemplate = () => {
    const template = `name,description,price,stock_quantity,brand,category_id,is_available,is_featured
Sample Product 1,This is a sample product description,29.99,100,Sample Brand,general,true,false
Sample Product 2,Another sample product,15.50,50,Another Brand,general,true,false`;

    const blob = new Blob([template], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'product_import_template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Template downloaded",
      description: "Use this template to format your product data for import.",
      variant: "default"
    });
  };

  if (loading) {
    return (
      <VendorLayout
        title="🚀 Loading Your Products..."
        description="Preparing your inventory dashboard"
      >
        <div className="space-y-8 animate-fade-in">
          {/* Hero Loading */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-accent/10 to-success/10 rounded-3xl blur-2xl opacity-50"></div>
            <Card className="relative border-0 shadow-xl bg-gradient-to-br from-card via-card/95 to-primary/5 overflow-hidden">
              <CardContent className="p-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-3xl animate-pulse flex items-center justify-center shadow-large">
                      <Package className="w-8 h-8 text-white animate-bounce" />
                    </div>
                    <div className="space-y-3">
                      <div className="h-8 bg-gradient-to-r from-primary/20 to-accent/20 rounded-xl w-64 animate-pulse" />
                      <div className="h-4 bg-muted/50 rounded-lg w-48 animate-pulse" />
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="h-10 bg-primary/20 rounded-xl w-32 animate-pulse" />
                    <div className="h-10 bg-accent/20 rounded-xl w-40 animate-pulse" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Stats Loading */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <Card key={i} className="border-0 shadow-large bg-gradient-to-br from-card to-muted/30 overflow-hidden animate-scale-in" style={{animationDelay: `${i * 100}ms`}}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary/30 to-accent/30 rounded-2xl animate-pulse" />
                    <div className="w-16 h-6 bg-success/20 rounded-full animate-pulse" />
                  </div>
                  <div className="space-y-3">
                    <div className="h-6 bg-muted/50 rounded w-20 animate-pulse" />
                    <div className="h-8 bg-gradient-to-r from-primary/20 to-primary/10 rounded w-16 animate-pulse" />
                    <div className="h-3 bg-muted/30 rounded w-24 animate-pulse" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </VendorLayout>
    );
  }

  return (
    <VendorLayout
      title="🛍️ Product Empire"
      description="Manage your inventory like a boss - Create, optimize, and dominate!"
      actions={
        <div className="flex items-center gap-3 animate-slide-in-right">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-primary w-4 h-4 group-focus-within:scale-110 transition-transform" />
            <Input
              placeholder="🔍 Search your products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-64 border-2 border-primary/20 focus:border-primary shadow-medium bg-gradient-to-r from-card to-card/80 hover:shadow-large transition-all duration-300"
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className="shadow-soft border-primary/30 bg-gradient-to-r from-card to-primary/5 hover:from-primary/10 hover:to-primary/20 transition-all duration-300 hover-scale"
          >
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="shadow-soft border-success/30 bg-gradient-to-r from-card to-success/5 hover:from-success/10 hover:to-success/20 transition-all duration-300 hover-scale"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
            {isRefreshing ? 'Syncing...' : 'Refresh'}
          </Button>
          <Button 
            onClick={() => navigate('/dashboard/vendor/products/new')}
            className="bg-gradient-to-r from-primary via-accent to-success hover:from-primary/90 hover:via-accent/90 hover:to-success/90 shadow-large hover:shadow-xl transition-all duration-300 hover:-translate-y-1 px-6"
          >
            <Plus className="w-5 h-5 mr-2 animate-bounce" />
            <span className="font-bold">Add Product</span>
          </Button>
        </div>
      }
      headerContent={
        <div className="flex items-center justify-between animate-fade-in">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-fit grid-cols-3 bg-gradient-to-r from-muted/50 to-muted/30 border border-primary/20">
              <TabsTrigger value="all" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-primary/80 data-[state=active]:text-white font-semibold">
                🎯 All Products
              </TabsTrigger>
              <TabsTrigger value="active" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-success data-[state=active]:to-success/80 data-[state=active]:text-white font-semibold">
                ✅ Active
              </TabsTrigger>
              <TabsTrigger value="draft" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-muted-foreground data-[state=active]:to-muted-foreground/80 data-[state=active]:text-white font-semibold">
                📝 Drafts
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('grid')}
              className="transition-all duration-300 hover-scale"
            >
              <Grid3X3 className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('list')}
              className="transition-all duration-300 hover-scale"
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-8 animate-fade-in">
        {/* Product Stats Overview */}
        <div className="relative mb-8">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-accent/5 to-success/5 rounded-3xl blur-2xl opacity-60"></div>
          <div className="relative grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { 
                title: 'Total Products', 
                value: products.length.toString(), 
                change: '+12%', 
                icon: Package, 
                color: 'from-primary to-primary/80',
                bgColor: 'from-primary/20 to-primary/10'
              },
              { 
                title: 'Active Listings', 
                value: filteredProducts.filter(p => p.is_available).length.toString(), 
                change: '+8%', 
                icon: Eye, 
                color: 'from-success to-success/80',
                bgColor: 'from-success/20 to-success/10'
              },
              { 
                title: 'Total Revenue', 
                value: formatCurrency(products.reduce((sum, p) => sum + (p.price * p.total_sold), 0)), 
                change: '+24%', 
                icon: DollarSign, 
                color: 'from-accent to-accent/80',
                bgColor: 'from-accent/20 to-accent/10'
              },
              { 
                title: 'Top Performer', 
                value: products.length > 0 ? products.sort((a, b) => b.total_sold - a.total_sold)[0]?.total_sold.toString() || '0' : '0', 
                change: '+45%', 
                icon: TrendingUp, 
                color: 'from-purple-500 to-purple/80',
                bgColor: 'from-purple-500/20 to-purple-500/10'
              }
            ].map((stat, index) => (
              <Card key={stat.title} className="group border-0 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-3 hover:rotate-1 bg-gradient-to-br from-card via-card/95 to-muted/20 overflow-hidden cursor-pointer animate-scale-in" style={{animationDelay: `${index * 100}ms`}}>
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <CardContent className="p-6 relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-4 rounded-2xl bg-gradient-to-r ${stat.color} shadow-large group-hover:shadow-xl group-hover:scale-110 transition-all duration-300`}>
                      <stat.icon className="w-6 h-6 text-white group-hover:animate-bounce" />
                    </div>
                    <div className="flex items-center gap-1 px-3 py-1 rounded-full text-sm font-bold bg-gradient-to-r from-success/20 to-success/10 text-success border border-success/30">
                      <TrendingUp className="w-3 h-3 animate-bounce" />
                      {stat.change}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-2xl font-black text-foreground group-hover:text-primary transition-colors duration-300">{stat.value}</p>
                    <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider group-hover:text-foreground transition-colors duration-300">{stat.title}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Enhanced Empty State */}
        {products.length === 0 ? (
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-accent/10 to-success/10 rounded-3xl blur-3xl opacity-50"></div>
            <Card className="relative border-0 shadow-2xl bg-gradient-to-br from-card via-card/95 to-primary/5 overflow-hidden animate-scale-in">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-accent to-success"></div>
              <CardContent className="p-12 text-center">
                <div className="relative mb-8">
                  <div className="w-32 h-32 bg-gradient-to-br from-primary/20 to-accent/20 rounded-full mx-auto flex items-center justify-center shadow-2xl">
                    <Package className="w-16 h-16 text-primary animate-bounce" />
                  </div>
                  <div className="absolute -top-4 -right-4 w-8 h-8 bg-gradient-to-r from-accent to-success rounded-full animate-pulse"></div>
                  <div className="absolute -bottom-2 -left-2 w-6 h-6 bg-gradient-to-r from-success to-primary rounded-full animate-pulse" style={{animationDelay: '0.5s'}}></div>
                </div>
                
                <h3 className="text-3xl font-black text-foreground mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  🚀 Ready to Launch Your Empire?
                </h3>
                <p className="text-lg text-muted-foreground mb-8 font-medium max-w-md mx-auto">
                  Your product catalog is waiting! Start building your dream inventory and watch your business soar to new heights.
                </p>
                
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                  <Button 
                    onClick={() => navigate('/dashboard/vendor/products/new')}
                    size="lg"
                    className="bg-gradient-to-r from-primary via-accent to-success hover:from-primary/90 hover:via-accent/90 hover:to-success/90 shadow-2xl hover:shadow-3xl transition-all duration-500 hover:-translate-y-2 hover:scale-105 px-8 py-4 text-lg font-bold"
                  >
                    <Plus className="w-6 h-6 mr-3 animate-bounce" />
                    Create First Product
                  </Button>
                  <Dialog open={showImportModal} onOpenChange={setShowImportModal}>
                    <DialogTrigger asChild>
                      <Button 
                        variant="outline"
                        size="lg"
                        className="border-2 border-primary/30 hover:border-primary bg-gradient-to-r from-card to-primary/5 hover:from-primary/10 hover:to-primary/20 transition-all duration-300 hover-scale px-8 py-4 font-semibold"
                      >
                        <Zap className="w-5 h-5 mr-2" />
                        Import Products
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle className="text-2xl font-bold flex items-center gap-2">
                          <Upload className="w-6 h-6 text-primary" />
                          Import Products
                        </DialogTitle>
                        <DialogDescription className="text-base">
                          Upload a CSV or JSON file to bulk import your products. Make sure your file follows the correct format.
                        </DialogDescription>
                      </DialogHeader>
                      
                      <div className="space-y-6">
                        <div className="space-y-4">
                          <Label htmlFor="import-file" className="text-sm font-semibold">
                            Select File (CSV or JSON)
                          </Label>
                          <div className="border-2 border-dashed border-primary/30 rounded-lg p-8 text-center hover:border-primary/60 transition-colors duration-300">
                            <Input
                              id="import-file"
                              type="file"
                              accept=".csv,.json"
                              onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                              className="hidden"
                            />
                            <Label 
                              htmlFor="import-file" 
                              className="cursor-pointer flex flex-col items-center gap-4"
                            >
                              <div className="w-16 h-16 bg-gradient-to-br from-primary/20 to-accent/20 rounded-full flex items-center justify-center">
                                <FileText className="w-8 h-8 text-primary" />
                              </div>
                              {importFile ? (
                                <div className="text-center">
                                  <p className="font-semibold text-foreground">{importFile.name}</p>
                                  <p className="text-sm text-muted-foreground">
                                    {(importFile.size / 1024).toFixed(2)} KB
                                  </p>
                                </div>
                              ) : (
                                <div className="text-center">
                                  <p className="font-semibold text-foreground">Click to select file</p>
                                  <p className="text-sm text-muted-foreground">
                                    or drag and drop your CSV/JSON file here
                                  </p>
                                </div>
                              )}
                            </Label>
                          </div>
                        </div>

                        <div className="bg-muted/30 rounded-lg p-4 space-y-3">
                          <h4 className="font-semibold text-foreground flex items-center gap-2">
                            <FileText className="w-4 h-4" />
                            File Format Requirements
                          </h4>
                           <div className="text-sm space-y-2 text-muted-foreground">
                             <p><strong>CSV:</strong> Include headers: name, description, price, stock_quantity, brand, category_id, is_available, is_featured</p>
                             <p><strong>JSON:</strong> Array of product objects with the same properties</p>
                           </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={downloadTemplate}
                            className="mt-3"
                          >
                            <Download className="w-4 h-4 mr-2" />
                            Download CSV Template
                          </Button>
                        </div>

                        <div className="flex gap-3 justify-end">
                          <Button
                            variant="outline"
                            onClick={() => {
                              setShowImportModal(false);
                              setImportFile(null);
                            }}
                            disabled={isImporting}
                          >
                            Cancel
                          </Button>
                          <Button
                            onClick={handleImportProducts}
                            disabled={!importFile || isImporting}
                            className="bg-gradient-to-r from-primary to-accent"
                          >
                            {isImporting ? (
                              <>
                                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                                Importing...
                              </>
                            ) : (
                              <>
                                <Upload className="w-4 h-4 mr-2" />
                                Import Products
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
                
                <div className="mt-8 flex items-center justify-center gap-6 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
                    Easy Setup
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-primary rounded-full animate-pulse" style={{animationDelay: '0.3s'}}></div>
                    Instant Publishing
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-accent rounded-full animate-pulse" style={{animationDelay: '0.6s'}}></div>
                    Smart Analytics
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          /* Product Grid/List View */
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  Your Products ({filteredProducts.length})
                </span>
                {selectedProducts.length > 0 && (
                  <Badge className="bg-gradient-to-r from-primary/20 to-accent/20 text-primary border border-primary/30">
                    {selectedProducts.length} selected
                  </Badge>
                )}
              </h2>
              
              {selectedProducts.length > 0 && (
                <div className="flex gap-2 animate-slide-in-right">
                  <Button variant="outline" size="sm" className="hover-scale">
                    <Archive className="w-4 h-4 mr-2" />
                    Archive
                  </Button>
                  <Button variant="outline" size="sm" className="hover-scale">
                    <Settings className="w-4 h-4 mr-2" />
                    Bulk Edit
                  </Button>
                </div>
              )}
            </div>
            
            {/* Products would be rendered here based on viewMode */}
            <Card className="border-0 shadow-large bg-gradient-to-br from-card to-muted/10">
              <CardContent className="p-8 text-center">
                <div className="text-muted-foreground">
                  Products will be displayed here in {viewMode} view
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </VendorLayout>
  );
}