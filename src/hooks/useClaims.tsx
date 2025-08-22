import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export interface InsuranceClaim {
  id: string;
  user_id: string;
  policy_id: string;
  claim_number: string;
  incident_type: string;
  incident_date: string;
  incident_description: string;
  claim_amount?: number;
  status: 'pending' | 'under_review' | 'approved' | 'rejected' | 'settled';
  adjuster_notes?: string;
  settlement_amount?: number;
  evidence_urls: string[];
  documents_urls: string[];
  submitted_at: string;
  reviewed_at?: string;
  settled_at?: string;
  policy: {
    policy_number: string;
    provider: {
      name: string;
      logo_url?: string;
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
          policy:user_insurance_policies(
            policy_number,
            provider:insurance_providers(name, logo_url)
          )
        `)
        .eq('user_id', user.user.id)
        .order('submitted_at', { ascending: false });
      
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
      claimAmount?: number;
      evidenceFiles?: File[];
      documentFiles?: File[];
    }
  ) => {
    try {
      setLoading(true);
      const { data: user } = await supabase.auth.getUser();
      if (!user.user?.id) throw new Error('User not authenticated');

      // In a real implementation, you would upload files to storage first
      // For now, we'll simulate with placeholder URLs
      const evidenceUrls: string[] = [];
      const documentUrls: string[] = [];

      if (claimData.evidenceFiles) {
        // Simulate file upload
        for (let i = 0; i < claimData.evidenceFiles.length; i++) {
          evidenceUrls.push(`/uploads/evidence/${Date.now()}-${i}.jpg`);
        }
      }

      if (claimData.documentFiles) {
        // Simulate file upload
        for (let i = 0; i < claimData.documentFiles.length; i++) {
          documentUrls.push(`/uploads/documents/${Date.now()}-${i}.pdf`);
        }
      }

      const { data, error } = await supabase
        .from('insurance_claims')
        .insert([{
          user_id: user.user.id,
          policy_id: policyId,
          incident_type: claimData.incidentType,
          incident_date: claimData.incidentDate,
          incident_description: claimData.description,
          claim_amount: claimData.claimAmount,
          evidence_urls: evidenceUrls,
          documents_urls: documentUrls
        }])
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Claim Submitted Successfully",
        description: `Your claim ${data.claim_number} has been submitted and is under review`,
      });

      await fetchClaims();
      return data;
    } catch (err) {
      console.error('Error submitting claim:', err);
      setError('Failed to submit claim');
      toast({
        title: "Claim Submission Failed",
        description: err instanceof Error ? err.message : 'Failed to submit claim',
        variant: "destructive",
      });
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Upload additional documents for existing claim
  const uploadClaimDocuments = async (claimId: string, files: File[]) => {
    try {
      setLoading(true);
      
      // In a real implementation, upload files to Supabase storage
      const newDocumentUrls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        newDocumentUrls.push(`/uploads/claim-docs/${Date.now()}-${i}.pdf`);
      }

      // Get existing documents
      const { data: claim } = await supabase
        .from('insurance_claims')
        .select('documents_urls')
        .eq('id', claimId)
        .single();

      if (!claim) throw new Error('Claim not found');

      const updatedDocuments = [...(claim.documents_urls || []), ...newDocumentUrls];

      const { error } = await supabase
        .from('insurance_claims')
        .update({ documents_urls: updatedDocuments })
        .eq('id', claimId);

      if (error) throw error;

      toast({
        title: "Documents Uploaded",
        description: "Additional documents have been added to your claim",
      });

      await fetchClaims();
    } catch (err) {
      console.error('Error uploading documents:', err);
      setError('Failed to upload documents');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Get claim statistics
  const getClaimStats = () => {
    const stats = {
      total: claims.length,
      pending: claims.filter(c => c.status === 'pending').length,
      underReview: claims.filter(c => c.status === 'under_review').length,
      approved: claims.filter(c => c.status === 'approved').length,
      rejected: claims.filter(c => c.status === 'rejected').length,
      settled: claims.filter(c => c.status === 'settled').length,
      totalClaimAmount: claims.reduce((sum, claim) => sum + (claim.claim_amount || 0), 0),
      totalSettlementAmount: claims.reduce((sum, claim) => sum + (claim.settlement_amount || 0), 0)
    };

    return stats;
  };

  // Get status badge color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'under_review':
        return 'bg-blue-100 text-blue-800';
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'settled':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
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
    refreshClaims: fetchClaims
  };
};