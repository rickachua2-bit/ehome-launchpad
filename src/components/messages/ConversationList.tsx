import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Search, 
  Users, 
  UserCheck, 
  Building,
  Star,
  Archive,
  MoreHorizontal
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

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

interface ConversationListProps {
  conversations: Conversation[];
  onConversationSelect: (conversation: Conversation) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  filter: 'all' | 'leads' | 'clients' | 'agents';
  onFilterChange: (filter: 'all' | 'leads' | 'clients' | 'agents') => void;
  activeConversationId?: string;
}

export const ConversationList = ({
  conversations,
  onConversationSelect,
  searchQuery,
  onSearchChange,
  filter,
  onFilterChange,
  activeConversationId,
}: ConversationListProps) => {
  const [starredConversations] = useState<string[]>([]);
  const [archivedConversations] = useState<string[]>([]);

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'agent':
      case 'developer':
        return <UserCheck className="h-3 w-3" />;
      case 'end_user':
        return <Users className="h-3 w-3" />;
      default:
        return <Users className="h-3 w-3" />;
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'agent':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'developer':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'end_user':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'agent':
        return 'Agent';
      case 'developer':
        return 'Developer';
      case 'end_user':
        return 'Client';
      default:
        return 'User';
    }
  };

  const getFilterCount = (filterType: 'all' | 'leads' | 'clients' | 'agents') => {
    if (filterType === 'all') return conversations.length;
    
    return conversations.filter(conv => {
      const role = conv.other_participant?.role;
      switch (filterType) {
        case 'leads':
          return role === 'end_user' && conv.property_id;
        case 'clients':
          return role === 'end_user';
        case 'agents':
          return role === 'agent' || role === 'developer';
        default:
          return true;
      }
    }).length;
  };

  const formatMessagePreview = (message: any) => {
    if (!message) return 'No messages yet';
    
    if (message.message_type === 'text') {
      return message.content?.substring(0, 50) + (message.content?.length > 50 ? '...' : '');
    } else if (message.message_type === 'image') {
      return '📷 Photo';
    } else if (message.message_type === 'file') {
      return '📎 File attachment';
    }
    
    return 'New message';
  };

  const formatTimestamp = (timestamp: string) => {
    if (!timestamp) return '';
    
    try {
      return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
    } catch {
      return '';
    }
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Messages</h2>
          <Button variant="ghost" size="sm">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
        
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="p-4 border-b border-border">
        <Tabs value={filter} onValueChange={onFilterChange as any} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all" className="text-xs">
              All ({getFilterCount('all')})
            </TabsTrigger>
            <TabsTrigger value="leads" className="text-xs">
              Leads ({getFilterCount('leads')})
            </TabsTrigger>
            <TabsTrigger value="clients" className="text-xs">
              Clients ({getFilterCount('clients')})
            </TabsTrigger>
            <TabsTrigger value="agents" className="text-xs">
              Agents ({getFilterCount('agents')})
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Quick Actions */}
      <div className="px-4 py-2 border-b border-border">
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" className="h-8 px-2">
            <Star className="h-3 w-3 mr-1" />
            Starred
          </Button>
          <Button variant="ghost" size="sm" className="h-8 px-2">
            <Archive className="h-3 w-3 mr-1" />
            Archived
          </Button>
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto">
        {conversations.length === 0 ? (
          <div className="p-8 text-center">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-muted-foreground mb-2">
              No conversations yet
            </h3>
            <p className="text-muted-foreground text-sm">
              {filter === 'all' 
                ? "Your messages will appear here when you start chatting with leads and clients"
                : `No ${filter} conversations found`
              }
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {conversations.map((conversation) => (
              <div
                key={conversation.id}
                onClick={() => onConversationSelect(conversation)}
                className={cn(
                  "p-4 cursor-pointer hover:bg-muted/50 transition-colors",
                  activeConversationId === conversation.id && "bg-primary/5 border-r-2 border-primary"
                )}
              >
                <div className="flex items-start space-x-3">
                  {/* Avatar */}
                  <div className="relative">
                    <Avatar className="h-12 w-12">
                      <AvatarImage 
                        src={conversation.other_participant?.avatar_url} 
                        alt={conversation.other_participant?.name} 
                      />
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {conversation.other_participant?.name?.charAt(0)?.toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    
                    {/* Online Status Indicator */}
                    <div className="absolute -bottom-0 -right-0 w-3 h-3 bg-green-500 border-2 border-background rounded-full"></div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium text-foreground truncate">
                          {conversation.other_participant?.name || 'Unknown User'}
                        </h3>
                        
                        {/* Role Badge */}
                        <Badge 
                          variant="outline" 
                          className={cn(
                            "text-xs px-1.5 py-0.5 h-5",
                            getRoleBadgeColor(conversation.other_participant?.role || 'user')
                          )}
                        >
                          <span className="mr-1">
                            {getRoleIcon(conversation.other_participant?.role || 'user')}
                          </span>
                          {getRoleLabel(conversation.other_participant?.role || 'user')}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-1">
                        {/* Starred */}
                        {starredConversations.includes(conversation.id) && (
                          <Star className="h-3 w-3 text-yellow-500 fill-current" />
                        )}
                        
                        {/* Timestamp */}
                        <span className="text-xs text-muted-foreground">
                          {formatTimestamp(conversation.last_message_at || conversation.created_at)}
                        </span>
                      </div>
                    </div>

                    {/* Property Link (if applicable) */}
                    {conversation.property && (
                      <div className="flex items-center gap-1 mb-1">
                        <Building className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground truncate">
                          {conversation.property.title}
                        </span>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      {/* Last Message Preview */}
                      <p className="text-sm text-muted-foreground truncate flex-1">
                        {formatMessagePreview(conversation.last_message)}
                      </p>

                      {/* Unread Count */}
                      {conversation.unread_count > 0 && (
                        <Badge 
                          variant="default" 
                          className="bg-primary text-primary-foreground ml-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
                        >
                          {conversation.unread_count > 99 ? '99+' : conversation.unread_count}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};