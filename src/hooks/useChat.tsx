import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';

interface Conversation {
  id: string;
  participant_1_id: string;
  participant_2_id: string;
  conversation_type: 'direct' | 'property_inquiry' | 'service_booking' | 'escrow_support';
  property_id?: string;
  service_booking_id?: string;
  escrow_transaction_id?: string;
  last_message_id?: string;
  last_message_at?: string;
  participant_1_unread_count: number;
  participant_2_unread_count: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  other_participant?: {
    id: string;
    email: string;
    display_name?: string;
    avatar_url?: string;
    is_confirmed?: boolean;
  };
  last_message?: {
    id: string;
    content: string;
    message_type: string;
    created_at: string;
    sender_id: string;
  };
  property?: {
    id: string;
    title: string;
    images: string[];
    price: number;
    location: string;
  };
}

interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  message_type: 'text' | 'file' | 'property_share' | 'system' | 'call_invite';
  content?: string;
  metadata: Record<string, any>;
  reply_to_message_id?: string;
  is_edited: boolean;
  edited_at?: string;
  is_deleted: boolean;
  deleted_at?: string;
  created_at: string;
  updated_at: string;
  attachments?: MessageAttachment[];
  sender?: {
    id: string;
    email: string;
    display_name?: string;
  };
  status?: MessageStatus[];
}

interface MessageAttachment {
  id: string;
  message_id: string;
  file_name: string;
  file_type: string;
  file_size: number;
  file_url: string;
  thumbnail_url?: string;
  created_at: string;
}

interface MessageStatus {
  id: string;
  message_id: string;
  user_id: string;
  status: 'sent' | 'delivered' | 'read';
  timestamp: string;
}

interface CreateConversationParams {
  participant_id: string;
  conversation_type?: Conversation['conversation_type'];
  property_id?: string;
  service_booking_id?: string;
  escrow_transaction_id?: string;
}

interface SendMessageParams {
  conversation_id: string;
  content: string;
  message_type?: Message['message_type'];
  metadata?: Record<string, any>;
  reply_to_message_id?: string;
}

