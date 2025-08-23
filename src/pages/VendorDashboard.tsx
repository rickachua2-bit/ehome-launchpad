import { useState, useEffect } from 'react';
import { Plus, Package, Settings, TrendingUp, Users, Calendar, Star, Edit, Trash2 } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';

// Mock data - replace with actual API calls
const mockVendor = {
  id: '1',
  business_name: 'Premium Home Solutions',
  business_type: 'both',
  contact_person: 'John Doe',
  email: 'john@premiumhome.com',
  phone: '+234 800 123 4567',
  address: 'Lagos, Nigeria',
  description: 'We provide high-quality furniture and professional home services',
  rating: 4.8,
  total_reviews: 156,
  total_sales: 89,
  is_verified: true,
  is_active: true
};

const mockProducts = [
  {
    id: '1',
    name: 'Modern Sofa Set',
    price: 250000,
    stock_quantity: 5,
    total_sold: 12,
    rating: 4.9,
    is_available: true,
    category: 'Furniture'
  },
  {
    id: '2',
    name: 'Dining Table',
    price: 180000,
    stock_quantity: 0,
    total_sold: 8,
    rating: 4.7,
    is_available: false,
    category: 'Furniture'
  }
];

const mockServices = [
  {
    id: '1',
    name: 'Interior Design Consultation',
    base_price: 50000,
    hourly_rate: 15000,
    total_bookings: 23,
    rating: 4.9,
    is_available: true,
    category: 'Interior Design'
  },
  {
    id: '2',
    name: 'Furniture Assembly',
    base_price: 25000,
    hourly_rate: 8000,
    total_bookings: 45,
    rating: 4.8,
    is_available: true,
    category: 'Carpentry'
  }
];

const mockOrders = [
  {
    id: '1',
    order_number: 'ORD20250122001',
    customer_name: 'Alice Johnson',
    items: 2,
    total_amount: 430000,
    status: 'confirmed',
    created_at: '2025-01-22T10:30:00Z'
  },
  {
    id: '2',
    order_number: 'ORD20250121002',
    customer_name: 'Bob Smith',
    items: 1,
    total_amount: 180000,
    status: 'delivered',
    created_at: '2025-01-21T14:15:00Z'
  }
];

const mockBookings = [
  {
    id: '1',
    booking_reference: 'HSB20250122001',
    customer_name: 'Carol Davis',
    service_name: 'Interior Design Consultation',
    service_date: '2025-01-25',
    total_amount: 50000,
    status: 'confirmed',
    created_at: '2025-01-22T09:00:00Z'
  }
];

