import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { 
  Users, 
  Search, 
  Filter, 
  Download, 
  Star, 
  ShoppingCart, 
  Calendar,
  Edit,
  Mail,
  Phone,
  MessageCircle
} from 'lucide-react';

interface VendorCustomer {
  id: string;
  customer_id: string;
  customer_name: string;
  customer_email: string;
  customer_phone?: string;
  customer_type: 'vip' | 'returning' | 'new';
  total_orders: number;
  total_spent: number;
  last_order_date?: string;
  notes?: string;
  created_at: string;
}

export default function VendorCustomers() {
  const [customers, setCustomers] = useState<VendorCustomer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [selectedCustomer, setSelectedCustomer] = useState<VendorCustomer | null>(null);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [notes, setNotes] = useState('');
  const [customerType, setCustomerType] = useState<'vip' | 'returning' | 'new'>('new');
  const { toast } = useToast();

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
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
        .from('vendor_customers')
        .select('*')
        .eq('vendor_id', vendor.id)
        .order('total_spent', { ascending: false });

      if (error) throw error;
      setCustomers((data as VendorCustomer[]) || []);
    } catch (error: any) {
      toast({
        title: "Error fetching customers",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const updateCustomer = async () => {
    if (!selectedCustomer) return;

    try {
      const { error } = await supabase
        .from('vendor_customers')
        .update({
          customer_type: customerType,
          notes: notes
        })
        .eq('id', selectedCustomer.id);

      if (error) throw error;

      toast({
        title: "Customer updated",
        description: "Customer information has been updated successfully."
      });

      setShowEditDialog(false);
      setSelectedCustomer(null);
      fetchCustomers();
    } catch (error: any) {
      toast({
        title: "Error updating customer",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const exportCustomers = () => {
    const csvContent = [
      ['Name', 'Email', 'Phone', 'Type', 'Total Orders', 'Total Spent', 'Last Order', 'Join Date'],
      ...filteredCustomers.map(customer => [
        customer.customer_name || 'N/A',
        customer.customer_email || 'N/A',
        customer.customer_phone || 'N/A',
        customer.customer_type,
        customer.total_orders.toString(),
        customer.total_spent.toString(),
        customer.last_order_date ? new Date(customer.last_order_date).toLocaleDateString() : 'Never',
        new Date(customer.created_at).toLocaleDateString()
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'customers.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const getCustomerTypeColor = (type: string) => {
    switch (type) {
      case 'vip': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'returning': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'new': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const filteredCustomers = customers.filter(customer => {
    const matchesSearch = customer.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         customer.customer_email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || !filterType || customer.customer_type === filterType;
    return matchesSearch && matchesType;
  });

  const stats = {
    total: customers.length,
    vip: customers.filter(c => c.customer_type === 'vip').length,
    returning: customers.filter(c => c.customer_type === 'returning').length,
    new: customers.filter(c => c.customer_type === 'new').length,
    totalRevenue: customers.reduce((sum, c) => sum + c.total_spent, 0)
  };

  const handleEditCustomer = (customer: VendorCustomer) => {
    setSelectedCustomer(customer);
    setCustomerType(customer.customer_type);
    setNotes(customer.notes || '');
    setShowEditDialog(true);
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-24 bg-gray-200 rounded-lg"></div>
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
          <h1 className="text-2xl font-bold text-gray-900">Customer Management</h1>
          <p className="text-gray-600 mt-1">Manage your customer relationships</p>
        </div>
        <Button onClick={exportCustomers} variant="outline">
          <Download className="w-4 h-4 mr-2" />
          Export CSV
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Customers</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <Users className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">VIP Customers</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.vip}</p>
              </div>
              <Star className="w-8 h-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Returning</p>
                <p className="text-2xl font-bold text-blue-600">{stats.returning}</p>
              </div>
              <ShoppingCart className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-green-600">₦{stats.totalRevenue.toLocaleString()}</p>
              </div>
              <Calendar className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                <Input
                  placeholder="Search customers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="vip">VIP</SelectItem>
                <SelectItem value="returning">Returning</SelectItem>
                <SelectItem value="new">New</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Customers List */}
      {filteredCustomers.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Customers ({filteredCustomers.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredCustomers.map((customer) => (
                <div key={customer.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                      <Users className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="font-semibold text-gray-900">
                          {customer.customer_name || 'Anonymous Customer'}
                        </h3>
                        <Badge className={getCustomerTypeColor(customer.customer_type)}>
                          {customer.customer_type.toUpperCase()}
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                        {customer.customer_email && (
                          <div className="flex items-center">
                            <Mail className="w-4 h-4 mr-1" />
                            {customer.customer_email}
                          </div>
                        )}
                        {customer.customer_phone && (
                          <div className="flex items-center">
                            <Phone className="w-4 h-4 mr-1" />
                            {customer.customer_phone}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-6">
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">{customer.total_orders} orders</p>
                      <p className="text-sm text-gray-600">₦{customer.total_spent.toLocaleString()} spent</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">Last order:</p>
                      <p className="text-sm font-medium">
                        {customer.last_order_date 
                          ? new Date(customer.last_order_date).toLocaleDateString()
                          : 'Never'
                        }
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        <MessageCircle className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleEditCustomer(customer)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="text-center py-12">
            <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {searchTerm || filterType ? 'No customers found' : 'No customers yet'}
            </h3>
            <p className="text-gray-600">
              {searchTerm || filterType 
                ? 'Try adjusting your search or filters'
                : 'Customers will appear here when they make their first purchase'
              }
            </p>
          </CardContent>
        </Card>
      )}

      {/* Edit Customer Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Customer</DialogTitle>
          </DialogHeader>
          {selectedCustomer && (
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-gray-900">{selectedCustomer.customer_name}</h4>
                <p className="text-sm text-gray-600">{selectedCustomer.customer_email}</p>
              </div>
              
              <div>
                <Label htmlFor="customerType">Customer Type</Label>
                <Select value={customerType} onValueChange={(value: 'vip' | 'returning' | 'new') => setCustomerType(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="returning">Returning</SelectItem>
                    <SelectItem value="vip">VIP</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add any notes about this customer..."
                  rows={3}
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <Button variant="outline" onClick={() => setShowEditDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={updateCustomer}>
                  Save Changes
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}