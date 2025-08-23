import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Search, Clock, CheckCircle, XCircle, AlertCircle, Eye } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface PendingProperty {
  id: string;
  title: string;
  location: string;
  property_type: string;
  price: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  listing_type: string | null;
  property_status: string | null;
  availability: string;
  agent_name?: string;
  agent_id?: string;
  created_at: string;
  is_verified: boolean;
  verification_status?: string;
  pending_reason?: string;
}

export default function AdminPropertiesPending() {
  const [properties, setProperties] = useState<PendingProperty[]>([]);
  const [filteredProperties, setFilteredProperties] = useState<PendingProperty[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [typeFilter, setTypeFilter] = useState<string>("");
  const { toast } = useToast();

  useEffect(() => {
    fetchPendingProperties();
  }, []);

  useEffect(() => {
    filterProperties();
  }, [properties, searchTerm, statusFilter, typeFilter]);

  const fetchPendingProperties = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('properties')
        .select(`
          *,
          agents (
            name
          )
        `)
        .or('property_status.eq.pending,is_verified.eq.false,property_status.eq.under_review')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const transformedData = (data || []).map(property => ({
        id: property.id,
        title: property.title,
        location: property.location,
        property_type: property.property_type,
        price: property.price,
        bedrooms: property.bedrooms,
        bathrooms: property.bathrooms,
        listing_type: (property as any).listing_type || property.availability,
        property_status: property.property_status || property.availability,
        availability: property.availability,
        agent_name: property.agents?.name || 'Unassigned',
        agent_id: property.agent_id,
        created_at: property.created_at,
        is_verified: property.is_verified,
        verification_status: property.property_status === 'pending' ? 'pending_verification' :
                           property.property_status === 'under_review' ? 'under_review' :
                           !property.is_verified ? 'verification_required' : 'verified',
        pending_reason: getPendingReason(property)
      })) as PendingProperty[];

      setProperties(transformedData);
    } catch (error) {
      console.error('Error fetching pending properties:', error);
      toast({
        title: "Error",
        description: "Failed to fetch pending properties",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getPendingReason = (property: any) => {
    if (property.property_status === 'pending') return 'Awaiting admin approval';
    if (property.property_status === 'under_review') return 'Under administrative review';
    if (!property.is_verified) return 'Property verification required';
    return 'Status review needed';
  };

  const filterProperties = () => {
    let filtered = properties;

    if (searchTerm) {
      filtered = filtered.filter(property =>
        property.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        property.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        property.agent_name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter && statusFilter !== "all-statuses") {
      filtered = filtered.filter(property => property.verification_status === statusFilter);
    }

    if (typeFilter && typeFilter !== "all-types") {
      filtered = filtered.filter(property => property.property_type === typeFilter);
    }

    setFilteredProperties(filtered);
  };

  const handleApproveProperty = async (propertyId: string) => {
    try {
      const { error } = await supabase
        .from('properties')
        .update({ 
          property_status: 'available',
          is_verified: true,
          updated_at: new Date().toISOString()
        })
        .eq('id', propertyId);

      if (error) throw error;

      setProperties(prev => prev.filter(property => property.id !== propertyId));

      toast({
        title: "Success",
        description: "Property approved successfully"
      });
    } catch (error) {
      console.error('Error approving property:', error);
      toast({
        title: "Error",
        description: "Failed to approve property",
        variant: "destructive"
      });
    }
  };

  const handleRejectProperty = async (propertyId: string) => {
    try {
      const { error } = await supabase
        .from('properties')
        .update({ 
          property_status: 'rejected',
          is_verified: false,
          updated_at: new Date().toISOString()
        })
        .eq('id', propertyId);

      if (error) throw error;

      setProperties(prev => prev.filter(property => property.id !== propertyId));

      toast({
        title: "Success",
        description: "Property rejected successfully"
      });
    } catch (error) {
      console.error('Error rejecting property:', error);
      toast({
        title: "Error",
        description: "Failed to reject property",
        variant: "destructive"
      });
    }
  };

  const handleRequestMoreInfo = async (propertyId: string) => {
    try {
      const { error } = await supabase
        .from('properties')
        .update({ 
          property_status: 'needs_more_info',
          updated_at: new Date().toISOString()
        })
        .eq('id', propertyId);

      if (error) throw error;

      setProperties(prev => prev.map(property => 
        property.id === propertyId 
          ? { 
              ...property, 
              property_status: 'needs_more_info',
              verification_status: 'needs_more_info',
              pending_reason: 'Additional information requested'
            }
          : property
      ));

      toast({
        title: "Success",
        description: "More information requested from agent"
      });
    } catch (error) {
      console.error('Error requesting more info:', error);
      toast({
        title: "Error",
        description: "Failed to request more information",
        variant: "destructive"
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const statusColors = {
      'pending_verification': 'bg-warning text-warning-foreground',
      'under_review': 'bg-blue-500 text-white',
      'verification_required': 'bg-orange-500 text-white',
      'needs_more_info': 'bg-purple-500 text-white',
      'verified': 'bg-success text-success-foreground'
    };

    const statusLabels = {
      'pending_verification': 'Pending Verification',
      'under_review': 'Under Review',
      'verification_required': 'Verification Required',
      'needs_more_info': 'Needs More Info',
      'verified': 'Verified'
    };

    return (
      <Badge className={statusColors[status as keyof typeof statusColors] || statusColors.pending_verification}>
        {statusLabels[status as keyof typeof statusLabels] || status}
      </Badge>
    );
  };

  const calculateStats = () => {
    const pendingVerification = properties.filter(p => p.verification_status === 'pending_verification');
    const underReview = properties.filter(p => p.verification_status === 'under_review');
    const needsMoreInfo = properties.filter(p => p.verification_status === 'needs_more_info');
    const oldestPending = properties.length > 0 
      ? Math.max(...properties.map(p => Date.now() - new Date(p.created_at).getTime())) / (1000 * 60 * 60 * 24)
      : 0;

    return {
      total: properties.length,
      pendingVerification: pendingVerification.length,
      underReview: underReview.length,
      needsMoreInfo: needsMoreInfo.length,
      oldestPendingDays: Math.floor(oldestPending)
    };
  };

  const stats = calculateStats();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="border-b pb-4">
          <h1 className="text-2xl font-bold text-foreground">Pending Properties</h1>
          <p className="text-muted-foreground">Review and manage properties awaiting approval</p>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="animate-pulse">Loading pending properties...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Pending Properties</h1>
        <p className="text-muted-foreground">Review and manage properties awaiting approval</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Pending</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Verification</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingVerification}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Under Review</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.underReview}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Need More Info</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.needsMoreInfo}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Oldest Pending</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.oldestPendingDays} days</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search properties, location, or agent..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all-statuses">All Statuses</SelectItem>
                <SelectItem value="pending_verification">Pending Verification</SelectItem>
                <SelectItem value="under_review">Under Review</SelectItem>
                <SelectItem value="verification_required">Verification Required</SelectItem>
                <SelectItem value="needs_more_info">Needs More Info</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all-types">All Types</SelectItem>
                <SelectItem value="apartment">Apartment</SelectItem>
                <SelectItem value="house">House</SelectItem>
                <SelectItem value="studio">Studio</SelectItem>
                <SelectItem value="duplex">Duplex</SelectItem>
                <SelectItem value="bungalow">Bungalow</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Properties Table */}
      <Card>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Property</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Agent</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Pending Reason</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProperties.map((property) => (
                <TableRow key={property.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{property.title}</div>
                      <div className="text-sm text-muted-foreground">{property.location}</div>
                      <div className="text-xs text-muted-foreground">
                        {property.bedrooms}BR • {property.bathrooms}BA
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="capitalize">{property.property_type}</TableCell>
                  <TableCell>
                    <div className="font-medium">₦{property.price?.toLocaleString() || 'N/A'}</div>
                  </TableCell>
                  <TableCell>{property.agent_name}</TableCell>
                  <TableCell>{getStatusBadge(property.verification_status || 'pending_verification')}</TableCell>
                  <TableCell>
                    <div className="text-sm">{property.pending_reason}</div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      {new Date(property.created_at).toLocaleDateString()}
                      <div className="text-xs text-muted-foreground">
                        {Math.floor((Date.now() - new Date(property.created_at).getTime()) / (1000 * 60 * 60 * 24))} days ago
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem 
                          onClick={() => handleApproveProperty(property.id)}
                          className="text-green-600"
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Approve Property
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleRequestMoreInfo(property.id)}
                          className="text-blue-600"
                        >
                          <AlertCircle className="h-4 w-4 mr-2" />
                          Request More Info
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleRejectProperty(property.id)}
                          className="text-red-600"
                        >
                          <XCircle className="h-4 w-4 mr-2" />
                          Reject Property
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {filteredProperties.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No pending properties found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}