export const VendorDashboard = () => {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('overview');
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showAddService, setShowAddService] = useState(false);
  const [showProfileSettings, setShowProfileSettings] = useState(false);
  const [profileData, setProfileData] = useState(mockVendor);
  const { toast } = useToast();

  // Set active tab based on URL path
  useEffect(() => {
    const path = location.pathname;
    if (path === '/vendor/products' || path.includes('/dashboard/vendor/products')) {
      setActiveTab('products');
    } else if (path === '/vendor/services' || path.includes('/dashboard/vendor/services')) {
      setActiveTab('services');
    } else if (path === '/vendor/orders' || path.includes('/dashboard/vendor/orders')) {
      setActiveTab('orders');
    } else if (path === '/vendor/bookings' || path.includes('/dashboard/vendor/bookings')) {
      setActiveTab('bookings');
    } else {
      setActiveTab('overview');
    }
  }, [location.pathname]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      processing: 'bg-purple-100 text-purple-800',
      shipped: 'bg-indigo-100 text-indigo-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
      completed: 'bg-green-100 text-green-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const handleProfileUpdate = () => {
    // Here you would typically make an API call to update the profile
    toast({ 
      title: "Profile Updated", 
      description: "Your vendor profile has been updated successfully" 
    });
    setShowProfileSettings(false);
  };

  const handleProfileChange = (field: string, value: string) => {
    setProfileData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Avatar className="w-16 h-16">
                <AvatarImage src="" alt={mockVendor.business_name} />
                <AvatarFallback className="text-lg">
                  {mockVendor.business_name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-2xl font-bold text-foreground">{mockVendor.business_name}</h1>
                <div className="flex items-center gap-4 mt-1">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-medium">{mockVendor.rating}</span>
                    <span className="text-sm text-muted-foreground">
                      ({mockVendor.total_reviews} reviews)
                    </span>
                  </div>
                  {mockVendor.is_verified && (
                    <Badge className="bg-green-100 text-green-800">Verified</Badge>
                  )}
                  <Badge variant={mockVendor.is_active ? 'default' : 'secondary'}>
                    {mockVendor.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </div>
            </div>
            <Dialog open={showProfileSettings} onOpenChange={setShowProfileSettings}>
              <DialogTrigger asChild>
                <Button>
                  <Settings className="w-4 h-4 mr-2" />
                  Profile Settings
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Profile Settings</DialogTitle>
                  <DialogDescription>
                    Update your vendor business profile information
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="business-name">Business Name</Label>
                      <Input 
                        id="business-name" 
                        value={profileData.business_name}
                        onChange={(e) => handleProfileChange('business_name', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="business-type">Business Type</Label>
                      <Select value={profileData.business_type} onValueChange={(value) => handleProfileChange('business_type', value)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="products">Products Only</SelectItem>
                          <SelectItem value="services">Services Only</SelectItem>
                          <SelectItem value="both">Products & Services</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="contact-person">Contact Person</Label>
                      <Input 
                        id="contact-person" 
                        value={profileData.contact_person}
                        onChange={(e) => handleProfileChange('contact_person', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input 
                        id="email" 
                        type="email"
                        value={profileData.email}
                        onChange={(e) => handleProfileChange('email', e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="phone">Phone</Label>
                      <Input 
                        id="phone" 
                        value={profileData.phone}
                        onChange={(e) => handleProfileChange('phone', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="address">Address</Label>
                      <Input 
                        id="address" 
                        value={profileData.address}
                        onChange={(e) => handleProfileChange('address', e.target.value)}
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="description">Business Description</Label>
                    <Textarea 
                      id="description" 
                      value={profileData.description}
                      onChange={(e) => handleProfileChange('description', e.target.value)}
                      placeholder="Describe your business and services"
                      className="min-h-[100px]"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch 
                      id="is-active"
                      checked={profileData.is_active}
                      onCheckedChange={(checked) => handleProfileChange('is_active', checked.toString())}
                    />
                    <Label htmlFor="is-active">Business is currently active</Label>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setShowProfileSettings(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleProfileUpdate}>
                    Update Profile
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="products">Products</TabsTrigger>
            <TabsTrigger value="services">Services</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="bookings">Bookings</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockVendor.total_sales}</div>
                  <p className="text-xs text-muted-foreground">
                    +12% from last month
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Revenue</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(1250000)}</div>
                  <p className="text-xs text-muted-foreground">
                    +8% from last month
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Products</CardTitle>
                  <Package className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockProducts.length}</div>
                  <p className="text-xs text-muted-foreground">
                    {mockProducts.filter(p => p.is_available).length} active
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Services</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockServices.length}</div>
                  <p className="text-xs text-muted-foreground">
                    {mockServices.filter(s => s.is_available).length} available
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Orders</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {mockOrders.slice(0, 3).map((order) => (
                      <div key={order.id} className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{order.order_number}</p>
                          <p className="text-sm text-muted-foreground">
                            {order.customer_name} • {order.items} items
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{formatCurrency(order.total_amount)}</p>
                          <Badge className={getStatusColor(order.status)}>
                            {order.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Bookings</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {mockBookings.map((booking) => (
                      <div key={booking.id} className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{booking.booking_reference}</p>
                          <p className="text-sm text-muted-foreground">
                            {booking.customer_name} • {booking.service_name}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{formatCurrency(booking.total_amount)}</p>
                          <Badge className={getStatusColor(booking.status)}>
                            {booking.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Products Tab */}
          <TabsContent value="products" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Products</h2>
              <Dialog open={showAddProduct} onOpenChange={setShowAddProduct}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Product
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Add New Product</DialogTitle>
                    <DialogDescription>
                      Create a new product listing for your store
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="product-name">Product Name</Label>
                        <Input id="product-name" placeholder="Enter product name" />
                      </div>
                      <div>
                        <Label htmlFor="product-category">Category</Label>
                        <Select>
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="furniture">Furniture</SelectItem>
                            <SelectItem value="electronics">Electronics</SelectItem>
                            <SelectItem value="decor">Home Decor</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="product-description">Description</Label>
                      <Textarea id="product-description" placeholder="Describe your product" />
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="product-price">Price (₦)</Label>
                        <Input id="product-price" type="number" placeholder="0" />
                      </div>
                      <div>
                        <Label htmlFor="product-stock">Stock Quantity</Label>
                        <Input id="product-stock" type="number" placeholder="0" />
                      </div>
                      <div>
                        <Label htmlFor="product-min-order">Min Order</Label>
                        <Input id="product-min-order" type="number" placeholder="1" />
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch id="product-available" />
                      <Label htmlFor="product-available">Available for sale</Label>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setShowAddProduct(false)}>
                      Cancel
                    </Button>
                    <Button onClick={() => {
                      toast({ title: "Success", description: "Product added successfully" });
                      setShowAddProduct(false);
                    }}>
                      Add Product
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead>Sold</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockProducts.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell className="font-medium">{product.name}</TableCell>
                      <TableCell>{product.category}</TableCell>
                      <TableCell>{formatCurrency(product.price)}</TableCell>
                      <TableCell>
                        <Badge variant={product.stock_quantity > 0 ? 'default' : 'destructive'}>
                          {product.stock_quantity} units
                        </Badge>
                      </TableCell>
                      <TableCell>{product.total_sold}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                          {product.rating}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={product.is_available ? 'default' : 'secondary'}>
                          {product.is_available ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          {/* Services Tab */}
          <TabsContent value="services" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Services</h2>
              <Dialog open={showAddService} onOpenChange={setShowAddService}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Service
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Add New Service</DialogTitle>
                    <DialogDescription>
                      Create a new service offering for your business
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="service-name">Service Name</Label>
                        <Input id="service-name" placeholder="Enter service name" />
                      </div>
                      <div>
                        <Label htmlFor="service-category">Category</Label>
                        <Select>
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="interior-design">Interior Design</SelectItem>
                            <SelectItem value="plumbing">Plumbing</SelectItem>
                            <SelectItem value="electrical">Electrical</SelectItem>
                            <SelectItem value="carpentry">Carpentry</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="service-description">Description</Label>
                      <Textarea id="service-description" placeholder="Describe your service" />
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="service-base-price">Base Price (₦)</Label>
                        <Input id="service-base-price" type="number" placeholder="0" />
                      </div>
                      <div>
                        <Label htmlFor="service-hourly-rate">Hourly Rate (₦)</Label>
                        <Input id="service-hourly-rate" type="number" placeholder="0" />
                      </div>
                      <div>
                        <Label htmlFor="service-duration">Duration (hours)</Label>
                        <Input id="service-duration" type="number" placeholder="2" />
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch id="service-available" />
                      <Label htmlFor="service-available">Available for booking</Label>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setShowAddService(false)}>
                      Cancel
                    </Button>
                    <Button onClick={() => {
                      toast({ title: "Success", description: "Service added successfully" });
                      setShowAddService(false);
                    }}>
                      Add Service
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Service</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Base Price</TableHead>
                    <TableHead>Hourly Rate</TableHead>
                    <TableHead>Bookings</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockServices.map((service) => (
                    <TableRow key={service.id}>
                      <TableCell className="font-medium">{service.name}</TableCell>
                      <TableCell>{service.category}</TableCell>
                      <TableCell>{formatCurrency(service.base_price)}</TableCell>
                      <TableCell>{formatCurrency(service.hourly_rate)}/hr</TableCell>
                      <TableCell>{service.total_bookings}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                          {service.rating}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={service.is_available ? 'default' : 'secondary'}>
                          {service.is_available ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders" className="space-y-6">
            <h2 className="text-2xl font-bold">Orders</h2>
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order #</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">{order.order_number}</TableCell>
                      <TableCell>{order.customer_name}</TableCell>
                      <TableCell>{order.items} items</TableCell>
                      <TableCell>{formatCurrency(order.total_amount)}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(order.status)}>
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {new Date(order.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm">
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          {/* Bookings Tab */}
          <TabsContent value="bookings" className="space-y-6">
            <h2 className="text-2xl font-bold">Service Bookings</h2>
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Booking #</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Service</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockBookings.map((booking) => (
                    <TableRow key={booking.id}>
                      <TableCell className="font-medium">{booking.booking_reference}</TableCell>
                      <TableCell>{booking.customer_name}</TableCell>
                      <TableCell>{booking.service_name}</TableCell>
                      <TableCell>
                        {new Date(booking.service_date).toLocaleDateString()}
                      </TableCell>
                      <TableCell>{formatCurrency(booking.total_amount)}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(booking.status)}>
                          {booking.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm">
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default VendorDashboard;