import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface WebSocketClient {
  socket: WebSocket;
  userId: string;
  sessionId?: string;
  participantId?: string;
}

const clients = new Map<string, WebSocketClient>();

serve(async (req) => {
  const url = new URL(req.url);
  
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // Handle WebSocket upgrade
  if (req.headers.get("upgrade") === "websocket") {
    const { socket, response } = Deno.upgradeWebSocket(req);
    
    const userId = url.searchParams.get("userId");
    const sessionId = url.searchParams.get("sessionId");
    
    if (!userId) {
      socket.close(1008, "Missing userId parameter");
      return response;
    }

    const clientId = crypto.randomUUID();
    
    socket.onopen = () => {
      console.log(`Virtual tour WebSocket connected: ${clientId} for user ${userId}`);
      clients.set(clientId, {
        socket,
        userId,
        sessionId: sessionId || undefined
      });
      
      // Send connection confirmation
      socket.send(JSON.stringify({
        type: 'connected',
        clientId,
        timestamp: new Date().toISOString()
      }));
    };

    socket.onmessage = async (event) => {
      try {
        const message = JSON.parse(event.data);
        console.log(`Received virtual tour message from ${userId}:`, message.type);
        
        switch (message.type) {
          case 'join_session':
            await handleJoinSession(clientId, message);
            break;
          case 'offer':
          case 'answer':
          case 'ice_candidate':
            await handleSignalingMessage(clientId, message);
            break;
          case 'session_ended':
            await handleSessionEnded(clientId, message);
            break;
          case 'participant_update':
            await handleParticipantUpdate(clientId, message);
            break;
          case 'chat_message':
            await handleChatMessage(clientId, message);
            break;
          case 'screen_share_start':
          case 'screen_share_stop':
            await handleScreenShareUpdate(clientId, message);
            break;
          case 'recording_start':
          case 'recording_stop':
            await handleRecordingUpdate(clientId, message);
            break;
          default:
            console.log(`Unknown virtual tour message type: ${message.type}`);
        }
      } catch (error) {
        console.error('Error processing virtual tour message:', error);
        socket.send(JSON.stringify({
          type: 'error',
          message: 'Failed to process message',
          timestamp: new Date().toISOString()
        }));
      }
    };

    socket.onclose = () => {
      console.log(`Virtual tour WebSocket disconnected: ${clientId}`);
      const client = clients.get(clientId);
      if (client?.sessionId) {
        // Update participant status to left
        handleParticipantLeft(clientId);
      }
      clients.delete(clientId);
    };

    socket.onerror = (error) => {
      console.error(`Virtual tour WebSocket error for ${clientId}:`, error);
      clients.delete(clientId);
    };

    return response;
  }

  return new Response("Virtual Tour WebSocket endpoint", { status: 426 });
});

async function handleJoinSession(clientId: string, message: any) {
  const client = clients.get(clientId);
  if (!client) return;

  client.sessionId = message.sessionId;
  client.participantId = message.participantId;
  
  // Broadcast to other participants in the same session
  broadcastToSession(message.sessionId, {
    type: 'participant_joined',
    userId: client.userId,
    participantId: message.participantId,
    participantName: message.participantName,
    timestamp: new Date().toISOString()
  }, [clientId]);
  
  // Send current participants list to the new joiner
  const participants = getSessionParticipants(message.sessionId);
  client.socket.send(JSON.stringify({
    type: 'session_participants',
    participants: participants.map(p => ({ 
      userId: p.userId, 
      participantId: p.participantId,
      sessionId: p.sessionId
    })),
    timestamp: new Date().toISOString()
  }));
}

