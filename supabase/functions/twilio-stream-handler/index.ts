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
    const ELEVENLABS_API_KEY = Deno.env.get("ELEVENLABS_API_KEY");
    if (!ELEVENLABS_API_KEY) {
      return new Response("ElevenLabs API key not configured", { status: 500 });
    }

    // Upgrade to WebSocket
    const { socket, response } = Deno.upgradeWebSocket(req);
    
    let elevenLabsSocket: WebSocket | null = null;
    let callSid = '';
    let streamSid = '';

    socket.onopen = () => {
      console.log("Twilio stream connected");
    };

    socket.onmessage = async (event) => {
      try {
        const message = JSON.parse(event.data);

        switch (message.event) {
          case 'start':
            // Stream started, get call details
            callSid = message.start.callSid;
            streamSid = message.start.streamSid;
            console.log(`Stream started: ${streamSid} for call: ${callSid}`);

            // Connect to ElevenLabs
            // For demo, using a default agent ID
            const agentId = "default-agent-id"; // TODO: Get from database based on phone number
            
            const signedUrlResponse = await fetch(
              `https://api.elevenlabs.io/v1/convai/conversation/get_signed_url?agent_id=${agentId}`,
              {
                method: "GET",
                headers: {
                  "xi-api-key": ELEVENLABS_API_KEY,
                },
              }
            );

            if (signedUrlResponse.ok) {
              const { signed_url } = await signedUrlResponse.json();
              elevenLabsSocket = new WebSocket(signed_url);

              elevenLabsSocket.onopen = () => {
                console.log("Connected to ElevenLabs");
              };

              elevenLabsSocket.onmessage = (elevenEvent) => {
                // Forward audio from ElevenLabs to Twilio
                try {
                  const data = JSON.parse(elevenEvent.data);
                  if (data.audio) {
                    // Send audio to Twilio
                    socket.send(JSON.stringify({
                      event: 'media',
                      streamSid: streamSid,
                      media: {
                        payload: data.audio,
                      },
                    }));
                  }
                } catch (error) {
                  console.error('Error processing ElevenLabs message:', error);
                }
              };

              elevenLabsSocket.onerror = (error) => {
                console.error("ElevenLabs error:", error);
              };
            }
            break;

          case 'media':
            // Audio from Twilio (caller speaking)
            if (elevenLabsSocket && elevenLabsSocket.readyState === WebSocket.OPEN) {
              // Forward audio to ElevenLabs
              elevenLabsSocket.send(JSON.stringify({
                audio: message.media.payload,
              }));
            }
            break;

          case 'stop':
            console.log(`Stream stopped: ${streamSid}`);
            if (elevenLabsSocket) {
              elevenLabsSocket.close();
            }
            break;
        }
      } catch (error) {
        console.error('Error processing Twilio message:', error);
      }
    };

    socket.onclose = () => {
      console.log("Twilio stream disconnected");
      if (elevenLabsSocket) {
        elevenLabsSocket.close();
      }
    };

    socket.onerror = (error) => {
      console.error("Twilio stream error:", error);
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
