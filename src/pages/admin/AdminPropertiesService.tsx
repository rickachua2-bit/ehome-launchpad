import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Search, Calendar, DollarSign, Users, Star, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface ServiceProperty {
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
  service_apartment_details?: {
    daily_rate: number;
    weekly_rate?: number;
    monthly_rate?: number;
    caution_fee: number;
    inspection_fee: number;
    is_active: boolean;
  } | null;
  service_apartment_bookings_count?: number;
}

export default function AdminPropertiesService() {
  const [properties, setProperties] = useState<ServiceProperty[]>([]);
  const [filteredProperties, setFilteredProperties] = useState<ServiceProperty[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [typeFilter, setTypeFilter] = useState<string>("");
  const { toast } = useToast();

  useEffect(() => {
    fetchServiceProperties();
  }, []);

  useEffect(() => {
    filterProperties();
  }, [properties, searchTerm, statusFilter, typeFilter]);

  const fetchServiceProperties = async () => {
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
        .or('listing_type.eq.service_apartment,availability.eq.service_apartment')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Get booking counts for service apartments
      const propertyIds = (data || []).map(p => p.id);
      let bookingData: any[] = [];
      
      try {
        const { data: bookings } = await supabase
          .from('service_apartment_bookings')
          .select('property_id, id')
          .in('property_id', propertyIds);
        bookingData = bookings || [];
      } catch {
        // Handle case where service_apartment_bookings table doesn't exist
        bookingData = [];
      }

      const bookingCounts = bookingData.reduce((acc: Record<string, number>, booking) => {
        acc[booking.property_id] = (acc[booking.property_id] || 0) + 1;
        return acc;
      }, {});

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
        created_at: property.created_at,
        service_apartment_details: null, // Default to null since relation may not exist
        service_apartment_bookings_count: bookingCounts[property.id] || 0
      })) as ServiceProperty[];

      setProperties(transformedData);
    } catch (error) {
      console.error('Error fetching service properties:', error);
      toast({
        title: "Error",
        description: "Failed to fetch service properties",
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
      'booked': 'bg-secondary text-secondary-foreground',
      'maintenance': 'bg-warning text-warning-foreground',
      'inactive': 'bg-muted text-muted-foreground',
      'fully_booked': 'bg-destructive text-destructive-foreground'
    };

    return (
      <Badge className={statusColors[status as keyof typeof statusColors] || statusColors.inactive}>
        {status}
      </Badge>
    );
  };

  const calculateStats = () => {
    const activeProperties = properties.filter(p => p.service_apartment_details?.is_active !== false);
    const totalBookings = properties.reduce((sum, p) => sum + (p.service_apartment_bookings_count || 0), 0);
    const totalRevenue = properties.reduce((sum, p) => {
      const dailyRate = p.service_apartment_details?.daily_rate || 0;
      const bookings = p.service_apartment_bookings_count || 0;
      return sum + (dailyRate * bookings * 3); // Estimate 3 days average
    }, 0);
    const avgDailyRate = activeProperties.length > 0 
      ? activeProperties.reduce((sum, p) => sum + (p.service_apartment_details?.daily_rate || 0), 0) / activeProperties.length 
      : 0;

    return {
      total: properties.length,
      active: activeProperties.length,
      totalBookings,
      totalRevenue,
      avgDailyRate
    };
  };

  const stats = calculateStats();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="border-b pb-4">
          <h1 className="text-2xl font-bold text-foreground">Service Apartments Management</h1>
          <p className="text-muted-foreground">Manage service apartment properties and bookings</p>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="animate-pulse">Loading service properties...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Service Apartments Management</h1>
        <p className="text-muted-foreground">Manage service apartment properties and bookings</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Properties</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.active}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalBookings}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Est. Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦{stats.totalRevenue.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Daily Rate</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦{stats.avgDailyRate.toLocaleString()}</div>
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
                <SelectItem value="booked">Booked</SelectItem>
                <SelectItem value="maintenance">Maintenance</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="fully_booked">Fully Booked</SelectItem>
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
                <TableHead>Daily Rate</TableHead>
                <TableHead>Fees</TableHead>
                <TableHead>Bookings</TableHead>
                <TableHead>Agent</TableHead>
                <TableHead>Status</TableHead>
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
                      <div className="font-medium">
                        ₦{property.service_apartment_details?.daily_rate?.toLocaleString() || 'N/A'}
                      </div>
                      {property.service_apartment_details?.weekly_rate && (
                        <div className="text-xs text-muted-foreground">
                          Weekly: ₦{property.service_apartment_details.weekly_rate.toLocaleString()}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div>Caution: ₦{property.service_apartment_details?.caution_fee?.toLocaleString() || '0'}</div>
                      <div className="text-xs text-muted-foreground">
                        Inspection: ₦{property.service_apartment_details?.inspection_fee?.toLocaleString() || '0'}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{property.service_apartment_bookings_count || 0}</div>
                  </TableCell>
                  <TableCell>{property.agent_name}</TableCell>
                  <TableCell>{getStatusBadge(property.property_status)}</TableCell>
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
                          onClick={() => handleStatusChange(property.id, 'booked')}
                        >
                          Mark Booked
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleStatusChange(property.id, 'maintenance')}
                        >
                          Mark Maintenance
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleStatusChange(property.id, 'inactive')}
                        >
                          Mark Inactive
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleStatusChange(property.id, 'fully_booked')}
                        >
                          Mark Fully Booked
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
              <p className="text-muted-foreground">No service apartment properties found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}