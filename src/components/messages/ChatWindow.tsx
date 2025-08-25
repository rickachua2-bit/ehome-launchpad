import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { 
  Send, 
  Phone, 
  Video, 
  Building, 
  Paperclip, 
  Image, 
  File,
  Download,
  MoreHorizontal,
  CheckCheck,
  Check
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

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

interface Conversation {
  id: string;
  participant_1_id: string;
  participant_2_id: string;
  conversation_type: string;
  property_id?: string;
  other_participant?: {
    id: string;
    name: string;
    email: string;
    role: string;
    avatar_url?: string;
  };
  property?: {
    id: string;
    title: string;
    location: string;
  };
}

interface ChatWindowProps {
  conversation: Conversation | null;
  messages: Message[];
  onSendMessage: (content: string, attachments?: File[]) => void;
  loading: boolean;
  currentUserId?: string;
  messagesEndRef: React.RefObject<HTMLDivElement>;
}

export const ChatWindow = ({
  conversation,
  messages,
  onSendMessage,
  loading,
  currentUserId,
  messagesEndRef,
}: ChatWindowProps) => {
  const [messageContent, setMessageContent] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!messageContent.trim() && selectedFiles.length === 0) return;
    
    onSendMessage(messageContent, selectedFiles);
    setMessageContent('');
    setSelectedFiles([]);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setSelectedFiles(prev => [...prev, ...files]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const isMessageFromCurrentUser = (message: Message) => {
    return message.sender_id === currentUserId;
  };

  const renderMessageContent = (message: Message) => {
    if (message.message_type === 'text' && message.content) {
      return (
        <div className="prose prose-sm dark:prose-invert max-w-none">
          <p className="mb-0">{message.content}</p>
        </div>
      );
    }
    
    return <p className="text-muted-foreground">Unsupported message type</p>;
  };

  const renderAttachments = (attachments: Message['attachments']) => {
    if (!attachments || attachments.length === 0) return null;

    return (
      <div className="mt-2 space-y-2">
        {attachments.map((attachment) => (
          <div 
            key={attachment.id}
            className="flex items-center gap-2 p-2 bg-muted/50 rounded-lg border"
          >
            {attachment.file_type.startsWith('image/') ? (
              <Image className="h-4 w-4 text-muted-foreground" />
            ) : (
              <File className="h-4 w-4 text-muted-foreground" />
            )}
            
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{attachment.file_name}</p>
              <p className="text-xs text-muted-foreground">
                {formatFileSize(attachment.file_size)}
              </p>
            </div>
            
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => window.open(attachment.file_url, '_blank')}
            >
              <Download className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>
    );
  };

  if (!conversation) {
    return null;
  }

  return (
    <div className="flex flex-col h-full">
      {/* Chat Header */}
      <div className="flex items-center justify-between p-4 border-b border-border bg-background">
        <div className="flex items-center space-x-3">
          <Avatar className="h-10 w-10">
            <AvatarImage 
              src={conversation.other_participant?.avatar_url} 
              alt={conversation.other_participant?.name} 
            />
            <AvatarFallback className="bg-primary/10 text-primary">
              {conversation.other_participant?.name?.charAt(0)?.toUpperCase() || 'U'}
            </AvatarFallback>
          </Avatar>
          
          <div>
            <h3 className="font-semibold text-foreground">
              {conversation.other_participant?.name || 'Unknown User'}
            </h3>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                {conversation.other_participant?.role === 'end_user' ? 'Client' : 'Agent'}
              </Badge>
              {conversation.property && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Building className="h-3 w-3" />
                  <span className="truncate max-w-32">{conversation.property.title}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="sm">
            <Phone className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm">
            <Video className="h-4 w-4" />
          </Button>
          {conversation.property && (
            <Button variant="ghost" size="sm">
              <Building className="h-4 w-4" />
            </Button>
          )}
          <Button variant="ghost" size="sm">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Avatar className="h-10 w-10">
                  <AvatarImage 
                    src={conversation.other_participant?.avatar_url} 
                    alt={conversation.other_participant?.name} 
                  />
                  <AvatarFallback className="bg-primary/10 text-primary">
                    {conversation.other_participant?.name?.charAt(0)?.toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
              </div>
              <h3 className="font-medium text-foreground mb-2">
                Start your conversation with {conversation.other_participant?.name}
              </h3>
              <p className="text-sm text-muted-foreground">
                Send a message to get started
              </p>
            </div>
          </div>
        ) : (
          <>
            {messages.map((message, index) => {
              const isFromCurrentUser = isMessageFromCurrentUser(message);
              const showAvatar = index === 0 || 
                messages[index - 1].sender_id !== message.sender_id;
              
              return (
                <div
                  key={message.id}
                  className={cn(
                    "flex gap-3",
                    isFromCurrentUser ? "justify-end" : "justify-start"
                  )}
                >
                  {!isFromCurrentUser && (
                    <div className="flex-shrink-0">
                      {showAvatar ? (
                        <Avatar className="h-8 w-8">
                          <AvatarImage 
                            src={message.sender?.avatar_url} 
                            alt={message.sender?.name} 
                          />
                          <AvatarFallback className="bg-muted text-muted-foreground text-xs">
                            {message.sender?.name?.charAt(0)?.toUpperCase() || 'U'}
                          </AvatarFallback>
                        </Avatar>
                      ) : (
                        <div className="w-8 h-8" />
                      )}
                    </div>
                  )}

                  <div className={cn(
                    "max-w-xs lg:max-w-md",
                    isFromCurrentUser && "order-1"
                  )}>
                    {showAvatar && !isFromCurrentUser && (
                      <div className="text-xs text-muted-foreground mb-1 ml-1">
                        {message.sender?.name}
                      </div>
                    )}
                    
                    <div className={cn(
                      "rounded-lg px-3 py-2 text-sm",
                      isFromCurrentUser 
                        ? "bg-primary text-primary-foreground" 
                        : "bg-muted text-foreground"
                    )}>
                      {renderMessageContent(message)}
                      {renderAttachments(message.attachments)}
                    </div>

                    <div className={cn(
                      "flex items-center gap-1 mt-1 text-xs text-muted-foreground",
                      isFromCurrentUser ? "justify-end" : "justify-start"
                    )}>
                      <span>
                        {formatDistanceToNow(new Date(message.created_at), { addSuffix: true })}
                      </span>
                      
                      {isFromCurrentUser && (
                        <div className="flex">
                          {/* Read receipt indicators - simplified for now */}
                          <CheckCheck className="h-3 w-3 text-primary" />
                        </div>
                      )}
                    </div>
                  </div>

                  {isFromCurrentUser && (
                    <div className="flex-shrink-0">
                      {showAvatar ? (
                        <Avatar className="h-8 w-8">
                          <AvatarImage 
                            src={message.sender?.avatar_url} 
                            alt={message.sender?.name} 
                          />
                          <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                            {message.sender?.name?.charAt(0)?.toUpperCase() || 'Y'}
                          </AvatarFallback>
                        </Avatar>
                      ) : (
                        <div className="w-8 h-8" />
                      )}
                    </div>
                  )}
                </div>
              );
            })}
            
            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage 
                    src={conversation.other_participant?.avatar_url} 
                    alt={conversation.other_participant?.name} 
                  />
                  <AvatarFallback className="bg-muted text-muted-foreground text-xs">
                    {conversation.other_participant?.name?.charAt(0)?.toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
                
                <div className="bg-muted rounded-lg px-3 py-2">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></div>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Message Input */}
      <div className="border-t border-border p-4">
        {/* File Attachments Preview */}
        {selectedFiles.length > 0 && (
          <div className="mb-3 p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Attachments ({selectedFiles.length})</span>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setSelectedFiles([])}
              >
                Clear All
              </Button>
            </div>
            <div className="space-y-2">
              {selectedFiles.map((file, index) => (
                <div key={index} className="flex items-center gap-2 p-2 bg-background rounded border">
                  {file.type.startsWith('image/') ? (
                    <Image className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <File className="h-4 w-4 text-muted-foreground" />
                  )}
                  
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(file.size)}
                    </p>
                  </div>
                  
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => removeFile(index)}
                  >
                    ×
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Message Form */}
        <form onSubmit={handleSendMessage} className="flex items-end gap-2">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              {/* File Upload Button */}
              <input
                ref={fileInputRef}
                type="file"
                multiple
                className="hidden"
                onChange={handleFileSelect}
                accept="image/*,.pdf,.doc,.docx,.txt"
              />
              
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Paperclip className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="flex-1">
            <Input
              value={messageContent}
              onChange={(e) => setMessageContent(e.target.value)}
              placeholder="Type a message..."
              className="resize-none"
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage(e);
                }
              }}
            />
          </div>

          <Button 
            type="submit" 
            disabled={!messageContent.trim() && selectedFiles.length === 0}
            className="shrink-0"
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );
};