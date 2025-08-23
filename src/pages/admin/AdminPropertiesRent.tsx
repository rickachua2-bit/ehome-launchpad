import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Search, Filter } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface RentProperty {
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
  created_at: string;
  rent_details?: {
    rent_amount: number;
    payment_frequency: string;
    security_deposit?: number;
  } | null;
}

export default function AdminPropertiesRent() {
  const [properties, setProperties] = useState<RentProperty[]>([]);
  const [filteredProperties, setFilteredProperties] = useState<RentProperty[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [typeFilter, setTypeFilter] = useState<string>("");
  const { toast } = useToast();

  useEffect(() => {
    fetchRentProperties();
  }, []);

  useEffect(() => {
    filterProperties();
  }, [properties, searchTerm, statusFilter, typeFilter]);

  const fetchRentProperties = async () => {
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
        .or('listing_type.eq.rent,listing_type.eq.rental,availability.eq.for_rent')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const transformedData = (data || []).map(property => ({
        ...property,
        agent_name: property.agents?.name || 'Unassigned',
        property_status: property.property_status || property.availability,
        listing_type: (property as any).listing_type || property.availability
      })) as RentProperty[];

      setProperties(transformedData);
    } catch (error) {
      console.error('Error fetching rent properties:', error);
      toast({
        title: "Error",
        description: "Failed to fetch rent properties",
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
        .update({ property_status: newStatus })
        .eq('id', propertyId);

      if (error) throw error;

      setProperties(prev => prev.map(property => 
        property.id === propertyId 
          ? { ...property, property_status: newStatus }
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
      'rented': 'bg-secondary text-secondary-foreground',
      'maintenance': 'bg-warning text-warning-foreground',
      'pending': 'bg-muted text-muted-foreground',
      'unavailable': 'bg-destructive text-destructive-foreground'
    };

    return (
      <Badge className={statusColors[status as keyof typeof statusColors] || statusColors.pending}>
        {status}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="border-b pb-4">
          <h1 className="text-2xl font-bold text-foreground">Rent Properties Management</h1>
          <p className="text-muted-foreground">Manage rental properties and their status</p>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="animate-pulse">Loading rent properties...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Rent Properties Management</h1>
        <p className="text-muted-foreground">Manage rental properties and their status</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Rent Properties</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{properties.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {properties.filter(p => p.property_status === 'available').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rented</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {properties.filter(p => p.property_status === 'rented').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Maintenance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {properties.filter(p => p.property_status === 'maintenance').length}
            </div>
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
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all-statuses">All Statuses</SelectItem>
                <SelectItem value="available">Available</SelectItem>
                <SelectItem value="rented">Rented</SelectItem>
                <SelectItem value="maintenance">Maintenance</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="unavailable">Unavailable</SelectItem>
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
                <TableHead>Rent Amount</TableHead>
                <TableHead>Agent</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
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
                    <div>
                      <div className="font-medium">₦{property.rent_details?.rent_amount?.toLocaleString() || property.price?.toLocaleString()}</div>
                      <div className="text-xs text-muted-foreground">
                        {property.rent_details?.payment_frequency || 'monthly'}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{property.agent_name}</TableCell>
                  <TableCell>{getStatusBadge(property.property_status)}</TableCell>
                  <TableCell>{new Date(property.created_at).toLocaleDateString()}</TableCell>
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
                          onClick={() => handleStatusChange(property.id, 'unavailable')}
                        >
                          Mark Unavailable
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
              <p className="text-muted-foreground">No rent properties found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}