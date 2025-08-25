import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Calendar,
  DollarSign,
  User,
  Tag,
  MessageCircle,
  Clock,
  Edit,
  Trash2
} from 'lucide-react';
import { CRMLead, useCRM } from '@/hooks/useCRM';

interface LeadDetailsDialogProps {
  leadId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LeadDetailsDialog({ leadId, open, onOpenChange }: LeadDetailsDialogProps) {
  const [lead, setLead] = useState<CRMLead | null>(null);
  const [loading, setLoading] = useState(true);
  const { leads, deleteLead } = useCRM();

  useEffect(() => {
    if (leadId && open) {
      const foundLead = leads.find(l => l.id === leadId);
      setLead(foundLead || null);
      setLoading(false);
    }
  }, [leadId, leads, open]);

  if (!open || loading || !lead) {
    return null;
  }

  const formatBudget = (min?: number, max?: number) => {
    if (!min && !max) return 'Budget not set';
    if (min && max) return `₦${min.toLocaleString()} - ₦${max.toLocaleString()}`;
    if (min) return `₦${min.toLocaleString()}+`;
    return `Up to ₦${max?.toLocaleString()}`;
  };

  const getStageColor = (stage: string) => {
    const colors = {
      new: 'bg-blue-500',
      contacted: 'bg-yellow-500',
      inspection_scheduled: 'bg-purple-500',
      negotiation: 'bg-orange-500',
      closed: 'bg-green-500',
      lost: 'bg-red-500',
    };
    return colors[stage as keyof typeof colors] || 'bg-gray-500';
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      low: 'border-blue-400',
      medium: 'border-yellow-400',
      high: 'border-orange-400',
      urgent: 'border-red-400',
    };
    return colors[priority as keyof typeof colors] || 'border-gray-400';
  };

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this lead?')) {
      await deleteLead(lead.id);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12">
                <AvatarFallback className="text-lg bg-primary/10 text-primary font-medium">
                  {lead.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <DialogTitle className="text-xl">{lead.name}</DialogTitle>
                <DialogDescription className="flex items-center gap-2 mt-1">
                  <div className={`w-2 h-2 rounded-full ${getStageColor(lead.stage)}`} />
                  {lead.stage.replace('_', ' ').toUpperCase()}
                </DialogDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className={`${getPriorityColor(lead.priority)} border-l-4`}>
                {lead.priority.toUpperCase()}
              </Badge>
              <Button variant="outline" size="sm">
                <Edit className="h-4 w-4 mr-1" />
                Edit
              </Button>
              <Button variant="outline" size="sm" onClick={handleDelete} className="text-red-600 hover:text-red-700">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </DialogHeader>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="activities">Activities</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="properties">Properties</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Contact Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Contact Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {lead.email && (
                    <div className="flex items-center gap-3">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{lead.email}</p>
                        <p className="text-sm text-muted-foreground">Email</p>
                      </div>
                      <Button variant="outline" size="sm" className="ml-auto">
                        <Mail className="h-4 w-4 mr-1" />
                        Email
                      </Button>
                    </div>
                  )}

                  {lead.phone && (
                    <div className="flex items-center gap-3">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{lead.phone}</p>
                        <p className="text-sm text-muted-foreground">Phone</p>
                      </div>
                      <Button variant="outline" size="sm" className="ml-auto">
                        <Phone className="h-4 w-4 mr-1" />
                        Call
                      </Button>
                    </div>
                  )}

                  {lead.location_preference && (
                    <div className="flex items-center gap-3">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{lead.location_preference}</p>
                        <p className="text-sm text-muted-foreground">Preferred Location</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Property Requirements */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <DollarSign className="h-5 w-5" />
                    Requirements
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{formatBudget(lead.budget_min, lead.budget_max)}</p>
                      <p className="text-sm text-muted-foreground">Budget Range</p>
                    </div>
                  </div>

                  {lead.property_type && (
                    <div className="flex items-center gap-3">
                      <Tag className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="font-medium capitalize">{lead.property_type}</p>
                        <p className="text-sm text-muted-foreground">Property Type</p>
                      </div>
                    </div>
                  )}

                  {lead.source && (
                    <div className="flex items-center gap-3">
                      <MessageCircle className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="font-medium capitalize">{lead.source}</p>
                        <p className="text-sm text-muted-foreground">Lead Source</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Tags */}
            {lead.tags && lead.tags.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Tag className="h-5 w-5" />
                    Tags
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {lead.tags.map((tag, index) => (
                      <Badge key={index} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Notes */}
            {lead.notes && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <MessageCircle className="h-5 w-5" />
                    Notes
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground whitespace-pre-wrap">{lead.notes}</p>
                </CardContent>
              </Card>
            )}

            {/* Timeline Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Timeline
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Created</span>
                  <span className="text-sm font-medium">
                    {new Date(lead.created_at).toLocaleDateString()} at {new Date(lead.created_at).toLocaleTimeString()}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Last Updated</span>
                  <span className="text-sm font-medium">
                    {new Date(lead.updated_at).toLocaleDateString()} at {new Date(lead.updated_at).toLocaleTimeString()}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Stage Changed</span>
                  <span className="text-sm font-medium">
                    {new Date(lead.stage_changed_at).toLocaleDateString()} at {new Date(lead.stage_changed_at).toLocaleTimeString()}
                  </span>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="activities">
            <Card>
              <CardHeader>
                <CardTitle>Recent Activities</CardTitle>
                <CardDescription>Track all interactions with this lead</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <MessageCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No activities recorded yet</p>
                  <Button variant="outline" size="sm" className="mt-2">
                    Add Activity
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tasks">
            <Card>
              <CardHeader>
                <CardTitle>Tasks & Reminders</CardTitle>
                <CardDescription>Manage follow-ups and action items</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <Calendar className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No tasks created yet</p>
                  <Button variant="outline" size="sm" className="mt-2">
                    Add Task
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="properties">
            <Card>
              <CardHeader>
                <CardTitle>Property Interests</CardTitle>
                <CardDescription>Properties this lead has shown interest in</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <MapPin className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No properties linked yet</p>
                  <Button variant="outline" size="sm" className="mt-2">
                    Link Property
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}