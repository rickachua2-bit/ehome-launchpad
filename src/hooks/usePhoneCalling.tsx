import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface MakeCallParams {
  to: string;
  agentConfigId?: string;
  propertyId?: string;
  leadId?: string;
}

export const usePhoneCalling = () => {
  const { toast } = useToast();
  const [isCalling, setIsCalling] = useState(false);
  const [currentCallId, setCurrentCallId] = useState<string | null>(null);

  const makeCall = async ({ to, agentConfigId, propertyId, leadId }: MakeCallParams) => {
    setIsCalling(true);

    try {
      const { data, error } = await supabase.functions.invoke('twilio-make-call', {
        body: {
          to,
          agentConfigId,
          propertyId,
          leadId,
        },
      });

      if (error) throw error;

      setCurrentCallId(data.callSessionId);

      toast({
        title: "Call Initiated",
        description: `Calling ${to}...`,
      });

      return data;

    } catch (error) {
      console.error('Error making call:', error);
      toast({
        title: "Call Failed",
        description: error instanceof Error ? error.message : "Failed to initiate call",
        variant: "destructive",
      });
      throw error;
    } finally {
      setIsCalling(false);
    }
  };

  const getCallHistory = async (limit = 50) => {
    try {
      const { data, error } = await supabase
        .from('ai_call_sessions')
        .select('*')
        .order('started_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data;

    } catch (error) {
      console.error('Error fetching call history:', error);
      toast({
        title: "Error",
        description: "Failed to load call history",
        variant: "destructive",
      });
      return [];
    }
  };

  const getCallTranscript = async (callSessionId: string) => {
    try {
      const { data, error } = await supabase
        .from('ai_call_transcripts')
        .select('*')
        .eq('call_session_id', callSessionId)
        .order('timestamp', { ascending: true });

      if (error) throw error;
      return data;

    } catch (error) {
      console.error('Error fetching transcript:', error);
      toast({
        title: "Error",
        description: "Failed to load call transcript",
        variant: "destructive",
      });
      return [];
    }
  };

  return {
    makeCall,
    getCallHistory,
    getCallTranscript,
    isCalling,
    currentCallId,
  };
};
