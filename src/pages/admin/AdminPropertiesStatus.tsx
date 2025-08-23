import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Search, BarChart3, TrendingUp, AlertTriangle, CheckCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface PropertyStatus {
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
  updated_at: string;
  is_verified: boolean;
  last_status_change?: string;
  days_in_current_status?: number;
}

export default function AdminPropertiesStatus() {
  const [properties, setProperties] = useState<PropertyStatus[]>([]);
  const [filteredProperties, setFilteredProperties] = useState<PropertyStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [typeFilter, setTypeFilter] = useState<string>("");
  const { toast } = useToast();

  useEffect(() => {
    fetchProperties();
  }, []);

  useEffect(() => {
    filterProperties();
  }, [properties, searchTerm, statusFilter, typeFilter]);

  const fetchProperties = async () => {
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
        .order('updated_at', { ascending: false });

      if (error) throw error;

      const transformedData = (data || []).map(property => {
        const statusChangeDate = property.status_updated_at || property.updated_at;
        const daysInStatus = Math.floor((Date.now() - new Date(statusChangeDate).getTime()) / (1000 * 60 * 60 * 24));
        
        return {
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
          updated_at: property.updated_at,
          is_verified: property.is_verified,
          last_status_change: statusChangeDate,
          days_in_current_status: daysInStatus
        };
      }) as PropertyStatus[];

      setProperties(transformedData);
    } catch (error) {
      console.error('Error fetching properties:', error);
      toast({
        title: "Error",
        description: "Failed to fetch properties",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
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
      filtered = filtered.filter(property => property.property_status === statusFilter);
    }

    if (typeFilter && typeFilter !== "all-types") {
      filtered = filtered.filter(property => property.property_type === typeFilter);
    }

    setFilteredProperties(filtered);
  };

  const handleStatusChange = async (propertyId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('properties')
        .update({ 
          property_status: newStatus,
          status_updated_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('id', propertyId);

      if (error) throw error;

      setProperties(prev => prev.map(property => 
        property.id === propertyId 
          ? { 
              ...property, 
              property_status: newStatus,
              last_status_change: new Date().toISOString(),
              days_in_current_status: 0,
              updated_at: new Date().toISOString()
            }
          : property
      ));

      toast({
        title: "Success",
        description: "Property status updated successfully"
      });
    } catch (error) {
      console.error('Error updating property status:', error);
      toast({
        title: "Error",
        description: "Failed to update property status",
        variant: "destructive"
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const statusColors = {
      'available': 'bg-success text-success-foreground',
      'sold': 'bg-blue-500 text-white',
      'rented': 'bg-green-600 text-white',
      'pending': 'bg-warning text-warning-foreground',
      'under_contract': 'bg-orange-500 text-white',
      'maintenance': 'bg-purple-500 text-white',
      'withdrawn': 'bg-destructive text-destructive-foreground',
      'inactive': 'bg-muted text-muted-foreground',
      'rejected': 'bg-red-600 text-white'
    };

    return (
      <Badge className={statusColors[status as keyof typeof statusColors] || statusColors.pending}>
        {status}
      </Badge>
    );
  };

  const getStatusIcon = (status: string, daysInStatus: number) => {
    if (daysInStatus > 30) {
      return <AlertTriangle className="h-4 w-4 text-orange-500" />;
    }
    if (status === 'available') {
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    }
    return null;
  };

  const calculateStats = () => {
    const statusCounts = properties.reduce((acc, property) => {
      const status = property.property_status;
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const staleProperties = properties.filter(p => (p.days_in_current_status || 0) > 30);
    const recentUpdates = properties.filter(p => {
      const daysSinceUpdate = Math.floor((Date.now() - new Date(p.updated_at).getTime()) / (1000 * 60 * 60 * 24));
      return daysSinceUpdate <= 7;
    });

    return {
      total: properties.length,
      available: statusCounts['available'] || 0,
      sold: statusCounts['sold'] || 0,
      rented: statusCounts['rented'] || 0,
      pending: statusCounts['pending'] || 0,
      staleProperties: staleProperties.length,
      recentUpdates: recentUpdates.length,
      statusCounts
    };
  };

  const stats = calculateStats();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="border-b pb-4">
          <h1 className="text-2xl font-bold text-foreground">Property Status Management</h1>
          <p className="text-muted-foreground">Monitor and update property statuses across the platform</p>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="animate-pulse">Loading properties...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Property Status Management</h1>
        <p className="text-muted-foreground">Monitor and update property statuses across the platform</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Properties</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">Across all statuses</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.available}</div>
            <p className="text-xs text-muted-foreground">Ready for booking/sale</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recent Updates</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.recentUpdates}</div>
            <p className="text-xs text-muted-foreground">Updated in last 7 days</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Stale Properties</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.staleProperties}</div>
            <p className="text-xs text-muted-foreground">30+ days same status</p>
          </CardContent>
        </Card>
      </div>

      {/* Status Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Status Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Object.entries(stats.statusCounts).map(([status, count]) => (
              <div key={status} className="text-center">
                <div className="text-2xl font-bold">{count}</div>
                <div className="text-sm text-muted-foreground capitalize">{status}</div>
                {getStatusBadge(status)}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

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
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all-statuses">All Statuses</SelectItem>
                <SelectItem value="available">Available</SelectItem>
                <SelectItem value="sold">Sold</SelectItem>
                <SelectItem value="rented">Rented</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="under_contract">Under Contract</SelectItem>
                <SelectItem value="maintenance">Maintenance</SelectItem>
                <SelectItem value="withdrawn">Withdrawn</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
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
                <TableHead>Days in Status</TableHead>
                <TableHead>Last Updated</TableHead>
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
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getStatusBadge(property.property_status)}
                      {getStatusIcon(property.property_status, property.days_in_current_status || 0)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className={`text-sm ${(property.days_in_current_status || 0) > 30 ? 'text-orange-600 font-medium' : ''}`}>
                      {property.days_in_current_status || 0} days
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      {new Date(property.updated_at).toLocaleDateString()}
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
                          onClick={() => handleStatusChange(property.id, 'available')}
                        >
                          Mark Available
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleStatusChange(property.id, 'sold')}
                        >
                          Mark Sold
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleStatusChange(property.id, 'rented')}
                        >
                          Mark Rented
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleStatusChange(property.id, 'maintenance')}
                        >
                          Mark Maintenance
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleStatusChange(property.id, 'under_contract')}
                        >
                          Mark Under Contract
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleStatusChange(property.id, 'withdrawn')}
                        >
                          Mark Withdrawn
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleStatusChange(property.id, 'inactive')}
                        >
                          Mark Inactive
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
              <p className="text-muted-foreground">No properties found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}