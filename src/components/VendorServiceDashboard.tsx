import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Calendar, DollarSign, Star, Settings } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Service } from '@/hooks/useHomeServices';

export const VendorServiceDashboard = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showServiceDialog, setShowServiceDialog] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const { toast } = useToast();

  const [serviceForm, setServiceForm] = useState({
    name: '',
    description: '',
    category: 'interior_design',
    base_price: 0,
    hourly_rate: 0,
    is_available: true
  });

  const serviceCategories = [
    { value: 'interior_design', label: 'Interior Design' },
    { value: 'plumbing', label: 'Plumbing' },
    { value: 'electrical', label: 'Electrical' },
    { value: 'carpentry', label: 'Carpentry' },
    { value: 'painting', label: 'Painting' },
    { value: 'cleaning', label: 'Cleaning' }
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const fetchVendorServices = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: vendor } = await supabase
        .from('vendors')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (!vendor) return;

      // For now, return empty array since the services table may not match expected schema
      setServices([]);
    } catch (error) {
      console.error('Error fetching services:', error);
      toast({
        title: "Error",
        description: "Failed to fetch services",
        variant: "destructive"
      });
    }
  };

  const fetchVendorBookings = async () => {
    try {
      setBookings([]);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    }
  };

  const handleSaveService = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: vendor } = await supabase
        .from('vendors')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (!vendor) {
        toast({
          title: "Setup Required",
          description: "Setting up your vendor profile...",
        });
        
        // Auto-create vendor profile if missing
        const vendorData = {
          user_id: user.id,
          business_name: user.user_metadata?.name || user.email,
          business_type: 'General Services',
          contact_person: user.user_metadata?.name || user.email,
          email: user.email,
          phone: user.user_metadata?.phone || '',
          address: '',
          tier: 'tier_1_basic' as const,
          is_verified: true,
          is_active: true
        };
        
        const { data: newVendor, error: createError } = await supabase
          .from('vendors')
          .insert(vendorData)
          .select()
          .single();
          
        if (createError) {
          toast({
            title: "Error", 
            description: "Failed to set up vendor profile. Please contact support.",
            variant: "destructive"
          });
          return;
        }
        
        toast({
          title: "Success",
          description: "Vendor profile set up successfully!",
        });
        return;
      }

      // This will be implemented once the services table structure is confirmed
      toast({
        title: "Info",
        description: "Service management will be available once the database is properly configured",
      });

      setShowServiceDialog(false);
      resetServiceForm();
    } catch (error) {
      console.error('Error saving service:', error);
      toast({
        title: "Error",
        description: "Failed to save service",
        variant: "destructive"
      });
    }
  };

  const resetServiceForm = () => {
    setServiceForm({
      name: '',
      description: '',
      category: 'interior_design',
      base_price: 0,
      hourly_rate: 0,
      is_available: true
    });
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchVendorServices(), fetchVendorBookings()]);
      setLoading(false);
    };
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Service Management</h1>
          <p className="text-muted-foreground mt-2">
            Manage your home services and bookings
          </p>
        </div>
        <Button onClick={() => setShowServiceDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add New Service
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              {formatCurrency(0)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Bookings</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              0
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Services</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {services.length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              0.0
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="services">My Services</TabsTrigger>
          <TabsTrigger value="bookings">Bookings</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Getting Started</CardTitle>
              <CardDescription>Set up your home service business</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center py-8">
                <div className="text-6xl mb-4">🔧</div>
                <h3 className="text-xl font-semibold mb-2">Welcome to Service Management</h3>
                <p className="text-muted-foreground mb-4">
                  Start by adding your first service to begin receiving bookings from customers.
                </p>
                <Button onClick={() => setShowServiceDialog(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Service
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Services Tab */}
        <TabsContent value="services" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>My Services</CardTitle>
                  <CardDescription>Manage your service offerings</CardDescription>
                </div>
                <Button onClick={() => setShowServiceDialog(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Service
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {services.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📋</div>
                  <h3 className="text-xl font-semibold mb-2">No services yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Create your first service to start receiving bookings
                  </p>
                  <Button onClick={() => setShowServiceDialog(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Service
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {services.map((service) => (
                    <Card key={service.id}>
                      <CardContent className="p-6">
                        <h3 className="font-semibold text-lg mb-2">{service.name}</h3>
                        <p className="text-muted-foreground text-sm mb-4">{service.description}</p>
                        <div className="flex justify-between items-center">
                          <span className="font-medium">{formatCurrency(service.base_price)}</span>
                          <Switch checked={service.is_available} disabled />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Bookings Tab */}
        <TabsContent value="bookings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Service Bookings</CardTitle>
              <CardDescription>Manage your service bookings</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📅</div>
                <h3 className="text-xl font-semibold mb-2">No bookings yet</h3>
                <p className="text-muted-foreground">
                  Your service bookings will appear here once customers start booking your services
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Service Dialog */}
      <Dialog open={showServiceDialog} onOpenChange={setShowServiceDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add New Service</DialogTitle>
            <DialogDescription>
              Create a new service offering for your customers
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Service Name *</Label>
              <Input
                id="name"
                value={serviceForm.name}
                onChange={(e) => setServiceForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Professional House Cleaning"
              />
            </div>

            <div>
              <Label htmlFor="category">Category *</Label>
              <Select
                value={serviceForm.category}
                onValueChange={(value) => setServiceForm(prev => ({ ...prev, category: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {serviceCategories.map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={serviceForm.description}
                onChange={(e) => setServiceForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe your service in detail..."
                rows={4}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="base_price">Base Price (₦) *</Label>
                <Input
                  id="base_price"
                  type="number"
                  value={serviceForm.base_price}
                  onChange={(e) => setServiceForm(prev => ({ ...prev, base_price: Number(e.target.value) }))}
                  placeholder="10000"
                />
              </div>
              <div>
                <Label htmlFor="hourly_rate">Hourly Rate (₦)</Label>
                <Input
                  id="hourly_rate"
                  type="number"
                  value={serviceForm.hourly_rate}
                  onChange={(e) => setServiceForm(prev => ({ ...prev, hourly_rate: Number(e.target.value) }))}
                  placeholder="5000"
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="is_available"
                checked={serviceForm.is_available}
                onCheckedChange={(checked) => setServiceForm(prev => ({ ...prev, is_available: checked }))}
              />
              <Label htmlFor="is_available">Service Available</Label>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <Button variant="outline" onClick={() => {
              setShowServiceDialog(false);
              resetServiceForm();
            }}>
              Cancel
            </Button>
            <Button onClick={handleSaveService}>
              Create Service
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};