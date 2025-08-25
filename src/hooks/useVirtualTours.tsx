import { useState, useEffect, useRef, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface VirtualTourSession {
  id: string;
  property_id: string;
  host_agent_id: string;
  session_title: string;
  session_description?: string;
  session_type: string;
  session_status: string;
  scheduled_start_time: string;
  scheduled_end_time: string;
  actual_start_time?: string;
  actual_end_time?: string;
  duration_minutes: number;
  max_participants: number;
  recording_enabled: boolean;
  recording_url?: string;
  screen_sharing_enabled: boolean;
  chat_enabled: boolean;
  inspection_fee_required: boolean;
  inspection_fee_amount: number;
  payment_status: string;
  payment_reference?: string;
  escrow_transaction_id?: string;
  session_metadata: any;
  created_at: string;
  updated_at: string;
}

export interface VirtualTourParticipant {
  id: string;
  session_id: string;
  participant_id: string;
  participant_name: string;
  participant_email: string;
  participant_role: string;
  invitation_status: string;
  joined_at?: string;
  left_at?: string;
  connection_quality: string;
  is_muted: boolean;
  video_enabled: boolean;
  screen_sharing_active: boolean;
  invitation_sent_at: string;
  peer_id?: string;
  participant_metadata: any;
  created_at: string;
  updated_at: string;
}

export interface VirtualTourChatMessage {
  id: string;
  session_id: string;
  participant_id: string;
  participant_name: string;
  message_type: string;
  message_content: string;
  message_metadata: any;
  sent_at: string;
}

export interface StartVirtualTourParams {
  propertyId: string;
  sessionTitle: string;
  sessionDescription?: string;
  sessionType?: 'live_tour' | 'inspection_alternative';
  scheduledStartTime: Date;
  scheduledEndTime: Date;
  participantEmails: string[];
  durationMinutes?: number;
  maxParticipants?: number;
  recordingEnabled?: boolean;
  screenSharingEnabled?: boolean;
  chatEnabled?: boolean;
  inspectionFeeRequired?: boolean;
  inspectionFeeAmount?: number;
}

export const useVirtualTours = () => {
  const { toast } = useToast();
  const [currentSession, setCurrentSession] = useState<VirtualTourSession | null>(null);
  const [participants, setParticipants] = useState<VirtualTourParticipant[]>([]);
  const [chatMessages, setChatMessages] = useState<VirtualTourChatMessage[]>([]);
  const [remoteStreams, setRemoteStreams] = useState<Map<string, MediaStream>>(new Map());
  const [incomingSession, setIncomingSession] = useState<VirtualTourSession | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [screenShareActive, setScreenShareActive] = useState(false);
  const [connectionQuality, setConnectionQuality] = useState<'excellent' | 'good' | 'fair' | 'poor'>('good');

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const peerConnectionsRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const websocketRef = useRef<WebSocket | null>(null);
  const recordingRef = useRef<MediaRecorder | null>(null);

  // WebRTC configuration
  const rtcConfig = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
    ],
  };

  // Initialize local media stream
  const initializeLocalStream = useCallback(async (video: boolean = true, audio: boolean = true) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: video ? { width: 1280, height: 720 } : false,
        audio: audio
      });

      localStreamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      return stream;
    } catch (error) {
      console.error('Error accessing media devices:', error);
      throw new Error('Could not access camera/microphone');
    }
  }, []);

  // Start screen sharing
  const startScreenShare = useCallback(async () => {
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true
      });

      // Replace video track in all peer connections
      const videoTrack = screenStream.getVideoTracks()[0];
      peerConnectionsRef.current.forEach(async (pc) => {
        const sender = pc.getSenders().find(s => s.track?.kind === 'video');
        if (sender) {
          await sender.replaceTrack(videoTrack);
        }
      });

      // Update local video
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = screenStream;
      }

      setScreenShareActive(true);

      // Send screen share start message
      if (websocketRef.current && currentSession) {
        websocketRef.current.send(JSON.stringify({
          type: 'screen_share_start',
          sessionId: currentSession.id,
          participantName: 'Current User', // This should come from user context
        }));
      }

      // Handle screen share end
      videoTrack.onended = () => {
        stopScreenShare();
      };

    } catch (error) {
      console.error('Error starting screen share:', error);
      toast({
        title: "Screen Share Failed",
        description: "Could not start screen sharing",
        variant: "destructive"
      });
    }
  }, [currentSession, toast]);

  // Stop screen sharing
  const stopScreenShare = useCallback(async () => {
    try {
      // Get camera stream back
      const cameraStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });

      const videoTrack = cameraStream.getVideoTracks()[0];
      
      // Replace video track in all peer connections
      peerConnectionsRef.current.forEach(async (pc) => {
        const sender = pc.getSenders().find(s => s.track?.kind === 'video');
        if (sender) {
          await sender.replaceTrack(videoTrack);
        }
      });

      // Update local video
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = cameraStream;
      }

      localStreamRef.current = cameraStream;
      setScreenShareActive(false);

      // Send screen share stop message
      if (websocketRef.current && currentSession) {
        websocketRef.current.send(JSON.stringify({
          type: 'screen_share_stop',
          sessionId: currentSession.id,
          participantName: 'Current User',
        }));
      }

    } catch (error) {
      console.error('Error stopping screen share:', error);
    }
  }, [currentSession]);

  // Toggle audio
  const toggleAudio = useCallback(() => {
    if (localStreamRef.current) {
      const audioTracks = localStreamRef.current.getAudioTracks();
      audioTracks.forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsMuted(!audioTracks[0]?.enabled);
    }
  }, []);

  // Toggle video
  const toggleVideo = useCallback(() => {
    if (localStreamRef.current) {
      const videoTracks = localStreamRef.current.getVideoTracks();
      videoTracks.forEach(track => {
        track.enabled = !track.enabled;
      });
      setVideoEnabled(videoTracks[0]?.enabled || false);
    }
  }, []);

  // Create peer connection for a participant
  const createPeerConnection = useCallback((participantId: string) => {
    const pc = new RTCPeerConnection(rtcConfig);

    // Add local stream tracks
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => {
        pc.addTrack(track, localStreamRef.current!);
      });
    }

    // Handle incoming streams
    pc.ontrack = (event) => {
      console.log('Received remote stream from participant:', participantId);
      setRemoteStreams(prev => {
        const newMap = new Map(prev);
        newMap.set(participantId, event.streams[0]);
        return newMap;
      });
    };

    // Handle ICE candidates
    pc.onicecandidate = (event) => {
      if (event.candidate && websocketRef.current) {
        websocketRef.current.send(JSON.stringify({
          type: 'ice_candidate',
          sessionId: currentSession?.id,
          targetUserId: participantId,
          candidate: event.candidate
        }));
      }
    };

    // Monitor connection state
    pc.onconnectionstatechange = () => {
      console.log(`Connection state for ${participantId}:`, pc.connectionState);
      if (pc.connectionState === 'failed') {
        setConnectionQuality('poor');
      } else if (pc.connectionState === 'connected') {
        setConnectionQuality('good');
      }
    };

    peerConnectionsRef.current.set(participantId, pc);
    return pc;
  }, [currentSession]);

  // Start virtual tour session
  const startVirtualTour = useCallback(async (params: StartVirtualTourParams) => {
    try {
      setIsConnecting(true);

      // Create virtual tour session
      const { data: session, error: sessionError } = await supabase
        .from('virtual_tour_sessions')
        .insert({
          property_id: params.propertyId,
          host_agent_id: (await supabase.auth.getUser()).data.user?.id,
          session_title: params.sessionTitle,
          session_description: params.sessionDescription,
          session_type: params.sessionType || 'live_tour',
          scheduled_start_time: params.scheduledStartTime.toISOString(),
          scheduled_end_time: params.scheduledEndTime.toISOString(),
          duration_minutes: params.durationMinutes || 60,
          max_participants: params.maxParticipants || 10,
          recording_enabled: params.recordingEnabled || false,
          screen_sharing_enabled: params.screenSharingEnabled !== false,
          chat_enabled: params.chatEnabled !== false,
          inspection_fee_required: params.inspectionFeeRequired || false,
          inspection_fee_amount: params.inspectionFeeAmount || 0,
        })
        .select()
        .single();

      if (sessionError) throw sessionError;

      // Add participants
      if (params.participantEmails.length > 0) {
        const participantsData = params.participantEmails.map(email => ({
          session_id: session.id,
          participant_id: crypto.randomUUID(), // Will be updated when they join
          participant_name: email.split('@')[0],
          participant_email: email,
          participant_role: 'invited_client' as const,
        }));

        const { error: participantsError } = await supabase
          .from('virtual_tour_participants')
          .insert(participantsData);

        if (participantsError) throw participantsError;

        // Send invitations
        participantsData.forEach(participant => {
          supabase.functions.invoke('create_virtual_tour_notification', {
            body: {
              recipient_id: participant.participant_id,
              session_id: session.id,
              notification_type: 'invitation',
              title: `Virtual Tour Invitation - ${params.sessionTitle}`,
              message: `You've been invited to a virtual property tour. Click to join.`,
            }
          });
        });
      }

      setCurrentSession(session);

      // Initialize WebSocket connection
      await initializeWebSocket(session.id);

      // Initialize local media
      await initializeLocalStream();

      toast({
        title: "Virtual Tour Started",
        description: "Your virtual tour session has been created successfully"
      });

    } catch (error: any) {
      console.error('Error starting virtual tour:', error);
      toast({
        title: "Failed to Start Tour",
        description: error.message || "Could not start virtual tour",
        variant: "destructive"
      });
    } finally {
      setIsConnecting(false);
    }
  }, [initializeLocalStream, toast]);

  // Join virtual tour session
  const joinVirtualTour = useCallback(async (sessionId: string) => {
    try {
      setIsConnecting(true);

      // Get session details
      const { data: session, error: sessionError } = await supabase
        .from('virtual_tour_sessions')
        .select('*')
        .eq('id', sessionId)
        .single();

      if (sessionError) throw sessionError;

      setCurrentSession(session);

      // Initialize WebSocket connection
      await initializeWebSocket(sessionId);

      // Initialize local media
      await initializeLocalStream();

      toast({
        title: "Joined Virtual Tour",
        description: session.session_title
      });

    } catch (error: any) {
      console.error('Error joining virtual tour:', error);
      toast({
        title: "Failed to Join Tour",
        description: error.message || "Could not join virtual tour",
        variant: "destructive"
      });
    } finally {
      setIsConnecting(false);
    }
  }, [initializeLocalStream, toast]);

  // End virtual tour session
  const endVirtualTour = useCallback(async () => {
    try {
      if (!currentSession) return;

      // Update session status
      await supabase
        .from('virtual_tour_sessions')
        .update({
          session_status: 'completed',
          actual_end_time: new Date().toISOString()
        })
        .eq('id', currentSession.id);

      // Send end session message
      if (websocketRef.current) {
        websocketRef.current.send(JSON.stringify({
          type: 'session_ended',
          sessionId: currentSession.id,
          reason: 'ended_by_host'
        }));
      }

      // Cleanup
      cleanup();

      toast({
        title: "Tour Ended",
        description: "Virtual tour session has been ended"
      });

    } catch (error: any) {
      console.error('Error ending virtual tour:', error);
      toast({
        title: "Error",
        description: "Failed to end tour properly",
        variant: "destructive"
      });
    }
  }, [currentSession, toast]);

  // Send chat message
  const sendChatMessage = useCallback((message: string) => {
    if (!websocketRef.current || !currentSession) return;

    websocketRef.current.send(JSON.stringify({
      type: 'chat_message',
      sessionId: currentSession.id,
      participantName: 'Current User', // Should come from user context
      messageContent: message
    }));
  }, [currentSession]);

  // Start recording
  const startRecording = useCallback(async () => {
    try {
      if (!localStreamRef.current) return;

      const mediaRecorder = new MediaRecorder(localStreamRef.current);
      const chunks: Blob[] = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        // Upload recording to storage
        const fileName = `recording-${currentSession?.id}-${Date.now()}.webm`;
        
        const { data, error } = await supabase.storage
          .from('virtual-tour-recordings')
          .upload(fileName, blob);

        if (!error && data) {
          // Save recording info to database
          await supabase
            .from('virtual_tour_recordings')
            .insert({
              session_id: currentSession?.id,
              recording_url: data.path,
              recording_duration_minutes: Math.floor((Date.now() - recordingStartTime) / 60000),
              recording_size_bytes: blob.size,
              accessible_to: participants.map(p => p.participant_id)
            });

          toast({
            title: "Recording Saved",
            description: "Your virtual tour recording has been saved"
          });
        }
      };

      recordingRef.current = mediaRecorder;
      setIsRecording(true);
      mediaRecorder.start();

      // Send recording start message
      if (websocketRef.current && currentSession) {
        websocketRef.current.send(JSON.stringify({
          type: 'recording_start',
          sessionId: currentSession.id,
        }));
      }

    } catch (error) {
      console.error('Error starting recording:', error);
      toast({
        title: "Recording Failed",
        description: "Could not start recording",
        variant: "destructive"
      });
    }
  }, [currentSession, participants, toast]);

  // Stop recording
  const stopRecording = useCallback(() => {
    if (recordingRef.current && isRecording) {
      recordingRef.current.stop();
      setIsRecording(false);

      // Send recording stop message
      if (websocketRef.current && currentSession) {
        websocketRef.current.send(JSON.stringify({
          type: 'recording_stop',
          sessionId: currentSession.id,
        }));
      }
    }
  }, [isRecording, currentSession]);

  // Initialize WebSocket connection
  const initializeWebSocket = useCallback(async (sessionId: string) => {
    const user = await supabase.auth.getUser();
    if (!user.data.user) throw new Error('User not authenticated');

    const wsUrl = `wss://nkqqwzehyakeegrockyt.functions.supabase.co/functions/v1/virtual-tour-signaling?userId=${user.data.user.id}&sessionId=${sessionId}`;
    
    websocketRef.current = new WebSocket(wsUrl);

    websocketRef.current.onopen = () => {
      console.log('Virtual tour WebSocket connected');
    };

    websocketRef.current.onmessage = async (event) => {
      const message = JSON.parse(event.data);
      await handleWebSocketMessage(message);
    };

    websocketRef.current.onerror = (error) => {
      console.error('Virtual tour WebSocket error:', error);
    };

    websocketRef.current.onclose = () => {
      console.log('Virtual tour WebSocket disconnected');
    };
  }, []);

  // Handle WebSocket messages
  const handleWebSocketMessage = useCallback(async (message: any) => {
    switch (message.type) {
      case 'participant_joined':
        // Create peer connection for new participant
        createPeerConnection(message.userId);
        break;

      case 'participant_left':
        // Clean up peer connection
        const pc = peerConnectionsRef.current.get(message.userId);
        if (pc) {
          pc.close();
          peerConnectionsRef.current.delete(message.userId);
          setRemoteStreams(prev => {
            const newMap = new Map(prev);
            newMap.delete(message.userId);
            return newMap;
          });
        }
        break;

      case 'offer':
        // Handle offer from another participant
        const offerPc = peerConnectionsRef.current.get(message.fromUserId) || createPeerConnection(message.fromUserId);
        await offerPc.setRemoteDescription(new RTCSessionDescription(message.offer));
        const answer = await offerPc.createAnswer();
        await offerPc.setLocalDescription(answer);
        
        if (websocketRef.current) {
          websocketRef.current.send(JSON.stringify({
            type: 'answer',
            sessionId: currentSession?.id,
            targetUserId: message.fromUserId,
            answer
          }));
        }
        break;

      case 'answer':
        // Handle answer from another participant
        const answerPc = peerConnectionsRef.current.get(message.fromUserId);
        if (answerPc) {
          await answerPc.setRemoteDescription(new RTCSessionDescription(message.answer));
        }
        break;

      case 'ice_candidate':
        // Handle ICE candidate
        const candidatePc = peerConnectionsRef.current.get(message.fromUserId);
        if (candidatePc && message.candidate) {
          await candidatePc.addIceCandidate(new RTCIceCandidate(message.candidate));
        }
        break;

      case 'chat_message':
        // Add chat message
        setChatMessages(prev => [...prev, {
          id: crypto.randomUUID(),
          session_id: message.sessionId,
          participant_id: message.participantId,
          participant_name: message.participantName,
          message_type: 'text',
          message_content: message.messageContent,
          message_metadata: {},
          sent_at: message.timestamp
        }]);
        break;

      case 'session_ended':
        cleanup();
        toast({
          title: "Tour Ended",
          description: "The virtual tour has been ended"
        });
        break;
    }
  }, [currentSession, createPeerConnection, toast]);

  // Cleanup function
  const cleanup = useCallback(() => {
    // Close all peer connections
    peerConnectionsRef.current.forEach(pc => pc.close());
    peerConnectionsRef.current.clear();

    // Stop local stream
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
      localStreamRef.current = null;
    }

    // Close WebSocket
    if (websocketRef.current) {
      websocketRef.current.close();
      websocketRef.current = null;
    }

    // Stop recording
    if (recordingRef.current && isRecording) {
      recordingRef.current.stop();
    }

    // Reset state
    setCurrentSession(null);
    setParticipants([]);
    setChatMessages([]);
    setRemoteStreams(new Map());
    setIsConnecting(false);
    setIsRecording(false);
    setIsMuted(false);
    setVideoEnabled(true);
    setScreenShareActive(false);
  }, [isRecording]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  // Listen for incoming session invitations
  useEffect(() => {
    const channel = supabase
      .channel('virtual_tour_notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'virtual_tour_notifications',
        },
        (payload) => {
          if (payload.new.notification_type === 'invitation') {
            // Fetch session details and show incoming session
            supabase
              .from('virtual_tour_sessions')
              .select('*')
              .eq('id', payload.new.session_id)
              .single()
              .then(({ data, error }) => {
                if (!error && data) {
                  setIncomingSession(data);
                }
              });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return {
    // State
    currentSession,
    participants,
    chatMessages,
    remoteStreams,
    incomingSession,
    isConnecting,
    isRecording,
    isMuted,
    videoEnabled,
    screenShareActive,
    connectionQuality,
    localVideoRef,

    // Actions
    startVirtualTour,
    joinVirtualTour,
    endVirtualTour,
    sendChatMessage,
    startRecording,
    stopRecording,
    startScreenShare,
    stopScreenShare,
    toggleAudio,
    toggleVideo,
    cleanup,

    // Utils
    setIncomingSession,
  };
};

// Add recording start time tracking
let recordingStartTime = 0;