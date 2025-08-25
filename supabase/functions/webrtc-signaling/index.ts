import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface WebSocketClient {
  socket: WebSocket;
  userId: string;
  callSessionId?: string;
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
    const callSessionId = url.searchParams.get("callSessionId");
    
    if (!userId) {
      socket.close(1008, "Missing userId parameter");
      return response;
    }

    const clientId = crypto.randomUUID();
    
    socket.onopen = () => {
      console.log(`WebSocket connected: ${clientId} for user ${userId}`);
      clients.set(clientId, {
        socket,
        userId,
        callSessionId: callSessionId || undefined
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
        console.log(`Received message from ${userId}:`, message.type);
        
        switch (message.type) {
          case 'join_call':
            await handleJoinCall(clientId, message);
            break;
          case 'offer':
          case 'answer':
          case 'ice_candidate':
            await handleSignalingMessage(clientId, message);
            break;
          case 'call_ended':
            await handleCallEnded(clientId, message);
            break;
          case 'participant_update':
            await handleParticipantUpdate(clientId, message);
            break;
          default:
            console.log(`Unknown message type: ${message.type}`);
        }
      } catch (error) {
        console.error('Error processing message:', error);
        socket.send(JSON.stringify({
          type: 'error',
          message: 'Failed to process message',
          timestamp: new Date().toISOString()
        }));
      }
    };

    socket.onclose = () => {
      console.log(`WebSocket disconnected: ${clientId}`);
      clients.delete(clientId);
    };

    socket.onerror = (error) => {
      console.error(`WebSocket error for ${clientId}:`, error);
      clients.delete(clientId);
    };

    return response;
  }

  return new Response("WebSocket endpoint", { status: 426 });
});

async function handleJoinCall(clientId: string, message: any) {
  const client = clients.get(clientId);
  if (!client) return;

  client.callSessionId = message.callSessionId;
  
  // Broadcast to other participants in the same call
  broadcastToCall(message.callSessionId, {
    type: 'participant_joined',
    userId: client.userId,
    timestamp: new Date().toISOString()
  }, [clientId]);
  
  // Send current participants list to the new joiner
  const participants = getCallParticipants(message.callSessionId);
  client.socket.send(JSON.stringify({
    type: 'call_participants',
    participants: participants.map(p => ({ userId: p.userId })),
    timestamp: new Date().toISOString()
  }));
}

async function handleSignalingMessage(clientId: string, message: any) {
  const client = clients.get(clientId);
  if (!client || !client.callSessionId) return;

  // Forward signaling message to target participant
  if (message.targetUserId) {
    const targetClient = findClientByUserId(message.targetUserId, client.callSessionId);
    if (targetClient) {
      targetClient.socket.send(JSON.stringify({
        ...message,
        fromUserId: client.userId,
        timestamp: new Date().toISOString()
      }));
    }
  } else {
    // Broadcast to all other participants
    broadcastToCall(client.callSessionId, {
      ...message,
      fromUserId: client.userId,
      timestamp: new Date().toISOString()
    }, [clientId]);
  }
}

async function handleCallEnded(clientId: string, message: any) {
  const client = clients.get(clientId);
  if (!client || !client.callSessionId) return;

  // Broadcast call ended to all participants
  broadcastToCall(client.callSessionId, {
    type: 'call_ended',
    endedBy: client.userId,
    reason: message.reason || 'normal',
    timestamp: new Date().toISOString()
  }, [clientId]);
  
  // Remove call session from all clients in this call
  clients.forEach((c, id) => {
    if (c.callSessionId === client.callSessionId) {
      c.callSessionId = undefined;
    }
  });
}

async function handleParticipantUpdate(clientId: string, message: any) {
  const client = clients.get(clientId);
  if (!client || !client.callSessionId) return;

  // Broadcast participant update to other participants
  broadcastToCall(client.callSessionId, {
    type: 'participant_updated',
    userId: client.userId,
    updates: message.updates,
    timestamp: new Date().toISOString()
  }, [clientId]);
}

function broadcastToCall(callSessionId: string, message: any, excludeClients: string[] = []) {
  clients.forEach((client, id) => {
    if (client.callSessionId === callSessionId && !excludeClients.includes(id)) {
      try {
        client.socket.send(JSON.stringify(message));
      } catch (error) {
        console.error(`Failed to send message to client ${id}:`, error);
        clients.delete(id);
      }
    }
  });
}

function getCallParticipants(callSessionId: string): WebSocketClient[] {
  const participants: WebSocketClient[] = [];
  clients.forEach((client) => {
    if (client.callSessionId === callSessionId) {
      participants.push(client);
    }
  });
  return participants;
}

function findClientByUserId(userId: string, callSessionId: string): WebSocketClient | undefined {
  for (const [_, client] of clients) {
    if (client.userId === userId && client.callSessionId === callSessionId) {
      return client;
    }
  }
  return undefined;
}