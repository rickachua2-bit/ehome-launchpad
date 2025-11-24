import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const formData = await req.formData();
    const callSid = formData.get('CallSid') as string;
    const callStatus = formData.get('CallStatus') as string;
    const duration = formData.get('CallDuration') as string;

    console.log(`Call webhook: ${callSid} - ${callStatus}`);

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Find call session
    const { data: session, error: findError } = await supabaseClient
      .from('ai_call_sessions')
      .select('*')
      .eq('twilio_call_sid', callSid)
      .single();

    if (findError || !session) {
      console.error('Session not found:', callSid);
      return new Response('OK', { status: 200 });
    }

    // Update session based on status
    const updates: any = {};

    switch (callStatus) {
      case 'ringing':
        updates.session_status = 'ringing';
        break;
      case 'in-progress':
        updates.session_status = 'active';
        break;
      case 'completed':
      case 'busy':
      case 'no-answer':
      case 'failed':
      case 'canceled':
        updates.session_status = 'completed';
        updates.ended_at = new Date().toISOString();
        updates.end_reason = callStatus;
        if (duration) {
          updates.duration_seconds = parseInt(duration);
        }
        break;
    }

    if (Object.keys(updates).length > 0) {
      const { error: updateError } = await supabaseClient
        .from('ai_call_sessions')
        .update(updates)
        .eq('id', session.id);

      if (updateError) {
        console.error('Error updating session:', updateError);
      }
    }

    return new Response('OK', { status: 200 });

  } catch (error) {
    console.error('Webhook error:', error);
    return new Response('OK', { status: 200 }); // Always return 200 to Twilio
  }
});
