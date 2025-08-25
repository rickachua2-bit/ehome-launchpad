import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Video,
  VideoOff,
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  Monitor,
  MonitorOff,
  Camera,
  MessageSquare,
  Users,
  Settings,
  Circle,
  Clock,
  Signal,
  Send,
  MoreVertical
} from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useVirtualTours } from "@/hooks/useVirtualTours";
import { formatDistanceToNow } from "date-fns";

interface VirtualTourInterfaceProps {
  onClose: () => void;
}

export const VirtualTourInterface = ({ onClose }: VirtualTourInterfaceProps) => {
  const {
    currentSession,
    participants,
    chatMessages,
    remoteStreams,
    isRecording,
    isMuted,
    videoEnabled,
    screenShareActive,
    connectionQuality,
    localVideoRef,
    endVirtualTour,
    toggleAudio,
    toggleVideo,
    startScreenShare,
    stopScreenShare,
    startRecording,
    stopRecording,
    sendChatMessage
  } = useVirtualTours();

  const [tourDuration, setTourDuration] = useState(0);
  const [showChat, setShowChat] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const remoteVideoRefs = useRef<Map<string, HTMLVideoElement>>(new Map());

  // Update tour duration
  useEffect(() => {
    if (!currentSession || currentSession.session_status !== 'in_progress') return;

    const interval = setInterval(() => {
      const startTime = currentSession.actual_start_time 
        ? new Date(currentSession.actual_start_time).getTime()
        : new Date(currentSession.scheduled_start_time).getTime();
      const duration = Math.floor((Date.now() - startTime) / 1000);
      setTourDuration(duration);
    }, 1000);

    return () => clearInterval(interval);
  }, [currentSession]);

  // Handle remote streams
  useEffect(() => {
    remoteStreams.forEach((stream, userId) => {
      const videoElement = remoteVideoRefs.current.get(userId);
      if (videoElement && videoElement.srcObject !== stream) {
        videoElement.srcObject = stream;
      }
    });
  }, [remoteStreams]);

  const handleEndTour = async () => {
    await endVirtualTour();
    onClose();
  };

  const formatTourDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getConnectionColor = (quality: string) => {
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
      case 'in_progress': return 'default';
      case 'scheduled': return 'secondary';
      case 'completed': return 'outline';
      default: return 'destructive';
    }
  };

  const handleSendMessage = () => {
    if (chatInput.trim()) {
      sendChatMessage(chatInput.trim());
      setChatInput('');
    }
  };

  if (!currentSession) {
    return null;
  }

  const isHost = true; // This should come from user context
  const isVideoTour = true; // All virtual tours are video-enabled

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      {/* Header */}
      <div className="bg-gray-900 p-4 flex items-center justify-between text-white">
        <div className="flex items-center gap-4">
          <div>
            <h2 className="text-lg font-semibold">
              {currentSession.session_title}
            </h2>
            <div className="flex items-center gap-3 text-sm text-gray-300">
              <Badge variant={getStatusColor(currentSession.session_status)} className="text-xs">
                {currentSession.session_status}
              </Badge>
              {currentSession.session_status === 'in_progress' && (
                <>
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>{formatTourDuration(tourDuration)}</span>
                  </div>
                  <div className={`flex items-center gap-1 ${getConnectionColor(connectionQuality)}`}>
                    <Signal className="h-3 w-3" />
                    <span className="capitalize">{connectionQuality}</span>
                  </div>
                </>
              )}
              {isRecording && (
                <div className="flex items-center gap-1 text-red-400">
                  <div className="w-2 h-2 rounded-full bg-red-400 animate-pulse"></div>
                  <span>Recording</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="text-white hover:bg-gray-700"
            onClick={() => setShowChat(!showChat)}
          >
            <MessageSquare className="h-4 w-4 mr-2" />
            Chat
          </Button>

          <Button variant="ghost" size="sm" className="text-white hover:bg-gray-700">
            <Users className="h-4 w-4 mr-2" />
            {participants.length + 1}
          </Button>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="text-white hover:bg-gray-700">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>
                <Settings className="h-4 w-4 mr-2" />
                Tour Settings
              </DropdownMenuItem>
              {isHost && (
                <>
                  <DropdownMenuItem 
                    onClick={isRecording ? stopRecording : startRecording}
                  >
                    <Circle className="h-4 w-4 mr-2" />
                    {isRecording ? 'Stop Recording' : 'Start Recording'}
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex bg-gray-900">
        {/* Video Area */}
        <div className="flex-1 relative">
          {isVideoTour ? (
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
                      Participant {userId.slice(0, 8)}
                    </div>
                  </Card>
                ))}
                
                {remoteStreams.size === 0 && (
                  <div className="flex items-center justify-center h-full text-white">
                    <div className="text-center">
                      <Users className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                      <p className="text-lg">Waiting for participants to join...</p>
                      <p className="text-sm text-gray-400 mt-2">
                        Share the tour link to invite clients
                      </p>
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
                  You (Host)
                </div>
                {!videoEnabled && (
                  <div className="absolute inset-0 bg-gray-700 flex items-center justify-center">
                    <VideoOff className="h-8 w-8 text-gray-400" />
                  </div>
                )}
                {screenShareActive && (
                  <div className="absolute top-1 left-1 bg-blue-600 text-white px-1 py-0.5 rounded text-xs">
                    <Monitor className="h-3 w-3 inline mr-1" />
                    Screen
                  </div>
                )}
              </div>
            </>
          ) : (
            /* Fallback for non-video mode (shouldn't happen in virtual tours) */
            <div className="flex items-center justify-center h-full text-white">
              <div className="text-center">
                <Camera className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                <p className="text-lg">Virtual Property Tour</p>
              </div>
            </div>
          )}
        </div>

        {/* Chat Sidebar */}
        {showChat && (
          <div className="w-80 bg-gray-800 border-l border-gray-700 flex flex-col">
            <div className="p-4 border-b border-gray-700">
              <h3 className="text-white font-medium">Tour Chat</h3>
            </div>
            
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-3">
                {chatMessages.map((message) => (
                  <div key={message.id} className="text-sm">
                    <div className="text-xs text-gray-400 mb-1">
                      {message.participant_name} • {formatDistanceToNow(new Date(message.sent_at), { addSuffix: true })}
                    </div>
                    <div className="text-white bg-gray-700 rounded p-2">
                      {message.message_content}
                    </div>
                  </div>
                ))}
                {chatMessages.length === 0 && (
                  <div className="text-center text-gray-400 text-sm">
                    No messages yet. Start the conversation!
                  </div>
                )}
              </div>
            </ScrollArea>

            <div className="p-4 border-t border-gray-700">
              <div className="flex gap-2">
                <Input
                  placeholder="Type a message..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleSendMessage();
                    }
                  }}
                  className="bg-gray-700 border-gray-600 text-white"
                />
                <Button size="sm" onClick={handleSendMessage}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Tour Controls */}
      <div className="bg-gray-900 p-6 flex justify-center">
        <div className="flex items-center gap-4">
          {/* Mute Button */}
          <Button
            variant={isMuted ? "destructive" : "secondary"}
            size="lg"
            onClick={toggleAudio}
            className="rounded-full w-14 h-14"
          >
            {isMuted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
          </Button>

          {/* Video Button */}
          <Button
            variant={videoEnabled ? "secondary" : "destructive"}
            size="lg"
            onClick={toggleVideo}
            className="rounded-full w-14 h-14"
          >
            {videoEnabled ? <Video className="h-6 w-6" /> : <VideoOff className="h-6 w-6" />}
          </Button>

          {/* Screen Share Button */}
          <Button
            variant={screenShareActive ? "default" : "secondary"}
            size="lg"
            onClick={screenShareActive ? stopScreenShare : startScreenShare}
            className="rounded-full w-14 h-14"
          >
            {screenShareActive ? <MonitorOff className="h-6 w-6" /> : <Monitor className="h-6 w-6" />}
          </Button>

          {/* End Tour Button */}
          <Button
            variant="destructive"
            size="lg"
            onClick={handleEndTour}
            className="rounded-full w-14 h-14"
          >
            <PhoneOff className="h-6 w-6" />
          </Button>
        </div>
      </div>
    </div>
  );
};