import React, { useRef, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  Phone, 
  PhoneOff,
  Monitor,
  MonitorOff,
  Settings,
  Users,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { useVideoCall } from '@/hooks/useVideoCall';
import { formatDistanceToNow } from 'date-fns';

interface VideoCallInterfaceProps {
  conversationId: string;
  onClose?: () => void;
  isMinimized?: boolean;
  onToggleMinimize?: () => void;
}

export const VideoCallInterface: React.FC<VideoCallInterfaceProps> = ({
  conversationId,
  onClose,
  isMinimized = false,
  onToggleMinimize
}) => {
  const {
    currentCall,
    callStatus,
    localStream,
    remoteStreams,
    isAudioEnabled,
    isVideoEnabled,
    isScreenSharing,
    loading,
    localVideoRef,
    remoteVideoRefs,
    startCall,
    endCall,
    toggleAudio,
    toggleVideo,
    startScreenShare,
    stopScreenShare
  } = useVideoCall();

  const callStartTime = useRef<Date | null>(null);
  const [callDuration, setCallDuration] = React.useState<string>('00:00');

  // Update call duration
  useEffect(() => {
    if (callStatus === 'active' && !callStartTime.current) {
      callStartTime.current = new Date();
    }

    const interval = setInterval(() => {
      if (callStartTime.current && callStatus === 'active') {
        const now = new Date();
        const duration = Math.floor((now.getTime() - callStartTime.current.getTime()) / 1000);
        const minutes = Math.floor(duration / 60);
        const seconds = duration % 60;
        setCallDuration(`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [callStatus]);

  // Handle call end
  const handleEndCall = async () => {
    await endCall();
    callStartTime.current = null;
    setCallDuration('00:00');
    onClose?.();
  };

  // Handle start call
  const handleStartCall = async () => {
    await startCall({
      conversation_id: conversationId,
      call_type: 'audio_video'
    });
  };

  if (isMinimized) {
    return (
      <div className="fixed top-4 right-4 z-50">
        <Card className="w-80 bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
          <CardContent className="p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                    <Video className="h-6 w-6 text-primary" />
                  </div>
                  {callStatus === 'active' && (
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full animate-pulse" />
                  )}
                </div>
                
                <div>
                  <p className="font-medium text-sm">Video Call</p>
                  <p className="text-xs text-muted-foreground">
                    {callStatus === 'active' ? callDuration : callStatus}
                  </p>
                </div>
              </div>
              
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onToggleMinimize}
                >
                  <Maximize2 className="h-4 w-4" />
                </Button>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleEndCall}
                  className="text-destructive hover:text-destructive"
                >
                  <PhoneOff className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!currentCall && callStatus !== 'active') {
    return (
      <Card className="w-full h-full bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
        <CardContent className="h-full flex items-center justify-center">
          <div className="text-center space-y-6">
            <div className="w-24 h-24 bg-primary/20 rounded-full flex items-center justify-center mx-auto">
              <Video className="h-12 w-12 text-primary" />
            </div>
            
            <div className="space-y-2">
              <h3 className="text-xl font-semibold">Start Video Call</h3>
              <p className="text-muted-foreground">
                Connect with others through high-quality video calls
              </p>
            </div>
            
            <div className="flex gap-3 justify-center">
              <Button
                onClick={handleStartCall}
                disabled={loading}
                size="lg"
                className="bg-green-600 hover:bg-green-700"
              >
                <Video className="h-5 w-5 mr-2" />
                Start Video Call
              </Button>
              
              <Button
                onClick={() => startCall({ 
                  conversation_id: conversationId, 
                  call_type: 'audio_only' 
                })}
                disabled={loading}
                variant="outline"
                size="lg"
              >
                <Phone className="h-5 w-5 mr-2" />
                Audio Only
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      {/* Call Header */}
      <div className="bg-black/80 backdrop-blur-sm p-4 flex items-center justify-between text-white">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
            <span className="font-medium">
              {callStatus === 'active' ? `Call Active - ${callDuration}` : 'Connecting...'}
            </span>
          </div>
          
          <Badge variant="secondary" className="bg-white/20 text-white">
            <Users className="h-3 w-3 mr-1" />
            {Object.keys(remoteStreams).length + 1} participants
          </Badge>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleMinimize}
            className="text-white hover:bg-white/20"
          >
            <Minimize2 className="h-4 w-4" />
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            className="text-white hover:bg-white/20"
          >
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Video Grid */}
      <div className="flex-1 relative bg-gray-900">
        {/* Remote Videos */}
        <div className="absolute inset-0 grid grid-cols-2 gap-2 p-4">
          {Object.entries(remoteStreams).map(([participantId, stream], index) => (
            <div 
              key={participantId}
              className="bg-gray-800 rounded-lg overflow-hidden relative"
            >
              <video
                ref={(el) => {
                  if (el && remoteVideoRefs.current) {
                    remoteVideoRefs.current[participantId] = el;
                    el.srcObject = stream;
                  }
                }}
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />
              
              <div className="absolute bottom-2 left-2 bg-black/50 rounded px-2 py-1">
                <span className="text-white text-sm">Participant {index + 1}</span>
              </div>
            </div>
          ))}
          
          {/* Placeholder for demo when no remote streams */}
          {Object.keys(remoteStreams).length === 0 && (
            <div className="bg-gray-800 rounded-lg flex items-center justify-center">
              <div className="text-center text-white">
                <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Users className="h-8 w-8" />
                </div>
                <p className="text-sm">Waiting for others to join...</p>
              </div>
            </div>
          )}
        </div>

        {/* Local Video (Picture-in-Picture) */}
        <div className="absolute top-4 right-4 w-48 h-36 bg-gray-800 rounded-lg overflow-hidden border-2 border-white/20">
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
          
          <div className="absolute bottom-2 left-2 bg-black/50 rounded px-2 py-1">
            <span className="text-white text-xs">You</span>
          </div>
          
          {!isVideoEnabled && (
            <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
              <VideoOff className="h-8 w-8 text-gray-400" />
            </div>
          )}
        </div>
      </div>

      {/* Call Controls */}
      <div className="bg-black/80 backdrop-blur-sm p-6">
        <div className="flex items-center justify-center gap-4">
          {/* Audio Toggle */}
          <Button
            variant={isAudioEnabled ? "secondary" : "destructive"}
            size="lg"
            onClick={toggleAudio}
            className="rounded-full w-14 h-14"
          >
            {isAudioEnabled ? (
              <Mic className="h-6 w-6" />
            ) : (
              <MicOff className="h-6 w-6" />
            )}
          </Button>

          {/* Video Toggle */}
          <Button
            variant={isVideoEnabled ? "secondary" : "destructive"}
            size="lg"
            onClick={toggleVideo}
            className="rounded-full w-14 h-14"
          >
            {isVideoEnabled ? (
              <Video className="h-6 w-6" />
            ) : (
              <VideoOff className="h-6 w-6" />
            )}
          </Button>

          {/* Screen Share Toggle */}
          <Button
            variant={isScreenSharing ? "default" : "secondary"}
            size="lg"
            onClick={isScreenSharing ? stopScreenShare : startScreenShare}
            className="rounded-full w-14 h-14"
          >
            {isScreenSharing ? (
              <MonitorOff className="h-6 w-6" />
            ) : (
              <Monitor className="h-6 w-6" />
            )}
          </Button>

          {/* End Call */}
          <Button
            variant="destructive"
            size="lg"
            onClick={handleEndCall}
            className="rounded-full w-14 h-14 bg-red-600 hover:bg-red-700"
          >
            <PhoneOff className="h-6 w-6" />
          </Button>
        </div>
      </div>
    </div>
  );
};