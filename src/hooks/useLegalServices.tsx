import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useCustomAuth } from "./useCustomAuth";
import { toast } from "./use-toast";

interface LegalRequest {
  id: string;
  request_reference: string;
  service_type: string;
  document_names: string[];
  status: string;
  total_amount: number;
  payment_status: string;
  created_at: string;
  completed_at?: string;
  files: LegalFile[];
}

interface LegalFile {
  id: string;
  file_name: string;
  file_type: string;
  file_category: string;
  is_final_output: boolean;
  download_count: number;
  created_at: string;
}

interface LegalNotification {
  id: string;
  title: string;
  message: string;
  notification_type: string;
  is_read: boolean;
  created_at: string;
  request_id: string;
}

export const useLegalServices = () => {
  const { user } = useCustomAuth();
  const [requests, setRequests] = useState<LegalRequest[]>([]);
  const [notifications, setNotifications] = useState<LegalNotification[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchLegalHistory = async () => {
    if (!user) return;

    try {
      setLoading(true);
      
      const { data: requestsData, error } = await supabase
        .from('legal_services_requests')
        .select(`
          *,
          legal_service_files (
            id,
            file_name,
            file_type,
            file_category,
            is_final_output,
            download_count,
            created_at
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedRequests = requestsData?.map(request => ({
        ...request,
        document_names: request.documents_uploaded || [],
        files: request.legal_service_files || []
      })) || [];

      setRequests(formattedRequests);
    } catch (error) {
      console.error('Error fetching legal history:', error);
      toast({
        title: "Error",
        description: "Failed to load legal history",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchNotifications = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('legal_service_notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setNotifications(data || []);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const markNotificationAsRead = async (notificationId: string) => {
    try {
      const { error } = await supabase
        .from('legal_service_notifications')
        .update({ is_read: true })
        .eq('id', notificationId);

      if (error) throw error;

      setNotifications(prev => 
        prev.map(n => n.id === notificationId ? { ...n, is_read: true } : n)
      );
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const generateSecureDownloadUrl = async (fileId: string) => {
    try {
      const { data, error } = await supabase
        .rpc('generate_secure_download_url', { 
          file_id: fileId,
          expires_in_minutes: 10 
        });

      if (error) throw error;

      return data;
    } catch (error) {
      console.error('Error generating download URL:', error);
      throw error;
    }
  };

  const downloadFile = async (fileId: string, fileName: string) => {
    try {
      const downloadUrl = await generateSecureDownloadUrl(fileId);
      
      // For now, just show a toast. In production, you'd handle the actual download
      toast({
        title: "Download Started",
        description: `Downloading ${fileName}... (Secure link expires in 10 minutes)`
      });
      
      // In a real implementation:
      // window.open(downloadUrl, '_blank');
      
    } catch (error) {
      toast({
        title: "Download Failed",
        description: "Failed to generate secure download link",
        variant: "destructive"
      });
    }
  };

  const submitLegalRequest = async (requestData: {
    service_type: string;
    document_type: string;
    documents_uploaded: string[];
    special_instructions?: string;
    total_amount: number;
    pricing_amount: number;
    pricing_tier: string;
  }) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const { data, error } = await supabase
        .from('legal_services_requests')
        .insert({
          user_id: user.id,
          service_type: requestData.service_type,
          document_type: requestData.document_type,
          documents_uploaded: requestData.documents_uploaded,
          special_instructions: requestData.special_instructions,
          total_amount: requestData.total_amount,
          pricing_amount: requestData.pricing_amount,
          pricing_tier: requestData.pricing_tier
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Request Submitted",
        description: "Your legal service request has been submitted successfully"
      });

      return data;
    } catch (error) {
      console.error('Error submitting legal request:', error);
      throw error;
    }
  };

  // Set up real-time subscription for notifications
  useEffect(() => {
    if (!user) return;

    const subscription = supabase
      .channel('legal_notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'legal_service_notifications',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          const newNotification = payload.new as LegalNotification;
          setNotifications(prev => [newNotification, ...prev]);
          
          // Show toast notification
          toast({
            title: newNotification.title,
            description: newNotification.message
          });
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchLegalHistory();
      fetchNotifications();
    }
  }, [user]);

  return {
    requests,
    notifications,
    loading,
    fetchLegalHistory,
    fetchNotifications,
    markNotificationAsRead,
    downloadFile,
    submitLegalRequest,
    unreadNotifications: notifications.filter(n => !n.is_read).length
  };
};