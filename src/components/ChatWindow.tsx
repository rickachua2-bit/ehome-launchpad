import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  Send, 
  Paperclip, 
  Video, 
  Phone, 
  MoreVertical,
  Shield,
  CheckCheck,
  Check,
  Clock,
  Home,
  FileText,
  Image as ImageIcon
} from 'lucide-react';
import { useChat } from '@/hooks/useChat';
import { useVideoCall } from '@/hooks/useVideoCall';
import { formatDistanceToNow } from 'date-fns';

interface ChatWindowProps {
  conversationId: string;
  onClose?: () => void;
}

interface MessageBubbleProps {
  message: any;
  isOwn: boolean;
  onPropertyClick?: (propertyId: string) => void;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, isOwn, onPropertyClick }) => {
  const renderMessageContent = () => {
    switch (message.message_type) {
      case 'property_share':
        const propertyData = message.metadata;
        return (
          <div 
            className="border rounded-lg p-3 bg-background/50 cursor-pointer hover:bg-background/70 transition-colors"
            onClick={() => onPropertyClick?.(propertyData.property_id)}
          >
            <div className="flex gap-3">
              {propertyData.property_image && (
                <img 
                  src={propertyData.property_image} 
                  alt="Property"
                  className="w-16 h-16 rounded-lg object-cover"
                />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <Home className="h-4 w-4 text-primary" />
                  <span className="font-medium text-sm">Property Shared</span>
                </div>
                <h4 className="font-semibold text-sm line-clamp-1">{propertyData.property_title}</h4>
                <p className="text-xs text-muted-foreground">{propertyData.property_location}</p>
                <p className="text-sm font-medium text-primary">
                  ₦{Number(propertyData.property_price).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        );
        
      case 'file':
        const fileData = message.metadata;
        const isImage = fileData.file_type?.startsWith('image/');
        return (
          <div className="border rounded-lg p-3 bg-background/50">
            <div className="flex items-center gap-3">
              {isImage ? (
                <ImageIcon className="h-8 w-8 text-primary" />
              ) : (
                <FileText className="h-8 w-8 text-primary" />
              )}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm line-clamp-1">{fileData.file_name}</p>
                <p className="text-xs text-muted-foreground">
                  {(fileData.file_size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
              <Button size="sm" variant="outline" asChild>
                <a href={fileData.file_url} target="_blank" rel="noopener noreferrer">
                  View
                </a>
              </Button>
            </div>
          </div>
        );
        
      case 'system':
        return (
          <div className="text-center py-2">
            <Badge variant="secondary" className="text-xs">
              {message.content}
            </Badge>
          </div>
        );
        
      default:
        return <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>;
    }
  };

  const getMessageStatus = () => {
    if (!isOwn || !message.status?.length) return null;
    
    const statuses = message.status;
    const hasRead = statuses.some((s: any) => s.status === 'read');
    const hasDelivered = statuses.some((s: any) => s.status === 'delivered');
    const hasSent = statuses.some((s: any) => s.status === 'sent');

    if (hasRead) {
      return <CheckCheck className="h-3 w-3 text-blue-500" />;
    } else if (hasDelivered) {
      return <CheckCheck className="h-3 w-3 text-muted-foreground" />;
    } else if (hasSent) {
      return <Check className="h-3 w-3 text-muted-foreground" />;
    } else {
      return <Clock className="h-3 w-3 text-muted-foreground" />;
    }
  };

  if (message.message_type === 'system') {
    return (
      <div className="flex justify-center my-4">
        {renderMessageContent()}
      </div>
    );
  }

  return (
    <div className={`flex gap-3 ${isOwn ? 'justify-end' : 'justify-start'} mb-4`}>
      {!isOwn && (
        <Avatar className="h-8 w-8">
          <AvatarFallback className="text-xs bg-primary/10 text-primary">
            {message.sender?.email?.[0]?.toUpperCase() || 'U'}
          </AvatarFallback>
        </Avatar>
      )}
      
      <div className={`max-w-[70%] ${isOwn ? 'order-first' : ''}`}>
        <div
          className={`rounded-2xl px-4 py-2 ${
            isOwn
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted'
          }`}
        >
          {renderMessageContent()}
        </div>
        
        <div className={`flex items-center gap-1 mt-1 text-xs text-muted-foreground ${
          isOwn ? 'justify-end' : 'justify-start'
        }`}>
          <span>{formatDistanceToNow(new Date(message.created_at), { addSuffix: true })}</span>
          {getMessageStatus()}
        </div>
      </div>
    </div>
  );
};

export const ChatWindow: React.FC<ChatWindowProps> = ({ conversationId, onClose }) => {
  const [messageText, setMessageText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const { 
    conversations, 
    messages, 
    sendMessage, 
    sendingMessage, 
    uploadAttachment, 
    shareProperty,
    markMessagesAsRead 
  } = useChat();
  
  const { startCall } = useVideoCall();

  const conversation = conversations.find(c => c.id === conversationId);
  const conversationMessages = messages[conversationId] || [];

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversationMessages]);

  // Mark messages as read when conversation opens
  useEffect(() => {
    if (conversationId) {
      markMessagesAsRead(conversationId);
    }
  }, [conversationId, markMessagesAsRead]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || sendingMessage) return;

    const text = messageText.trim();
    setMessageText('');
    
    await sendMessage({
      conversation_id: conversationId,
      content: text
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      // toast error
      return;
    }

    await uploadAttachment(conversationId, file);
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleStartCall = async (callType: 'audio_only' | 'audio_video' = 'audio_video') => {
    if (!conversation) return;
    
    const otherParticipantId = conversation.participant_1_id !== conversation.participant_2_id 
      ? (conversation.participant_1_id === /* current user id */ conversation.participant_1_id 
          ? conversation.participant_2_id 
          : conversation.participant_1_id)
      : conversation.participant_2_id;

    await startCall({
      conversation_id: conversationId,
      call_type: callType,
      participants: [otherParticipantId]
    });
  };

  if (!conversation) {
    return (
      <Card className="h-full flex items-center justify-center">
        <CardContent>
          <p className="text-muted-foreground">Conversation not found</p>
        </CardContent>
      </Card>
    );
  }

  const isEscrowProtected = conversation.conversation_type === 'escrow_support';
  const isPropertyInquiry = conversation.conversation_type === 'property_inquiry';

  return (
    <Card className="h-full flex flex-col">
      {/* Header */}
      <CardHeader className="border-b p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={conversation.other_participant?.avatar_url} />
              <AvatarFallback className="bg-primary/10 text-primary">
                {conversation.other_participant?.email?.[0]?.toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-base">
                  {conversation.other_participant?.display_name || 
                   conversation.other_participant?.email?.split('@')[0] || 
                   'Unknown User'}
                </h3>
                {conversation.other_participant?.is_confirmed && (
                  <Badge variant="secondary" className="text-xs bg-emerald-100 text-emerald-800">
                    <Shield className="h-3 w-3 mr-1" />
                    Verified
                  </Badge>
                )}
              </div>
              
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                {isEscrowProtected && (
                  <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                    <Shield className="h-3 w-3 mr-1" />
                    Escrow Protected
                  </Badge>
                )}
                {isPropertyInquiry && conversation.property && (
                  <span className="text-xs">
                    About: {conversation.property.title}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => handleStartCall('audio_only')}
            >
              <Phone className="h-4 w-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => handleStartCall('audio_video')}
            >
              <Video className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      {/* Messages */}
      <CardContent className="flex-1 p-0 overflow-hidden">
        <ScrollArea className="h-full p-4">
          {conversationMessages.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center space-y-2">
                <p className="text-muted-foreground">No messages yet</p>
                <p className="text-sm text-muted-foreground">Start a conversation!</p>
              </div>
            </div>
          ) : (
            <>
              {conversationMessages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  isOwn={message.sender_id === /* current user id */ message.sender_id}
                  onPropertyClick={(propertyId) => {
                    // Navigate to property detail
                    window.open(`/marketplace/${propertyId}`, '_blank');
                  }}
                />
              ))}
              <div ref={messagesEndRef} />
            </>
          )}
        </ScrollArea>
      </CardContent>

      <Separator />

      {/* Message Input */}
      <div className="p-4">
        <form onSubmit={handleSendMessage} className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
          >
            <Paperclip className="h-4 w-4" />
          </Button>
          
          <Input
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            placeholder="Type a message..."
            className="flex-1"
            disabled={sendingMessage}
          />
          
          <Button 
            type="submit" 
            size="sm"
            disabled={!messageText.trim() || sendingMessage}
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
        
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileUpload}
          className="hidden"
          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif"
        />
      </div>
    </Card>
  );
};