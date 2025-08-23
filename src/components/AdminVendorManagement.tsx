import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Package, 
  Search, 
  Filter, 
  MoreHorizontal, 
  CheckCircle, 
  XCircle, 
  Eye,
  DollarSign,
  TrendingUp,
  Users,
  ShoppingBag
} from 'lucide-react';

interface Vendor {
  id: string;
  businessName: string;
  ownerName: string;
  email: string;
  phone: string;
  category: 'furniture' | 'appliances' | 'home_services' | 'security';
  status: 'pending' | 'approved' | 'suspended' | 'rejected';
  monthlyEarnings: number;
  totalProducts: number;
  totalOrders: number;
  rating: number;
  joinDate: string;
  location: string;
  verificationStatus: 'verified' | 'unverified' | 'pending';
}

const mockVendors: Vendor[] = [
  {
    id: '1',
    businessName: 'Lagos Furniture Palace',
    ownerName: 'Adebayo Johnson',
    email: 'adebayo@lagospalace.ng',
    phone: '+234 803 456 7890',
    category: 'furniture',
    status: 'approved',
    monthlyEarnings: 2450000, // ₦24.5k in kobo
    totalProducts: 127,
    totalOrders: 89,
    rating: 4.7,
    joinDate: '2024-01-15',
    location: 'Lagos Island',
    verificationStatus: 'verified'
  },
  {
    id: '2',
    businessName: 'Abuja Home Appliances',
    ownerName: 'Fatima Mohammed',
    email: 'fatima@abujaappliances.ng',
    phone: '+234 806 123 4567',
    category: 'appliances',
    status: 'approved',
    monthlyEarnings: 3200000, // ₦32k in kobo
    totalProducts: 85,
    totalOrders: 156,
    rating: 4.9,
    joinDate: '2024-02-03',
    location: 'Wuse II, Abuja',
    verificationStatus: 'verified'
  },
  {
    id: '3',
    businessName: 'CleanPro Services',
    ownerName: 'Chinedu Okafor',
    email: 'chinedu@cleanpro.ng',
    phone: '+234 701 987 6543',
    category: 'home_services',
    status: 'pending',
    monthlyEarnings: 180000, // ₦1.8k in kobo
    totalProducts: 12,
    totalOrders: 23,
    rating: 4.3,
    joinDate: '2024-12-28',
    location: 'Ikeja, Lagos',
    verificationStatus: 'pending'
  },
  {
    id: '4',
    businessName: 'SecureNaija Systems',
    ownerName: 'Olumide Adelowo',
    email: 'olumide@securenaija.ng',
    phone: '+234 809 555 4321',
    category: 'security',
    status: 'suspended',
    monthlyEarnings: 0,
    totalProducts: 45,
    totalOrders: 67,
    rating: 3.8,
    joinDate: '2024-11-12',
    location: 'Victoria Island, Lagos',
    verificationStatus: 'unverified'
  }
];

export function AdminVendorManagement() {
  const [vendors, setVendors] = useState<Vendor[]>(mockVendors);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const filteredVendors = vendors.filter(vendor => {
    const matchesSearch = vendor.businessName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         vendor.ownerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         vendor.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || vendor.status === statusFilter;
    const matchesCategory = categoryFilter === 'all' || vendor.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const handleStatusChange = (vendorId: string, newStatus: 'approved' | 'suspended' | 'rejected') => {
    setVendors(prevVendors =>
      prevVendors.map(vendor =>
        vendor.id === vendorId ? { ...vendor, status: newStatus } : vendor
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
      furniture: 'Furniture & Decor',
      appliances: 'Home Appliances', 
      home_services: 'Home Services',
      security: 'Security Systems'
    };
    return categories[category as keyof typeof categories] || category;
  };

  // Summary stats
  const stats = {
    totalVendors: vendors.length,
    approvedVendors: vendors.filter(v => v.status === 'approved').length,
    pendingApproval: vendors.filter(v => v.status === 'pending').length,
    totalEarnings: vendors.reduce((sum, v) => sum + v.monthlyEarnings, 0),
    totalProducts: vendors.reduce((sum, v) => sum + v.totalProducts, 0)
  };

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Vendors</p>
                <p className="text-2xl font-bold">{stats.totalVendors}</p>
              </div>
              <Package className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Approved</p>
                <p className="text-2xl font-bold text-success">{stats.approvedVendors}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-success" />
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
              <Eye className="w-8 h-8 text-accent" />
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
                <p className="text-sm text-muted-foreground">Products Listed</p>
                <p className="text-2xl font-bold">{stats.totalProducts}</p>
              </div>
              <ShoppingBag className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            Vendor Management
          </CardTitle>
          <CardDescription>
            Manage vendor approvals, monitor performance, and handle vendor-related operations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search vendors by name, business, or email..."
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
                <SelectItem value="furniture">Furniture & Decor</SelectItem>
                <SelectItem value="appliances">Home Appliances</SelectItem>
                <SelectItem value="home_services">Home Services</SelectItem>
                <SelectItem value="security">Security Systems</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Vendors Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Business Details</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Performance</TableHead>
                  <TableHead>Monthly Earnings</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredVendors.map((vendor) => (
                  <TableRow key={vendor.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{vendor.businessName}</p>
                        <p className="text-sm text-muted-foreground">{vendor.email}</p>
                        <p className="text-xs text-muted-foreground">{vendor.location}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{vendor.ownerName}</p>
                        <p className="text-sm text-muted-foreground">{vendor.phone}</p>
                        <Badge 
                          variant="outline" 
                          className={`text-xs mt-1 ${
                            vendor.verificationStatus === 'verified' 
                              ? 'border-success text-success' 
                              : vendor.verificationStatus === 'pending'
                              ? 'border-accent text-accent'
                              : 'border-destructive text-destructive'
                          }`}
                        >
                          {vendor.verificationStatus}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {getCategoryLabel(vendor.category)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm">
                          <ShoppingBag className="w-3 h-3" />
                          {vendor.totalProducts} products
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Users className="w-3 h-3" />
                          {vendor.totalOrders} orders
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-accent">★</span>
                          {vendor.rating}/5.0
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">₦{(vendor.monthlyEarnings / 100).toLocaleString()}</p>
                        <div className="flex items-center gap-1 text-xs text-success">
                          <TrendingUp className="w-3 h-3" />
                          +12.5%
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusBadge(vendor.status).color}>
                        {vendor.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        {vendor.status === 'pending' && (
                          <>
                            <Button
                              size="sm"
                              onClick={() => handleStatusChange(vendor.id, 'approved')}
                              className="h-8"
                            >
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleStatusChange(vendor.id, 'rejected')}
                              className="h-8"
                            >
                              <XCircle className="w-3 h-3 mr-1" />
                              Reject
                            </Button>
                          </>
                        )}
                        {vendor.status === 'approved' && (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleStatusChange(vendor.id, 'suspended')}
                            className="h-8"
                          >
                            <XCircle className="w-3 h-3 mr-1" />
                            Suspend
                          </Button>
                        )}
                        {vendor.status === 'suspended' && (
                          <Button
                            size="sm"
                            onClick={() => handleStatusChange(vendor.id, 'approved')}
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
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}