import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from './useCustomAuth';
import { toast } from '@/hooks/use-toast';

export interface PropertyStatusReport {
  id: string;
  property_id: string;
  reported_by: string;
  report_type: 'unavailable' | 'wrong_price' | 'wrong_details' | 'rented' | 'sold';
  report_reason?: string;
  evidence_urls?: string[];
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
  reviewed_by?: string;
  reviewed_at?: string;
  admin_notes?: string;
  created_at: string;
  updated_at: string;
}

export interface PropertyStatusLog {
  id: string;
  property_id: string;
  previous_status: string;
  new_status: string;
  updated_by?: string;
  update_source: 'agent_manual' | 'escrow_auto' | 'admin_override' | 'system_auto' | 'user_report';
  reason?: string;
  metadata?: any;
  created_at: string;
}

export const usePropertyStatus = () => {
  const { user } = useCustomAuth();
  const [reports, setReports] = useState<PropertyStatusReport[]>([]);
  const [statusLogs, setStatusLogs] = useState<PropertyStatusLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch property status reports (for users to see their reports)
  const fetchUserReports = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('property_status_reports')
        .select('*')
        .eq('reported_by', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setReports((data || []) as PropertyStatusReport[]);
    } catch (err) {
      console.error('Error fetching user reports:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch reports');
    } finally {
      setLoading(false);
    }
  };

  // Fetch all reports (for admin)
  const fetchAllReports = async (status?: string) => {
    setLoading(true);
    try {
      let query = supabase
        .from('property_status_reports')
        .select(`
          *,
          properties:properties(title, location),
          reported_by_profile:profiles!property_status_reports_reported_by_fkey(full_name),
          reviewed_by_profile:profiles!property_status_reports_reviewed_by_fkey(full_name)
        `)
        .order('created_at', { ascending: false });

      if (status) {
        query = query.eq('status', status);
      }

      const { data, error } = await query;

      if (error) throw error;
      setReports((data || []) as PropertyStatusReport[]);
    } catch (err) {
      console.error('Error fetching all reports:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch reports');
    } finally {
      setLoading(false);
    }
  };

  // Create property status report
  const createReport = async (
    propertyId: string,
    reportType: PropertyStatusReport['report_type'],
    reason?: string,
    evidenceUrls?: string[]
  ) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const { data, error } = await supabase
        .from('property_status_reports')
        .insert({
          property_id: propertyId,
          reported_by: user.id,
          report_type: reportType,
          report_reason: reason,
          evidence_urls: evidenceUrls || []
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Report Submitted",
        description: "Thank you for reporting this property. We'll review it shortly."
      });

      return data;
    } catch (err) {
      console.error('Error creating report:', err);
      toast({
        title: "Report Failed",
        description: err instanceof Error ? err.message : 'Failed to submit report',
        variant: "destructive"
      });
      throw err;
    }
  };

  // Update property status (for agents and admins)
  const updatePropertyStatus = async (
    propertyId: string,
    newStatus: 'available' | 'rented' | 'sold' | 'pending_verification' | 'flagged',
    reason?: string
  ) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const { data, error } = await supabase.rpc('update_property_status_with_log', {
        target_property_id: propertyId,
        new_status: newStatus,
        updated_by_user: user.id,
        update_source: 'agent_manual',
        reason: reason
      });

      if (error) throw error;

      toast({
        title: "Status Updated",
        description: `Property status updated to ${newStatus.replace('_', ' ')}`
      });

      return data;
    } catch (err) {
      console.error('Error updating property status:', err);
      toast({
        title: "Update Failed",
        description: err instanceof Error ? err.message : 'Failed to update property status',
        variant: "destructive"
      });
      throw err;
    }
  };

  // Review property report (for admins)
  const reviewReport = async (
    reportId: string,
    decision: 'resolved' | 'dismissed',
    adminNotes?: string,
    newPropertyStatus?: string
  ) => {
    if (!user) throw new Error('User not authenticated');

    try {
      // Update the report
      const { error: reportError } = await supabase
        .from('property_status_reports')
        .update({
          status: 'reviewed',
          reviewed_by: user.id,
          reviewed_at: new Date().toISOString(),
          admin_notes: adminNotes
        })
        .eq('id', reportId);

      if (reportError) throw reportError;

      // If resolved and new status provided, update property status
      if (decision === 'resolved' && newPropertyStatus) {
        const report = reports.find(r => r.id === reportId);
        if (report) {
          const { error: statusError } = await supabase.rpc('update_property_status_with_log', {
            target_property_id: report.property_id,
            new_status: newPropertyStatus,
            updated_by_user: user.id,
            update_source: 'admin_override',
            reason: `Admin resolved user report: ${adminNotes || 'No notes provided'}`
          });

          if (statusError) throw statusError;
        }
      }

      toast({
        title: "Report Reviewed",
        description: `Report has been ${decision}`
      });

      // Refresh reports
      await fetchAllReports();
    } catch (err) {
      console.error('Error reviewing report:', err);
      toast({
        title: "Review Failed",
        description: err instanceof Error ? err.message : 'Failed to review report',
        variant: "destructive"
      });
      throw err;
    }
  };

  // Get property status logs
  const fetchPropertyStatusLogs = async (propertyId: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('property_status_logs')
        .select(`
          *,
          updated_by_profile:profiles!property_status_logs_updated_by_fkey(full_name)
        `)
        .eq('property_id', propertyId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setStatusLogs((data || []) as PropertyStatusLog[]);
    } catch (err) {
      console.error('Error fetching status logs:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch status logs');
    } finally {
      setLoading(false);
    }
  };

  // Get property report count (for checking if property is flagged)
  const getPropertyReportCount = async (propertyId: string) => {
    try {
      const { count, error } = await supabase
        .from('property_status_reports')
        .select('*', { count: 'exact', head: true })
        .eq('property_id', propertyId)
        .eq('status', 'pending');

      if (error) throw error;
      return count || 0;
    } catch (err) {
      console.error('Error getting report count:', err);
      return 0;
    }
  };

  useEffect(() => {
    if (user) {
      fetchUserReports();
    }
  }, [user]);

  return {
    reports,
    statusLogs,
    loading,
    error,
    createReport,
    updatePropertyStatus,
    reviewReport,
    fetchUserReports,
    fetchAllReports,
    fetchPropertyStatusLogs,
    getPropertyReportCount,
    clearError: () => setError(null)
  };
};