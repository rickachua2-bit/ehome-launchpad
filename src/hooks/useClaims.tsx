import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { Json } from '@/integrations/supabase/types';

export interface InsuranceClaim {
  id: string;
  user_id: string;
  policy_id: string;
  claim_number: string;
  incident_type: string;
  incident_date: string;
  description: string;
  claim_amount: number;
  approved_amount?: number;
  status: 'pending' | 'under_review' | 'approved' | 'rejected' | 'paid';
  adjuster_notes?: string;
  document_urls?: string[];
  fraud_score?: number;
  requires_manual_review?: boolean;
  status_history?: Json;
  created_at: string;
  updated_at: string;
  policy?: {
    policy_number: string;
    insurance_plans?: {
      name: string;
    };
  };
}

export const useClaims = () => {
  const [claims, setClaims] = useState<InsuranceClaim[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch user claims
  const fetchClaims = async () => {
    try {
      setLoading(true);
      const { data: user } = await supabase.auth.getUser();
      if (!user.user?.id) return;

      const { data, error } = await supabase
        .from('insurance_claims')
        .select(`
          *,
          policy:user_insurance_policies(policy_number, insurance_plans(name))
        `)
        .eq('user_id', user.user.id)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setClaims((data || []) as InsuranceClaim[]);
    } catch (err) {
      console.error('Error fetching claims:', err);
      setError('Failed to fetch claims');
    } finally {
      setLoading(false);
    }
  };

  // Submit new claim
  const submitClaim = async (
    policyId: string,
    claimData: {
      incidentType: string;
      incidentDate: string;
      description: string;
      amount: number;
      evidenceFiles?: File[];
    }
  ) => {
    try {
      setLoading(true);
      const { data: user } = await supabase.auth.getUser();
      if (!user.user?.id) throw new Error('User not authenticated');

      // Generate claim number
      const claimNumber = `CLM-${Date.now()}`;

      // Upload evidence files
      const uploadedUrls: string[] = [];
      if (claimData.evidenceFiles) {
        for (const file of claimData.evidenceFiles) {
          const fileName = `${user.user.id}/${Date.now()}_${file.name}`;
          const { data: uploadData, error: uploadError } = await supabase.storage
            .from('insurance-documents')
            .upload(fileName, file);

          if (uploadError) throw uploadError;
          
          const { data: { publicUrl } } = supabase.storage
            .from('insurance-documents')
            .getPublicUrl(fileName);
          
          uploadedUrls.push(publicUrl);
        }
      }

      const { data: claim, error: claimError } = await supabase
        .from('insurance_claims')
        .insert({
          user_id: user.user.id,
          policy_id: policyId,
          claim_number: claimNumber,
          incident_date: claimData.incidentDate,
          incident_type: claimData.incidentType,
          description: claimData.description,
          claim_amount: claimData.amount,
          document_urls: uploadedUrls,
          status: 'pending',
        })
        .select()
        .single();

      if (claimError) throw claimError;

      toast({
        title: 'Claim Submitted',
        description: `Your claim #${claimNumber} has been submitted successfully.`,
      });

      await fetchClaims();
      return claim;
    } catch (err) {
      console.error('Error submitting claim:', err);
      toast({
        title: 'Error',
        description: 'Failed to submit claim. Please try again.',
        variant: 'destructive',
      });
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Upload additional documents to existing claim
  const uploadClaimDocuments = async (claimId: string, files: File[]) => {
    try {
      setLoading(true);
      const { data: user } = await supabase.auth.getUser();
      if (!user.user?.id) throw new Error('User not authenticated');

      // Get existing claim
      const { data: claim, error: fetchError } = await supabase
        .from('insurance_claims')
        .select('document_urls')
        .eq('id', claimId)
        .single();

      if (fetchError) throw fetchError;

      // Upload new files
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const fileName = `${user.user.id}/${Date.now()}_${file.name}`;
        const { error: uploadError } = await supabase.storage
          .from('insurance-documents')
          .upload(fileName, file);

        if (uploadError) throw uploadError;
        
        const { data: { publicUrl } } = supabase.storage
          .from('insurance-documents')
          .getPublicUrl(fileName);
        
        uploadedUrls.push(publicUrl);
      }

      const existingUrls = claim.document_urls || [];
      const { error: updateError } = await supabase
        .from('insurance_claims')
        .update({
          document_urls: [...existingUrls, ...uploadedUrls],
        })
        .eq('id', claimId);

      if (updateError) throw updateError;

      toast({
        title: 'Documents Uploaded',
        description: 'Additional documents have been added to your claim.',
      });

      await fetchClaims();
    } catch (err) {
      console.error('Error uploading documents:', err);
      toast({
        title: 'Error',
        description: 'Failed to upload documents. Please try again.',
        variant: 'destructive',
      });
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Get claim statistics
  const getClaimStats = () => {
    const totalClaims = claims.length;
    const pendingClaims = claims.filter(c => c.status === 'pending').length;
    const underReviewClaims = claims.filter(c => c.status === 'under_review').length;
    const approvedClaims = claims.filter(c => c.status === 'approved').length;
    const paidClaims = claims.filter(c => c.status === 'paid').length;
    const rejectedClaims = claims.filter(c => c.status === 'rejected').length;

    const totalClaimAmount = claims.reduce((sum, c) => sum + (c.claim_amount || 0), 0);
    const totalApprovedAmount = claims
      .filter(c => c.status === 'approved' || c.status === 'paid')
      .reduce((sum, c) => sum + (c.approved_amount || c.claim_amount || 0), 0);

    return {
      totalClaims,
      pendingClaims,
      underReviewClaims,
      approvedClaims,
      paidClaims,
      rejectedClaims,
      totalClaimAmount,
      totalApprovedAmount,
    };
  };

  // Get status badge styling
  const getStatusColor = (status: string) => {
    const colors: Record<string, { bg: string; text: string }> = {
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800' },
      under_review: { bg: 'bg-blue-100', text: 'text-blue-800' },
      approved: { bg: 'bg-green-100', text: 'text-green-800' },
      paid: { bg: 'bg-emerald-100', text: 'text-emerald-800' },
      rejected: { bg: 'bg-red-100', text: 'text-red-800' },
    };
    return colors[status] || { bg: 'bg-gray-100', text: 'text-gray-800' };
  };

  useEffect(() => {
    fetchClaims();
  }, []);

  return {
    claims,
    loading,
    error,
    submitClaim,
    uploadClaimDocuments,
    getClaimStats,
    getStatusColor,
    refreshClaims: fetchClaims,
  };
};
