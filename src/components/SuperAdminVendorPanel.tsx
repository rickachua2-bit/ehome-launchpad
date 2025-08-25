import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Package, 
  Search, 
  Filter, 
  Eye,
  TrendingUp,
  Users,
  ShieldCheck,
  ShieldX,
  Crown,
  Star,
  AlertCircle,
  CheckCircle,
  XCircle,
  ArrowUp,
  ArrowDown,
  Ban,
  Play
} from 'lucide-react';
import { VendorDetailModal } from './VendorDetailModal';
import { VendorAnalyticsDashboard } from './VendorAnalyticsDashboard';

interface Vendor {
  id: string;
  business_name: string;
  contact_person?: string;
  email: string;
  phone: string;
  business_type: string;
  rating?: number;
  total_reviews?: number;
  created_at: string;
  updated_at: string;
  is_verified: boolean;
  is_active: boolean;
  subscription_tier: string;
  kyc_status?: 'pending' | 'verified' | 'rejected';
  government_id_type?: string;
  government_id_number?: string;
  address?: string;
  description?: string;
  user_id?: string;
  products_count?: number;
  wallet_balance?: number;
}

export function SuperAdminVendorPanel() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [tierFilter, setTierFilter] = useState<string>('all');
  const [kycFilter, setKycFilter] = useState<string>('all');
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [processingAction, setProcessingAction] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('vendors')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Get products count for each vendor
      const vendorsWithCounts = await Promise.all(
        (data || []).map(async (vendor) => {
          const { count } = await supabase
            .from('products')
            .select('*', { count: 'exact', head: true })
            .eq('vendor_id', vendor.id)
            .eq('is_available', true);
          
          return { 
            ...vendor, 
            products_count: count || 0,
            kyc_status: 'pending' as const,
            contact_person: vendor.contact_person || vendor.business_name
          };
        })
      );

      setVendors(vendorsWithCounts as Vendor[]);
    } catch (error) {
      console.error('Error fetching vendors:', error);
      toast({
        title: "Error",
        description: "Failed to load vendors. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleTierChange = async (vendorId: string, newTier: string, currentTier: string) => {
    try {
      setProcessingAction(vendorId);
      
      const { error } = await supabase
        .from('vendors')
        .update({ 
          subscription_tier: newTier,
          tier_upgraded_at: new Date().toISOString(),
          updated_at: new Date().toISOString() 
        })
        .eq('id', vendorId);

      if (error) throw error;

      // Log the admin action
      await supabase.rpc('log_vendor_admin_action', {
        p_vendor_id: vendorId,
        p_admin_id: (await supabase.auth.getUser()).data.user?.id,
        p_action_type: newTier > currentTier ? 'tier_upgrade' : 'tier_downgrade',
        p_previous_value: currentTier,
        p_new_value: newTier
      });

      // Send notification email
      await supabase.functions.invoke('vendor-tier-notification', {
        body: { vendorId, newTier }
      });

      setVendors(prevVendors =>
        prevVendors.map(vendor =>
          vendor.id === vendorId ? { ...vendor, subscription_tier: newTier } : vendor
        )
      );

      toast({
        title: "Success",
        description: `Vendor tier updated to ${getTierLabel(newTier)}`,
      });
    } catch (error) {
      console.error('Error updating vendor tier:', error);
      toast({
        title: "Error",
        description: "Failed to update vendor tier. Please try again.",
        variant: "destructive",
      });
    } finally {
      setProcessingAction(null);
    }
  };

  const handleStatusChange = async (vendorId: string, newStatus: boolean) => {
    try {
      setProcessingAction(vendorId);
      
      const { error } = await supabase
        .from('vendors')
        .update({ 
          is_active: newStatus,
          updated_at: new Date().toISOString() 
        })
        .eq('id', vendorId);

      if (error) throw error;

      // Log the admin action
      await supabase.rpc('log_vendor_admin_action', {
        p_vendor_id: vendorId,
        p_admin_id: (await supabase.auth.getUser()).data.user?.id,
        p_action_type: newStatus ? 'reinstate' : 'suspend',
        p_previous_value: (!newStatus).toString(),
        p_new_value: newStatus.toString()
      });

      setVendors(prevVendors =>
        prevVendors.map(vendor =>
          vendor.id === vendorId ? { ...vendor, is_active: newStatus } : vendor
        )
      );

      toast({
        title: "Success",
        description: `Vendor ${newStatus ? 'reinstated' : 'suspended'} successfully`,
      });
    } catch (error) {
      console.error('Error updating vendor status:', error);
      toast({
        title: "Error",
        description: "Failed to update vendor status. Please try again.",
        variant: "destructive",
      });
    } finally {
      setProcessingAction(null);
    }
  };

  const handleKycStatusChange = async (vendorId: string, newKycStatus: string) => {
    try {
      setProcessingAction(vendorId);
      
      const { error } = await supabase
        .from('vendors')
        .update({ 
          kyc_status: newKycStatus,
          is_verified: newKycStatus === 'verified',
          updated_at: new Date().toISOString() 
        })
        .eq('id', vendorId);

      if (error) throw error;

      // Log the admin action
      await supabase.rpc('log_vendor_admin_action', {
        p_vendor_id: vendorId,
        p_admin_id: (await supabase.auth.getUser()).data.user?.id,
        p_action_type: newKycStatus === 'verified' ? 'verification_approve' : 'verification_reject',
        p_new_value: newKycStatus
      });

      setVendors(prevVendors =>
        prevVendors.map(vendor =>
          vendor.id === vendorId ? { ...vendor, kyc_status: newKycStatus as any, is_verified: newKycStatus === 'verified' } : vendor
        )
      );

      toast({
        title: "Success",
        description: `KYC status updated to ${newKycStatus}`,
      });
    } catch (error) {
      console.error('Error updating KYC status:', error);
      toast({
        title: "Error",
        description: "Failed to update KYC status. Please try again.",
        variant: "destructive",
      });
    } finally {
      setProcessingAction(null);
    }
  };

  const filteredVendors = vendors.filter(vendor => {
    const matchesSearch = vendor.business_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         vendor.contact_person?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         vendor.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'active' && vendor.is_active) ||
                         (statusFilter === 'suspended' && !vendor.is_active);
    const matchesTier = tierFilter === 'all' || vendor.subscription_tier === tierFilter;
    const matchesKyc = kycFilter === 'all' || vendor.kyc_status === kycFilter;
    return matchesSearch && matchesStatus && matchesTier && matchesKyc;
  });

  const getTierBadge = (tier: string) => {
    switch (tier) {
      case 'tier_1_basic':
        return { label: 'Basic', color: 'bg-muted text-muted-foreground border-muted' };
      case 'tier_2_verified':
        return { label: 'Verified', color: 'bg-success/10 text-success border-success/20' };
      case 'tier_3_trusted':
        return { label: 'Trusted', color: 'bg-warning/10 text-warning border-warning/20' };
      default:
        return { label: 'Basic', color: 'bg-muted text-muted-foreground border-muted' };
    }
  };

  const getTierLabel = (tier: string) => {
    switch (tier) {
      case 'tier_1_basic': return 'Basic';
      case 'tier_2_verified': return 'Verified';
      case 'tier_3_trusted': return 'Trusted';
      default: return 'Basic';
    }
  };

  const getKycBadge = (status: string) => {
    switch (status) {
      case 'verified':
        return { label: 'Verified', color: 'bg-success/10 text-success border-success/20', icon: CheckCircle };
      case 'pending':
        return { label: 'Pending', color: 'bg-warning/10 text-warning border-warning/20', icon: AlertCircle };
      case 'rejected':
        return { label: 'Rejected', color: 'bg-destructive/10 text-destructive border-destructive/20', icon: XCircle };
      default:
        return { label: 'Pending', color: 'bg-warning/10 text-warning border-warning/20', icon: AlertCircle };
    }
  };

  // Summary stats
  const stats = {
    totalVendors: vendors.length,
    activeVendors: vendors.filter(v => v.is_active).length,
    suspendedVendors: vendors.filter(v => !v.is_active).length,
    verifiedVendors: vendors.filter(v => v.kyc_status === 'verified').length,
    pendingVendors: vendors.filter(v => v.kyc_status === 'pending').length,
    tier1Count: vendors.filter(v => v.subscription_tier === 'tier_1_basic').length,
    tier2Count: vendors.filter(v => v.subscription_tier === 'tier_2_verified').length,
    tier3Count: vendors.filter(v => v.subscription_tier === 'tier_3_trusted').length,
    averageRating: vendors.length > 0 ? (vendors.reduce((sum, v) => sum + (v.rating || 0), 0) / vendors.length).toFixed(1) : '0.0',
    totalProducts: vendors.reduce((sum, v) => sum + (v.products_count || 0), 0)
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded mb-4"></div>
          <div className="grid grid-cols-4 gap-4 mb-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-muted rounded"></div>
            ))}
          </div>
          <div className="h-64 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Vendors</p>
                <p className="text-2xl font-bold">{stats.totalVendors}</p>
                <p className="text-xs text-muted-foreground">
                  {stats.activeVendors} active, {stats.suspendedVendors} suspended
                </p>
              </div>
              <Package className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">KYC Status</p>
                <p className="text-2xl font-bold text-success">{stats.verifiedVendors}</p>
                <p className="text-xs text-muted-foreground">
                  {stats.pendingVendors} pending verification
                </p>
              </div>
              <ShieldCheck className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Tier Distribution</p>
                <div className="flex items-center gap-1 text-sm">
                  <span className="text-muted-foreground">{stats.tier1Count}</span>
                  <span className="text-success">{stats.tier2Count}</span>
                  <span className="text-warning">{stats.tier3Count}</span>
                </div>
                <p className="text-xs text-muted-foreground">Basic / Verified / Trusted</p>
              </div>
              <Crown className="w-8 h-8 text-warning" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Products</p>
                <p className="text-2xl font-bold">{stats.totalProducts}</p>
                <p className="text-xs text-muted-foreground">
                  Avg rating: {stats.averageRating}/5.0
                </p>
              </div>
              <Star className="w-8 h-8 text-warning" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="management" className="space-y-6">
        <TabsList>
          <TabsTrigger value="management">Vendor Management</TabsTrigger>
          <TabsTrigger value="analytics">Analytics Dashboard</TabsTrigger>
        </TabsList>

        <TabsContent value="management" className="space-y-6">
          {/* Filters and Search */}
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="w-5 h-5" />
                Super Admin Vendor Control Panel
              </CardTitle>
              <CardDescription>
                Manage vendor tiers, verification status, and permissions with full administrative control
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col lg:flex-row gap-4 mb-6">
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
                  <SelectTrigger className="w-full lg:w-40">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={tierFilter} onValueChange={setTierFilter}>
                  <SelectTrigger className="w-full lg:w-40">
                    <SelectValue placeholder="Tier" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Tiers</SelectItem>
                    <SelectItem value="tier_1_basic">Basic</SelectItem>
                    <SelectItem value="tier_2_verified">Verified</SelectItem>
                    <SelectItem value="tier_3_trusted">Trusted</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={kycFilter} onValueChange={setKycFilter}>
                  <SelectTrigger className="w-full lg:w-40">
                    <SelectValue placeholder="KYC" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All KYC</SelectItem>
                    <SelectItem value="verified">Verified</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Vendors Table */}
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Vendor Details</TableHead>
                      <TableHead>Tier & KYC</TableHead>
                      <TableHead>Products</TableHead>
                      <TableHead>Performance</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                  {filteredVendors.map((vendor) => {
                      const tierBadge = getTierBadge(vendor.subscription_tier);
                      const kycBadge = getKycBadge(vendor.kyc_status || 'pending');
                      const KycIcon = kycBadge.icon;
                      
                      return (
                        <TableRow key={vendor.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{vendor.business_name || 'N/A'}</p>
                              <p className="text-sm text-muted-foreground">{vendor.email}</p>
                              <p className="text-xs text-muted-foreground">
                                ID: {vendor.government_id_type} - {vendor.government_id_number}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-2">
                              <Badge className={tierBadge.color}>
                                {tierBadge.label}
                              </Badge>
                              <Badge className={kycBadge.color}>
                                <KycIcon className="w-3 h-3 mr-1" />
                                {kycBadge.label}
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium">{vendor.products_count || 0}</p>
                               <p className="text-xs text-muted-foreground">
                                 Max: {vendor.subscription_tier === 'tier_1_basic' ? '20' : 
                                      vendor.subscription_tier === 'tier_2_verified' ? '50' : '∞'}
                               </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 text-sm">
                                <Star className="w-3 h-3 text-warning" />
                                {vendor.rating?.toFixed(1) || '0.0'}/5.0
                              </div>
                              <div className="flex items-center gap-2 text-sm">
                                <Users className="w-3 h-3" />
                                {vendor.total_reviews || 0} reviews
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge 
                              className={vendor.is_active 
                                ? 'bg-success/10 text-success border-success/20' 
                                : 'bg-destructive/10 text-destructive border-destructive/20'
                              }
                            >
                              {vendor.is_active ? 'Active' : 'Suspended'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              {/* Tier Management */}
                               <div className="flex gap-1">
                                 {vendor.subscription_tier !== 'tier_3_trusted' && (
                                   <Button
                                     size="sm"
                                     variant="outline"
                                     onClick={() => handleTierChange(
                                       vendor.id, 
                                       vendor.subscription_tier === 'tier_1_basic' ? 'tier_2_verified' : 'tier_3_trusted',
                                       vendor.subscription_tier
                                     )}
                                     disabled={processingAction === vendor.id}
                                     className="h-8 px-2"
                                   >
                                     <ArrowUp className="w-3 h-3" />
                                   </Button>
                                 )}
                                 {vendor.subscription_tier !== 'tier_1_basic' && (
                                   <Button
                                     size="sm"
                                     variant="outline"
                                     onClick={() => handleTierChange(
                                       vendor.id, 
                                       vendor.subscription_tier === 'tier_3_trusted' ? 'tier_2_verified' : 'tier_1_basic',
                                       vendor.subscription_tier
                                     )}
                                     disabled={processingAction === vendor.id}
                                     className="h-8 px-2"
                                   >
                                     <ArrowDown className="w-3 h-3" />
                                   </Button>
                                 )}
                               </div>

                              {/* KYC Status */}
                              {vendor.kyc_status === 'pending' && (
                                <div className="flex gap-1">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleKycStatusChange(vendor.id, 'verified')}
                                    disabled={processingAction === vendor.id}
                                    className="h-8 px-2 text-success"
                                  >
                                    <CheckCircle className="w-3 h-3" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleKycStatusChange(vendor.id, 'rejected')}
                                    disabled={processingAction === vendor.id}
                                    className="h-8 px-2 text-destructive"
                                  >
                                    <XCircle className="w-3 h-3" />
                                  </Button>
                                </div>
                              )}

                              {/* Status Control */}
                              {vendor.is_active ? (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleStatusChange(vendor.id, false)}
                                  disabled={processingAction === vendor.id}
                                  className="h-8 px-2 text-destructive"
                                >
                                  <Ban className="w-3 h-3" />
                                </Button>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleStatusChange(vendor.id, true)}
                                  disabled={processingAction === vendor.id}
                                  className="h-8 px-2 text-success"
                                >
                                  <Play className="w-3 h-3" />
                                </Button>
                              )}

                              {/* View Details */}
                              <Button 
                                size="sm" 
                                variant="outline" 
                                onClick={() => setSelectedVendor(vendor)}
                                className="h-8 px-2"
                              >
                                <Eye className="w-3 h-3" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <VendorAnalyticsDashboard />
        </TabsContent>
      </Tabs>

      {/* Vendor Detail Modal */}
      {selectedVendor && (
        <VendorDetailModal
          vendor={selectedVendor}
          isOpen={!!selectedVendor}
          onClose={() => setSelectedVendor(null)}
          onVendorUpdate={fetchVendors}
        />
      )}
    </div>
  );
}