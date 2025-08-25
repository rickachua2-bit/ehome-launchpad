import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLeads, Lead, LeadActivity } from '@/hooks/useLeads';
import { 
  X, 
  Edit, 
  Phone, 
  Mail, 
  MessageCircle, 
  Calendar,
  Plus,
  User,
  Clock,
  CheckCircle,
  Star,
  DollarSign
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface LeadDetailsProps {
  lead: Lead;
  onClose: () => void;
  onEdit: (lead: Lead) => void;
}

export const LeadDetails = ({ lead, onClose, onEdit }: LeadDetailsProps) => {
  const { activities, fetchActivities, addActivity, updateLead } = useLeads();
  const [showAddActivity, setShowAddActivity] = useState(false);
  const [activityForm, setActivityForm] = useState({
    activity_type: 'note' as 'call' | 'email' | 'meeting' | 'note' | 'task' | 'whatsapp' | 'property_viewing',
    title: '',
    description: '',
    scheduled_for: '',
    reminder_at: ''
  });

  useEffect(() => {
    fetchActivities(lead.id);
  }, [lead.id]);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'call': return <Phone className="w-4 h-4" />;
      case 'email': return <Mail className="w-4 h-4" />;
      case 'meeting': return <Calendar className="w-4 h-4" />;
      case 'whatsapp': return <MessageCircle className="w-4 h-4" />;
      default: return <User className="w-4 h-4" />;
    }
  };

  const handleCall = () => {
    if (lead.phone) window.open(`tel:${lead.phone}`);
  };

  const handleEmail = () => {
    if (lead.email) window.open(`mailto:${lead.email}`);
  };

  const handleWhatsApp = () => {
    if (lead.phone) {
      const formattedPhone = lead.phone.replace(/\D/g, '');
      window.open(`https://wa.me/${formattedPhone}`);
    }
  };

  const handleAddActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const newActivity = {
      lead_id: lead.id,
      ...activityForm,
      scheduled_for: activityForm.scheduled_for || undefined,
      reminder_at: activityForm.reminder_at || undefined,
    };

    const success = await addActivity(newActivity);
    if (success) {
      setShowAddActivity(false);
      setActivityForm({
        activity_type: 'note',
        title: '',
        description: '',
        scheduled_for: '',
        reminder_at: ''
      });
    }
  };

  const handleFollowUpDate = async (date: string) => {
    await updateLead(lead.id, { next_follow_up_date: date });
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold">{lead.name}</h2>
                <div className="flex items-center space-x-2">
                  <Badge className={cn("text-xs", getPriorityColor(lead.priority))}>
                    {lead.priority} priority
                  </Badge>
                  <Badge variant="outline" style={{ color: lead.stage?.color }}>
                    {lead.stage?.name}
                  </Badge>
                  {lead.conversion_probability >= 75 && (
                    <Badge className="bg-yellow-100 text-yellow-800">
                      <Star className="w-3 h-3 mr-1" />
                      Hot Lead
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" onClick={() => onEdit(lead)}>
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </Button>
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Lead Information */}
          <div className="lg:col-span-2 space-y-6">
            {/* Contact Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Contact Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {lead.email && (
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">{lead.email}</span>
                      </div>
                      <Button size="sm" variant="outline" onClick={handleEmail}>
                        Email
                      </Button>
                    </div>
                  )}
                  {lead.phone && (
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">{lead.phone}</span>
                      </div>
                      <div className="flex space-x-1">
                        <Button size="sm" variant="outline" onClick={handleCall}>
                          Call
                        </Button>
                        <Button size="sm" variant="outline" onClick={handleWhatsApp}>
                          WhatsApp
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Property & Budget Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Property Interest</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {lead.property_of_interest && (
                  <div>
                    <Label className="text-sm font-medium">Property of Interest</Label>
                    <p className="text-sm text-muted-foreground mt-1">{lead.property_of_interest}</p>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium">Budget Range</Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      ₦{lead.budget_min.toLocaleString()} - ₦{lead.budget_max.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Estimated Deal Value</Label>
                    <div className="flex items-center space-x-1 mt-1">
                      <DollarSign className="w-4 h-4 text-green-600" />
                      <span className="text-sm font-medium">₦{lead.estimated_value.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium">Conversion Probability</Label>
                  <div className="flex items-center space-x-2 mt-1">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full transition-all duration-300" 
                        style={{ width: `${lead.conversion_probability}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium">{lead.conversion_probability}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Notes */}
            {lead.notes && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Notes</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">{lead.notes}</p>
                </CardContent>
              </Card>
            )}

            {/* Activities */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center justify-between">
                  Activities & Timeline
                  <Button size="sm" onClick={() => setShowAddActivity(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Activity
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {activities.map((activity) => (
                    <div key={activity.id} className="flex items-start space-x-3 p-3 border rounded-lg">
                      <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center mt-1">
                        {getActivityIcon(activity.activity_type)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium text-sm">{activity.title}</h4>
                          <span className="text-xs text-muted-foreground">
                            {new Date(activity.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        {activity.description && (
                          <p className="text-sm text-muted-foreground mt-1">{activity.description}</p>
                        )}
                        <div className="flex items-center space-x-2 mt-2">
                          <Badge variant="outline" className="text-xs">
                            {activity.activity_type}
                          </Badge>
                          {activity.is_completed && (
                            <Badge className="text-xs bg-green-100 text-green-800">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Completed
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  {activities.length === 0 && (
                    <div className="text-center py-6 text-muted-foreground">
                      No activities yet. Add an activity to start tracking interactions.
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {lead.phone && (
                  <Button className="w-full justify-start" variant="outline" onClick={handleCall}>
                    <Phone className="w-4 h-4 mr-2" />
                    Call Lead
                  </Button>
                )}
                {lead.email && (
                  <Button className="w-full justify-start" variant="outline" onClick={handleEmail}>
                    <Mail className="w-4 h-4 mr-2" />
                    Send Email
                  </Button>
                )}
                {lead.phone && (
                  <Button className="w-full justify-start" variant="outline" onClick={handleWhatsApp}>
                    <MessageCircle className="w-4 h-4 mr-2" />
                    WhatsApp
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Follow-up */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Follow-up</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="followup_date">Next Follow-up Date</Label>
                  <Input
                    id="followup_date"
                    type="date"
                    defaultValue={lead.next_follow_up_date?.split('T')[0] || ''}
                    onChange={(e) => handleFollowUpDate(e.target.value)}
                    className="mt-1"
                  />
                </div>
                {lead.last_contact_date && (
                  <div>
                    <Label className="text-sm font-medium">Last Contact</Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      {new Date(lead.last_contact_date).toLocaleDateString()}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Lead Source */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Lead Source</CardTitle>
              </CardHeader>
              <CardContent>
                <Badge variant="outline" className="capitalize">
                  {lead.source.replace('_', ' ')}
                </Badge>
                <p className="text-xs text-muted-foreground mt-2">
                  Created on {new Date(lead.created_at).toLocaleDateString()}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Add Activity Form */}
        {showAddActivity && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-lg">Add New Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddActivity} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="activity_type">Activity Type</Label>
                    <Select 
                      value={activityForm.activity_type} 
                      onValueChange={(value: any) => setActivityForm(prev => ({ ...prev, activity_type: value }))}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="call">Phone Call</SelectItem>
                        <SelectItem value="email">Email</SelectItem>
                        <SelectItem value="meeting">Meeting</SelectItem>
                        <SelectItem value="whatsapp">WhatsApp</SelectItem>
                        <SelectItem value="note">Note</SelectItem>
                        <SelectItem value="task">Task</SelectItem>
                        <SelectItem value="property_viewing">Property Viewing</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="activity_title">Title</Label>
                    <Input
                      id="activity_title"
                      value={activityForm.title}
                      onChange={(e) => setActivityForm(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="Activity title"
                      className="mt-1"
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="activity_description">Description</Label>
                  <Textarea
                    id="activity_description"
                    value={activityForm.description}
                    onChange={(e) => setActivityForm(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Activity description..."
                    className="mt-1"
                    rows={3}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="scheduled_for">Scheduled For</Label>
                    <Input
                      id="scheduled_for"
                      type="datetime-local"
                      value={activityForm.scheduled_for}
                      onChange={(e) => setActivityForm(prev => ({ ...prev, scheduled_for: e.target.value }))}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="reminder_at">Reminder</Label>
                    <Input
                      id="reminder_at"
                      type="datetime-local"
                      value={activityForm.reminder_at}
                      onChange={(e) => setActivityForm(prev => ({ ...prev, reminder_at: e.target.value }))}
                      className="mt-1"
                    />
                  </div>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setShowAddActivity(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">
                    Add Activity
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}
      </DialogContent>
    </Dialog>
  );
};