async function handleSignalingMessage(clientId: string, message: any) {
  const client = clients.get(clientId);
  if (!client || !client.sessionId) return;

  // Forward signaling message to target participant
  if (message.targetUserId) {
    const targetClient = findClientByUserId(message.targetUserId, client.sessionId);
    if (targetClient) {
      targetClient.socket.send(JSON.stringify({
        ...message,
        fromUserId: client.userId,
        fromParticipantId: client.participantId,
        timestamp: new Date().toISOString()
      }));
    }
  } else {
    // Broadcast to all other participants
    broadcastToSession(client.sessionId, {
      ...message,
      fromUserId: client.userId,
      fromParticipantId: client.participantId,
      timestamp: new Date().toISOString()
    }, [clientId]);
  }
}

async function handleSessionEnded(clientId: string, message: any) {
  const client = clients.get(clientId);
  if (!client || !client.sessionId) return;

  // Broadcast session ended to all participants
  broadcastToSession(client.sessionId, {
    type: 'session_ended',
    endedBy: client.userId,
    reason: message.reason || 'normal',
    timestamp: new Date().toISOString()
  }, [clientId]);
  
  // Remove session from all clients in this session
  clients.forEach((c, id) => {
    if (c.sessionId === client.sessionId) {
      c.sessionId = undefined;
      c.participantId = undefined;
    }
  });
}

async function handleParticipantUpdate(clientId: string, message: any) {
  const client = clients.get(clientId);
  if (!client || !client.sessionId) return;

  // Broadcast participant update to other participants
  broadcastToSession(client.sessionId, {
    type: 'participant_updated',
    userId: client.userId,
    participantId: client.participantId,
    updates: message.updates,
    timestamp: new Date().toISOString()
  }, [clientId]);
}

async function handleChatMessage(clientId: string, message: any) {
  const client = clients.get(clientId);
  if (!client || !client.sessionId) return;

  // Broadcast chat message to all participants
  broadcastToSession(client.sessionId, {
    type: 'chat_message',
    userId: client.userId,
    participantId: client.participantId,
    participantName: message.participantName,
    messageContent: message.messageContent,
    timestamp: new Date().toISOString()
  });
}

async function handleScreenShareUpdate(clientId: string, message: any) {
  const client = clients.get(clientId);
  if (!client || !client.sessionId) return;

  // Broadcast screen share update to all participants
  broadcastToSession(client.sessionId, {
    type: message.type,
    userId: client.userId,
    participantId: client.participantId,
    participantName: message.participantName,
    timestamp: new Date().toISOString()
  }, [clientId]);
}

async function handleRecordingUpdate(clientId: string, message: any) {
  const client = clients.get(clientId);
  if (!client || !client.sessionId) return;

  // Broadcast recording update to all participants
  broadcastToSession(client.sessionId, {
    type: message.type,
    userId: client.userId,
    participantId: client.participantId,
    recordingUrl: message.recordingUrl,
    timestamp: new Date().toISOString()
  });
}

async function handleParticipantLeft(clientId: string) {
  const client = clients.get(clientId);
  if (!client || !client.sessionId) return;

  // Broadcast participant left to other participants
  broadcastToSession(client.sessionId, {
    type: 'participant_left',
    userId: client.userId,
    participantId: client.participantId,
    timestamp: new Date().toISOString()
  }, [clientId]);
}

function broadcastToSession(sessionId: string, message: any, excludeClients: string[] = []) {
  clients.forEach((client, id) => {
    if (client.sessionId === sessionId && !excludeClients.includes(id)) {
      try {
        client.socket.send(JSON.stringify(message));
      } catch (error) {
        console.error(`Failed to send message to client ${id}:`, error);
        clients.delete(id);
      }
    }
  });
}

function getSessionParticipants(sessionId: string): WebSocketClient[] {
  const participants: WebSocketClient[] = [];
  clients.forEach((client) => {
    if (client.sessionId === sessionId) {
      participants.push(client);
    }
  });
  return participants;
}

function findClientByUserId(userId: string, sessionId: string): WebSocketClient | undefined {
  for (const [_, client] of clients) {
    if (client.userId === userId && client.sessionId === sessionId) {
      return client;
    }
  }
  return undefined;
}