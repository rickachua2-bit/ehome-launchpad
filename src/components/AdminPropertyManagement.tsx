import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  Building2, 
  Search, 
  CheckCircle, 
  XCircle, 
  Clock, 
  AlertTriangle,
  Eye,
  Flag,
  MoreHorizontal,
  Loader2,
  ShieldCheck,
  Star
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useCustomAuth } from "@/hooks/useCustomAuth";
import { useProperties } from "@/hooks/useProperties";

import { useProviderSubscriptions } from "@/hooks/useProviderSubscriptions";
import { ProviderUpgradePrompt } from "@/components/ProviderUpgradePrompt";
import { FeaturedListingButton } from "@/components/FeaturedListingButton";

export function AdminPropertyManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [filteredProperties, setFilteredProperties] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalProperties: 0,
    pendingReview: 0,
    flagged: 0,
    thisMonth: 0
  });
  
  const { toast } = useToast();
  const { user } = useCustomAuth();
  const { properties, loading, refetch } = useProperties();

  useEffect(() => {
    if (properties) {
      // Calculate stats
      const totalProperties = properties.length;
      const pendingReview = properties.filter(p => (p as any).property_status === 'pending').length;
      const flagged = properties.filter(p => (p as any).property_status === 'flagged').length;
      const thisMonth = properties.filter(p => {
        const created = new Date(p.created_at);
        const now = new Date();
        return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
      }).length;
      
      setStats({ totalProperties, pendingReview, flagged, thisMonth });
      
      // Apply filters
      let filtered = properties;

      if (searchTerm) {
        filtered = filtered.filter(property => 
          property.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          property.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
          property.agents?.name?.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }

      if (statusFilter !== "all") {
        filtered = filtered.filter(property => (property as any).property_status === statusFilter);
      }

      if (typeFilter !== "all") {
        filtered = filtered.filter(property => property.property_type === typeFilter);
      }

      setFilteredProperties(filtered);
    }
  }, [searchTerm, statusFilter, typeFilter, properties]);

  const handlePropertyAction = async (propertyId: string, action: string, newStatus?: string) => {
    try {
      const { data: result, error } = await supabase.functions.invoke('admin-property-actions', {
        body: {
          action,
          propertyId,
          adminUserId: user?.id,
          newStatus,
          reason: `Admin ${action} action`
        }
      });

      if (error) throw error;

      if (result.success) {
        await refetch();
        toast({
          title: "Success",
          description: result.message,
        });
      } else {
        throw new Error(result.error);
      }
      
    } catch (error) {
      console.error('Error updating property:', error);
      toast({
        title: "Error",
        description: `Failed to ${action} property. Please try again.`,
        variant: "destructive"
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge className="bg-success/10 text-success border-success/20">Approved</Badge>;
      case "pending":
        return <Badge variant="secondary">Pending</Badge>;
      case "rejected":
        return <Badge variant="destructive">Rejected</Badge>;
      case "flagged":
        return <Badge className="bg-accent/10 text-accent border-accent/20">Flagged</Badge>;
      case "available":
        return <Badge className="bg-success/10 text-success border-success/20">Available</Badge>;
      case "rented":
        return <Badge className="bg-primary/10 text-primary border-primary/20">Rented</Badge>;
      case "sold":
        return <Badge className="bg-destructive/10 text-destructive border-destructive/20">Sold</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getTypeColor = (type: string) => {
    const colors = {
      "apartment": "bg-primary/10 text-primary border-primary/20",
      "house": "bg-accent/10 text-accent border-accent/20", 
      "commercial": "bg-success/10 text-success border-success/20",
      "land": "bg-muted text-muted-foreground border-muted-foreground/20",
      "duplex": "bg-accent/10 text-accent border-accent/20",
      "bungalow": "bg-primary/10 text-primary border-primary/20"
    };
    
    return colors[type?.toLowerCase() as keyof typeof colors] || "";
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Properties</p>
                <p className="text-2xl font-bold">{loading ? "..." : stats.totalProperties.toLocaleString()}</p>
              </div>
              <Building2 className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Review</p>
                <p className="text-2xl font-bold">{loading ? "..." : stats.pendingReview}</p>
              </div>
              <Clock className="h-8 w-8 text-accent" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Flagged</p>
                <p className="text-2xl font-bold">{loading ? "..." : stats.flagged}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">This Month</p>
                <p className="text-2xl font-bold">{loading ? "..." : stats.thisMonth}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-success" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Property Management Table */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Property Management
          </CardTitle>
          <CardDescription>
            Review, approve, and manage all property listings
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search properties by title, location, or agent..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="flagged">Flagged</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Apartment">Apartment</SelectItem>
                <SelectItem value="House">House</SelectItem>
                <SelectItem value="Commercial">Commercial</SelectItem>
                <SelectItem value="Land">Land</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Properties Table */}
          <div className="border rounded-lg">
            {loading ? (
              <div className="flex items-center justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                <span className="ml-2 text-muted-foreground">Loading properties...</span>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Property</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Agent</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Featured</TableHead>
                    <TableHead>Verified</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProperties.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                        No properties found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredProperties.map((property) => (
                      <TableRow key={property.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium line-clamp-1">{property.title}</div>
                            <div className="text-sm text-muted-foreground">{property.location}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={getTypeColor(property.property_type)}>
                            {property.property_type}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium">
                          ₦{property.price.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-sm">
                          {property.agents?.name || 'No Agent'}
                        </TableCell>
                        <TableCell>{getStatusBadge((property as any).property_status || property.availability)}</TableCell>
                        <TableCell>
                          {property.is_featured ? (
                            <Badge className="bg-accent/10 text-accent border-accent/20">
                              <Star className="h-3 w-3 mr-1" />
                              Featured
                            </Badge>
                          ) : (
                            <FeaturedListingButton
                              listingId={property.id}
                              listingType="property"
                              providerId={property.agent_id || property.agents?.id}
                              providerType="agent"
                              size="sm"
                            />
                          )}
                        </TableCell>
                        <TableCell>
                          {property.is_verified ? (
                            <Badge className="bg-success/10 text-success border-success/20">
                              <ShieldCheck className="h-3 w-3 mr-1" />
                              Verified
                            </Badge>
                          ) : (
                            <Badge variant="outline">Unverified</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-sm">
                          {new Date(property.created_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuItem>
                                <Eye className="h-4 w-4 mr-2" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              {((property as any).property_status === "pending" || (property as any).property_status === "rejected") && (
                                <DropdownMenuItem 
                                  onClick={() => handlePropertyAction(property.id, "approve")}
                                  className="text-success"
                                >
                                  <CheckCircle className="h-4 w-4 mr-2" />
                                  Approve
                                </DropdownMenuItem>
                              )}
                              {(property as any).property_status === "pending" && (
                                <DropdownMenuItem 
                                  onClick={() => handlePropertyAction(property.id, "reject")}
                                  className="text-destructive"
                                >
                                  <XCircle className="h-4 w-4 mr-2" />
                                  Reject
                                </DropdownMenuItem>
                              )}
                              {(property as any).property_status === "approved" && (
                                <DropdownMenuItem 
                                  onClick={() => handlePropertyAction(property.id, "flag")}
                                  className="text-accent"
                                >
                                  <Flag className="h-4 w-4 mr-2" />
                                  Flag Property
                                </DropdownMenuItem>
                              )}
                              {(property as any).property_status === "flagged" && (
                                <DropdownMenuItem 
                                  onClick={() => handlePropertyAction(property.id, "unflag")}
                                >
                                  <CheckCircle className="h-4 w-4 mr-2" />
                                  Remove Flag
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                onClick={() => handlePropertyAction(property.id, "status_change", "available")}
                              >
                                Set Available
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                onClick={() => handlePropertyAction(property.id, "status_change", "rented")}
                              >
                                Set Rented
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                onClick={() => handlePropertyAction(property.id, "status_change", "sold")}
                              >
                                Set Sold
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}