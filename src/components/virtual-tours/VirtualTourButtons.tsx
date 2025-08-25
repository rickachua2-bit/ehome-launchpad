import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Video, Calendar, Play } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useVirtualTours } from "@/hooks/useVirtualTours";
import { VirtualTourScheduleModal } from "./VirtualTourScheduleModal";
import { VirtualTourInterface } from "./VirtualTourInterface";
import { IncomingTourModal } from "./IncomingTourModal";
import { useToast } from "@/hooks/use-toast";

interface VirtualTourButtonsProps {
  propertyId: string;
  propertyTitle: string;
  isAgent?: boolean;
  className?: string;
}

export const VirtualTourButtons = ({ 
  propertyId, 
  propertyTitle, 
  isAgent = false, 
  className = "" 
}: VirtualTourButtonsProps) => {
  const { currentSession, incomingSession, isConnecting, joinVirtualTour } = useVirtualTours();
  const { toast } = useToast();
  
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showTourInterface, setShowTourInterface] = useState(false);
  const [showIncomingTour, setShowIncomingTour] = useState(false);

  // Handle quick tour start (for agents)
  const handleQuickTour = async () => {
    if (!isAgent) return;
    
    try {
      const startTime = new Date();
      const endTime = new Date(startTime.getTime() + 60 * 60 * 1000); // 1 hour

      // This should call the startVirtualTour function with quick parameters
      toast({
        title: "Quick Tour",
        description: "Starting immediate virtual tour...",
      });
      
      setShowTourInterface(true);
    } catch (error) {
      console.error('Error starting quick tour:', error);
    }
  };

  // Handle joining an existing tour (for clients)
  const handleJoinTour = async (sessionId?: string) => {
    try {
      if (sessionId) {
        await joinVirtualTour(sessionId);
      }
      setShowTourInterface(true);
    } catch (error) {
      console.error('Error joining tour:', error);
    }
  };

  // Show incoming tour modal when there's an incoming session
  if (incomingSession && !showIncomingTour) {
    setShowIncomingTour(true);
  }

  // Show tour interface when session is active
  if (currentSession && !showTourInterface) {
    setShowTourInterface(true);
  }

  return (
    <>
      <div className={`flex items-center gap-2 ${className}`}>
        {isAgent ? (
          /* Agent View - Can start tours */
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="outline" 
                size="sm" 
                disabled={isConnecting}
                className="gap-2"
              >
                <Video className="h-4 w-4" />
                Virtual Tour
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleQuickTour}>
                <Play className="h-4 w-4 mr-2" />
                Start Now
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setShowScheduleModal(true)}>
                <Calendar className="h-4 w-4 mr-2" />
                Schedule Tour
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          /* Client View - Can request or join tours */
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowScheduleModal(true)}
            disabled={isConnecting}
            className="gap-2"
          >
            <Video className="h-4 w-4" />
            Request Tour
          </Button>
        )}

        {/* Show join button if there's an available session */}
        {currentSession && (
          <Button
            size="sm"
            onClick={() => handleJoinTour(currentSession.id)}
            disabled={isConnecting}
            className="gap-2"
          >
            <Play className="h-4 w-4" />
            {isConnecting ? "Joining..." : "Join Tour"}
          </Button>
        )}
      </div>

      {/* Schedule Tour Modal */}
      <VirtualTourScheduleModal
        open={showScheduleModal}
        onClose={() => setShowScheduleModal(false)}
        propertyId={propertyId}
        propertyTitle={propertyTitle}
      />

      {/* Tour Interface */}
      {showTourInterface && (
        <VirtualTourInterface onClose={() => setShowTourInterface(false)} />
      )}

      {/* Incoming Tour Modal */}
      <IncomingTourModal 
        open={showIncomingTour}
        onClose={() => setShowIncomingTour(false)}
      />
    </>
  );
};