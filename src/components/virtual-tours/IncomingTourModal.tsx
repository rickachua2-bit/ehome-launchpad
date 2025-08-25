import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  Video, 
  Calendar, 
  Clock, 
  User, 
  Phone, 
  PhoneOff,
  Camera,
  Users
} from 'lucide-react';
import { useVirtualTours } from '@/hooks/useVirtualTours';
import { format } from 'date-fns';

interface IncomingTourModalProps {
  open: boolean;
  onClose: () => void;
}

export const IncomingTourModal = ({ open, onClose }: IncomingTourModalProps) => {
  const { incomingSession, joinVirtualTour, isConnecting, setIncomingSession } = useVirtualTours();

  if (!incomingSession) return null;

  const handleAccept = async () => {
    try {
      await joinVirtualTour(incomingSession.id);
      setIncomingSession(null);
      onClose();
    } catch (error) {
      console.error('Error joining virtual tour:', error);
    }
  };

  const handleDecline = () => {
    setIncomingSession(null);
    onClose();
  };

  const formatTime = (dateString: string) => {
    return format(new Date(dateString), 'h:mm a');
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'PPP');
  };

  const getTourTypeInfo = (sessionType: string) => {
    switch (sessionType) {
      case 'inspection_alternative':
        return {
          icon: <Camera className="h-4 w-4" />,
          label: 'Virtual Inspection',
          color: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300'
        };
      default:
        return {
          icon: <Video className="h-4 w-4" />,
          label: 'Live Tour',
          color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
        };
    }
  };

  const tourType = getTourTypeInfo(incomingSession.session_type);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader className="text-center">
          <div className="mx-auto mb-4 w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
            <Video className="h-8 w-8 text-blue-600" />
          </div>
          
          <DialogTitle className="text-xl">
            Incoming Virtual Tour
          </DialogTitle>
          
          <DialogDescription>
            You're being invited to join a virtual property tour
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Tour Details */}
          <div className="bg-muted/50 rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{incomingSession.session_title}</h3>
              <Badge className={tourType.color}>
                {tourType.icon}
                <span className="ml-1">{tourType.label}</span>
              </Badge>
            </div>

            {incomingSession.session_description && (
              <p className="text-sm text-muted-foreground">
                {incomingSession.session_description}
              </p>
            )}

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>{formatDate(incomingSession.scheduled_start_time)}</span>
              </div>
              
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span>{formatTime(incomingSession.scheduled_start_time)}</span>
              </div>

              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span>Up to {incomingSession.max_participants} people</span>
              </div>

              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span>{incomingSession.duration_minutes} min</span>
              </div>
            </div>
          </div>

          {/* Host Information */}
          <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
            <Avatar>
              <AvatarFallback>
                <User className="h-4 w-4" />
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1">
              <p className="font-medium text-sm">Hosted by Agent</p>
              <p className="text-xs text-muted-foreground">Property Agent</p>
            </div>
          </div>

          {/* Tour Features */}
          <div className="space-y-2">
            <p className="text-sm font-medium">Tour Features:</p>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className="text-xs">
                <Video className="h-3 w-3 mr-1" />
                HD Video
              </Badge>
              {incomingSession.screen_sharing_enabled && (
                <Badge variant="outline" className="text-xs">
                  <Camera className="h-3 w-3 mr-1" />
                  Screen Share
                </Badge>
              )}
              {incomingSession.chat_enabled && (
                <Badge variant="outline" className="text-xs">
                  Chat
                </Badge>
              )}
              {incomingSession.recording_enabled && (
                <Badge variant="outline" className="text-xs">
                  Recording
                </Badge>
              )}
            </div>
          </div>

          {/* Fee Information */}
          {incomingSession.inspection_fee_required && (
            <div className="p-3 border rounded-lg bg-yellow-50 dark:bg-yellow-900/20">
              <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                Inspection Fee Required
              </p>
              <p className="text-sm text-yellow-700 dark:text-yellow-300">
                ₦{incomingSession.inspection_fee_amount.toLocaleString()} payment required before joining
              </p>
            </div>
          )}

          {/* Warning for urgent tours */}
          {new Date(incomingSession.scheduled_start_time) <= new Date(Date.now() + 5 * 60 * 1000) && (
            <div className="p-3 border rounded-lg bg-red-50 dark:bg-red-900/20">
              <p className="text-sm font-medium text-red-800 dark:text-red-200">
                Tour Starting Soon!
              </p>
              <p className="text-sm text-red-700 dark:text-red-300">
                This tour is scheduled to start within the next 5 minutes.
              </p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          <Button
            variant="outline"
            className="flex-1"
            onClick={handleDecline}
            disabled={isConnecting}
          >
            <PhoneOff className="h-4 w-4 mr-2" />
            Decline
          </Button>
          
          <Button
            className="flex-1"
            onClick={handleAccept}
            disabled={isConnecting}
          >
            <Phone className="h-4 w-4 mr-2" />
            {isConnecting ? "Joining..." : "Join Tour"}
          </Button>
        </div>

        {/* Connection Tips */}
        <div className="text-xs text-muted-foreground text-center">
          Make sure you have a stable internet connection and allow camera/microphone access
        </div>
      </DialogContent>
    </Dialog>
  );
};