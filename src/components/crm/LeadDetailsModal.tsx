import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  Phone, 
  Mail, 
  MapPin, 
  DollarSign, 
  Calendar, 
  Tag,
  Edit,
  Save,
  X,
  User,
  Clock,
  Star
} from 'lucide-react';
import type { CRMLead } from '@/hooks/useCRM';

interface LeadDetailsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lead: CRMLead;
}

export function LeadDetailsModal({ open, onOpenChange, lead }: LeadDetailsModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedLead, setEditedLead] = useState(lead);

  const getPriorityColor = (priority: string) => {
    const colors = {
      low: 'bg-green-100 text-green-800',
      medium: 'bg-blue-100 text-blue-800',
      high: 'bg-orange-100 text-orange-800',
      urgent: 'bg-red-100 text-red-800'
    };
    return colors[priority as keyof typeof colors] || colors.medium;
  };

  const getStageColor = (stage: string) => {
    const colors = {
      new: 'bg-blue-100 text-blue-800',
      contacted: 'bg-yellow-100 text-yellow-800',
      inspection_scheduled: 'bg-purple-100 text-purple-800',
      negotiation: 'bg-orange-100 text-orange-800',
      closed: 'bg-green-100 text-green-800',
      lost: 'bg-red-100 text-red-800'
    };
    return colors[stage as keyof typeof colors] || colors.new;
  };

  const handleSave = () => {
    // TODO: Implement save functionality
    console.log('Saving lead:', editedLead);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedLead(lead);
    setIsEditing(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              {lead.name}
            </DialogTitle>
            <div className="flex items-center gap-2">
              {!isEditing ? (
                <Button variant="outline" onClick={() => setIsEditing(true)}>
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleCancel}>
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                  <Button onClick={handleSave}>
                    <Save className="w-4 h-4 mr-2" />
                    Save
                  </Button>
                </div>
              )}
            </div>
          </div>
        </DialogHeader>

        <Tabs defaultValue="overview" className="w-full mt-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="activities">Activities</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="notes">Notes</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Contact Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-muted-foreground" />
                    {isEditing ? (
                      <Input
                        value={editedLead.name}
                        onChange={(e) => setEditedLead(prev => ({ ...prev, name: e.target.value }))}
                      />
                    ) : (
                      <span>{lead.name}</span>
                    )}
                  </div>
                  
                  {lead.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-muted-foreground" />
                      {isEditing ? (
                        <Input
                          type="email"
                          value={editedLead.email || ''}
                          onChange={(e) => setEditedLead(prev => ({ ...prev, email: e.target.value }))}
                        />
                      ) : (
                        <a href={`mailto:${lead.email}`} className="text-primary hover:underline">
                          {lead.email}
                        </a>
                      )}
                    </div>
                  )}
                  
                  {lead.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-muted-foreground" />
                      {isEditing ? (
                        <Input
                          value={editedLead.phone || ''}
                          onChange={(e) => setEditedLead(prev => ({ ...prev, phone: e.target.value }))}
                        />
                      ) : (
                        <a href={`tel:${lead.phone}`} className="text-primary hover:underline">
                          {lead.phone}
                        </a>
                      )}
                    </div>
                  )}
                  
                  {lead.location_preference && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-muted-foreground" />
                      <span>{lead.location_preference}</span>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Lead Status */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Lead Status</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">Stage:</span>
                    <Badge className={getStageColor(lead.stage)}>
                      {lead.stage.replace('_', ' ').charAt(0).toUpperCase() + lead.stage.replace('_', ' ').slice(1)}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">Priority:</span>
                    <Badge className={getPriorityColor(lead.priority)}>
                      {lead.priority}
                    </Badge>
                  </div>
                  
                  {lead.source && (
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">Source:</span>
                      <span className="text-sm">{lead.source}</span>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">Created: {new Date(lead.created_at).toLocaleDateString()}</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Property Preferences */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Property Preferences</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {lead.property_type && (
                    <div>
                      <Label className="text-sm font-medium">Property Type</Label>
                      <p className="text-sm mt-1 capitalize">{lead.property_type}</p>
                    </div>
                  )}
                  
                  {(lead.budget_min || lead.budget_max) && (
                    <div>
                      <Label className="text-sm font-medium">Budget Range</Label>
                      <div className="flex items-center gap-1 mt-1">
                        <DollarSign className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">
                          {lead.budget_min && lead.budget_max 
                            ? `₦${lead.budget_min.toLocaleString()} - ₦${lead.budget_max.toLocaleString()}`
                            : lead.budget_min 
                              ? `₦${lead.budget_min.toLocaleString()}+`
                              : `Up to ₦${lead.budget_max?.toLocaleString()}`
                          }
                        </span>
                      </div>
                    </div>
                  )}
                  
                  {lead.location_preference && (
                    <div>
                      <Label className="text-sm font-medium">Preferred Location</Label>
                      <p className="text-sm mt-1">{lead.location_preference}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Tags */}
            {lead.tags && lead.tags.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Tag className="w-4 h-4" />
                    Tags
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {lead.tags.map((tag, index) => (
                      <Badge key={index} variant="outline">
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
                  <CardTitle className="text-lg">Notes</CardTitle>
                </CardHeader>
                <CardContent>
                  {isEditing ? (
                    <Textarea
                      value={editedLead.notes || ''}
                      onChange={(e) => setEditedLead(prev => ({ ...prev, notes: e.target.value }))}
                      rows={4}
                    />
                  ) : (
                    <p className="text-sm whitespace-pre-wrap">{lead.notes}</p>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="activities">
            <Card>
              <CardContent className="p-6">
                <div className="text-center text-muted-foreground">
                  <Clock className="w-12 h-12 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Activities Yet</h3>
                  <p>Activities and interactions with this lead will appear here.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tasks">
            <Card>
              <CardContent className="p-6">
                <div className="text-center text-muted-foreground">
                  <Star className="w-12 h-12 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Tasks Yet</h3>
                  <p>Tasks and reminders for this lead will appear here.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notes">
            <Card>
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">Lead Notes</h3>
                    <Button variant="outline" size="sm">
                      Add Note
                    </Button>
                  </div>
                  
                  {lead.notes ? (
                    <div className="p-4 bg-muted rounded-lg">
                      <p className="text-sm whitespace-pre-wrap">{lead.notes}</p>
                    </div>
                  ) : (
                    <div className="text-center text-muted-foreground py-8">
                      <p>No notes added yet. Click "Add Note" to get started.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}