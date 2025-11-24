import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const { headers } = req;
  const upgradeHeader = headers.get("upgrade") || "";

  if (upgradeHeader.toLowerCase() !== "websocket") {
    return new Response("Expected WebSocket connection", { status: 400 });
  }

  try {
    const url = new URL(req.url);
    const agentId = url.searchParams.get("agentId");
    
    if (!agentId) {
      return new Response("Agent ID required", { status: 400 });
    }

    const ELEVENLABS_API_KEY = Deno.env.get("ELEVENLABS_API_KEY");
    if (!ELEVENLABS_API_KEY) {
      return new Response("ElevenLabs API key not configured", { status: 500 });
    }

    // Get signed URL from ElevenLabs
    const signedUrlResponse = await fetch(
      `https://api.elevenlabs.io/v1/convai/conversation/get_signed_url?agent_id=${agentId}`,
      {
        method: "GET",
        headers: {
          "xi-api-key": ELEVENLABS_API_KEY,
        },
      }
    );

    if (!signedUrlResponse.ok) {
      const error = await signedUrlResponse.text();
      console.error("ElevenLabs error:", error);
      return new Response(`Failed to get signed URL: ${error}`, { status: 500 });
    }

    const { signed_url } = await signedUrlResponse.json();

    // Upgrade to WebSocket
    const { socket, response } = Deno.upgradeWebSocket(req);
    
    // Connect to ElevenLabs
    let elevenLabsSocket: WebSocket | null = null;

    socket.onopen = () => {
      console.log("Client connected");
      
      // Connect to ElevenLabs
      elevenLabsSocket = new WebSocket(signed_url);
      
      elevenLabsSocket.onopen = () => {
        console.log("Connected to ElevenLabs");
        socket.send(JSON.stringify({ type: "connected" }));
      };

      elevenLabsSocket.onmessage = (event) => {
        // Forward messages from ElevenLabs to client
        socket.send(event.data);
      };

      elevenLabsSocket.onerror = (error) => {
        console.error("ElevenLabs error:", error);
        socket.send(JSON.stringify({ type: "error", message: "ElevenLabs connection error" }));
      };

      elevenLabsSocket.onclose = () => {
        console.log("ElevenLabs disconnected");
        socket.send(JSON.stringify({ type: "disconnected" }));
      };
    };

    socket.onmessage = (event) => {
      // Forward messages from client to ElevenLabs
      if (elevenLabsSocket && elevenLabsSocket.readyState === WebSocket.OPEN) {
        elevenLabsSocket.send(event.data);
      }
    };

    socket.onclose = () => {
      console.log("Client disconnected");
      if (elevenLabsSocket) {
        elevenLabsSocket.close();
      }
    };

    socket.onerror = (error) => {
      console.error("Client socket error:", error);
      if (elevenLabsSocket) {
        elevenLabsSocket.close();
      }
    };

    return response;

  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
