import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Truck, 
  Search, 
  MapPin, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Eye,
  DollarSign,
  TrendingUp,
  Users,
  Package,
  AlertTriangle
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { AdminLogisticsLeaderboard } from '@/components/AdminLogisticsLeaderboard';

interface LogisticsProvider {
  id: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  category: 'kwik' | 'gig' | 'kobo360' | 'independent';
  status: 'pending' | 'approved' | 'suspended' | 'rejected';
  monthlyEarnings: number;
  totalTrips: number;
  activeBookings: number;
  rating: number;
  joinDate: string;
  serviceAreas: string[];
  vehicleCount: number;
  verificationStatus: 'verified' | 'unverified' | 'pending';
  licenseValid: boolean;
}

// Removed mock providers; data will be loaded from Supabase dynamically.

export function AdminLogisticsManagement() {
  const [providers, setProviders] = useState<LogisticsProvider[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const { toast } = useToast();

  useEffect(() => {
    loadProviders();
  }, []);

  async function loadProviders() {
    try {
      const { data: providersData, error: providersError } = await supabase
        .from('logistics_providers')
        .select('*')
        .order('created_at', { ascending: false });

      if (providersError) throw providersError;

      const { data: vehiclesData } = await supabase
        .from('vehicles')
        .select('provider_id');

      const monthStart = new Date();
      monthStart.setDate(1);
      monthStart.setHours(0,0,0,0);

      const { data: bookingsData } = await supabase
        .from('logistics_bookings')
        .select('provider_id,status,total_amount,created_at');

      const providersMapped: LogisticsProvider[] = (providersData || []).map((p: any) => {
        const providerVehicles = (vehiclesData || []).filter((v: any) => v.provider_id === p.id);
        const providerBookings = (bookingsData || []).filter((b: any) => b.provider_id === p.id);

        const monthlyEarnings = providerBookings
          .filter((b: any) => b.created_at && new Date(b.created_at) >= monthStart)
          .reduce((sum: number, b: any) => sum + (b.total_amount || 0), 0);

        const activeBookings = providerBookings
          .filter((b: any) => !['delivered', 'cancelled'].includes((b.status || '').toLowerCase()))
          .length;

        return {
          id: p.id,
          companyName: p.company_name ?? '',
          contactPerson: p.contact_person ?? '',
          email: p.email ?? '',
          phone: p.phone ?? '',
          category: (p.provider_type && p.provider_type !== 'local' ? (p.provider_type as any) : 'independent'),
          status: p.is_verified ? 'approved' : 'pending',
          monthlyEarnings,
          totalTrips: p.total_completed_jobs ?? 0,
          activeBookings,
          rating: p.rating ?? 0,
          joinDate: p.created_at ?? new Date().toISOString(),
          serviceAreas: p.service_areas ?? [],
          vehicleCount: providerVehicles.length,
          verificationStatus: p.is_verified ? 'verified' : 'unverified',
          licenseValid: true
        } as LogisticsProvider;
      });

      setProviders(providersMapped);
    } catch (err) {
      console.error('Failed loading providers', err);
      toast({
        title: 'Error',
        description: 'Failed to load providers',
        variant: 'destructive'
      });
    }
  }

  const filteredProviders = providers.filter(provider => {
    const matchesSearch = provider.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         provider.contactPerson.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         provider.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || provider.status === statusFilter;
    const matchesCategory = categoryFilter === 'all' || provider.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const handleStatusChange = (providerId: string, newStatus: 'approved' | 'suspended' | 'rejected') => {
    setProviders(prevProviders =>
      prevProviders.map(provider =>
        provider.id === providerId ? { ...provider, status: newStatus } : provider
      )
    );
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      approved: { variant: 'default' as const, color: 'bg-success/10 text-success border-success/20' },
      pending: { variant: 'secondary' as const, color: 'bg-accent/10 text-accent border-accent/20' },
      suspended: { variant: 'destructive' as const, color: 'bg-destructive/10 text-destructive border-destructive/20' },
      rejected: { variant: 'destructive' as const, color: 'bg-destructive/10 text-destructive border-destructive/20' }
    };
    
    return statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
  };

  const getCategoryLabel = (category: string) => {
    const categories = {
      kwik: 'Kwik Delivery',
      gig: 'GIG Logistics', 
      kobo360: 'Kobo360',
      independent: 'Independent'
    };
    return categories[category as keyof typeof categories] || category;
  };

  // Summary stats
  const stats = {
    totalProviders: providers.length,
    approvedProviders: providers.filter(p => p.status === 'approved').length,
    pendingApproval: providers.filter(p => p.status === 'pending').length,
    totalEarnings: providers.reduce((sum, p) => sum + p.monthlyEarnings, 0),
    activeBookings: providers.reduce((sum, p) => sum + p.activeBookings, 0),
    totalVehicles: providers.reduce((sum, p) => sum + p.vehicleCount, 0)
  };

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Providers</p>
                <p className="text-2xl font-bold">{stats.totalProviders}</p>
              </div>
              <Truck className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Approved</p>
                <p className="text-2xl font-bold text-success">{stats.approvedProviders}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Bookings</p>
                <p className="text-2xl font-bold text-accent">{stats.activeBookings}</p>
              </div>
              <Package className="w-8 h-8 text-accent" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Monthly Earnings</p>
                <p className="text-2xl font-bold">₦{(stats.totalEarnings / 100).toLocaleString()}</p>
              </div>
              <DollarSign className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Fleet Size</p>
                <p className="text-2xl font-bold">{stats.totalVehicles}</p>
              </div>
              <Truck className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-accent">{stats.pendingApproval}</p>
              </div>
              <Clock className="w-8 h-8 text-accent" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Truck className="w-5 h-5" />
            Logistics Provider Management
          </CardTitle>
          <CardDescription>
            Manage logistics providers, approve new partners, and monitor fleet operations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search providers by company name, contact, or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="kwik">Kwik Delivery</SelectItem>
                <SelectItem value="gig">GIG Logistics</SelectItem>
                <SelectItem value="kobo360">Kobo360</SelectItem>
                <SelectItem value="independent">Independent</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Providers Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Company Details</TableHead>
                  <TableHead>Contact Person</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Fleet & Performance</TableHead>
                  <TableHead>Service Areas</TableHead>
                  <TableHead>Monthly Earnings</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProviders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-muted-foreground">
                      No records available at this time.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredProviders.map((provider) => (
                    <TableRow key={provider.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{provider.companyName}</p>
                          <p className="text-sm text-muted-foreground">{provider.email}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge 
                              variant="outline" 
                              className={`text-xs ${
                                provider.verificationStatus === 'verified' 
                                  ? 'border-success text-success' 
                                  : provider.verificationStatus === 'pending'
                                  ? 'border-accent text-accent'
                                  : 'border-destructive text-destructive'
                              }`}
                            >
                              {provider.verificationStatus}
                            </Badge>
                            {!provider.licenseValid && (
                              <Badge variant="destructive" className="text-xs">
                                <AlertTriangle className="w-3 h-3 mr-1" />
                                Invalid License
                              </Badge>
                            )}
                          </div>
                        </div>
                      </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{provider.contactPerson}</p>
                        <p className="text-sm text-muted-foreground">{provider.phone}</p>
                        <p className="text-xs text-muted-foreground">
                          Joined: {new Date(provider.joinDate).toLocaleDateString()}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {getCategoryLabel(provider.category)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm">
                          <Truck className="w-3 h-3" />
                          {provider.vehicleCount} vehicles
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Package className="w-3 h-3" />
                          {provider.totalTrips} trips
                        </div>
                        <div className="flex items-center gap-2 text-sm text-accent">
                          <Clock className="w-3 h-3" />
                          {provider.activeBookings} active
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-accent">★</span>
                          {provider.rating}/5.0
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="max-w-32">
                        {provider.serviceAreas.slice(0, 2).map((area, index) => (
                          <Badge key={index} variant="outline" className="text-xs mr-1 mb-1">
                            {area}
                          </Badge>
                        ))}
                        {provider.serviceAreas.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{provider.serviceAreas.length - 2}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">₦{(provider.monthlyEarnings / 100).toLocaleString()}</p>
                        <div className="flex items-center gap-1 text-xs text-success">
                          <TrendingUp className="w-3 h-3" />
                          +15.3%
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusBadge(provider.status).color}>
                        {provider.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        {provider.status === 'pending' && (
                          <>
                            <Button
                              size="sm"
                              onClick={() => handleStatusChange(provider.id, 'approved')}
                              className="h-8"
                            >
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleStatusChange(provider.id, 'rejected')}
                              className="h-8"
                            >
                              <XCircle className="w-3 h-3 mr-1" />
                              Reject
                            </Button>
                          </>
                        )}
                        {provider.status === 'approved' && (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleStatusChange(provider.id, 'suspended')}
                            className="h-8"
                          >
                            <XCircle className="w-3 h-3 mr-1" />
                            Suspend
                          </Button>
                        )}
                        {provider.status === 'suspended' && (
                          <Button
                            size="sm"
                            onClick={() => handleStatusChange(provider.id, 'approved')}
                            className="h-8"
                          >
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Reactivate
                          </Button>
                        )}
                        <Button size="sm" variant="outline" className="h-8">
                          <Eye className="w-3 h-3" />
                        </Button>
                      </div>
                    </TableCell>
                   </TableRow>
                 ))
                )}
               </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Logistics Leaderboard */}
      <AdminLogisticsLeaderboard />

      {/* API Configuration */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle className="text-lg">Logistics API Keys Configuration</CardTitle>
          <CardDescription>
            Manage API keys for Kwik Delivery, GIG Logistics, Kobo360, and other logistics partners
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Kwik Delivery API Key */}
            <div className="p-4 border rounded-lg space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Truck className="w-5 h-5 text-primary" />
                  <p className="font-medium">Kwik Delivery API Key</p>
                </div>
                <Badge variant="outline" className="bg-muted text-muted-foreground border-muted">
                  Not Configured
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Integration with Kwik for last-mile delivery services
              </p>
              <p className="text-xs text-muted-foreground italic">
                To configure this key, use the chat to request an API key update
              </p>
            </div>

            {/* GIG Logistics API Key */}
            <div className="p-4 border rounded-lg space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Truck className="w-5 h-5 text-primary" />
                  <p className="font-medium">GIG Logistics API Key</p>
                </div>
                <Badge variant="outline" className="bg-muted text-muted-foreground border-muted">
                  Not Configured
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Integration with GIG Logistics for nationwide delivery
              </p>
              <p className="text-xs text-muted-foreground italic">
                To configure this key, use the chat to request an API key update
              </p>
            </div>

            {/* Kobo360 API Key */}
            <div className="p-4 border rounded-lg space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Truck className="w-5 h-5 text-primary" />
                  <p className="font-medium">Kobo360 API Key</p>
                </div>
                <Badge variant="outline" className="bg-muted text-muted-foreground border-muted">
                  Not Configured
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Integration with Kobo360 for freight and cargo logistics
              </p>
              <p className="text-xs text-muted-foreground italic">
                To configure this key, use the chat to request an API key update
              </p>
            </div>

            {/* Google Maps API */}
            <div className="p-4 border rounded-lg space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary" />
                  <p className="font-medium">Google Maps API Key</p>
                </div>
                <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Configured
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Used for route optimization, tracking, and location services
              </p>
              <p className="text-xs text-muted-foreground italic">
                To update this key, use the chat to request an API key update
              </p>
            </div>

            <div className="p-4 bg-accent/10 rounded-lg">
              <p className="text-sm font-medium mb-1">Need to configure API keys?</p>
              <p className="text-xs text-muted-foreground">
                Simply type in the chat which API key you'd like to configure (e.g., "Add Kwik API key" or "Configure GIG Logistics API"), 
                and you'll be prompted with a secure form to enter the credentials.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}