export function useChat() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [activeConversation, setActiveConversation] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  // Load user conversations
  const loadConversations = useCallback(async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('conversations')
        .select(`
          *,
          last_message:messages!conversations_last_message_id_fkey (
            id,
            content,
            message_type,
            created_at,
            sender_id
          ),
          property:properties (
            id,
            title,
            images,
            price,
            location
          )
        `)
        .or(`participant_1_id.eq.${user.id},participant_2_id.eq.${user.id}`)
        .eq('is_active', true)
        .order('last_message_at', { ascending: false, nullsFirst: false });

      if (error) throw error;

      // Get other participants' details
      const conversationsWithParticipants = (data || []).map((conversation: any) => {
        const otherId = conversation.participant_1_id === user.id 
          ? conversation.participant_2_id 
          : conversation.participant_1_id;

        return {
          ...conversation,
          other_participant: { 
            id: otherId, 
            email: 'Unknown User', 
            display_name: 'User' 
          }
        };
      });

      setConversations(conversationsWithParticipants);
    } catch (err) {
      console.error('Error loading conversations:', err);
      setError(err instanceof Error ? err.message : 'Failed to load conversations');
    } finally {
      setLoading(false);
    }
  }, []);

  // Load messages for a specific conversation
  const loadMessages = useCallback(async (conversationId: string) => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select(`
          *,
          attachments:message_attachments (*),
          status:message_status (*)
        `)
        .eq('conversation_id', conversationId)
        .eq('is_deleted', false)
        .order('created_at', { ascending: true });

      if (error) throw error;

      setMessages(prev => ({
        ...prev,
        [conversationId]: (data || []) as Message[]
      }));

      // Mark messages as read
      await markMessagesAsRead(conversationId);
    } catch (err) {
      console.error('Error loading messages:', err);
      setError(err instanceof Error ? err.message : 'Failed to load messages');
    }
  }, []);

  // Create or get existing conversation
  const createOrGetConversation = async (params: CreateConversationParams) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Check if conversation already exists
      let query = supabase
        .from('conversations')
        .select('*')
        .or(`participant_1_id.eq.${user.id},participant_2_id.eq.${user.id}`)
        .or(`participant_1_id.eq.${params.participant_id},participant_2_id.eq.${params.participant_id}`);

      if (params.property_id) {
        query = query.eq('property_id', params.property_id);
      }
      if (params.service_booking_id) {
        query = query.eq('service_booking_id', params.service_booking_id);
      }
      if (params.escrow_transaction_id) {
        query = query.eq('escrow_transaction_id', params.escrow_transaction_id);
      }

      const { data: existing } = await query.single();

      if (existing) {
        return existing;
      }

      // Create new conversation
      const { data, error } = await supabase
        .from('conversations')
        .insert({
          participant_1_id: user.id,
          participant_2_id: params.participant_id,
          conversation_type: params.conversation_type || 'direct',
          property_id: params.property_id,
          service_booking_id: params.service_booking_id,
          escrow_transaction_id: params.escrow_transaction_id
        })
        .select()
        .single();

      if (error) throw error;

      await loadConversations();
      return data;
    } catch (err) {
      console.error('Error creating conversation:', err);
      setError(err instanceof Error ? err.message : 'Failed to create conversation');
      return null;
    }
  };

  // Send message
  const sendMessage = async (params: SendMessageParams) => {
    try {
      setSendingMessage(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('messages')
        .insert({
          conversation_id: params.conversation_id,
          sender_id: user.id,
          content: params.content,
          message_type: params.message_type || 'text',
          metadata: params.metadata || {},
          reply_to_message_id: params.reply_to_message_id
        })
        .select()
        .single();

      if (error) throw error;

      // Update local messages state
      setMessages(prev => ({
        ...prev,
        [params.conversation_id]: [
          ...(prev[params.conversation_id] || []),
          data as Message
        ]
      }));

      // Create message status entries
      const conversation = conversations.find(c => c.id === params.conversation_id);
      if (conversation) {
        const otherParticipantId = conversation.participant_1_id === user.id 
          ? conversation.participant_2_id 
          : conversation.participant_1_id;

        await supabase
          .from('message_status')
          .insert([
            { message_id: data.id, user_id: user.id, status: 'sent' },
            { message_id: data.id, user_id: otherParticipantId, status: 'delivered' }
          ]);
      }

      return data;
    } catch (err) {
      console.error('Error sending message:', err);
      setError(err instanceof Error ? err.message : 'Failed to send message');
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive"
      });
      return null;
    } finally {
      setSendingMessage(false);
    }
  };

  // Mark messages as read
  const markMessagesAsRead = async (conversationId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Update message status to read for unread messages
      await supabase
        .from('message_status')
        .update({ status: 'read', timestamp: new Date().toISOString() })
        .eq('user_id', user.id)
        .neq('status', 'read');

      // Reset unread count for this user
      const conversation = conversations.find(c => c.id === conversationId);
      if (conversation) {
        const isParticipant1 = conversation.participant_1_id === user.id;
        const updateField = isParticipant1 ? 'participant_1_unread_count' : 'participant_2_unread_count';
        
        await supabase
          .from('conversations')
          .update(isParticipant1 ? { participant_1_unread_count: 0 } : { participant_2_unread_count: 0 })
          .eq('id', conversationId);
      }

      // Update local state
      setConversations(prev => 
        prev.map(conv => {
          if (conv.id === conversationId) {
            const isParticipant1 = conv.participant_1_id === user.id;
            return {
              ...conv,
              participant_1_unread_count: isParticipant1 ? 0 : conv.participant_1_unread_count,
              participant_2_unread_count: !isParticipant1 ? 0 : conv.participant_2_unread_count
            };
          }
          return conv;
        })
      );
    } catch (err) {
      console.error('Error marking messages as read:', err);
    }
  };

  // Upload file attachment
  const uploadAttachment = async (conversationId: string, file: File) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Upload file to storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('chat-attachments')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('chat-attachments')
        .getPublicUrl(fileName);

      // Create message with attachment
      const message = await sendMessage({
        conversation_id: conversationId,
        content: `Shared a file: ${file.name}`,
        message_type: 'file',
        metadata: {
          file_name: file.name,
          file_type: file.type,
          file_size: file.size,
          file_url: publicUrl
        }
      });

      if (message) {
        // Create attachment record
        await supabase
          .from('message_attachments')
          .insert({
            message_id: message.id,
            file_name: file.name,
            file_type: file.type,
            file_size: file.size,
            file_url: publicUrl
          });
      }

      return message;
    } catch (err) {
      console.error('Error uploading attachment:', err);
      setError(err instanceof Error ? err.message : 'Failed to upload file');
      toast({
        title: "Error",
        description: "Failed to upload file. Please try again.",
        variant: "destructive"
      });
      return null;
    }
  };

  // Share property in chat
  const shareProperty = async (conversationId: string, propertyId: string) => {
    try {
      const { data: property, error } = await supabase
        .from('properties')
        .select('*')
        .eq('id', propertyId)
        .single();

      if (error) throw error;

      const message = await sendMessage({
        conversation_id: conversationId,
        content: `Shared property: ${property.title}`,
        message_type: 'property_share',
        metadata: {
          property_id: propertyId,
          property_title: property.title,
          property_price: property.price,
          property_location: property.location,
          property_image: property.images?.[0]
        }
      });

      return message;
    } catch (err) {
      console.error('Error sharing property:', err);
      setError(err instanceof Error ? err.message : 'Failed to share property');
      return null;
    }
  };

  // Set up real-time subscriptions
  useEffect(() => {
    const setupRealtime = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Subscribe to new conversations
      const conversationsChannel = supabase
        .channel('conversations-changes')
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'conversations',
          filter: `participant_1_id=eq.${user.id}`
        }, () => loadConversations())
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'conversations', 
          filter: `participant_2_id=eq.${user.id}`
        }, () => loadConversations())
        .subscribe();

      // Subscribe to new messages
      const messagesChannel = supabase
        .channel('messages-changes')
        .on('postgres_changes', {
          event: 'INSERT',
          schema: 'public',
          table: 'messages'
        }, (payload) => {
          const newMessage = payload.new as Message;
          
          // Only update if we have this conversation loaded
          if (messages[newMessage.conversation_id]) {
            setMessages(prev => ({
              ...prev,
              [newMessage.conversation_id]: [
                ...(prev[newMessage.conversation_id] || []),
                newMessage
              ]
            }));
          }
          
          // Refresh conversations to update last message
          loadConversations();
        })
        .subscribe();

      return () => {
        supabase.removeChannel(conversationsChannel);
        supabase.removeChannel(messagesChannel);
      };
    };

    setupRealtime();
  }, [loadConversations]);

  // Load conversations on mount
  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // Load messages when active conversation changes
  useEffect(() => {
    if (activeConversation) {
      loadMessages(activeConversation);
    }
  }, [activeConversation, loadMessages]);

  const getUnreadCount = useCallback(async (conversationId: string) => {
    const conversation = conversations.find(c => c.id === conversationId);
    if (!conversation) return 0;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return 0;
    
    const isParticipant1 = conversation.participant_1_id === user.id;
    return isParticipant1 
      ? conversation.participant_1_unread_count 
      : conversation.participant_2_unread_count;
  }, [conversations]);

  const getTotalUnreadCount = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return 0;
    
    return conversations.reduce((total, conversation) => {
      const isParticipant1 = conversation.participant_1_id === user.id;
      const unread = isParticipant1 
        ? conversation.participant_1_unread_count 
        : conversation.participant_2_unread_count;
      return total + unread;
    }, 0);
  }, [conversations]);

  return {
    conversations,
    messages,
    activeConversation,
    setActiveConversation,
    loading,
    sendingMessage,
    error,
    loadConversations,
    loadMessages,
    createOrGetConversation,
    sendMessage,
    markMessagesAsRead,
    uploadAttachment,
    shareProperty,
    getUnreadCount,
    getTotalUnreadCount,
    clearError: () => setError(null)
  };
}