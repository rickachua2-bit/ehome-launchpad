import { useState, useRef, useCallback, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

interface UseAICallingAgentProps {
  agentId: string;
  onCallStarted?: (conversationId: string) => void;
  onCallEnded?: () => void;
  onMessage?: (message: any) => void;
}

export const useAICallingAgent = ({ 
  agentId, 
  onCallStarted, 
  onCallEnded,
  onMessage 
}: UseAICallingAgentProps) => {
  const { toast } = useToast();
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  const startCall = useCallback(async () => {
    if (isConnecting || isConnected) return;

    setIsConnecting(true);

    try {
      // Connect to our edge function which relays to ElevenLabs
      const wsUrl = `wss://nkqqwzehyakeegrockyt.supabase.co/functions/v1/ai-call-elevenlabs?agentId=${agentId}`;
      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log('WebSocket connected');
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          if (data.type === 'connected') {
            setIsConnected(true);
            setIsConnecting(false);
            const convId = `conv_${Date.now()}`;
            setConversationId(convId);
            onCallStarted?.(convId);
            
            toast({
              title: "Call Connected",
              description: "AI agent is ready to talk",
            });
          } else if (data.type === 'disconnected') {
            endCall();
          } else if (data.type === 'error') {
            throw new Error(data.message);
          }
          
          onMessage?.(data);
        } catch (error) {
          console.error('Message parse error:', error);
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setIsConnecting(false);
        setIsConnected(false);
        toast({
          title: "Connection Error",
          description: "Failed to connect to AI agent",
          variant: "destructive",
        });
      };

      ws.onclose = () => {
        console.log('WebSocket closed');
        setIsConnected(false);
        setIsConnecting(false);
        onCallEnded?.();
      };

      wsRef.current = ws;

    } catch (error) {
      console.error('Failed to start call:', error);
      setIsConnecting(false);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to start call",
        variant: "destructive",
      });
    }
  }, [agentId, isConnecting, isConnected, onCallStarted, onCallEnded, onMessage, toast]);

  const endCall = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setIsConnected(false);
    setIsConnecting(false);
    setConversationId(null);
    onCallEnded?.();
    
    toast({
      title: "Call Ended",
      description: "Conversation has been terminated",
    });
  }, [onCallEnded, toast]);

  useEffect(() => {
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  return {
    isConnected,
    isConnecting,
    conversationId,
    startCall,
    endCall,
  };
};
