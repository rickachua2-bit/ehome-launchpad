import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Phone, 
  PhoneOff, 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  Users,
  Settings,
  MoreVertical
} from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useCobrokingCalls } from "@/hooks/useCobrokingCalls";
import { formatDistanceToNow } from "date-fns";

interface VideoCallInterfaceProps {
  onClose: () => void;
}

export const VideoCallInterface = ({ onClose }: VideoCallInterfaceProps) => {
  const {
    currentCall,
    isConnecting,
    isMuted,
    videoEnabled,
    localVideoRef,
    remoteStreams,
    endCall,
    toggleMute,
    toggleVideo
  } = useCobrokingCalls();

  const [callDuration, setCallDuration] = useState(0);
  const [connectionQuality, setConnectionQuality] = useState<'excellent' | 'good' | 'fair' | 'poor'>('good');
  const remoteVideoRefs = useRef<Map<string, HTMLVideoElement>>(new Map());

  // Update call duration
  useEffect(() => {
    if (!currentCall || currentCall.callStatus !== 'connected') return;

    const interval = setInterval(() => {
      const startTime = new Date(currentCall.startedAt).getTime();
      const duration = Math.floor((Date.now() - startTime) / 1000);
      setCallDuration(duration);
    }, 1000);

    return () => clearInterval(interval);
  }, [currentCall]);

  // Handle remote streams
  useEffect(() => {
    remoteStreams.forEach((stream, userId) => {
      const videoElement = remoteVideoRefs.current.get(userId);
      if (videoElement && videoElement.srcObject !== stream) {
        videoElement.srcObject = stream;
      }
    });
  }, [remoteStreams]);

  const handleEndCall = async () => {
    await endCall();
    onClose();
  };

  const formatCallDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getConnectionQualityColor = (quality: string) => {
    switch (quality) {
      case 'excellent': return 'text-green-500';
      case 'good': return 'text-green-400';
      case 'fair': return 'text-yellow-500';
      case 'poor': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'default';
      case 'ringing': return 'secondary';
      case 'connecting': return 'outline';
      default: return 'destructive';
    }
  };

  if (!currentCall) {
    return null;
  }

  const isVideoCall = currentCall.callType.includes('video');
  const isGroupCall = currentCall.callType.includes('group');

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      {/* Header */}
      <div className="bg-gray-900 p-4 flex items-center justify-between text-white">
        <div className="flex items-center gap-4">
          <div>
            <h2 className="text-lg font-semibold">
              {isGroupCall ? 'Group Call' : 'Call'} - Co-Broking Deal
            </h2>
            <div className="flex items-center gap-2 text-sm text-gray-300">
              <Badge variant={getStatusColor(currentCall.callStatus)} className="text-xs">
                {currentCall.callStatus}
              </Badge>
              {currentCall.callStatus === 'connected' && (
                <span>{formatCallDuration(callDuration)}</span>
              )}
              <div className={`flex items-center gap-1 ${getConnectionQualityColor(connectionQuality)}`}>
                <div className="w-2 h-2 rounded-full bg-current"></div>
                <span className="capitalize">{connectionQuality}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isGroupCall && (
            <Button variant="ghost" size="sm" className="text-white hover:bg-gray-700">
              <Users className="h-4 w-4 mr-2" />
              {currentCall.participants?.length || 0}
            </Button>
          )}
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="text-white hover:bg-gray-700">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>
                <Settings className="h-4 w-4 mr-2" />
                Call Settings
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Video Area */}
      <div className="flex-1 relative bg-gray-900">
        {isVideoCall ? (
          <>
            {/* Remote Videos */}
            <div className="absolute inset-0 grid gap-2 p-4" style={{
              gridTemplateColumns: remoteStreams.size <= 1 ? '1fr' : 
                                  remoteStreams.size <= 4 ? 'repeat(2, 1fr)' : 
                                  'repeat(3, 1fr)'
            }}>
              {Array.from(remoteStreams.keys()).map((userId) => (
                <Card key={userId} className="relative bg-gray-800 overflow-hidden">
                  <video
                    ref={(el) => {
                      if (el) remoteVideoRefs.current.set(userId, el);
                    }}
                    autoPlay
                    playsInline
                    muted={false}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-2 left-2 bg-black/50 text-white px-2 py-1 rounded text-xs">
                    Agent {userId.slice(0, 8)}
                  </div>
                </Card>
              ))}
              
              {remoteStreams.size === 0 && (
                <div className="flex items-center justify-center h-full text-white">
                  <div className="text-center">
                    <Users className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                    <p className="text-lg">Waiting for participants to join...</p>
                    {isConnecting && (
                      <p className="text-sm text-gray-400 mt-2">Connecting...</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Local Video (Picture-in-Picture) */}
            <div className="absolute bottom-20 right-4 w-48 h-36 bg-gray-800 rounded-lg overflow-hidden border border-gray-600">
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover scale-x-[-1]"
              />
              <div className="absolute bottom-1 left-1 bg-black/50 text-white px-1 py-0.5 rounded text-xs">
                You
              </div>
              {!videoEnabled && (
                <div className="absolute inset-0 bg-gray-700 flex items-center justify-center">
                  <VideoOff className="h-8 w-8 text-gray-400" />
                </div>
              )}
            </div>
          </>
        ) : (
          /* Voice Call UI */
          <div className="flex items-center justify-center h-full text-white">
            <div className="text-center">
              <div className="grid gap-4 mb-8" style={{
                gridTemplateColumns: currentCall.participants?.length <= 2 ? 'repeat(2, 1fr)' : 
                                   currentCall.participants?.length <= 4 ? 'repeat(2, 1fr)' : 
                                   'repeat(3, 1fr)'
              }}>
                {currentCall.participants?.map((participant) => (
                  <div key={participant.id} className="flex flex-col items-center">
                    <Avatar className="w-20 h-20 mb-2">
                      <AvatarImage src="" alt={participant.agentName} />
                      <AvatarFallback className="text-lg">
                        {participant.agentName.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <p className="font-medium">{participant.agentName}</p>
                    <Badge variant={getStatusColor(participant.participantStatus) as "default" | "destructive" | "secondary" | "outline"} className="text-xs mt-1">
                      {participant.participantStatus}
                    </Badge>
                    {participant.isMuted && (
                      <MicOff className="h-4 w-4 text-red-400 mt-1" />
                    )}
                  </div>
                ))}
              </div>
              
              {currentCall.callStatus === 'ringing' && (
                <div className="animate-pulse">
                  <Phone className="h-16 w-16 mx-auto mb-4 text-green-400" />
                  <p className="text-lg">Calling participants...</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Call Controls */}
      <div className="bg-gray-900 p-6 flex justify-center">
        <div className="flex items-center gap-4">
          {/* Mute Button */}
          <Button
            variant={isMuted ? "destructive" : "secondary"}
            size="lg"
            onClick={toggleMute}
            className="rounded-full w-14 h-14"
          >
            {isMuted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
          </Button>

          {/* Video Button (for video calls) */}
          {isVideoCall && (
            <Button
              variant={videoEnabled ? "secondary" : "destructive"}
              size="lg"
              onClick={toggleVideo}
              className="rounded-full w-14 h-14"
            >
              {videoEnabled ? <Video className="h-6 w-6" /> : <VideoOff className="h-6 w-6" />}
            </Button>
          )}

          {/* End Call Button */}
          <Button
            variant="destructive"
            size="lg"
            onClick={handleEndCall}
            className="rounded-full w-14 h-14"
          >
            <PhoneOff className="h-6 w-6" />
          </Button>
        </div>
      </div>
    </div>
  );
};