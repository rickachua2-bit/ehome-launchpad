import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  MessageCircle, 
  Video, 
  Phone, 
  Settings,
  X,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { ConversationList } from '@/components/ConversationList';
import { ChatWindow } from '@/components/ChatWindow';
import { useChat } from '@/hooks/useChat';
import { useVideoCall } from '@/hooks/useVideoCall';

interface ChatDashboardProps {
  className?: string;
  isMinimized?: boolean;
  onMinimize?: () => void;
  onClose?: () => void;
}

export const ChatDashboard: React.FC<ChatDashboardProps> = ({
  className = "",
  isMinimized = false,
  onMinimize,
  onClose
}) => {
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  
  const { conversations, getTotalUnreadCount } = useChat();
  const { currentCall, callStatus, answerCall, rejectCall, endCall } = useVideoCall();

  // Get total unread count for badge
  const [totalUnread, setTotalUnread] = React.useState(0);
  React.useEffect(() => {
    const updateUnreadCount = async () => {
      const count = await getTotalUnreadCount();
      setTotalUnread(count);
    };
    updateUnreadCount();
  }, [conversations, getTotalUnreadCount]);

  // Handle conversation selection
  const handleConversationSelect = (conversationId: string) => {
    setSelectedConversation(conversationId);
    if (!isExpanded) {
      setIsExpanded(true);
    }
  };

  // Handle new chat
  const handleNewChat = () => {
    // This would typically open a contact selection dialog
    // For now, we'll just expand the chat
    setIsExpanded(true);
  };

  if (isMinimized) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <Button
          onClick={() => onMinimize?.()}
          className="relative h-14 w-14 rounded-full bg-primary shadow-lg hover:shadow-xl transition-all"
        >
          <MessageCircle className="h-6 w-6" />
          {totalUnread > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0 flex items-center justify-center text-xs"
            >
              {totalUnread > 99 ? '99+' : totalUnread}
            </Badge>
          )}
        </Button>
      </div>
    );
  }

  return (
    <>
      {/* Incoming Call Overlay */}
      {currentCall && callStatus === 'ringing' && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[100]">
          <Card className="w-96 bg-gradient-to-b from-primary/20 to-primary/10 border-primary/30">
            <CardContent className="p-8 text-center">
              <div className="space-y-6">
                <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto">
                  <Video className="h-10 w-10 text-primary" />
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold">Incoming Video Call</h3>
                  <p className="text-muted-foreground">Someone wants to video chat with you</p>
                </div>
                
                <div className="flex gap-4 justify-center">
                  <Button
                    variant="destructive"
                    size="lg"
                    onClick={() => rejectCall(currentCall.id)}
                    className="rounded-full w-16 h-16"
                  >
                    <X className="h-6 w-6" />
                  </Button>
                  
                  <Button
                    variant="default"
                    size="lg"
                    onClick={() => answerCall(currentCall.id)}
                    className="rounded-full w-16 h-16 bg-green-600 hover:bg-green-700"
                  >
                    <Video className="h-6 w-6" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Active Call Overlay */}
      {currentCall && callStatus === 'active' && (
        <div className="fixed inset-0 bg-black z-[100] flex flex-col">
          {/* Call Header */}
          <div className="bg-black/50 p-4 flex items-center justify-between text-white">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
              <span>Video Call Active</span>
            </div>
            
            <Button
              variant="destructive"
              size="sm"
              onClick={endCall}
              className="rounded-full"
            >
              <X className="h-4 w-4 mr-2" />
              End Call
            </Button>
          </div>
          
          {/* Video Area */}
          <div className="flex-1 relative bg-gray-900">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-white text-center space-y-4">
                <div className="w-32 h-32 bg-primary/20 rounded-full flex items-center justify-center mx-auto">
                  <Video className="h-16 w-16 text-primary" />
                </div>
                <p className="text-lg">Video call in progress...</p>
                <p className="text-sm text-gray-400">WebRTC integration would be implemented here</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Chat Interface */}
      <div className={`fixed bottom-4 right-4 z-50 transition-all duration-300 ${className}`}>
        <Card className={`shadow-2xl border-0 transition-all duration-300 ${
          isExpanded 
            ? 'w-[900px] h-[600px]' 
            : 'w-80 h-[500px]'
        }`}>
          {/* Header */}
          <div className="bg-primary text-primary-foreground p-4 rounded-t-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <MessageCircle className="h-5 w-5" />
                <h2 className="font-semibold">
                  {selectedConversation ? 'Chat' : 'Messages'}
                </h2>
                {totalUnread > 0 && (
                  <Badge variant="secondary" className="bg-white/20 text-white">
                    {totalUnread}
                  </Badge>
                )}
              </div>
              
              <div className="flex items-center gap-2">
                {!selectedConversation && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="text-primary-foreground hover:bg-white/20"
                  >
                    {isExpanded ? (
                      <Minimize2 className="h-4 w-4" />
                    ) : (
                      <Maximize2 className="h-4 w-4" />
                    )}
                  </Button>
                )}
                
                {selectedConversation && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedConversation(null)}
                    className="text-primary-foreground hover:bg-white/20"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClose}
                  className="text-primary-foreground hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="flex h-[calc(100%-4rem)]">
            {isExpanded && !selectedConversation ? (
              <>
                {/* Conversation List */}
                <div className="w-80 border-r">
                  <ConversationList
                    activeConversationId={selectedConversation || undefined}
                    onConversationSelect={handleConversationSelect}
                    onNewChat={handleNewChat}
                  />
                </div>
                
                {/* Chat Window or Empty State */}
                <div className="flex-1">
                  {selectedConversation ? (
                    <ChatWindow
                      conversationId={selectedConversation}
                      onClose={() => setSelectedConversation(null)}
                    />
                  ) : (
                    <div className="h-full flex items-center justify-center bg-muted/20">
                      <div className="text-center space-y-4">
                        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto">
                          <MessageCircle className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <div className="space-y-2">
                          <h3 className="font-medium text-foreground">Select a conversation</h3>
                          <p className="text-sm text-muted-foreground">
                            Choose a conversation from the list to start chatting
                          </p>
                        </div>
                        <Button onClick={handleNewChat}>
                          Start New Chat
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : selectedConversation ? (
              <div className="w-full">
                <ChatWindow
                  conversationId={selectedConversation}
                  onClose={() => setSelectedConversation(null)}
                />
              </div>
            ) : (
              <div className="w-full">
                <ConversationList
                  activeConversationId={selectedConversation || undefined}
                  onConversationSelect={handleConversationSelect}
                  onNewChat={handleNewChat}
                />
              </div>
            )}
          </div>
        </Card>
      </div>
    </>
  );
};