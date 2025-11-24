import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useWallet } from './useWallet';
import { toast } from '@/hooks/use-toast';

export interface InsuranceProvider {
  id: string;
  name: string;
  logo_url?: string;
  description?: string;
  rating: number;
  total_policies: number;
  is_verified: boolean;
  contact_email?: string;
  license_number?: string;
}

export interface InsurancePlan {
  id: string;
  provider_id: string;
  name: string;
  category: 'homeowners' | 'renters' | 'disaster' | 'security';
  description?: string;
  coverage_details: any;
  exclusions: string[];
  base_premium: number;
  premium_type: 'monthly' | 'annual';
  max_coverage_amount?: number;
  deductible_amount?: number;
  is_popular?: boolean;
  is_micro_insurance?: boolean;
  provider: InsuranceProvider;
}

export interface UserPolicy {
  id: string;
  user_id: string;
  provider_id: string;
  plan_id: string;
  policy_number: string;
  property_address: string;
  property_type: string;
  property_value?: number;
  premium_amount: number;
  coverage_amount: number;
  deductible_amount: number;
  policy_start_date: string;
  policy_end_date: string;
  status: 'active' | 'expired' | 'cancelled' | 'suspended';
  payment_frequency: 'monthly' | 'annual';
  auto_renewal: boolean;
  policy_document_url?: string;
  provider: InsuranceProvider;
  plan: InsurancePlan;
}

export interface InsurancePayment {
  id: string;
  user_id: string;
  policy_id: string;
  payment_reference: string;
  amount: number;
  payment_method: 'wallet' | 'card' | 'bank_transfer' | 'mobile_money';
  payment_status: 'pending' | 'completed' | 'failed' | 'refunded';
  payment_period_start?: string;
  payment_period_end?: string;
  created_at: string;
}

