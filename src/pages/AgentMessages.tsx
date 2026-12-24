import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { ConversationList } from '@/components/messages/ConversationList';
import { ChatWindow } from '@/components/messages/ChatWindow';
import { useToast } from '@/hooks/use-toast';
import { useIsMobile } from '@/hooks/use-mobile';
import { MessageSquare, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Conversation {
  id: string;
  participant_1_id: string;
  participant_2_id: string;
  conversation_type: string;
  property_id?: string;
  last_message_id?: string;
  last_message_at?: string;
  participant_1_unread_count: number;
  participant_2_unread_count: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  // Computed fields
  other_participant?: {
    id: string;
    name: string;
    email: string;
    role: string;
    avatar_url?: string;
  };
  last_message?: {
    content: string;
    sender_id: string;
    created_at: string;
    message_type: string;
  };
  property?: {
    id: string;
    title: string;
    location: string;
  };
  unread_count: number;
}

interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  message_type: string;
  content?: string;
  metadata?: any;
  reply_to_message_id?: string;
  is_edited: boolean;
  edited_at?: string;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
  sender?: {
    id: string;
    name: string;
    avatar_url?: string;
  };
  attachments?: Array<{
    id: string;
    file_name: string;
    file_type: string;
    file_size: number;
    file_url: string;
    thumbnail_url?: string;
  }>;
}

