import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  MessageCircle, 
  Search, 
  Plus, 
  Shield,
  Home,
  FileText,
  Phone,
  Video,
  Clock
} from 'lucide-react';
import { useChat } from '@/hooks/useChat';
import { formatDistanceToNow } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';

interface ConversationListProps {
  activeConversationId?: string;
  onConversationSelect: (conversationId: string) => void;
  onNewChat?: () => void;
  className?: string;
}

interface ConversationItemProps {
  conversation: any;
  isActive: boolean;
  onClick: () => void;
  currentUserId: string;
}

const ConversationItem: React.FC<ConversationItemProps> = ({ 
  conversation, 
  isActive, 
  onClick, 
  currentUserId 
}) => {
  const isParticipant1 = conversation.participant_1_id === currentUserId;
  const unreadCount = isParticipant1 
    ? conversation.participant_1_unread_count 
    : conversation.participant_2_unread_count;

  const getConversationIcon = () => {
    switch (conversation.conversation_type) {
      case 'property_inquiry':
        return <Home className="h-4 w-4 text-primary" />;
      case 'escrow_support':
        return <Shield className="h-4 w-4 text-blue-600" />;
      case 'service_booking':
        return <FileText className="h-4 w-4 text-orange-600" />;
      default:
        return <MessageCircle className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getLastMessagePreview = () => {
    if (!conversation.last_message) return 'No messages yet';
    
    const message = conversation.last_message;
    switch (message.message_type) {
      case 'property_share':
        return '🏠 Shared a property';
      case 'file':
        return '📎 Shared a file';
      case 'call_invite':
        return '📹 Video call invitation';
      case 'system':
        return message.content;
      default:
        return message.content || 'Message';
    }
  };

  return (
    <div
      className={`p-3 border-b cursor-pointer transition-colors hover:bg-muted/50 ${
        isActive ? 'bg-primary/5 border-l-4 border-l-primary' : ''
      }`}
      onClick={onClick}
    >
      <div className="flex items-start gap-3">
        <div className="relative">
          <Avatar className="h-12 w-12">
            <AvatarImage src={conversation.other_participant?.avatar_url} />
            <AvatarFallback className="bg-primary/10 text-primary">
              {conversation.other_participant?.email?.[0]?.toUpperCase() || 'U'}
            </AvatarFallback>
          </Avatar>
          
          {/* Online status indicator */}
          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-background" />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-sm truncate">
                {conversation.other_participant?.display_name || 
                 conversation.other_participant?.email?.split('@')[0] || 
                 'Unknown User'}
              </h4>
              {conversation.other_participant?.is_confirmed && (
                <Shield className="h-3 w-3 text-emerald-600" />
              )}
            </div>
            
            <div className="flex items-center gap-2">
              {getConversationIcon()}
              {conversation.last_message_at && (
                <span className="text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(conversation.last_message_at), { 
                    addSuffix: true 
                  })}
                </span>
              )}
            </div>
          </div>
          
          <div className="flex items-center justify-between mt-1">
            <p className="text-sm text-muted-foreground truncate flex-1">
              {getLastMessagePreview()}
            </p>
            
            {unreadCount > 0 && (
              <Badge 
                variant="default" 
                className="bg-primary text-primary-foreground text-xs min-w-[20px] h-5 rounded-full"
              >
                {unreadCount > 99 ? '99+' : unreadCount}
              </Badge>
            )}
          </div>
          
          {/* Property info for property inquiries */}
          {conversation.conversation_type === 'property_inquiry' && conversation.property && (
            <div className="mt-2 p-2 bg-muted/50 rounded text-xs">
              <div className="flex items-center gap-2">
                <Home className="h-3 w-3" />
                <span className="truncate">{conversation.property.title}</span>
              </div>
            </div>
          )}
          
          {/* Escrow protection indicator */}
          {conversation.conversation_type === 'escrow_support' && (
            <div className="mt-2">
              <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                <Shield className="h-3 w-3 mr-1" />
                Escrow Protected
              </Badge>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const ConversationList: React.FC<ConversationListProps> = ({
  activeConversationId,
  onConversationSelect,
  onNewChat,
  className = ""
}) => {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [currentUserId, setCurrentUserId] = React.useState<string>('');
  
  const { conversations, loading, error, getTotalUnreadCount } = useChat();

  // Get current user ID
  React.useEffect(() => {
    const getCurrentUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setCurrentUserId(user.id);
      }
    };
    getCurrentUser();
  }, []);

  // Filter conversations based on search query
  const filteredConversations = conversations.filter(conversation => {
    if (!searchQuery) return true;
    
    const participantName = conversation.other_participant?.display_name || 
                           conversation.other_participant?.email || '';
    const lastMessage = conversation.last_message?.content || '';
    const propertyTitle = conversation.property?.title || '';
    
    const searchTerms = searchQuery.toLowerCase();
    
    return (
      participantName.toLowerCase().includes(searchTerms) ||
      lastMessage.toLowerCase().includes(searchTerms) ||
      propertyTitle.toLowerCase().includes(searchTerms)
    );
  });

  if (loading) {
    return (
      <Card className={`h-full ${className}`}>
        <CardHeader className="border-b">
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-8 w-8 rounded" />
          </div>
          <Skeleton className="h-9 w-full" />
        </CardHeader>
        <CardContent className="p-0">
          <div className="space-y-3 p-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-start gap-3">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={`h-full ${className}`}>
        <CardContent className="p-8 text-center">
          <div className="space-y-4">
            <div className="w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center mx-auto">
              <MessageCircle className="h-6 w-6 text-destructive" />
            </div>
            <div className="space-y-2">
              <h3 className="font-medium">Unable to Load Conversations</h3>
              <p className="text-sm text-muted-foreground">{error}</p>
            </div>
            <Button variant="outline" onClick={() => window.location.reload()}>
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`h-full flex flex-col ${className}`}>
      <CardHeader className="border-b">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-primary" />
            Messages
          </CardTitle>
          
          {onNewChat && (
            <Button variant="ghost" size="sm" onClick={onNewChat}>
              <Plus className="h-4 w-4" />
            </Button>
          )}
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 p-0 overflow-hidden">
        {filteredConversations.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto">
                <MessageCircle className="h-8 w-8 text-muted-foreground" />
              </div>
              <div className="space-y-2">
                <h3 className="font-medium">No conversations yet</h3>
                <p className="text-sm text-muted-foreground">
                  {searchQuery ? 'No conversations match your search.' : 'Start chatting with agents and vendors!'}
                </p>
              </div>
              {onNewChat && (
                <Button onClick={onNewChat}>
                  <Plus className="h-4 w-4 mr-2" />
                  Start New Chat
                </Button>
              )}
            </div>
          </div>
        ) : (
          <ScrollArea className="h-full">
            {filteredConversations.map((conversation) => (
              <ConversationItem
                key={conversation.id}
                conversation={conversation}
                isActive={conversation.id === activeConversationId}
                onClick={() => onConversationSelect(conversation.id)}
                currentUserId={currentUserId}
              />
            ))}
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
};