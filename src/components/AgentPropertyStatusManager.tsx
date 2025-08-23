import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Clock, CheckCircle, AlertTriangle, MapPin, Calendar } from 'lucide-react';
import { useProperties } from '@/hooks/useProperties';
import { usePropertyStatus } from '@/hooks/usePropertyStatus';
import { PropertyStatusBadge } from './PropertyStatusBadge';

interface Property {
  id: string;
  title: string;
  location: string;
  property_status: string;
  needs_status_update: boolean;
  last_inspection_date?: string;
  status_updated_at: string;
}

export const AgentPropertyStatusManager = () => {
  const { properties, loading: propertiesLoading } = useProperties();
  const { updatePropertyStatus, loading: statusLoading } = usePropertyStatus();
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [newStatus, setNewStatus] = useState<string>('');
  const [reason, setReason] = useState('');

  // Filter properties that need updates or have been flagged
  const propertiesNeedingUpdate = (properties as any[]).filter((p: any) => 
    p.needs_status_update || p.property_status === 'pending_verification' || p.property_status === 'flagged'
  );

  const handleUpdateStatus = async () => {
    if (!selectedProperty || !newStatus) return;

    try {
      await updatePropertyStatus(
        selectedProperty.id,
        newStatus as 'available' | 'rented' | 'sold' | 'pending_verification' | 'flagged',
        reason
      );
      
      // Reset form
      setSelectedProperty(null);
      setNewStatus('');
      setReason('');
      
      // Refresh properties would be handled by the hook
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const getStatusUpdateUrgency = (property: any) => {
    if (property.property_status === 'flagged') return 'high';
    if (property.needs_status_update) return 'medium';
    if (property.property_status === 'pending_verification') return 'low';
    return 'none';
  };

  const getUrgencyBadge = (urgency: string) => {
    switch (urgency) {
      case 'high':
        return <Badge variant="destructive" className="text-xs">High Priority</Badge>;
      case 'medium':
        return <Badge variant="outline" className="text-xs border-orange-300 text-orange-700">Medium Priority</Badge>;
      case 'low':
        return <Badge variant="secondary" className="text-xs">Low Priority</Badge>;
      default:
        return null;
    }
  };

  if (propertiesLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Properties Needing Updates */}
      {propertiesNeedingUpdate.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              Properties Requiring Status Update
              <Badge variant="outline" className="ml-2">
                {propertiesNeedingUpdate.length}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {propertiesNeedingUpdate.map((property: any) => (
                <div
                  key={property.id}
                  className={`
                    p-4 border rounded-lg cursor-pointer transition-colors
                    ${selectedProperty?.id === property.id 
                      ? 'border-primary bg-primary/5' 
                      : 'border-border hover:border-primary/50'
                    }
                  `}
                  onClick={() => setSelectedProperty(property)}
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold">{property.title}</h4>
                        {getUrgencyBadge(getStatusUpdateUrgency(property))}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {property.location}
                        </span>
                        {property.last_inspection_date && (
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Last inspection: {new Date(property.last_inspection_date).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <PropertyStatusBadge status={property.property_status as any} size="sm" />
                      <p className="text-xs text-muted-foreground mt-1">
                        Updated: {new Date(property.status_updated_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Status Update Form */}
      {selectedProperty && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              Update Property Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Updating status for: <strong>{selectedProperty.title}</strong>
              </AlertDescription>
            </Alert>

            <div>
              <Label htmlFor="status">New Status</Label>
              <Select value={newStatus} onValueChange={setNewStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="Select new status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="available">Available</SelectItem>
                  <SelectItem value="rented">Rented</SelectItem>
                  <SelectItem value="sold">Sold</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="reason">Reason for Update (Optional)</Label>
              <Textarea
                id="reason"
                placeholder="e.g., Property was rented after inspection on [date]..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
              />
            </div>

            <div className="flex gap-2 pt-2">
              <Button 
                variant="outline" 
                onClick={() => {
                  setSelectedProperty(null);
                  setNewStatus('');
                  setReason('');
                }}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleUpdateStatus}
                disabled={!newStatus || statusLoading}
                className="flex-1"
              >
                {statusLoading ? 'Updating...' : 'Update Status'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* No Updates Needed */}
      {propertiesNeedingUpdate.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">All Properties Up to Date</h3>
            <p className="text-muted-foreground">
              All your properties have current status information.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Best Practices */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Best Practices</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <div className="flex items-start gap-2">
            <Clock className="h-4 w-4 mt-0.5 text-blue-500" />
            <span>Update property status within 24 hours after each inspection</span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle className="h-4 w-4 mt-0.5 text-green-500" />
            <span>Regular updates improve your trust score and search ranking</span>
          </div>
          <div className="flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 mt-0.5 text-orange-500" />
            <span>Flagged properties need immediate attention to avoid penalties</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};