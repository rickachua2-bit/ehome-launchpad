import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { AlertTriangle, CheckCircle, XCircle, Users, MapPin, Home, Bed, Bath, DollarSign, RefreshCw } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface DuplicateGroup {
  id: string;
  master_property_id: string;
  duplicate_property_ids: string[];
  status: string;
  similarity_score: number;
  detection_method: string;
  created_at: string;
  master_property: any;
  duplicate_properties: any[];
}

export default function AdminDuplicateProperties() {
  const [duplicateGroups, setDuplicateGroups] = useState<DuplicateGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedGroup, setSelectedGroup] = useState<DuplicateGroup | null>(null);
  const [actionType, setActionType] = useState<'merge' | 'reject' | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('pending_review');

  useEffect(() => {
    fetchDuplicateGroups();
  }, [statusFilter]);

  const fetchDuplicateGroups = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('property_duplicate_groups')
        .select('*')
        .order('created_at', { ascending: false });

      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter);
      }

      const { data, error } = await query;

      if (error) throw error;

      // Fetch property details for each group
      const groupsWithDetails = await Promise.all(
        (data || []).map(async (group) => {
          // Fetch master property
          const { data: masterProp } = await supabase
            .from('properties')
            .select('*, users!properties_agent_id_fkey(name, email)')
            .eq('id', group.master_property_id)
            .single();

          // Fetch duplicate properties
          const { data: dupProps } = await supabase
            .from('properties')
            .select('*, users!properties_agent_id_fkey(name, email)')
            .in('id', group.duplicate_property_ids || []);

          return {
            ...group,
            master_property: masterProp,
            duplicate_properties: dupProps || []
          };
        })
      );

      setDuplicateGroups(groupsWithDetails);
    } catch (error) {
      console.error('Error fetching duplicate groups:', error);
      toast.error('Failed to load duplicate properties');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmDuplicate = async (group: DuplicateGroup) => {
    try {
      // Update status to confirmed
      const { error: updateError } = await supabase
        .from('property_duplicate_groups')
        .update({
          status: 'confirmed_duplicate',
          reviewed_at: new Date().toISOString()
        })
        .eq('id', group.id);

      if (updateError) throw updateError;

      toast.success('Duplicate confirmed successfully');
      fetchDuplicateGroups();
      setSelectedGroup(null);
      setActionType(null);
    } catch (error) {
      console.error('Error confirming duplicate:', error);
      toast.error('Failed to confirm duplicate');
    }
  };

  const handleMarkAsFalsePositive = async (group: DuplicateGroup) => {
    try {
      // Update status to false positive
      const { error: updateError } = await supabase
        .from('property_duplicate_groups')
        .update({
          status: 'false_positive',
          reviewed_at: new Date().toISOString()
        })
        .eq('id', group.id);

      if (updateError) throw updateError;

      toast.success('Marked as false positive');
      fetchDuplicateGroups();
      setSelectedGroup(null);
      setActionType(null);
    } catch (error) {
      console.error('Error marking as false positive:', error);
      toast.error('Failed to update status');
    }
  };

  const getSimilarityColor = (score: number) => {
    if (score >= 90) return 'destructive';
    if (score >= 75) return 'secondary';
    return 'outline';
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending_review':
        return <Badge variant="secondary">Pending Review</Badge>;
      case 'confirmed_duplicate':
        return <Badge variant="destructive">Confirmed Duplicate</Badge>;
      case 'false_positive':
        return <Badge variant="outline">False Positive</Badge>;
      case 'converted_to_cobroking':
        return <Badge variant="default">Converted to Co-broking</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const PropertyCard = ({ property, role }: { property: any; role: 'master' | 'duplicate' }) => (
    <Card className="mb-4">
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-3">
          <div>
            <Badge variant={role === 'master' ? 'default' : 'secondary'} className="mb-2">
              {role === 'master' ? 'Original Listing' : 'Duplicate Listing'}
            </Badge>
            <h3 className="font-semibold text-lg">{property.title}</h3>
          </div>
          <Badge variant="outline">ID: {property.id.slice(0, 8)}</Badge>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm mb-3">
          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span>{property.location}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Home className="h-4 w-4" />
            <span>{property.property_type}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Bed className="h-4 w-4" />
            <span>{property.bedrooms} Beds</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Bath className="h-4 w-4" />
            <span>{property.bathrooms} Baths</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <DollarSign className="h-4 w-4" />
            <span>₦{property.price?.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Badge variant="secondary">{property.availability}</Badge>
          </div>
        </div>

        {property.images && property.images.length > 0 && (
          <div className="flex gap-2 mb-3">
            {property.images.slice(0, 4).map((img: string, idx: number) => (
              <img
                key={idx}
                src={img}
                alt={`Property ${idx + 1}`}
                className="h-20 w-20 object-cover rounded"
              />
            ))}
            {property.images.length > 4 && (
              <div className="h-20 w-20 bg-muted rounded flex items-center justify-center text-sm text-muted-foreground">
                +{property.images.length - 4}
              </div>
            )}
          </div>
        )}

        <div className="flex items-center gap-2 pt-2 border-t">
          <Users className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Agent: {property.users?.name}</span>
          <span className="text-sm text-muted-foreground">({property.users?.email})</span>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Duplicate Properties Management</h1>
        <p className="text-muted-foreground">Review and manage detected duplicate property listings</p>
      </div>

      <div className="flex items-center justify-between">
        <Tabs value={statusFilter} onValueChange={setStatusFilter} className="w-full">
          <TabsList>
            <TabsTrigger value="pending_review">Pending Review</TabsTrigger>
            <TabsTrigger value="confirmed_duplicate">Confirmed</TabsTrigger>
            <TabsTrigger value="false_positive">False Positives</TabsTrigger>
            <TabsTrigger value="all">All</TabsTrigger>
          </TabsList>
        </Tabs>
        <Button onClick={fetchDuplicateGroups} variant="outline" size="sm" className="ml-4">
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : duplicateGroups.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <CheckCircle className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-lg font-medium">No duplicate groups found</p>
            <p className="text-sm text-muted-foreground">All properties are unique or have been reviewed</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {duplicateGroups.map((group) => (
            <Card key={group.id} className="border-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <CardTitle className="flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-destructive" />
                      Duplicate Group
                    </CardTitle>
                    <CardDescription>
                      Detected on {new Date(group.created_at).toLocaleDateString()}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={getSimilarityColor(group.similarity_score)}>
                      {group.similarity_score}% Match
                    </Badge>
                    {getStatusBadge(group.status)}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6">
                  {group.master_property && (
                    <PropertyCard property={group.master_property} role="master" />
                  )}

                  {group.duplicate_properties.map((prop) => (
                    <PropertyCard key={prop.id} property={prop} role="duplicate" />
                  ))}
                </div>

                {group.status === 'pending_review' && (
                  <div className="flex gap-3 mt-6 pt-4 border-t">
                    <Button
                      onClick={() => {
                        setSelectedGroup(group);
                        setActionType('merge');
                      }}
                      variant="default"
                      className="flex-1"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Confirm as Duplicate
                    </Button>
                    <Button
                      onClick={() => {
                        setSelectedGroup(group);
                        setActionType('reject');
                      }}
                      variant="outline"
                      className="flex-1"
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Mark as False Positive
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Confirmation Dialogs */}
      <AlertDialog open={!!selectedGroup && actionType === 'merge'} onOpenChange={() => {
        setSelectedGroup(null);
        setActionType(null);
      }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Duplicate Property</AlertDialogTitle>
            <AlertDialogDescription>
              This will mark this group as a confirmed duplicate. The duplicate properties will be flagged for agent review,
              and they will be encouraged to use co-broking instead.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => selectedGroup && handleConfirmDuplicate(selectedGroup)}>
              Confirm Duplicate
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!selectedGroup && actionType === 'reject'} onOpenChange={() => {
        setSelectedGroup(null);
        setActionType(null);
      }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Mark as False Positive</AlertDialogTitle>
            <AlertDialogDescription>
              This will mark this detection as a false positive. The properties are different and can coexist
              on the platform.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => selectedGroup && handleMarkAsFalsePositive(selectedGroup)}>
              Mark as False Positive
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
