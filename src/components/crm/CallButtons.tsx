import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Phone, Video, Users } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useCobrokingCalls } from "@/hooks/useCobrokingCalls";
import { VideoCallInterface } from "./VideoCallInterface";
import { IncomingCallModal } from "./IncomingCallModal";
import { useToast } from "@/hooks/use-toast";

interface CallButtonsProps {
  dealId: string;
  participants: Array<{ agent_id: string; agent_name: string }>;
  className?: string;
}

export const CallButtons = ({ dealId, participants, className = "" }: CallButtonsProps) => {
  const { startCall, currentCall, incomingCall, isConnecting } = useCobrokingCalls();
  const { toast } = useToast();
  const [showCallInterface, setShowCallInterface] = useState(false);
  const [showIncomingCall, setShowIncomingCall] = useState(false);

  // Get participant IDs (excluding current user)
  const participantIds = participants.map(p => p.agent_id);
  const isGroupCall = participants.length > 1;

  const handleStartCall = async (callType: 'voice' | 'video' | 'group_voice' | 'group_video') => {
    if (participantIds.length === 0) {
      toast({
        title: "No Participants",
        description: "No other participants available for the call",
        variant: "destructive"
      });
      return;
    }

    try {
      await startCall(dealId, callType, participantIds);
      setShowCallInterface(true);
    } catch (error) {
      console.error('Failed to start call:', error);
    }
  };

  // Show incoming call modal when there's an incoming call
  if (incomingCall && !showIncomingCall) {
    setShowIncomingCall(true);
  }

  // Show call interface when call is active
  if (currentCall && !showCallInterface) {
    setShowCallInterface(true);
  }

  return (
    <>
      <div className={`flex items-center gap-2 ${className}`}>
        {isGroupCall ? (
          /* Group Call Dropdown */
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="outline" 
                size="sm" 
                disabled={isConnecting}
                className="gap-2"
              >
                <Users className="h-4 w-4" />
                Group Call
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleStartCall('group_voice')}>
                <Phone className="h-4 w-4 mr-2" />
                Voice Call
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleStartCall('group_video')}>
                <Video className="h-4 w-4 mr-2" />
                Video Call
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          /* Direct Call Buttons */
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleStartCall('voice')}
              disabled={isConnecting}
              className="gap-2"
            >
              <Phone className="h-4 w-4" />
              Voice Call
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleStartCall('video')}
              disabled={isConnecting}
              className="gap-2"
            >
              <Video className="h-4 w-4" />
              Video Call
            </Button>
          </>
        )}
      </div>

      {/* Call Interface */}
      {showCallInterface && (
        <VideoCallInterface onClose={() => setShowCallInterface(false)} />
      )}

      {/* Incoming Call Modal */}
      <IncomingCallModal 
        open={showIncomingCall}
        onClose={() => setShowIncomingCall(false)}
      />
    </>
  );
};