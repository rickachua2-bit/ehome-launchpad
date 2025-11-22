import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { 
  Bell, 
  Clock, 
  CheckCircle, 
  AlertTriangle, 
  MapPin, 
  Calendar,
  X,
  ExternalLink,
  Flag
} from 'lucide-react';
import { useAgentTrust, type AgentStatusReminder } from '@/hooks/useAgentTrust';
import { useNavigate } from 'react-router-dom';

export const AgentStatusReminders = () => {
  const { 
    reminders, 
    loading, 
    completeReminder, 
    dismissReminder,
    getPendingRemindersCount,
    getOverdueRemindersCount
  } = useAgentTrust();
  
  const [processingId, setProcessingId] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleCompleteReminder = async (reminderId: string) => {
    setProcessingId(reminderId);
    try {
      await completeReminder(reminderId);
    } catch (error) {
      console.error('Error completing reminder:', error);
    } finally {
      setProcessingId(null);
    }
  };

  const handleDismissReminder = async (reminderId: string) => {
    setProcessingId(reminderId);
    try {
      await dismissReminder(reminderId);
    } catch (error) {
      console.error('Error dismissing reminder:', error);
    } finally {
      setProcessingId(null);
    }
  };

  const handleUpdateProperty = (propertyId: string) => {
    navigate(`/dashboard/agent/properties/edit/${propertyId}`);
  };

  const getUrgencyLevel = (reminder: AgentStatusReminder) => {
    const now = new Date();
    const dueDate = new Date(reminder.due_date);
    
    if (dueDate < now) return 'overdue';
    
    const hoursUntilDue = (dueDate.getTime() - now.getTime()) / (1000 * 60 * 60);
    if (hoursUntilDue <= 24) return 'urgent';
    if (hoursUntilDue <= 72) return 'medium';
    
    return 'low';
  };

  const getUrgencyBadge = (urgency: string) => {
    switch (urgency) {
      case 'overdue':
        return <Badge variant="destructive" className="text-xs">Overdue</Badge>;
      case 'urgent':
        return <Badge variant="outline" className="text-xs border-red-300 text-red-700">Urgent</Badge>;
      case 'medium':
        return <Badge variant="outline" className="text-xs border-orange-300 text-orange-700">Medium</Badge>;
      default:
        return <Badge variant="secondary" className="text-xs">Low</Badge>;
    }
  };

  const getReminderTypeIcon = (type: string) => {
    switch (type) {
      case 'post_inspection':
        return <CheckCircle className="h-4 w-4 text-blue-500" />;
      case 'weekly_check':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'flagged_property':
        return <Flag className="h-4 w-4 text-red-500" />;
      default:
        return <Bell className="h-4 w-4 text-gray-500" />;
    }
  };

  const getReminderTypeText = (type: string) => {
    switch (type) {
      case 'post_inspection':
        return 'Post-Inspection Update';
      case 'weekly_check':
        return 'Weekly Status Check';
      case 'flagged_property':
        return 'Flagged Property Review';
      default:
        return 'Status Reminder';
    }
  };

  const pendingReminders = reminders.filter(r => r.status === 'pending');

  if (loading) {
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
      {/* Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Property Status Reminders
            {pendingReminders.length > 0 && (
              <Badge variant="outline">
                {pendingReminders.length} pending
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="space-y-1">
              <div className="text-2xl font-bold text-red-600">{getOverdueRemindersCount()}</div>
              <div className="text-xs text-muted-foreground">Overdue</div>
            </div>
            <div className="space-y-1">
              <div className="text-2xl font-bold text-orange-600">
                {pendingReminders.filter(r => getUrgencyLevel(r) === 'urgent').length}
              </div>
              <div className="text-xs text-muted-foreground">Urgent</div>
            </div>
            <div className="space-y-1">
              <div className="text-2xl font-bold text-blue-600">
                {pendingReminders.filter(r => getUrgencyLevel(r) === 'medium').length}
              </div>
              <div className="text-xs text-muted-foreground">Medium Priority</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reminders List */}
      {pendingReminders.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">All Caught Up!</h3>
            <p className="text-muted-foreground">
              You have no pending property status reminders.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Pending Reminders</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pendingReminders
                .sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime())
                .map((reminder) => {
                  const urgency = getUrgencyLevel(reminder);
                  
                  return (
                    <div key={reminder.id} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="space-y-2 flex-1">
                          <div className="flex items-center gap-2">
                            {getReminderTypeIcon(reminder.reminder_type)}
                            <span className="font-medium">
                              {getReminderTypeText(reminder.reminder_type)}
                            </span>
                            {getUrgencyBadge(urgency)}
                            {reminder.escalation_count > 0 && (
                              <Badge variant="outline" className="text-xs">
                                Escalated {reminder.escalation_count}x
                              </Badge>
                            )}
                          </div>
                          
                          <div className="space-y-1">
                            <h4 className="font-semibold">
                              {(reminder as any).properties?.title || 'Property'}
                            </h4>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {(reminder as any).properties?.location || 'Location not available'}
                              </span>
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                Due: {new Date(reminder.due_date).toLocaleDateString()}
                              </span>
                            </div>
                          </div>

                          {reminder.reminder_type === 'post_inspection' && (
                            <Alert>
                              <CheckCircle className="h-4 w-4" />
                              <AlertDescription className="text-sm">
                                An inspection was completed for this property. Please update its status 
                                (Available, Rented, or Sold) to maintain accurate listings.
                              </AlertDescription>
                            </Alert>
                          )}

                          {reminder.reminder_type === 'flagged_property' && (
                            <Alert>
                              <Flag className="h-4 w-4" />
                              <AlertDescription className="text-sm">
                                This property has been flagged by users or admins. 
                                Please review and update its status immediately.
                              </AlertDescription>
                            </Alert>
                          )}
                        </div>
                        
                        <div className="flex flex-col gap-2 ml-4">
                          <Button
                            size="sm"
                            onClick={() => handleUpdateProperty(reminder.property_id)}
                            className="whitespace-nowrap"
                          >
                            <ExternalLink className="h-3 w-3 mr-1" />
                            Update Property
                          </Button>
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleCompleteReminder(reminder.id)}
                              disabled={processingId === reminder.id}
                            >
                              <CheckCircle className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDismissReminder(reminder.id)}
                              disabled={processingId === reminder.id}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Help Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">About Property Status Reminders</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <div className="flex items-start gap-2">
            <CheckCircle className="h-4 w-4 mt-0.5 text-blue-500" />
            <span>Update property status after each inspection to maintain accuracy</span>
          </div>
          <div className="flex items-start gap-2">
            <Clock className="h-4 w-4 mt-0.5 text-yellow-500" />
            <span>Weekly reminders help keep your listings current</span>
          </div>
          <div className="flex items-start gap-2">
            <Flag className="h-4 w-4 mt-0.5 text-red-500" />
            <span>Address flagged properties immediately to maintain trust score</span>
          </div>
          <div className="flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 mt-0.5 text-orange-500" />
            <span>Missed updates affect your agent trust score and visibility</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};