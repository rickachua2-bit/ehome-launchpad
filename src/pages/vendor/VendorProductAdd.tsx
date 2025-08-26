import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  ChevronLeft, 
  Upload, 
  X, 
  Plus, 
  Package, 
  Save, 
  Eye,
  Image as ImageIcon,
  Tag,
  DollarSign,
  Info
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ProductForm {
  name: string;
  description: string;
  category: string;
  price: string;
  compare_at_price: string;
  sku: string;
  quantity: string;
  weight: string;
  dimensions: {
    length: string;
    width: string;
    height: string;
  };
  tags: string[];
  is_featured: boolean;
  is_available: boolean;
  images: string[];
  colors: string[];
  sizes: string[];
}

const categories = [
  { value: 'furniture', label: 'Furniture' },
  { value: 'electronics', label: 'Electronics' },
  { value: 'clothing', label: 'Clothing & Fashion' },
  { value: 'home-garden', label: 'Home & Garden' },
  { value: 'sports', label: 'Sports & Outdoors' },
  { value: 'beauty', label: 'Beauty & Personal Care' },
  { value: 'books', label: 'Books & Media' },
  { value: 'toys', label: 'Toys & Games' }
];

const predefinedTags = [
  'New Arrival', 'Best Seller', 'Limited Edition', 'Premium Quality', 
  'Eco Friendly', 'Fast Shipping', 'Local Made', 'Imported'
];

