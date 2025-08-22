import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface UserVerification {
  id: string;
  user_id: string;
  verification_type: 'identity' | 'income' | 'employment' | 'bank_account' | 'property_ownership';
  status: 'pending' | 'verified' | 'rejected' | 'expired';
  document_urls: string[];
  verified_by?: string;
  verification_data: Record<string, any>;
  verified_at?: string;
  expires_at?: string;
  created_at: string;
  updated_at: string;
}

interface SubmitVerificationParams {
  verification_type: UserVerification['verification_type'];
  document_urls: string[];
  verification_data: Record<string, any>;
}

export function useVerifications() {
  const [verifications, setVerifications] = useState<UserVerification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadVerifications();
  }, []);

  const loadVerifications = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('user_verifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setVerifications((data as UserVerification[]) || []);
    } catch (err) {
      console.error('Error loading verifications:', err);
      setError(err instanceof Error ? err.message : 'Failed to load verifications');
    } finally {
      setLoading(false);
    }
  };

  const submitVerification = async (params: SubmitVerificationParams) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user logged in');

      const { data, error } = await supabase
        .from('user_verifications')
        .upsert({
          user_id: user.id,
          verification_type: params.verification_type,
          document_urls: params.document_urls,
          verification_data: params.verification_data,
          status: 'pending'
        })
        .select()
        .single();

      if (error) throw error;

      await loadVerifications();

      return { success: true, data };
    } catch (err) {
      console.error('Error submitting verification:', err);
      setError(err instanceof Error ? err.message : 'Failed to submit verification');
      return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
    }
  };

  const getVerificationByType = (type: UserVerification['verification_type']) => {
    return verifications.find(v => v.verification_type === type);
  };

  const getVerificationsByStatus = (status: UserVerification['status']) => {
    return verifications.filter(v => v.status === status);
  };

  const isVerified = (type: UserVerification['verification_type']) => {
    const verification = getVerificationByType(type);
    return verification?.status === 'verified' && 
           (!verification.expires_at || new Date(verification.expires_at) > new Date());
  };

  const getVerificationLevel = () => {
    const verifiedTypes = verifications.filter(v => v.status === 'verified').map(v => v.verification_type);
    
    if (verifiedTypes.includes('identity') && verifiedTypes.includes('income')) {
      return 'premium';
    } else if (verifiedTypes.includes('identity')) {
      return 'basic';
    } else {
      return 'unverified';
    }
  };

  const getVerificationBadges = () => {
    const badges: string[] = [];
    
    if (isVerified('identity')) badges.push('Identity Verified');
    if (isVerified('income')) badges.push('Income Verified');
    if (isVerified('employment')) badges.push('Employment Verified');
    if (isVerified('bank_account')) badges.push('Bank Verified');
    if (isVerified('property_ownership')) badges.push('Property Owner');
    
    return badges;
  };

  const canUseEscrow = () => {
    // Require at least identity verification for escrow transactions
    return isVerified('identity');
  };

  const getVerificationProgress = () => {
    const totalTypes = 5; // Total verification types available
    const completedVerifications = verifications.filter(v => v.status === 'verified').length;
    return Math.round((completedVerifications / totalTypes) * 100);
  };

  return {
    verifications,
    loading,
    error,
    submitVerification,
    getVerificationByType,
    getVerificationsByStatus,
    isVerified,
    getVerificationLevel,
    getVerificationBadges,
    canUseEscrow,
    getVerificationProgress,
    clearError: () => setError(null),
    refreshVerifications: loadVerifications
  };
}