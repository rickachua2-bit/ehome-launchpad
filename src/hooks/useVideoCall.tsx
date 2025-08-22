import { useState, useEffect, useRef, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';

interface VideoCall {
  id: string;
  conversation_id: string;
  initiator_id: string;
  participants: string[];
  call_type: 'audio_only' | 'audio_video' | 'screen_share';
  status: 'initiated' | 'ringing' | 'active' | 'ended' | 'missed' | 'rejected';
  started_at?: string;
  ended_at?: string;
  duration_seconds: number;
  recording_url?: string;
  call_metadata: any;
  created_at: string;
  updated_at: string;
}

interface CallParticipant {
  id: string;
  stream?: MediaStream;
  isAudioEnabled: boolean;
  isVideoEnabled: boolean;
  isScreenSharing: boolean;
}

interface StartCallParams {
  conversation_id: string;
  call_type?: VideoCall['call_type'];
  participants?: string[];
}

export function useVideoCall() {
  const [currentCall, setCurrentCall] = useState<VideoCall | null>(null);
  const [callStatus, setCallStatus] = useState<VideoCall['status'] | null>(null);
  const [participants, setParticipants] = useState<CallParticipant[]>([]);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStreams, setRemoteStreams] = useState<Record<string, MediaStream>>({});
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const peerConnections = useRef<Record<string, RTCPeerConnection>>({});
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRefs = useRef<Record<string, HTMLVideoElement>>({});
  const { toast } = useToast();

  // WebRTC configuration
  const rtcConfiguration: RTCConfiguration = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' }
    ]
  };

  // Initialize local media stream
  const initializeLocalStream = useCallback(async (video: boolean = true, audio: boolean = true) => {
    try {
      setLoading(true);
      
      const stream = await navigator.mediaDevices.getUserMedia({
        video: video ? { width: 1280, height: 720 } : false,
        audio: audio
      });

      setLocalStream(stream);
      
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      return stream;
    } catch (err) {
      console.error('Error accessing media devices:', err);
      setError('Failed to access camera/microphone');
      toast({
        title: "Media Access Error",
        description: "Please allow camera and microphone access to make video calls.",
        variant: "destructive"
      });
      return null;
    } finally {
      setLoading(false);
    }
  }, [toast]);

  // Start screen sharing
  const startScreenShare = useCallback(async () => {
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true
      });

      if (localStream) {
        // Replace video track with screen share
        const videoTrack = screenStream.getVideoTracks()[0];
        const sender = Object.values(peerConnections.current)[0]?.getSenders()
          .find(s => s.track?.kind === 'video');
        
        if (sender) {
          await sender.replaceTrack(videoTrack);
        }

        // Update local stream
        const newStream = new MediaStream([
          videoTrack,
          ...localStream.getAudioTracks()
        ]);
        
        setLocalStream(newStream);
        
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = newStream;
        }
      }

      setIsScreenSharing(true);

      // Handle screen share end
      screenStream.getVideoTracks()[0].onended = () => {
        setIsScreenSharing(false);
        // Switch back to camera
        initializeLocalStream(true, true);
      };

    } catch (err) {
      console.error('Error starting screen share:', err);
      setError('Failed to start screen sharing');
    }
  }, [localStream, initializeLocalStream]);

  // Stop screen sharing
  const stopScreenShare = useCallback(async () => {
    if (isScreenSharing) {
      setIsScreenSharing(false);
      await initializeLocalStream(true, true);
    }
  }, [isScreenSharing, initializeLocalStream]);

  // Toggle audio
  const toggleAudio = useCallback(() => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioEnabled(audioTrack.enabled);
      }
    }
  }, [localStream]);

  // Toggle video
  const toggleVideo = useCallback(() => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoEnabled(videoTrack.enabled);
      }
    }
  }, [localStream]);

  // Create peer connection
  const createPeerConnection = useCallback((participantId: string) => {
    const pc = new RTCPeerConnection(rtcConfiguration);
    
    // Add local stream to peer connection
    if (localStream) {
      localStream.getTracks().forEach(track => {
        pc.addTrack(track, localStream);
      });
    }

    // Handle remote stream
    pc.ontrack = (event) => {
      const [remoteStream] = event.streams;
      setRemoteStreams(prev => ({
        ...prev,
        [participantId]: remoteStream
      }));

      // Attach to video element
      if (remoteVideoRefs.current[participantId]) {
        remoteVideoRefs.current[participantId].srcObject = remoteStream;
      }
    };

    // Handle ICE candidates
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        // In a real implementation, send ICE candidate to remote peer via signaling server
        console.log('ICE candidate:', event.candidate);
      }
    };

    pc.onconnectionstatechange = () => {
      console.log('Connection state:', pc.connectionState);
      if (pc.connectionState === 'connected') {
        setCallStatus('active');
      } else if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
        endCall();
      }
    };

    peerConnections.current[participantId] = pc;
    return pc;
  }, [localStream]);

  // Start a video call
  const startCall = async (params: StartCallParams) => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Initialize local media
      const stream = await initializeLocalStream(
        params.call_type !== 'audio_only',
        true
      );
      
      if (!stream) return null;

      // Create call record in database
      const { data: callData, error } = await supabase
        .from('video_calls')
        .insert({
          conversation_id: params.conversation_id,
          initiator_id: user.id,
          participants: params.participants || [],
          call_type: params.call_type || 'audio_video',
          status: 'initiated',
          call_metadata: {}
        })
        .select()
        .single();

      if (error) throw error;

      setCurrentCall(callData as VideoCall);
      setCallStatus('initiated');

      // In a real implementation, you would:
      // 1. Send call invitation to other participants via signaling server
      // 2. Set up WebRTC peer connections
      // 3. Handle offer/answer exchange
      
      // For demo purposes, we'll simulate the call setup
      setTimeout(() => {
        setCallStatus('ringing');
        
        // Simulate call being answered after 3 seconds
        setTimeout(() => {
          setCallStatus('active');
          updateCallStatus(callData.id, 'active');
        }, 3000);
      }, 1000);

      return callData;
    } catch (err) {
      console.error('Error starting call:', err);
      setError(err instanceof Error ? err.message : 'Failed to start call');
      toast({
        title: "Call Error",
        description: "Failed to start the call. Please try again.",
        variant: "destructive"
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Answer incoming call
  const answerCall = async (callId: string) => {
    try {
      const stream = await initializeLocalStream(true, true);
      if (!stream) return;

      // Update call status
      await updateCallStatus(callId, 'active');
      setCallStatus('active');

      // In a real implementation, create peer connection and send answer
      
    } catch (err) {
      console.error('Error answering call:', err);
      setError('Failed to answer call');
    }
  };

  // Reject incoming call
  const rejectCall = async (callId: string) => {
    try {
      await updateCallStatus(callId, 'rejected');
      setCallStatus('rejected');
      setCurrentCall(null);
    } catch (err) {
      console.error('Error rejecting call:', err);
    }
  };

  // End current call
  const endCall = useCallback(async () => {
    try {
      if (currentCall) {
        const endTime = new Date().toISOString();
        const duration = currentCall.started_at 
          ? Math.floor((new Date(endTime).getTime() - new Date(currentCall.started_at).getTime()) / 1000)
          : 0;

        await supabase
          .from('video_calls')
          .update({
            status: 'ended',
            ended_at: endTime,
            duration_seconds: duration
          })
          .eq('id', currentCall.id);
      }

      // Clean up local stream
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
        setLocalStream(null);
      }

      // Clean up peer connections
      Object.values(peerConnections.current).forEach(pc => pc.close());
      peerConnections.current = {};

      // Reset state
      setCurrentCall(null);
      setCallStatus(null);
      setParticipants([]);
      setRemoteStreams({});
      setIsAudioEnabled(true);
      setIsVideoEnabled(true);
      setIsScreenSharing(false);

    } catch (err) {
      console.error('Error ending call:', err);
    }
  }, [currentCall, localStream]);

  // Update call status in database
  const updateCallStatus = async (callId: string, status: VideoCall['status']) => {
    try {
      const { error } = await supabase
        .from('video_calls')
        .update({ 
          status,
          ...(status === 'active' ? { started_at: new Date().toISOString() } : {})
        })
        .eq('id', callId);

      if (error) throw error;
    } catch (err) {
      console.error('Error updating call status:', err);
    }
  };

  // Get call history
  const getCallHistory = async (conversationId?: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      let query = supabase
        .from('video_calls')
        .select('*')
        .or(`initiator_id.eq.${user.id},participants.cs.["${user.id}"]`)
        .order('created_at', { ascending: false });

      if (conversationId) {
        query = query.eq('conversation_id', conversationId);
      }

      const { data, error } = await query;
      if (error) throw error;

      return data || [];
    } catch (err) {
      console.error('Error fetching call history:', err);
      return [];
    }
  };

  // Set up real-time subscriptions for incoming calls
  useEffect(() => {
    const setupRealtime = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const callsChannel = supabase
        .channel('video-calls-changes')
        .on('postgres_changes', {
          event: 'INSERT',
          schema: 'public',
          table: 'video_calls',
          filter: `participants.cs.["${user.id}"]`
        }, (payload) => {
          const newCall = payload.new as VideoCall;
          
          // Show incoming call notification
          if (newCall.initiator_id !== user.id) {
            setCurrentCall(newCall);
            setCallStatus('ringing');
            
            toast({
              title: "Incoming Call",
              description: "You have an incoming video call",
              duration: 10000
            });
          }
        })
        .on('postgres_changes', {
          event: 'UPDATE',
          schema: 'public',
          table: 'video_calls'
        }, (payload) => {
          const updatedCall = payload.new as VideoCall;
          
          if (currentCall?.id === updatedCall.id) {
            setCurrentCall(updatedCall);
            setCallStatus(updatedCall.status);
          }
        })
        .subscribe();

      return () => {
        supabase.removeChannel(callsChannel);
      };
    };

    setupRealtime();
  }, [currentCall?.id, toast]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
      Object.values(peerConnections.current).forEach(pc => pc.close());
    };
  }, [localStream]);

  return {
    currentCall,
    callStatus,
    participants,
    localStream,
    remoteStreams,
    isAudioEnabled,
    isVideoEnabled,
    isScreenSharing,
    loading,
    error,
    localVideoRef,
    remoteVideoRefs,
    startCall,
    answerCall,
    rejectCall,
    endCall,
    toggleAudio,
    toggleVideo,
    startScreenShare,
    stopScreenShare,
    getCallHistory,
    clearError: () => setError(null)
  };
}