export default function VendorProductAdd() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newTag, setNewTag] = useState('');
  const [newColor, setNewColor] = useState('');
  const [newSize, setNewSize] = useState('');
  
  const [formData, setFormData] = useState<ProductForm>({
    name: '',
    description: '',
    category: '',
    price: '',
    compare_at_price: '',
    sku: '',
    quantity: '',
    weight: '',
    dimensions: {
      length: '',
      width: '',
      height: ''
    },
    tags: [],
    is_featured: false,
    is_available: true,
    images: [],
    colors: [],
    sizes: []
  });

  const handleInputChange = (field: string, value: any) => {
    if (field.includes('dimensions.')) {
      const dimField = field.split('.')[1];
      setFormData(prev => ({
        ...prev,
        dimensions: {
          ...prev.dimensions,
          [dimField]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const addTag = (tag: string) => {
    if (tag && !formData.tags.includes(tag)) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tag]
      }));
    }
    setNewTag('');
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const addColor = () => {
    if (newColor && !formData.colors.includes(newColor)) {
      setFormData(prev => ({
        ...prev,
        colors: [...prev.colors, newColor]
      }));
      setNewColor('');
    }
  };

  const removeColor = (colorToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      colors: prev.colors.filter(color => color !== colorToRemove)
    }));
  };

  const addSize = () => {
    if (newSize && !formData.sizes.includes(newSize)) {
      setFormData(prev => ({
        ...prev,
        sizes: [...prev.sizes, newSize]
      }));
      setNewSize('');
    }
  };

  const removeSize = (sizeToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      sizes: prev.sizes.filter(size => size !== sizeToRemove)
    }));
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.category || !formData.price) {
      toast({
        title: "Missing Required Fields",
        description: "Please fill in all required fields (Name, Category, Price)",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast({
        title: "Product Added Successfully!",
        description: `${formData.name} has been added to your store.`,
        variant: "default"
      });
      
      navigate('/dashboard/vendor/products');
    } catch (error) {
      toast({
        title: "Error Adding Product",
        description: "There was an issue adding your product. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveDraft = () => {
    toast({
      title: "Draft Saved",
      description: "Your product draft has been saved.",
      variant: "default"
    });
  };

  return (
    <div className="p-4 md:p-6 space-y-4 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => navigate('/dashboard/vendor/products')}
          className="p-2"
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-r from-primary to-primary-dark">
              <Package className="w-6 h-6 text-white" />
            </div>
            Add New Product
          </h1>
          <p className="text-muted-foreground mt-2">
            Create a new product listing for your store
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleSaveDraft}>
            <Save className="w-4 h-4 mr-2" />
            Save Draft
          </Button>
          <Button variant="outline" onClick={() => navigate('/dashboard/vendor/products')}>
            <Eye className="w-4 h-4 mr-2" />
            Preview
          </Button>
        </div>
      </div>

      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Product Name *</Label>
              <Input
                id="name"
                placeholder="Enter product name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="category">Category *</Label>
              <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe your product in detail..."
              rows={4}
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Pricing & Inventory */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="w-5 h-5" />
            Pricing & Inventory
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="price">Price (₦) *</Label>
              <Input
                id="price"
                type="number"
                placeholder="0.00"
                value={formData.price}
                onChange={(e) => handleInputChange('price', e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="compare_price">Compare at Price (₦)</Label>
              <Input
                id="compare_price"
                type="number"
                placeholder="0.00"
                value={formData.compare_at_price}
                onChange={(e) => handleInputChange('compare_at_price', e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                type="number"
                placeholder="0"
                value={formData.quantity}
                onChange={(e) => handleInputChange('quantity', e.target.value)}
              />
            </div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="sku">SKU</Label>
              <Input
                id="sku"
                placeholder="Enter SKU"
                value={formData.sku}
                onChange={(e) => handleInputChange('sku', e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="weight">Weight (kg)</Label>
              <Input
                id="weight"
                type="number"
                placeholder="0.0"
                value={formData.weight}
                onChange={(e) => handleInputChange('weight', e.target.value)}
              />
            </div>
          </div>

          <div>
            <Label>Dimensions (cm)</Label>
            <div className="grid grid-cols-3 gap-2 mt-2">
              <Input
                placeholder="Length"
                value={formData.dimensions.length}
                onChange={(e) => handleInputChange('dimensions.length', e.target.value)}
              />
              <Input
                placeholder="Width"
                value={formData.dimensions.width}
                onChange={(e) => handleInputChange('dimensions.width', e.target.value)}
              />
              <Input
                placeholder="Height"
                value={formData.dimensions.height}
                onChange={(e) => handleInputChange('dimensions.height', e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Product Options */}
      <Card>
        <CardHeader>
          <CardTitle>Product Options</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Colors */}
          <div>
            <Label>Colors</Label>
            <div className="flex gap-2 mt-2">
              <Input
                placeholder="Add color"
                value={newColor}
                onChange={(e) => setNewColor(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addColor()}
              />
              <Button type="button" onClick={addColor}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {formData.colors.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {formData.colors.map((color) => (
                  <Badge key={color} variant="secondary" className="flex items-center gap-1">
                    {color}
                    <X 
                      className="w-3 h-3 cursor-pointer" 
                      onClick={() => removeColor(color)}
                    />
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Sizes */}
          <div>
            <Label>Sizes</Label>
            <div className="flex gap-2 mt-2">
              <Input
                placeholder="Add size"
                value={newSize}
                onChange={(e) => setNewSize(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addSize()}
              />
              <Button type="button" onClick={addSize}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {formData.sizes.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {formData.sizes.map((size) => (
                  <Badge key={size} variant="secondary" className="flex items-center gap-1">
                    {size}
                    <X 
                      className="w-3 h-3 cursor-pointer" 
                      onClick={() => removeSize(size)}
                    />
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Tags & Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Tag className="w-5 h-5" />
            Tags & Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Tags</Label>
            <div className="flex gap-2 mt-2">
              <Input
                placeholder="Add custom tag"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addTag(newTag)}
              />
              <Button type="button" onClick={() => addTag(newTag)}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="mt-3">
              <p className="text-sm text-muted-foreground mb-2">Quick tags:</p>
              <div className="flex flex-wrap gap-2">
                {predefinedTags.map((tag) => (
                  <Button
                    key={tag}
                    variant="outline"
                    size="sm"
                    onClick={() => addTag(tag)}
                    disabled={formData.tags.includes(tag)}
                  >
                    {tag}
                  </Button>
                ))}
              </div>
            </div>
            
            {formData.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {formData.tags.map((tag) => (
                  <Badge key={tag} variant="default" className="flex items-center gap-1">
                    {tag}
                    <X 
                      className="w-3 h-3 cursor-pointer" 
                      onClick={() => removeTag(tag)}
                    />
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="is_featured"
                checked={formData.is_featured}
                onCheckedChange={(checked) => handleInputChange('is_featured', checked)}
              />
              <Label htmlFor="is_featured">Feature this product</Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox
                id="is_available"
                checked={formData.is_available}
                onCheckedChange={(checked) => handleInputChange('is_available', checked)}
              />
              <Label htmlFor="is_available">Product is available for sale</Label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Images */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ImageIcon className="w-5 h-5" />
            Product Images
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="border-2 border-dashed border-muted rounded-lg p-8 text-center">
            <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg font-medium mb-2">Upload Product Images</p>
            <p className="text-sm text-muted-foreground mb-4">
              Drop files here or click to browse. Recommended size: 800x800px
            </p>
            <Button>
              <Upload className="w-4 h-4 mr-2" />
              Choose Files
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Submit Buttons */}
      <div className="flex flex-col-reverse sm:flex-row gap-4 pt-6">
        <Button 
          variant="outline" 
          size="lg" 
          onClick={() => navigate('/dashboard/vendor/products')}
          className="w-full sm:w-auto"
        >
          Cancel
        </Button>
        <Button 
          size="lg" 
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="w-full sm:w-auto"
        >
          {isSubmitting ? (
            <>
              <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
              Adding Product...
            </>
          ) : (
            <>
              <Package className="w-4 h-4 mr-2" />
              Add Product
            </>
          )}
        </Button>
      </div>
    </div>
  );
}