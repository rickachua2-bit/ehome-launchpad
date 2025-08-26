import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface KycTierData {
  id: string;
  provider_id: string;
  current_tier: number;
  tier_1_approved_at: string | null;
  tier_2_approved_at: string | null;
  tier_3_approved_at: string | null;
}

export interface DocumentSubmission {
  id: string;
  provider_id: string;
  document_type: string;
  document_url: string;
  target_tier: number;
  status: string;
  uploaded_at: string;
  reviewed_at: string | null;
  rejection_reason: string | null;
}

export interface TierUpgradeRequest {
  id: string;
  provider_id: string;
  requested_tier: number;
  current_tier: number;
  status: string;
  submitted_documents: any[];
  admin_notes: string | null;
  requested_at: string;
  reviewed_at: string | null;
}

export const TIER_REQUIREMENTS = {
  1: {
    name: 'Basic Access',
    description: 'Entry level logistics provider',
    documents: ['government_id', 'address_proof'],
    limits: {
      max_vehicles: 2,
      delivery_value_limit: 50000,
      features: ['Small orders', 'Escrow wallet', 'Basic profile']
    }
  },
  2: {
    name: 'Verified Partner',
    description: 'Verified logistics provider',
    documents: ['vehicle_papers', 'drivers_license'],
    limits: {
      max_vehicles: 20,
      delivery_value_limit: 500000,
      features: ['Priority listing', 'Verified badge', 'Higher limits', 'All Tier 1 features']
    }
  },
  3: {
    name: 'Corporate Company',
    description: 'Full-service logistics company',
    documents: ['cac_certificate', 'tin_certificate', 'insurance_certificate'],
    limits: {
      max_vehicles: -1, // Unlimited
      delivery_value_limit: -1, // Unlimited
      features: ['Featured partner', 'Enterprise API', 'Large contracts', 'All previous features']
    }
  }
};

export function useLogisticsKycTiers(providerId?: string) {
  const [kycData, setKycData] = useState<KycTierData | null>(null);
  const [documents, setDocuments] = useState<DocumentSubmission[]>([]);
  const [upgradeRequests, setUpgradeRequests] = useState<TierUpgradeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (providerId) {
      loadKycData();
      loadDocuments();
      loadUpgradeRequests();
    }
  }, [providerId]);

  const loadKycData = async () => {
    if (!providerId) return;

    try {
      const { data, error } = await supabase
        .from('logistics_provider_kyc_tiers')
        .select('*')
        .eq('provider_id', providerId)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      setKycData(data);
    } catch (error) {
      console.error('Error loading KYC data:', error);
      toast({
        title: "Error",
        description: "Failed to load KYC tier information",
        variant: "destructive"
      });
    }
  };

  const loadDocuments = async () => {
    if (!providerId) return;

    try {
      const { data, error } = await supabase
        .from('logistics_provider_documents')
        .select('*')
        .eq('provider_id', providerId)
        .order('uploaded_at', { ascending: false });

      if (error) throw error;
      setDocuments(data || []);
    } catch (error) {
      console.error('Error loading documents:', error);
    }
  };

  const loadUpgradeRequests = async () => {
    if (!providerId) return;

    try {
      const { data, error } = await supabase
        .from('logistics_provider_tier_upgrades')
        .select('*')
        .eq('provider_id', providerId)
        .order('requested_at', { ascending: false });

      if (error) throw error;
      setUpgradeRequests((data as any[])?.map(item => ({
        ...item,
        submitted_documents: Array.isArray(item.submitted_documents) ? item.submitted_documents : []
      })) || []);
      setLoading(false);
    } catch (error) {
      console.error('Error loading upgrade requests:', error);
      setLoading(false);
    }
  };

  const uploadDocument = async (
    documentType: string,
    file: File,
    targetTier: number
  ): Promise<boolean> => {
    if (!providerId) return false;

    setUploading(true);
    try {
      // Upload file to Supabase Storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${providerId}/${documentType}_${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('logistics-documents')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('logistics-documents')
        .getPublicUrl(fileName);

      // Save document record
      const { error: dbError } = await supabase
        .from('logistics_provider_documents')
        .insert({
          provider_id: providerId,
          document_type: documentType,
          document_url: publicUrl,
          target_tier: targetTier,
          status: 'pending'
        });

      if (dbError) throw dbError;

      await loadDocuments();
      
      toast({
        title: "Success",
        description: "Document uploaded successfully"
      });

      return true;
    } catch (error) {
      console.error('Error uploading document:', error);
      toast({
        title: "Error",
        description: "Failed to upload document",
        variant: "destructive"
      });
      return false;
    } finally {
      setUploading(false);
    }
  };

  const submitTierUpgradeRequest = async (targetTier: number, documentIds: string[]) => {
    if (!providerId || !kycData) return false;

    try {
      const { error } = await supabase
        .from('logistics_provider_tier_upgrades')
        .insert({
          provider_id: providerId,
          requested_tier: targetTier,
          current_tier: kycData.current_tier,
          submitted_documents: documentIds,
          status: 'pending'
        });

      if (error) throw error;

      await loadUpgradeRequests();
      
      toast({
        title: "Success",
        description: `Tier ${targetTier} upgrade request submitted successfully`
      });

      return true;
    } catch (error) {
      console.error('Error submitting upgrade request:', error);
      toast({
        title: "Error",
        description: "Failed to submit upgrade request",
        variant: "destructive"
      });
      return false;
    }
  };

  const getTierProgress = () => {
    if (!kycData) return { current: 1, canUpgradeTo: 2 };

    const currentTier = kycData.current_tier;
    const maxTier = 3;
    const canUpgradeTo = currentTier < maxTier ? currentTier + 1 : null;

    return {
      current: currentTier,
      canUpgradeTo,
      isMaxTier: currentTier === maxTier
    };
  };

  const getRequiredDocumentsForTier = (tier: number) => {
    const tierReqs = TIER_REQUIREMENTS[tier as keyof typeof TIER_REQUIREMENTS];
    if (!tierReqs) return [];

    // Get all required documents up to this tier
    let allRequiredDocs: string[] = [];
    for (let t = 2; t <= tier; t++) {
      const requirements = TIER_REQUIREMENTS[t as keyof typeof TIER_REQUIREMENTS];
      if (requirements) {
        allRequiredDocs = [...allRequiredDocs, ...requirements.documents];
      }
    }

    return allRequiredDocs;
  };

  const getMissingDocuments = (targetTier: number) => {
    const requiredDocs = getRequiredDocumentsForTier(targetTier);
    const approvedDocs = documents
      .filter(doc => doc.status === 'approved')
      .map(doc => doc.document_type);

    return requiredDocs.filter(doc => !approvedDocs.includes(doc));
  };

  const canUpgradeToTier = (targetTier: number) => {
    if (!kycData) return false;
    
    const missingDocs = getMissingDocuments(targetTier);
    const hasNoMissingDocs = missingDocs.length === 0;
    const isNextTier = targetTier === kycData.current_tier + 1;
    const noPendingRequest = !upgradeRequests.some(
      req => req.requested_tier === targetTier && req.status === 'pending'
    );

    return hasNoMissingDocs && isNextTier && noPendingRequest;
  };

  return {
    kycData,
    documents,
    upgradeRequests,
    loading,
    uploading,
    uploadDocument,
    submitTierUpgradeRequest,
    getTierProgress,
    getRequiredDocumentsForTier,
    getMissingDocuments,
    canUpgradeToTier,
    refresh: () => {
      loadKycData();
      loadDocuments();
      loadUpgradeRequests();
    }
  };
}