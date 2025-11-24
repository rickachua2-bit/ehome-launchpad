import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Parse Twilio webhook data
    const formData = await req.formData();
    const callSid = formData.get('CallSid') as string;
    const from = formData.get('From') as string;
    const to = formData.get('To') as string;

    console.log(`Incoming call: ${callSid} from ${from} to ${to}`);

    // Get the agent configuration for this phone number
    // For now, we'll use a default configuration
    
    // Generate TwiML response that connects to ElevenLabs
    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="Polly.Joanna">Connecting you to our AI assistant. Please wait.</Say>
  <Connect>
    <Stream url="wss://nkqqwzehyakeegrockyt.supabase.co/functions/v1/twilio-stream-handler">
      <Parameter name="callSid" value="${callSid}"/>
      <Parameter name="from" value="${from}"/>
      <Parameter name="to" value="${to}"/>
    </Stream>
  </Connect>
</Response>`;

    return new Response(twiml, {
      headers: {
        'Content-Type': 'text/xml',
      },
    });

  } catch (error) {
    console.error('Error handling incoming call:', error);
    
    // Return error TwiML
    const errorTwiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="Polly.Joanna">We're sorry, but we're unable to connect your call at this time. Please try again later.</Say>
  <Hangup/>
</Response>`;

    return new Response(errorTwiml, {
      headers: {
        'Content-Type': 'text/xml',
      },
    });
  }
});