export const useInsurance = () => {
  const [providers, setProviders] = useState<InsuranceProvider[]>([]);
  const [plans, setPlans] = useState<InsurancePlan[]>([]);
  const [userPolicies, setUserPolicies] = useState<UserPolicy[]>([]);
  const [payments, setPayments] = useState<InsurancePayment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { wallet } = useWallet();

  // Fetch insurance providers
  const fetchProviders = async () => {
    try {
      const { data, error } = await supabase
        .from('insurance_providers')
        .select('*')
        .eq('is_active', true)
        .order('rating', { ascending: false });
      
      if (error) throw error;
      setProviders((data || []) as InsuranceProvider[]);
    } catch (err) {
      console.error('Error fetching providers:', err);
      setError('Failed to fetch insurance providers');
    }
  };

  // Fetch insurance plans
  const fetchPlans = async (category?: string) => {
    try {
      let query = supabase
        .from('insurance_plans')
        .select(`
          *,
          provider:insurance_providers(*)
        `)
        .eq('is_active', true);
      
      if (category) {
        query = query.eq('category', category);
      }
      
      const { data, error } = await query.order('base_premium', { ascending: true });
      
      if (error) throw error;
      setPlans((data || []) as InsurancePlan[]);
    } catch (err) {
      console.error('Error fetching plans:', err);
      setError('Failed to fetch insurance plans');
    }
  };

  // Fetch user policies
  const fetchUserPolicies = async () => {
    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user?.id) return;

      const { data, error } = await supabase
        .from('user_insurance_policies')
        .select(`
          *,
          provider:insurance_providers(*),
          plan:insurance_plans(
            *,
            provider:insurance_providers(*)
          )
        `)
        .eq('user_id', user.user.id)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setUserPolicies((data || []) as UserPolicy[]);
    } catch (err) {
      console.error('Error fetching user policies:', err);
      setError('Failed to fetch your policies');
    }
  };

  // Fetch payment history
  const fetchPayments = async () => {
    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user?.id) return;

      const { data, error } = await supabase
        .from('insurance_payments')
        .select('*')
        .eq('user_id', user.user.id)
        .order('created_at', { ascending: false })
        .limit(50);
      
      if (error) throw error;
      setPayments((data || []) as InsurancePayment[]);
    } catch (err) {
      console.error('Error fetching payments:', err);
      setError('Failed to fetch payment history');
    }
  };

  // Calculate premium based on property details
  const calculatePremium = async (
    planId: string,
    propertyValue: number,
    propertyType: string,
    propertySize: number
  ) => {
    try {
      setLoading(true);
      
      // Get base plan details
      const { data: plan } = await supabase
        .from('insurance_plans')
        .select('*')
        .eq('id', planId)
        .single();

      if (!plan) throw new Error('Plan not found');

      // Simulate premium calculation based on property details
      let premiumMultiplier = 1;
      
      // Adjust for property type
      switch (propertyType) {
        case 'house':
          premiumMultiplier *= 1.2;
          break;
        case 'apartment':
          premiumMultiplier *= 1.0;
          break;
        case 'condo':
          premiumMultiplier *= 1.1;
          break;
        case 'commercial':
          premiumMultiplier *= 1.5;
          break;
      }

      // Adjust for property value (higher value = higher premium)
      if (propertyValue > 1000000) premiumMultiplier *= 1.3;
      else if (propertyValue > 500000) premiumMultiplier *= 1.15;

      // Adjust for property size
      if (propertySize > 3000) premiumMultiplier *= 1.2;
      else if (propertySize > 2000) premiumMultiplier *= 1.1;

      const calculatedPremium = Math.round(plan.base_premium * premiumMultiplier);
      const coverageAmount = Math.min(propertyValue * 0.8, plan.max_coverage_amount || propertyValue);

      return {
        premiumAmount: calculatedPremium,
        coverageAmount,
        deductibleAmount: plan.deductible_amount || 0
      };
    } catch (err) {
      console.error('Error calculating premium:', err);
      throw new Error('Failed to calculate premium');
    } finally {
      setLoading(false);
    }
  };

  // Purchase insurance policy
  const purchasePolicy = async (
    planId: string,
    propertyDetails: {
      address: string;
      type: string;
      value: number;
      size: number;
    },
    paymentMethod: 'wallet' | 'card' | 'bank_transfer' | 'mobile_money',
    paymentFrequency: 'monthly' | 'annual' = 'monthly'
  ) => {
    try {
      setLoading(true);
      const { data: user } = await supabase.auth.getUser();
      if (!user.user?.id) throw new Error('User not authenticated');

      // Calculate premium
      const premiumData = await calculatePremium(
        planId,
        propertyDetails.value,
        propertyDetails.type,
        propertyDetails.size
      );

      // Get plan and provider details
      const { data: plan } = await supabase
        .from('insurance_plans')
        .select(`
          *,
          provider:insurance_providers(*)
        `)
        .eq('id', planId)
        .single();

      if (!plan) throw new Error('Plan not found');

      const totalAmount = paymentFrequency === 'annual' 
        ? premiumData.premiumAmount * 12 * 0.9 // 10% discount for annual
        : premiumData.premiumAmount;

      // Check wallet balance if paying with wallet
      if (paymentMethod === 'wallet') {
        if (!wallet || wallet.balance < totalAmount) {
          throw new Error('Insufficient wallet balance');
        }
      }

      // Create policy
      const policyEndDate = new Date();
      policyEndDate.setFullYear(policyEndDate.getFullYear() + 1);

      const { data: policy, error: policyError } = await supabase
        .from('user_insurance_policies')
        .insert([{
          user_id: user.user.id,
          provider_id: plan.provider_id,
          plan_id: planId,
          property_address: propertyDetails.address,
          property_type: propertyDetails.type,
          property_value: propertyDetails.value,
          property_size_sqft: propertyDetails.size,
          premium_amount: premiumData.premiumAmount,
          coverage_amount: premiumData.coverageAmount,
          deductible_amount: premiumData.deductibleAmount,
          policy_start_date: new Date().toISOString().split('T')[0],
          policy_end_date: policyEndDate.toISOString().split('T')[0],
          payment_frequency: paymentFrequency
        }])
        .select()
        .single();

      if (policyError) throw policyError;

      // Create payment record
      const { data: payment, error: paymentError } = await supabase
        .from('insurance_payments')
        .insert([{
          user_id: user.user.id,
          policy_id: policy.id,
          amount: totalAmount,
          payment_method: paymentMethod,
          payment_status: 'completed',
          payment_period_start: new Date().toISOString().split('T')[0],
          payment_period_end: paymentFrequency === 'annual' 
            ? policyEndDate.toISOString().split('T')[0]
            : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        }])
        .select()
        .single();

      if (paymentError) throw paymentError;

      toast({
        title: "Policy Purchased Successfully",
        description: `Your insurance policy ${policy.policy_number} is now active`,
      });

      await fetchUserPolicies();
      await fetchPayments();
      
      return { policy, payment };
    } catch (err) {
      console.error('Error purchasing policy:', err);
      setError('Failed to purchase policy');
      toast({
        title: "Purchase Failed",
        description: err instanceof Error ? err.message : 'Policy purchase failed',
        variant: "destructive",
      });
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Cancel policy
  const cancelPolicy = async (policyId: string) => {
    try {
      setLoading(true);
      const { error } = await supabase
        .from('user_insurance_policies')
        .update({ status: 'cancelled' })
        .eq('id', policyId);

      if (error) throw error;

      toast({
        title: "Policy Cancelled",
        description: "Your insurance policy has been cancelled",
      });

      await fetchUserPolicies();
    } catch (err) {
      console.error('Error cancelling policy:', err);
      setError('Failed to cancel policy');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProviders();
    fetchPlans();
    fetchUserPolicies();
    fetchPayments();
  }, []);

  return {
    providers,
    plans,
    userPolicies,
    payments,
    loading,
    error,
    fetchPlans,
    calculatePremium,
    purchasePolicy,
    cancelPolicy,
    refreshData: () => {
      fetchProviders();
      fetchPlans();
      fetchUserPolicies();
      fetchPayments();
    }
  };
};