export const AgentMessages = () => {
  const { user } = useCustomAuth();
  const { toast } = useToast();
  const isMobile = useIsMobile();
  
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'leads' | 'clients' | 'agents'>('all');
  const [showMobileChat, setShowMobileChat] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user) {
      fetchConversations();
      setupRealtimeSubscription();
    }
  }, [user, filter]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const setupRealtimeSubscription = () => {
    if (!user) return;

    const conversationChannel = supabase
      .channel('conversations-channel')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'conversations',
          filter: `participant_1_id=eq.${user.id},participant_2_id=eq.${user.id}`,
        },
        () => {
          fetchConversations();
        }
      )
      .subscribe();

    const messagesChannel = supabase
      .channel('messages-channel')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
        },
        (payload) => {
          if (activeConversation && payload.new.conversation_id === activeConversation.id) {
            fetchMessages(activeConversation.id);
          }
          fetchConversations(); // Update last message preview
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(conversationChannel);
      supabase.removeChannel(messagesChannel);
    };
  };

  const fetchConversations = async () => {
    if (!user) return;

    try {
      setLoading(true);
      
      let query = supabase
        .from('conversations')
        .select(`
          *,
          messages!conversations_last_message_id_fkey (
            content,
            sender_id,
            created_at,
            message_type
          )
        `)
        .or(`participant_1_id.eq.${user.id},participant_2_id.eq.${user.id}`)
        .eq('is_active', true)
        .order('last_message_at', { ascending: false });

      const { data: conversationsData, error } = await query;

      if (error) throw error;

      // Fetch participant details and property info
      const enrichedConversations = await Promise.all(
        conversationsData.map(async (conv) => {
          const otherParticipantId = conv.participant_1_id === user.id 
            ? conv.participant_2_id 
            : conv.participant_1_id;

          // Get participant details from user_roles and profiles
          const { data: userRoles } = await supabase
            .from('user_roles')
            .select('role, user_id')
            .eq('user_id', otherParticipantId)
            .eq('is_active', true)
            .limit(1)
            .single();

          let participantName = 'Unknown User';
          let participantRole = 'user';
          let avatarUrl = null;

          // Try to get user details based on role
          if (userRoles) {
            participantRole = userRoles.role;
            
            if (userRoles.role === 'agent') {
              const { data: agentData } = await supabase
                .from('agents')
                .select('name, profile_image, email')
                .eq('user_id', otherParticipantId)
                .single();
              
              if (agentData) {
                participantName = agentData.name;
                avatarUrl = agentData.profile_image;
              }
            } else {
              // For end users, try to get name from email or use default
              participantName = `User ${otherParticipantId.slice(0, 8)}`;
            }
          }

          // Get property details if linked
          let propertyData = null;
          if (conv.property_id) {
            const { data: property } = await supabase
              .from('properties')
              .select('id, title, location')
              .eq('id', conv.property_id)
              .single();
            
            propertyData = property;
          }

          const unreadCount = conv.participant_1_id === user.id 
            ? conv.participant_1_unread_count 
            : conv.participant_2_unread_count;

          return {
            ...conv,
            other_participant: {
              id: otherParticipantId,
              name: participantName,
              email: '',
              role: participantRole,
              avatar_url: avatarUrl,
            },
            last_message: Array.isArray(conv.messages) && conv.messages.length > 0 ? conv.messages[0] : undefined,
            property: propertyData,
            unread_count: unreadCount,
          };
        })
      );

      // Apply filters
      let filteredConversations = enrichedConversations;
      
      if (filter !== 'all') {
        filteredConversations = enrichedConversations.filter(conv => {
          const role = conv.other_participant?.role;
          switch (filter) {
            case 'leads':
              return role === 'end_user' && conv.property_id;
            case 'clients':
              return role === 'end_user';
            case 'agents':
              return role === 'agent' || role === 'developer';
            default:
              return true;
          }
        });
      }

      // Apply search filter
      if (searchQuery) {
        filteredConversations = filteredConversations.filter(conv => 
          conv.other_participant?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          conv.last_message?.content?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          conv.property?.title?.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }

      setConversations(filteredConversations);
    } catch (error) {
      console.error('Error fetching conversations:', error);
      toast({
        title: "Error",
        description: "Failed to load conversations",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (conversationId: string) => {
    if (!conversationId) return;

    try {
      setMessagesLoading(true);
      
      const { data: messagesData, error } = await supabase
        .from('messages')
        .select(`
          *,
          message_attachments (
            id,
            file_name,
            file_type,
            file_size,
            file_url,
            thumbnail_url
          )
        `)
        .eq('conversation_id', conversationId)
        .eq('is_deleted', false)
        .order('created_at', { ascending: true });

      if (error) throw error;

      // Enrich messages with sender info
      const enrichedMessages = await Promise.all(
        messagesData.map(async (message) => {
          let senderName = 'Unknown';
          let avatarUrl = null;

          if (message.sender_id === user?.id) {
            // Current user
            const { data: currentUserRole } = await supabase
              .from('user_roles')
              .select('role')
              .eq('user_id', user.id)
              .eq('is_active', true)
              .limit(1)
              .single();

            if (currentUserRole?.role === 'agent') {
              const { data: agentData } = await supabase
                .from('agents')
                .select('name, profile_image')
                .eq('user_id', user.id)
                .single();
              
              if (agentData) {
                senderName = agentData.name;
                avatarUrl = agentData.profile_image;
              }
            } else {
              senderName = user.email?.split('@')[0] || 'You';
            }
          } else {
            // Other participant
            const otherUser = activeConversation?.other_participant;
            if (otherUser) {
              senderName = otherUser.name;
              avatarUrl = otherUser.avatar_url;
            }
          }

          return {
            ...message,
            sender: {
              id: message.sender_id,
              name: senderName,
              avatar_url: avatarUrl,
            },
            attachments: message.message_attachments || [],
          };
        })
      );

      setMessages(enrichedMessages);
      
      // Mark messages as read
      await markConversationAsRead(conversationId);
      
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast({
        title: "Error",
        description: "Failed to load messages",
        variant: "destructive",
      });
    } finally {
      setMessagesLoading(false);
    }
  };

  const markConversationAsRead = async (conversationId: string) => {
    if (!user || !activeConversation) return;

    const updateField = activeConversation.participant_1_id === user.id 
      ? 'participant_1_unread_count' 
      : 'participant_2_unread_count';

    await supabase
      .from('conversations')
      .update(activeConversation.participant_1_id === user.id ? { participant_1_unread_count: 0 } : { participant_2_unread_count: 0 })
      .eq('id', conversationId);
  };

  const handleConversationSelect = (conversation: Conversation) => {
    setActiveConversation(conversation);
    fetchMessages(conversation.id);
    
    if (isMobile) {
      setShowMobileChat(true);
    }
  };

  const handleBackToList = () => {
    setShowMobileChat(false);
    setActiveConversation(null);
  };

  const sendMessage = async (content: string, attachments?: File[]) => {
    if (!activeConversation || !user || !content.trim()) return;

    try {
      // Send text message
      const { data: messageData, error: messageError } = await supabase
        .from('messages')
        .insert({
          conversation_id: activeConversation.id,
          sender_id: user.id,
          message_type: 'text',
          content: content.trim(),
        })
        .select()
        .single();

      if (messageError) throw messageError;

      // Handle file attachments if any
      if (attachments && attachments.length > 0) {
        await uploadAttachments(messageData.id, attachments);
      }

      // Update conversation last message
      await supabase
        .from('conversations')
        .update({
          last_message_id: messageData.id,
          last_message_at: new Date().toISOString(),
        })
        .eq('id', activeConversation.id);

      // Refresh messages
      fetchMessages(activeConversation.id);
      
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      });
    }
  };

  const uploadAttachments = async (messageId: string, files: File[]) => {
    const uploads = files.map(async (file) => {
      // Upload to Supabase Storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}.${fileExt}`;
      const filePath = `message-attachments/${fileName}`;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('attachments')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('attachments')
        .getPublicUrl(filePath);

      // Save attachment record
      await supabase
        .from('message_attachments')
        .insert({
          message_id: messageId,
          file_name: file.name,
          file_type: file.type,
          file_size: file.size,
          file_url: urlData.publicUrl,
        });
    });

    await Promise.all(uploads);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-120px)] flex bg-background">
      {/* Mobile Layout */}
      {isMobile ? (
        <>
          {!showMobileChat ? (
            <div className="flex-1">
              <ConversationList
                conversations={conversations}
                onConversationSelect={handleConversationSelect}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                filter={filter}
                onFilterChange={setFilter}
                activeConversationId={activeConversation?.id}
              />
            </div>
          ) : (
            <div className="flex-1 flex flex-col">
              <div className="flex items-center gap-2 p-4 border-b bg-background">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={handleBackToList}
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <div className="flex-1">
                  <h3 className="font-medium">{activeConversation?.other_participant?.name}</h3>
                  <p className="text-sm text-muted-foreground capitalize">
                    {activeConversation?.other_participant?.role}
                  </p>
                </div>
              </div>
              <div className="flex-1">
                <ChatWindow
                  conversation={activeConversation}
                  messages={messages}
                  onSendMessage={sendMessage}
                  loading={messagesLoading}
                  currentUserId={user?.id}
                  messagesEndRef={messagesEndRef}
                />
              </div>
            </div>
          )}
        </>
      ) : (
        /* Desktop Layout */
        <>
          <div className="w-1/3 border-r border-border">
            <ConversationList
              conversations={conversations}
              onConversationSelect={handleConversationSelect}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              filter={filter}
              onFilterChange={setFilter}
              activeConversationId={activeConversation?.id}
            />
          </div>
          <div className="flex-1">
            {activeConversation ? (
              <ChatWindow
                conversation={activeConversation}
                messages={messages}
                onSendMessage={sendMessage}
                loading={messagesLoading}
                currentUserId={user?.id}
                messagesEndRef={messagesEndRef}
              />
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-muted-foreground mb-2">
                    Select a conversation
                  </h3>
                  <p className="text-muted-foreground">
                    Choose a conversation from the left to start messaging
                  </p>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
