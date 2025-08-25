import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format } from 'date-fns';
import { CalendarIcon, Clock, Users, Video, Banknote, X } from 'lucide-react';
import { useVirtualTours, StartVirtualTourParams } from '@/hooks/useVirtualTours';
import { useToast } from '@/hooks/use-toast';

interface VirtualTourScheduleModalProps {
  open: boolean;
  onClose: () => void;
  propertyId: string;
  propertyTitle: string;
}

export const VirtualTourScheduleModal = ({ 
  open, 
  onClose, 
  propertyId, 
  propertyTitle 
}: VirtualTourScheduleModalProps) => {
  const { startVirtualTour, isConnecting } = useVirtualTours();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    sessionTitle: `Virtual Tour - ${propertyTitle}`,
    sessionDescription: '',
    sessionType: 'live_tour' as 'live_tour' | 'inspection_alternative',
    date: undefined as Date | undefined,
    time: '10:00',
    duration: 60,
    maxParticipants: 10,
    recordingEnabled: false,
    screenSharingEnabled: true,
    chatEnabled: true,
    inspectionFeeRequired: false,
    inspectionFeeAmount: 0,
  });

  const [participantEmails, setParticipantEmails] = useState<string[]>([]);
  const [emailInput, setEmailInput] = useState('');

  const addParticipant = () => {
    if (emailInput && !participantEmails.includes(emailInput)) {
      setParticipantEmails([...participantEmails, emailInput]);
      setEmailInput('');
    }
  };

  const removeParticipant = (email: string) => {
    setParticipantEmails(participantEmails.filter(e => e !== email));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.date) {
      toast({
        title: "Date Required",
        description: "Please select a date for the virtual tour",
        variant: "destructive"
      });
      return;
    }

    try {
      const [hours, minutes] = formData.time.split(':');
      const scheduledStartTime = new Date(formData.date);
      scheduledStartTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
      
      const scheduledEndTime = new Date(scheduledStartTime);
      scheduledEndTime.setMinutes(scheduledEndTime.getMinutes() + formData.duration);

      const params: StartVirtualTourParams = {
        propertyId,
        sessionTitle: formData.sessionTitle,
        sessionDescription: formData.sessionDescription || undefined,
        sessionType: formData.sessionType,
        scheduledStartTime,
        scheduledEndTime,
        participantEmails,
        durationMinutes: formData.duration,
        maxParticipants: formData.maxParticipants,
        recordingEnabled: formData.recordingEnabled,
        screenSharingEnabled: formData.screenSharingEnabled,
        chatEnabled: formData.chatEnabled,
        inspectionFeeRequired: formData.inspectionFeeRequired,
        inspectionFeeAmount: formData.inspectionFeeRequired ? formData.inspectionFeeAmount : 0,
      };

      await startVirtualTour(params);
      onClose();
      
    } catch (error) {
      console.error('Error scheduling virtual tour:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Video className="h-5 w-5" />
            Schedule Virtual Tour
          </DialogTitle>
          <DialogDescription>
            Set up a live virtual property tour for your clients
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="sessionTitle">Tour Title</Label>
              <Input
                id="sessionTitle"
                value={formData.sessionTitle}
                onChange={(e) => setFormData(prev => ({ ...prev, sessionTitle: e.target.value }))}
                placeholder="Enter tour title"
                required
              />
            </div>

            <div>
              <Label htmlFor="sessionDescription">Description (Optional)</Label>
              <Textarea
                id="sessionDescription"
                value={formData.sessionDescription}
                onChange={(e) => setFormData(prev => ({ ...prev, sessionDescription: e.target.value }))}
                placeholder="Add any special instructions or highlights for the tour"
                rows={3}
              />
            </div>

            <div>
              <Label htmlFor="sessionType">Tour Type</Label>
              <Select
                value={formData.sessionType}
                onValueChange={(value: 'live_tour' | 'inspection_alternative') => 
                  setFormData(prev => ({ ...prev, sessionType: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="live_tour">Live Tour</SelectItem>
                  <SelectItem value="inspection_alternative">Inspection Alternative</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.date ? format(formData.date, "PPP") : "Select date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={formData.date}
                    onSelect={(date) => setFormData(prev => ({ ...prev, date }))}
                    disabled={(date) => date < new Date()}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div>
              <Label htmlFor="time">Time</Label>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <Input
                  id="time"
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData(prev => ({ ...prev, time: e.target.value }))}
                  required
                />
              </div>
            </div>
          </div>

          {/* Duration & Participants */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="duration">Duration (minutes)</Label>
              <Input
                id="duration"
                type="number"
                min="15"
                max="480"
                value={formData.duration}
                onChange={(e) => setFormData(prev => ({ ...prev, duration: parseInt(e.target.value) }))}
                required
              />
            </div>

            <div>
              <Label htmlFor="maxParticipants">Max Participants</Label>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <Input
                  id="maxParticipants"
                  type="number"
                  min="1"
                  max="50"
                  value={formData.maxParticipants}
                  onChange={(e) => setFormData(prev => ({ ...prev, maxParticipants: parseInt(e.target.value) }))}
                  required
                />
              </div>
            </div>
          </div>

          {/* Participants */}
          <div>
            <Label>Invite Participants</Label>
            <div className="flex gap-2 mt-2">
              <Input
                placeholder="Enter email address"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addParticipant();
                  }
                }}
              />
              <Button type="button" variant="outline" onClick={addParticipant}>
                Add
              </Button>
            </div>
            
            {participantEmails.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {participantEmails.map((email) => (
                  <Badge key={email} variant="secondary" className="gap-1">
                    {email}
                    <X 
                      className="h-3 w-3 cursor-pointer hover:text-destructive" 
                      onClick={() => removeParticipant(email)}
                    />
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Settings */}
          <div className="space-y-4">
            <h4 className="font-medium">Tour Settings</h4>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="recordingEnabled">Enable Recording</Label>
                <Switch
                  id="recordingEnabled"
                  checked={formData.recordingEnabled}
                  onCheckedChange={(checked) => 
                    setFormData(prev => ({ ...prev, recordingEnabled: checked }))
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="screenSharingEnabled">Allow Screen Sharing</Label>
                <Switch
                  id="screenSharingEnabled"
                  checked={formData.screenSharingEnabled}
                  onCheckedChange={(checked) => 
                    setFormData(prev => ({ ...prev, screenSharingEnabled: checked }))
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="chatEnabled">Enable Chat</Label>
                <Switch
                  id="chatEnabled"
                  checked={formData.chatEnabled}
                  onCheckedChange={(checked) => 
                    setFormData(prev => ({ ...prev, chatEnabled: checked }))
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="inspectionFeeRequired">Require Inspection Fee</Label>
                <Switch
                  id="inspectionFeeRequired"
                  checked={formData.inspectionFeeRequired}
                  onCheckedChange={(checked) => 
                    setFormData(prev => ({ ...prev, inspectionFeeRequired: checked }))
                  }
                />
              </div>

              {formData.inspectionFeeRequired && (
                <div>
                  <Label htmlFor="inspectionFeeAmount">Inspection Fee Amount (₦)</Label>
                  <div className="flex items-center gap-2">
                    <Banknote className="h-4 w-4 text-muted-foreground" />
                    <Input
                      id="inspectionFeeAmount"
                      type="number"
                      min="0"
                      value={formData.inspectionFeeAmount}
                      onChange={(e) => setFormData(prev => ({ 
                        ...prev, 
                        inspectionFeeAmount: parseInt(e.target.value) || 0 
                      }))}
                      placeholder="0"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isConnecting}>
              {isConnecting ? "Scheduling..." : "Schedule Tour"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};