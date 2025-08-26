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
  Megaphone, 
  Tag, 
  Zap, 
  Star,
  Edit, 
  Trash2, 
  Play,
  Pause,
  TrendingUp,
  Eye,
  ShoppingCart,
  Calendar
} from 'lucide-react';

interface Promotion {
  id: string;
  promotion_type: 'discount_coupon' | 'flash_sale' | 'featured_product';
  title: string;
  description?: string;
  discount_percentage?: number;
  discount_amount?: number;
  start_date?: string;
  end_date?: string;
  is_active: boolean;
  usage_limit?: number;
  usage_count: number;
  applicable_products?: string[];
  created_at: string;
}

interface Product {
  id: string;
  name: string;
  price: number;
  is_available: boolean;
}

export default function VendorMarketing() {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingPromotion, setEditingPromotion] = useState<Promotion | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    promotion_type: 'discount_coupon' as 'discount_coupon' | 'flash_sale' | 'featured_product',
    title: '',
    description: '',
    discount_percentage: '',
    discount_amount: '',
    start_date: '',
    end_date: '',
    usage_limit: '',
    applicable_products: [] as string[]
  });

  useEffect(() => {
    fetchPromotions();
    fetchProducts();
  }, []);

  const fetchPromotions = async () => {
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
        .from('vendor_promotions')
        .select('*')
        .eq('vendor_id', vendor.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPromotions((data as Promotion[]) || []);
    } catch (error: any) {
      toast({
        title: "Error fetching promotions",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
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
        .select('id, name, price, is_available')
        .eq('vendor_id', vendor.id)
        .eq('is_available', true);

      if (error) throw error;
      setProducts(data || []);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: vendor } = await supabase
        .from('vendors')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (!vendor) return;

      const promotionData = {
        vendor_id: vendor.id,
        promotion_type: formData.promotion_type,
        title: formData.title,
        description: formData.description || null,
        discount_percentage: formData.discount_percentage ? parseFloat(formData.discount_percentage) : null,
        discount_amount: formData.discount_amount ? parseFloat(formData.discount_amount) : null,
        start_date: formData.start_date || null,
        end_date: formData.end_date || null,
        usage_limit: formData.usage_limit ? parseInt(formData.usage_limit) : null,
        applicable_products: formData.applicable_products.length > 0 ? formData.applicable_products : null,
        is_active: true,
        usage_count: 0
      };

      let error;
      if (editingPromotion) {
        const { error: updateError } = await supabase
          .from('vendor_promotions')
          .update(promotionData)
          .eq('id', editingPromotion.id);
        error = updateError;
      } else {
        const { error: insertError } = await supabase
          .from('vendor_promotions')
          .insert([promotionData]);
        error = insertError;
      }

      if (error) throw error;

      toast({
        title: editingPromotion ? "Promotion updated" : "Promotion created",
        description: `${formData.title} has been ${editingPromotion ? 'updated' : 'created'} successfully.`
      });

      setShowCreateDialog(false);
      setEditingPromotion(null);
      resetForm();
      fetchPromotions();

    } catch (error: any) {
      toast({
        title: "Error saving promotion",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const resetForm = () => {
    setFormData({
      promotion_type: 'discount_coupon',
      title: '',
      description: '',
      discount_percentage: '',
      discount_amount: '',
      start_date: '',
      end_date: '',
      usage_limit: '',
      applicable_products: []
    });
  };

  const handleEdit = (promotion: Promotion) => {
    setEditingPromotion(promotion);
    setFormData({
      promotion_type: promotion.promotion_type,
      title: promotion.title,
      description: promotion.description || '',
      discount_percentage: promotion.discount_percentage?.toString() || '',
      discount_amount: promotion.discount_amount?.toString() || '',
      start_date: promotion.start_date ? new Date(promotion.start_date).toISOString().split('T')[0] : '',
      end_date: promotion.end_date ? new Date(promotion.end_date).toISOString().split('T')[0] : '',
      usage_limit: promotion.usage_limit?.toString() || '',
      applicable_products: promotion.applicable_products || []
    });
    setShowCreateDialog(true);
  };

  const togglePromotion = async (promotion: Promotion) => {
    try {
      const { error } = await supabase
        .from('vendor_promotions')
        .update({ is_active: !promotion.is_active })
        .eq('id', promotion.id);

      if (error) throw error;

      toast({
        title: "Promotion updated",
        description: `${promotion.title} is now ${!promotion.is_active ? 'active' : 'inactive'}.`
      });

      fetchPromotions();
    } catch (error: any) {
      toast({
        title: "Error updating promotion",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const deletePromotion = async (promotion: Promotion) => {
    if (!confirm(`Are you sure you want to delete ${promotion.title}?`)) return;

    try {
      const { error } = await supabase
        .from('vendor_promotions')
        .delete()
        .eq('id', promotion.id);

      if (error) throw error;

      toast({
        title: "Promotion deleted",
        description: `${promotion.title} has been deleted successfully.`
      });

      fetchPromotions();
    } catch (error: any) {
      toast({
        title: "Error deleting promotion",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const getPromotionIcon = (type: string) => {
    switch (type) {
      case 'discount_coupon': return <Tag className="w-5 h-5" />;
      case 'flash_sale': return <Zap className="w-5 h-5" />;
      case 'featured_product': return <Star className="w-5 h-5" />;
      default: return <Megaphone className="w-5 h-5" />;
    }
  };

  const getPromotionColor = (type: string) => {
    switch (type) {
      case 'discount_coupon': return 'text-blue-600 bg-blue-50';
      case 'flash_sale': return 'text-orange-600 bg-orange-50';
      case 'featured_product': return 'text-yellow-600 bg-yellow-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const isPromotionActive = (promotion: Promotion) => {
    if (!promotion.is_active) return false;
    
    const now = new Date();
    const startDate = promotion.start_date ? new Date(promotion.start_date) : null;
    const endDate = promotion.end_date ? new Date(promotion.end_date) : null;
    
    if (startDate && now < startDate) return false;
    if (endDate && now > endDate) return false;
    
    return true;
  };

  const stats = {
    active: promotions.filter(p => isPromotionActive(p)).length,
    totalUsage: promotions.reduce((sum, p) => sum + p.usage_count, 0),
    scheduled: promotions.filter(p => p.start_date && new Date(p.start_date) > new Date()).length
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Marketing & Promotions</h1>
          <p className="text-gray-600 mt-1">Create and manage promotional campaigns</p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create Promotion
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingPromotion ? 'Edit Promotion' : 'Create New Promotion'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="type">Promotion Type</Label>
                  <Select value={formData.promotion_type} onValueChange={(value: any) => setFormData({...formData, promotion_type: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="discount_coupon">Discount Coupon</SelectItem>
                      <SelectItem value="flash_sale">Flash Sale</SelectItem>
                      <SelectItem value="featured_product">Featured Product</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="discount_percentage">Discount Percentage (%)</Label>
                  <Input
                    id="discount_percentage"
                    type="number"
                    min="0"
                    max="100"
                    value={formData.discount_percentage}
                    onChange={(e) => setFormData({...formData, discount_percentage: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="discount_amount">Discount Amount (₦)</Label>
                  <Input
                    id="discount_amount"
                    type="number"
                    min="0"
                    value={formData.discount_amount}
                    onChange={(e) => setFormData({...formData, discount_amount: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="start_date">Start Date</Label>
                  <Input
                    id="start_date"
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData({...formData, start_date: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="end_date">End Date</Label>
                  <Input
                    id="end_date"
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => setFormData({...formData, end_date: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="usage_limit">Usage Limit (optional)</Label>
                <Input
                  id="usage_limit"
                  type="number"
                  min="1"
                  value={formData.usage_limit}
                  onChange={(e) => setFormData({...formData, usage_limit: e.target.value})}
                  placeholder="Leave blank for unlimited"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <Button type="button" variant="outline" onClick={() => {
                  setShowCreateDialog(false);
                  setEditingPromotion(null);
                  resetForm();
                }}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingPromotion ? 'Update Promotion' : 'Create Promotion'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Promotions</p>
                <p className="text-2xl font-bold text-green-600">{stats.active}</p>
              </div>
              <Play className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Usage</p>
                <p className="text-2xl font-bold text-blue-600">{stats.totalUsage}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Scheduled</p>
                <p className="text-2xl font-bold text-orange-600">{stats.scheduled}</p>
              </div>
              <Calendar className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Promotions List */}
      {promotions.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {promotions.map((promotion) => (
            <Card key={promotion.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-2 rounded-lg ${getPromotionColor(promotion.promotion_type)}`}>
                    {getPromotionIcon(promotion.promotion_type)}
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant={isPromotionActive(promotion) ? "default" : "secondary"}>
                      {isPromotionActive(promotion) ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                </div>

                <h3 className="font-semibold text-gray-900 mb-2">{promotion.title}</h3>
                {promotion.description && (
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">{promotion.description}</p>
                )}

                <div className="space-y-2 mb-4">
                  {promotion.discount_percentage && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Discount:</span>
                      <span className="font-medium text-green-600">{promotion.discount_percentage}% off</span>
                    </div>
                  )}
                  {promotion.discount_amount && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Discount:</span>
                      <span className="font-medium text-green-600">₦{promotion.discount_amount} off</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Used:</span>
                    <span className="font-medium">
                      {promotion.usage_count}{promotion.usage_limit ? `/${promotion.usage_limit}` : ''}
                    </span>
                  </div>
                  {promotion.start_date && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Period:</span>
                      <span className="font-medium text-xs">
                        {new Date(promotion.start_date).toLocaleDateString()} - 
                        {promotion.end_date ? new Date(promotion.end_date).toLocaleDateString() : 'No end'}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => togglePromotion(promotion)}
                    className="flex-1"
                  >
                    {promotion.is_active ? (
                      <>
                        <Pause className="w-4 h-4 mr-1" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 mr-1" />
                        Activate
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(promotion)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => deletePromotion(promotion)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="text-center py-12">
            <Megaphone className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No promotions yet</h3>
            <p className="text-gray-600 mb-6">Create your first promotional campaign to boost sales</p>
            <Button onClick={() => setShowCreateDialog(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Promotion
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}