import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface CobrokingRequest {
  id: string;
  title: string;
  description: string;
  location: string;
  property_type: string;
  listing_type: string;
  budget_min?: number;
  budget_max?: number;
  total_commission_amount: number;
  available_commission_percentage: number;
  posting_agent_commission_percentage: number;
  max_participants: number;
  current_participants_count: number;
  request_status: string;
  priority_level: string;
  auto_approval_enabled: boolean;
  expires_at: string;
  created_at: string;
  posting_agent_id: string;
  property_details?: any;
  requirements_description?: string;
  preferred_agent_criteria?: string;
  tags?: string[];
}

interface CobrokingApplication {
  id: string;
  request_id: string;
  applicant_agent_id: string;
  applicant_name: string;
  applicant_email: string;
  proposed_contribution: string;
  requested_commission_percentage: number;
  experience_description?: string;
  application_status: string;
  applied_at: string;
  reviewed_at?: string;
  rejection_reason?: string;
}

interface MarketplaceAnalytics {
  total_requests_posted: number;
  total_applications_sent: number;
  total_deals_joined: number;
  total_marketplace_earnings: number;
  success_rate: number;
  avg_commission_earned: number;
  last_activity_at?: string;
  active_regions?: string[];
  preferred_property_types?: string[];
}

export const useCobrokingMarketplace = () => {
  const [requests, setRequests] = useState<CobrokingRequest[]>([]);
  const [applications, setApplications] = useState<CobrokingApplication[]>([]);
  const [analytics, setAnalytics] = useState<MarketplaceAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchRequests = async () => {
    try {
      const { data, error } = await supabase
        .from('co_broking_requests')
        .select('*')
        .eq('request_status', 'open')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRequests(data || []);
    } catch (error) {
      console.error('Error fetching requests:', error);
      toast({
        title: "Error",
        description: "Failed to load co-broking requests",
        variant: "destructive"
      });
    }
  };

  const fetchAnalytics = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('co_broking_marketplace_analytics')
        .select('*')
        .eq('agent_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      setAnalytics(data || {
        total_requests_posted: 0,
        total_applications_sent: 0,
        total_deals_joined: 0,
        total_marketplace_earnings: 0,
        success_rate: 0,
        avg_commission_earned: 0
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  const createRequest = async (requestData: Partial<CobrokingRequest>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('co_broking_requests')
        .insert({
          title: requestData.title || '',
          description: requestData.description || '',
          location: requestData.location || '',
          property_type: requestData.property_type || '',
          listing_type: requestData.listing_type || '',
          budget_min: requestData.budget_min,
          budget_max: requestData.budget_max,
          total_commission_amount: requestData.total_commission_amount || 0,
          available_commission_percentage: requestData.available_commission_percentage || 0,
          posting_agent_commission_percentage: requestData.posting_agent_commission_percentage || 0,
          max_participants: requestData.max_participants || 3,
          requirements_description: requestData.requirements_description,
          preferred_agent_criteria: requestData.preferred_agent_criteria,
          tags: requestData.tags,
          posting_agent_id: user.id,
          request_status: 'open',
          current_participants_count: 0,
          priority_level: requestData.priority_level || 'medium',
          auto_approval_enabled: requestData.auto_approval_enabled || false
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Success",
        description: "Co-broking request posted successfully!"
      });

      fetchRequests();
      fetchAnalytics();
      return data;
    } catch (error) {
      console.error('Error creating request:', error);
      toast({
        title: "Error",
        description: "Failed to post co-broking request",
        variant: "destructive"
      });
      throw error;
    }
  };

  const applyToRequest = async (requestId: string, applicationData: Partial<CobrokingApplication>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('co_broking_applications')
        .insert({
          request_id: requestId,
          applicant_agent_id: user.id,
          applicant_name: applicationData.applicant_name || '',
          applicant_email: applicationData.applicant_email || '',
          proposed_contribution: applicationData.proposed_contribution || '',
          requested_commission_percentage: applicationData.requested_commission_percentage || 0,
          experience_description: applicationData.experience_description,
          application_status: 'pending'
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Application Sent",
        description: "Your application has been sent to the posting agent"
      });

      fetchAnalytics();
      return data;
    } catch (error) {
      console.error('Error applying to request:', error);
      toast({
        title: "Error",
        description: "Failed to send application",
        variant: "destructive"
      });
      throw error;
    }
  };

  const approveApplication = async (applicationId: string) => {
    try {
      const { data, error } = await supabase
        .from('co_broking_applications')
        .update({ 
          application_status: 'approved',
          reviewed_at: new Date().toISOString()
        })
        .eq('id', applicationId)
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Application Approved",
        description: "The application has been approved"
      });

      return data;
    } catch (error) {
      console.error('Error approving application:', error);
      toast({
        title: "Error",
        description: "Failed to approve application",
        variant: "destructive"
      });
      throw error;
    }
  };

  const declineApplication = async (applicationId: string, reason?: string) => {
    try {
      const { data, error } = await supabase
        .from('co_broking_applications')
        .update({ 
          application_status: 'rejected',
          reviewed_at: new Date().toISOString(),
          rejection_reason: reason
        })
        .eq('id', applicationId)
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Application Declined",
        description: "The application has been declined"
      });

      return data;
    } catch (error) {
      console.error('Error declining application:', error);
      toast({
        title: "Error",
        description: "Failed to decline application",
        variant: "destructive"
      });
      throw error;
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchRequests(), fetchAnalytics()]);
      setLoading(false);
    };

    loadData();
  }, []);

  return {
    requests,
    applications,
    analytics,
    loading,
    createRequest,
    applyToRequest,
    approveApplication,
    declineApplication,
    refetch: () => Promise.all([fetchRequests(), fetchAnalytics()])
  };
};