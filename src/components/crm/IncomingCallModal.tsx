import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Phone, PhoneOff, Video, Users } from "lucide-react";
import { useCobrokingCalls } from "@/hooks/useCobrokingCalls";

interface IncomingCallModalProps {
  open: boolean;
  onClose: () => void;
}

export const IncomingCallModal = ({ open, onClose }: IncomingCallModalProps) => {
  const { incomingCall, answerCall, rejectCall, isConnecting } = useCobrokingCalls();

  if (!incomingCall) return null;

  const handleAnswer = async () => {
    await answerCall(incomingCall);
    onClose();
  };

  const handleReject = async () => {
    await rejectCall(incomingCall);
    onClose();
  };

  const isVideoCall = incomingCall.callType.includes('video');
  const isGroupCall = incomingCall.callType.includes('group');

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <div className="flex flex-col items-center space-y-6 py-6">
          {/* Caller Avatar */}
          <div className="relative">
            <Avatar className="w-24 h-24">
              <AvatarImage src="" alt="Caller" />
              <AvatarFallback className="text-2xl">
                {isGroupCall ? <Users className="h-12 w-12" /> : 'AG'}
              </AvatarFallback>
            </Avatar>
            
            {/* Call Type Indicator */}
            <div className="absolute -bottom-2 -right-2 bg-primary rounded-full p-2">
              {isVideoCall ? (
                <Video className="h-4 w-4 text-primary-foreground" />
              ) : (
                <Phone className="h-4 w-4 text-primary-foreground" />
              )}
            </div>
          </div>

          {/* Call Info */}
          <div className="text-center space-y-2">
            <h3 className="text-lg font-semibold">
              {isGroupCall ? 'Group Call' : 'Incoming Call'}
            </h3>
            <p className="text-sm text-muted-foreground">
              Co-Broking Deal Call
            </p>
            
            <div className="flex justify-center gap-2">
              <Badge variant="outline" className="text-xs">
                {incomingCall.callType.replace('_', ' ').toUpperCase()}
              </Badge>
              {isGroupCall && (
                <Badge variant="secondary" className="text-xs">
                  {incomingCall.participants?.length || 0} participants
                </Badge>
              )}
            </div>
          </div>

          {/* Participants Preview (for group calls) */}
          {isGroupCall && incomingCall.participants && incomingCall.participants.length > 0 && (
            <div className="flex -space-x-2">
              {incomingCall.participants.slice(0, 3).map((participant) => (
                <Avatar key={participant.id} className="w-8 h-8 border-2 border-background">
                  <AvatarImage src="" alt={participant.agentName} />
                  <AvatarFallback className="text-xs">
                    {participant.agentName.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              ))}
              {incomingCall.participants.length > 3 && (
                <div className="w-8 h-8 bg-muted border-2 border-background rounded-full flex items-center justify-center text-xs">
                  +{incomingCall.participants.length - 3}
                </div>
              )}
            </div>
          )}

          {/* Call Duration */}
          <div className="text-xs text-muted-foreground">
            Ringing...
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-4">
            {/* Reject Button */}
            <Button
              variant="destructive"
              size="lg"
              onClick={handleReject}
              className="rounded-full w-16 h-16"
              disabled={isConnecting}
            >
              <PhoneOff className="h-6 w-6" />
            </Button>

            {/* Answer Button */}
            <Button
              variant="default"
              size="lg"
              onClick={handleAnswer}
              className="rounded-full w-16 h-16 bg-green-500 hover:bg-green-600"
              disabled={isConnecting}
            >
              {isVideoCall ? (
                <Video className="h-6 w-6" />
              ) : (
                <Phone className="h-6 w-6" />
              )}
            </Button>
          </div>

          {isConnecting && (
            <div className="text-sm text-muted-foreground animate-pulse">
              Connecting...
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};