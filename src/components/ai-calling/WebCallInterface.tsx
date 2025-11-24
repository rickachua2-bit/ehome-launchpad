import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Phone, PhoneOff, Mic, MicOff } from 'lucide-react';
import { useAICallingAgent } from '@/hooks/useAICallingAgent';
import { Badge } from '@/components/ui/badge';

interface WebCallInterfaceProps {
  agentId?: string;
  agentName?: string;
  onCallComplete?: (conversationId: string, duration: number) => void;
}

export const WebCallInterface = ({ 
  agentId = '', 
  agentName = "AI Agent",
  onCallComplete 
}: WebCallInterfaceProps) => {
  const [callStartTime, setCallStartTime] = useState<number | null>(null);
  const [messages, setMessages] = useState<Array<{ type: string; content: string }>>([]);

  if (!agentId) {
    return (
      <Card>
        <CardContent className="py-8">
          <p className="text-center text-muted-foreground">
            Please configure an AI agent in the Configuration tab first
          </p>
        </CardContent>
      </Card>
    );
  }

  const { isConnected, isConnecting, conversationId, startCall, endCall } = useAICallingAgent({
    agentId,
    onCallStarted: (convId) => {
      setCallStartTime(Date.now());
      setMessages([{ type: 'system', content: 'Call started' }]);
    },
    onCallEnded: () => {
      if (callStartTime && conversationId) {
        const duration = Math.floor((Date.now() - callStartTime) / 1000);
        onCallComplete?.(conversationId, duration);
      }
      setCallStartTime(null);
      setMessages([]);
    },
    onMessage: (message) => {
      if (message.type === 'user_transcript') {
        setMessages(prev => [...prev, { type: 'user', content: message.text }]);
      } else if (message.type === 'agent_response') {
        setMessages(prev => [...prev, { type: 'agent', content: message.text }]);
      }
    },
  });

  const handleStartCall = async () => {
    await startCall();
  };

  const handleEndCall = () => {
    endCall();
  };

  const getCallDuration = () => {
    if (!callStartTime) return '00:00';
    const seconds = Math.floor((Date.now() - callStartTime) / 1000);
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Phone className="h-5 w-5" />
            {agentName}
          </CardTitle>
          {isConnected && (
            <Badge variant="default" className="bg-green-500">
              <span className="animate-pulse mr-2">●</span>
              {getCallDuration()}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Call Controls */}
        <div className="flex justify-center gap-4">
          {!isConnected ? (
            <Button
              onClick={handleStartCall}
              disabled={isConnecting}
              size="lg"
              className="gap-2"
            >
              <Phone className="h-5 w-5" />
              {isConnecting ? 'Connecting...' : 'Start Call'}
            </Button>
          ) : (
            <Button
              onClick={handleEndCall}
              variant="destructive"
              size="lg"
              className="gap-2"
            >
              <PhoneOff className="h-5 w-5" />
              End Call
            </Button>
          )}
        </div>

        {/* Call Status */}
        {isConnected && (
          <div className="space-y-4">
            <div className="p-4 bg-secondary rounded-lg">
              <p className="text-sm text-muted-foreground text-center">
                Speak naturally - the AI agent is listening
              </p>
            </div>

            {/* Conversation Log */}
            <div className="max-h-64 overflow-y-auto space-y-2 p-4 bg-muted rounded-lg">
              {messages.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center">
                  Conversation will appear here...
                </p>
              ) : (
                messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`text-sm p-2 rounded ${
                      msg.type === 'user'
                        ? 'bg-primary text-primary-foreground ml-8'
                        : msg.type === 'agent'
                        ? 'bg-secondary mr-8'
                        : 'bg-muted-foreground/10 text-center text-xs'
                    }`}
                  >
                    <span className="font-semibold">
                      {msg.type === 'user' ? 'You: ' : msg.type === 'agent' ? 'AI: ' : ''}
                    </span>
                    {msg.content}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Instructions */}
        {!isConnected && !isConnecting && (
          <div className="text-sm text-muted-foreground space-y-2">
            <p className="font-semibold">How it works:</p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Click "Start Call" to connect with the AI agent</li>
              <li>Grant microphone permissions when prompted</li>
              <li>Speak naturally - the AI will respond in real-time</li>
              <li>Click "End Call" when you're done</li>
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
