import { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useCustomAuth } from "@/hooks/useCustomAuth";

interface CallSession {
  id: string;
  dealId: string;
  sessionId: string;
  callType: 'voice' | 'video' | 'group_voice' | 'group_video';
  initiatedBy: string;
  callStatus: string;
  startedAt: string;
  participants: CallParticipant[];
}

interface CallParticipant {
  id: string;
  agentId: string;
  agentName: string;
  participantStatus: string;
  isMuted: boolean;
  videoEnabled: boolean;
  connectionQuality: string;
}

interface WebRTCConnection {
  peerConnection: RTCPeerConnection;
  remoteUserId: string;
  remoteStream?: MediaStream;
}

export const useCobrokingCalls = () => {
  const { user } = useCustomAuth();
  const { toast } = useToast();
  
  const [currentCall, setCurrentCall] = useState<CallSession | null>(null);
  const [incomingCall, setIncomingCall] = useState<CallSession | null>(null);
  const [callSettings, setCallSettings] = useState<any>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [videoEnabled, setVideoEnabled] = useState(true);
  
  const localStreamRef = useRef<MediaStream | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteStreamsRef = useRef<Map<string, MediaStream>>(new Map());
  const peerConnectionsRef = useRef<Map<string, WebRTCConnection>>(new Map());
  const websocketRef = useRef<WebSocket | null>(null);
  
  const ICE_SERVERS = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' }
  ];

  // Initialize WebSocket connection
  const connectWebSocket = useCallback((callSessionId?: string) => {
    if (!user?.id) return;

    const wsUrl = new URL(`wss://nkqqwzehyakeegrockyt.supabase.co/functions/v1/webrtc-signaling`);
    wsUrl.searchParams.set('userId', user.id);
    if (callSessionId) {
      wsUrl.searchParams.set('callSessionId', callSessionId);
    }

    const ws = new WebSocket(wsUrl.toString());
    
    ws.onopen = () => {
      console.log('WebSocket connected for calls');
      websocketRef.current = ws;
    };

    ws.onmessage = (event) => {
      handleWebSocketMessage(JSON.parse(event.data));
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
      websocketRef.current = null;
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      toast({
        title: "Connection Error",
        description: "Failed to connect to calling service",
        variant: "destructive"
      });
    };

    return ws;
  }, [user?.id, toast]);

  // Handle WebSocket messages
  const handleWebSocketMessage = async (message: any) => {
    console.log('Received WebSocket message:', message.type);
    
    switch (message.type) {
      case 'incoming_call':
        await handleIncomingCall(message);
        break;
      case 'participant_joined':
        await handleParticipantJoined(message);
        break;
      case 'offer':
        await handleOffer(message);
        break;
      case 'answer':
        await handleAnswer(message);
        break;
      case 'ice_candidate':
        await handleIceCandidate(message);
        break;
      case 'call_ended':
        await handleCallEnded(message);
        break;
      case 'participant_updated':
        handleParticipantUpdate(message);
        break;
    }
  };

  // Start a new call
  const startCall = async (dealId: string, callType: 'voice' | 'video' | 'group_voice' | 'group_video', participantIds: string[]) => {
    if (!user?.id) return;

    try {
      setIsConnecting(true);
      
      // Create call session
      const { data: session, error: sessionError } = await supabase
        .from('co_broking_call_sessions')
        .insert({
          deal_id: dealId,
          session_id: crypto.randomUUID(),
          call_type: callType,
          initiated_by: user.id,
          call_status: 'initiating'
        })
        .select()
        .single();

      if (sessionError) throw sessionError;

      // Add participants
      const participantData = participantIds.map(participantId => ({
        call_session_id: session.id,
        agent_id: participantId,
        agent_name: 'Agent', // This should be fetched from agents table
        agent_email: 'agent@example.com', // This should be fetched from agents table
        is_moderator: participantId === user.id
      }));

      const { error: participantsError } = await supabase
        .from('co_broking_call_participants')
        .insert(participantData);

      if (participantsError) throw participantsError;

      // Get user media
      const stream = await getUserMedia(callType.includes('video'));
      localStreamRef.current = stream;
      
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      // Connect WebSocket
      connectWebSocket(session.id);
      
      // Update call status
      await supabase
        .from('co_broking_call_sessions')
        .update({ call_status: 'ringing' })
        .eq('id', session.id);

      setCurrentCall({
        id: session.id,
        dealId: session.deal_id,
        sessionId: session.session_id,
        callType: session.call_type as 'voice' | 'video' | 'group_voice' | 'group_video',
        initiatedBy: session.initiated_by,
        callStatus: session.call_status,
        startedAt: session.started_at || session.created_at,
        participants: []
      });
      
      // Send notifications to participants
      await createCallNotifications(session.id, participantIds, 'incoming_call');
      
      toast({
        title: "Call Started",
        description: "Calling participants..."
      });

    } catch (error) {
      console.error('Error starting call:', error);
      toast({
        title: "Call Failed",
        description: "Failed to start the call",
        variant: "destructive"
      });
    } finally {
      setIsConnecting(false);
    }
  };

  // Answer incoming call
  const answerCall = async (callSession: CallSession) => {
    try {
      setIsConnecting(true);
      
      // Get user media
      const stream = await getUserMedia(callSession.callType.includes('video'));
      localStreamRef.current = stream;
      
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      // Update participant status
      await supabase
        .from('co_broking_call_participants')
        .update({ 
          participant_status: 'connected',
          joined_at: new Date().toISOString()
        })
        .eq('call_session_id', callSession.id)
        .eq('agent_id', user?.id);

      // Connect WebSocket and join call
      const ws = connectWebSocket(callSession.id);
      if (ws) {
        ws.onopen = () => {
          ws.send(JSON.stringify({
            type: 'join_call',
            callSessionId: callSession.id
          }));
        };
      }

      setCurrentCall(callSession);
      setIncomingCall(null);
      
      toast({
        title: "Call Answered",
        description: "Connected to the call"
      });

    } catch (error) {
      console.error('Error answering call:', error);
      toast({
        title: "Call Failed",
        description: "Failed to answer the call",
        variant: "destructive"
      });
    } finally {
      setIsConnecting(false);
    }
  };

  // Reject incoming call
  const rejectCall = async (callSession: CallSession) => {
    try {
      await supabase
        .from('co_broking_call_participants')
        .update({ participant_status: 'rejected' })
        .eq('call_session_id', callSession.id)
        .eq('agent_id', user?.id);

      setIncomingCall(null);
      
      toast({
        title: "Call Rejected",
        description: "Call has been declined"
      });

    } catch (error) {
      console.error('Error rejecting call:', error);
    }
  };

  // End current call
  const endCall = async () => {
    if (!currentCall) return;

    try {
      // Close all peer connections
      peerConnectionsRef.current.forEach((connection) => {
        connection.peerConnection.close();
      });
      peerConnectionsRef.current.clear();

      // Stop local stream
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(track => track.stop());
        localStreamRef.current = null;
      }

      // Close WebSocket
      if (websocketRef.current) {
        websocketRef.current.send(JSON.stringify({
          type: 'call_ended',
          reason: 'normal'
        }));
        websocketRef.current.close();
        websocketRef.current = null;
      }

      // Update call session
      await supabase
        .from('co_broking_call_sessions')
        .update({ 
          call_status: 'ended',
          ended_at: new Date().toISOString(),
          end_reason: 'normal'
        })
        .eq('id', currentCall.id);

      setCurrentCall(null);
      
      toast({
        title: "Call Ended",
        description: "The call has been ended"
      });

    } catch (error) {
      console.error('Error ending call:', error);
    }
  };

  // Toggle mute
  const toggleMute = useCallback(() => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMuted(!audioTrack.enabled);
        
        // Notify other participants
        if (websocketRef.current && currentCall) {
          websocketRef.current.send(JSON.stringify({
            type: 'participant_update',
            updates: { isMuted: !audioTrack.enabled }
          }));
        }
      }
    }
  }, [currentCall]);

  // Toggle video
  const toggleVideo = useCallback(() => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setVideoEnabled(videoTrack.enabled);
        
        // Notify other participants
        if (websocketRef.current && currentCall) {
          websocketRef.current.send(JSON.stringify({
            type: 'participant_update',
            updates: { videoEnabled: videoTrack.enabled }
          }));
        }
      }
    }
  }, [currentCall]);

  // Helper functions
  const getUserMedia = async (includeVideo: boolean): Promise<MediaStream> => {
    const constraints: MediaStreamConstraints = {
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true
      },
      video: includeVideo ? {
        width: { ideal: 1280 },
        height: { ideal: 720 },
        frameRate: { ideal: 30 }
      } : false
    };

    return await navigator.mediaDevices.getUserMedia(constraints);
  };

  const createCallNotifications = async (callSessionId: string, participantIds: string[], type: string) => {
    const notifications = participantIds
      .filter(id => id !== user?.id)
      .map(participantId => ({
        call_session_id: callSessionId,
        recipient_id: participantId,
        notification_type: type,
        title: 'Incoming Co-Broking Call',
        message: `${user?.name || 'An agent'} is calling you about a co-broking deal`
      }));

    if (notifications.length > 0) {
      await supabase
        .from('co_broking_call_notifications')
        .insert(notifications);
    }
  };

  // WebRTC handlers
  const handleIncomingCall = async (message: any) => {
    setIncomingCall(message.callSession);
  };

  const handleParticipantJoined = async (message: any) => {
    if (!currentCall) return;
    
    // Create peer connection for new participant
    await createPeerConnection(message.userId);
  };

  const handleOffer = async (message: any) => {
    const connection = peerConnectionsRef.current.get(message.fromUserId);
    if (connection) {
      await connection.peerConnection.setRemoteDescription(new RTCSessionDescription(message.offer));
      const answer = await connection.peerConnection.createAnswer();
      await connection.peerConnection.setLocalDescription(answer);
      
      // Send answer back
      if (websocketRef.current) {
        websocketRef.current.send(JSON.stringify({
          type: 'answer',
          answer: answer,
          targetUserId: message.fromUserId
        }));
      }
    }
  };

  const handleAnswer = async (message: any) => {
    const connection = peerConnectionsRef.current.get(message.fromUserId);
    if (connection) {
      await connection.peerConnection.setRemoteDescription(new RTCSessionDescription(message.answer));
    }
  };

  const handleIceCandidate = async (message: any) => {
    const connection = peerConnectionsRef.current.get(message.fromUserId);
    if (connection && message.candidate) {
      await connection.peerConnection.addIceCandidate(new RTCIceCandidate(message.candidate));
    }
  };

  const handleCallEnded = async (message: any) => {
    setCurrentCall(null);
    setIncomingCall(null);
    
    // Clean up connections
    peerConnectionsRef.current.forEach((connection) => {
      connection.peerConnection.close();
    });
    peerConnectionsRef.current.clear();
    
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
      localStreamRef.current = null;
    }
  };

  const handleParticipantUpdate = (message: any) => {
    // Update UI based on participant changes
    console.log('Participant updated:', message.userId, message.updates);
  };

  const createPeerConnection = async (remoteUserId: string) => {
    const peerConnection = new RTCPeerConnection({ iceServers: ICE_SERVERS });
    
    // Add local stream
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => {
        peerConnection.addTrack(track, localStreamRef.current!);
      });
    }

    // Handle remote stream
    peerConnection.ontrack = (event) => {
      const [remoteStream] = event.streams;
      remoteStreamsRef.current.set(remoteUserId, remoteStream);
      
      // Notify UI about new remote stream
      // This would typically update a state that components can listen to
    };

    // Handle ICE candidates
    peerConnection.onicecandidate = (event) => {
      if (event.candidate && websocketRef.current) {
        websocketRef.current.send(JSON.stringify({
          type: 'ice_candidate',
          candidate: event.candidate,
          targetUserId: remoteUserId
        }));
      }
    };

    peerConnectionsRef.current.set(remoteUserId, {
      peerConnection,
      remoteUserId
    });

    // Create and send offer
    const offer = await peerConnection.createOffer();
    await peerConnection.setLocalDescription(offer);
    
    if (websocketRef.current) {
      websocketRef.current.send(JSON.stringify({
        type: 'offer',
        offer: offer,
        targetUserId: remoteUserId
      }));
    }
  };

  // Initialize WebSocket on mount
  useEffect(() => {
    if (user?.id) {
      connectWebSocket();
    }
    
    return () => {
      if (websocketRef.current) {
        websocketRef.current.close();
      }
    };
  }, [user?.id, connectWebSocket]);

  return {
    currentCall,
    incomingCall,
    callSettings,
    isConnecting,
    isMuted,
    videoEnabled,
    localVideoRef,
    remoteStreams: remoteStreamsRef.current,
    startCall,
    answerCall,
    rejectCall,
    endCall,
    toggleMute,
    toggleVideo
  };
};