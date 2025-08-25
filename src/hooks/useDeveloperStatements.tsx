import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from './useCustomAuth';
import { toast } from 'sonner';

export interface DeveloperStatement {
  id: string;
  developer_id: string;
  statement_month: number;
  statement_year: number;
  total_earnings: number;
  total_escrow_released: number;
  net_earnings: number;
  platform_commission_paid: number;
  active_rent_to_own_contracts: number;
  active_pay_to_own_contracts: number;
  total_property_value_managed: number;
  contracts_over_50_percent: number;
  users_with_missed_payments: number;
  users_with_late_payments: number;
  open_disputes: number;
  properties_rented_this_month: number;
  properties_sold_this_month: number;
  properties_flagged_unavailable: number;
  trust_badge_level: string;
  trust_score: number;
  badge_maintained: boolean;
  generation_status: string;
  email_sent: boolean;
  email_sent_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface StatementPaymentItem {
  id: string;
  statement_id: string;
  property_title: string;
  buyer_name: string;
  buyer_user_id: string;
  contract_id: string;
  contract_type: string;
  amount_paid: number;
  commission_deducted: number;
  net_credited: number;
  payment_status: 'on_time' | 'late' | 'refunded';
  days_late: number;
  payment_date: string;
}

export interface StatementDefaultsDispute {
  id: string;
  statement_id: string;
  issue_type: 'missed_payment' | 'late_payment' | 'dispute';
  property_title: string;
  user_name: string;
  user_id: string;
  amount_overdue?: number;
  days_overdue?: number;
  dispute_description?: string;
  action_required?: string;
}

export interface StatementPropertyChange {
  id: string;
  statement_id: string;
  property_id: string;
  property_title: string;
  change_type: 'rented' | 'sold' | 'flagged_unavailable';
  change_date: string;
  previous_status?: string;
  new_status?: string;
  trust_impact?: string;
  revenue_impact?: number;
}

export const useDeveloperStatements = () => {
  const { user } = useCustomAuth();
  const [statements, setStatements] = useState<DeveloperStatement[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState<string | null>(null);

  const fetchStatements = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('developer_monthly_statements')
        .select('*')
        .eq('developer_id', user.id)
        .order('statement_year', { ascending: false })
        .order('statement_month', { ascending: false });

      if (error) throw error;
      setStatements(data || []);
    } catch (error) {
      console.error('Error fetching statements:', error);
      toast.error('Failed to load statements');
    } finally {
      setLoading(false);
    }
  };

  const generateStatement = async (month: number, year: number, forceRegenerate = false) => {
    if (!user) return null;

    const key = `${year}-${month}`;
    setGenerating(key);

    try {
      const { data, error } = await supabase.functions.invoke('generate-developer-statement', {
        body: {
          developerId: user.id,
          month,
          year,
          forceRegenerate
        }
      });

      if (error) throw error;

      toast.success('Statement generated successfully');
      await fetchStatements();
      return data;
    } catch (error) {
      console.error('Error generating statement:', error);
      toast.error('Failed to generate statement');
      return null;
    } finally {
      setGenerating(null);
    }
  };

  const sendStatementEmail = async (statementId: string) => {
    if (!user) return false;

    try {
      const { data, error } = await supabase.functions.invoke('send-developer-statement', {
        body: {
          statementId,
          developerId: user.id
        }
      });

      if (error) throw error;

      toast.success('Statement sent to your email');
      await fetchStatements();
      return true;
    } catch (error) {
      console.error('Error sending statement:', error);
      toast.error('Failed to send statement');
      return false;
    }
  };

  const getStatementDetails = async (statementId: string) => {
    try {
      const { data: statement, error: statementError } = await supabase
        .from('developer_monthly_statements')
        .select('*')
        .eq('id', statementId)
        .single();

      if (statementError) throw statementError;

      const { data: paymentItems } = await supabase
        .from('statement_payment_items')
        .select('*')
        .eq('statement_id', statementId)
        .order('payment_date', { ascending: false });

      const { data: defaultsDisputes } = await supabase
        .from('statement_defaults_disputes')
        .select('*')
        .eq('statement_id', statementId);

      const { data: propertyChanges } = await supabase
        .from('statement_property_changes')
        .select('*')
        .eq('statement_id', statementId)
        .order('change_date', { ascending: false });

      return {
        statement,
        paymentItems: paymentItems || [],
        defaultsDisputes: defaultsDisputes || [],
        propertyChanges: propertyChanges || []
      };
    } catch (error) {
      console.error('Error fetching statement details:', error);
      toast.error('Failed to load statement details');
      return null;
    }
  };

  const generateCSVContent = (statement: DeveloperStatement, details?: {
    paymentItems: StatementPaymentItem[];
    defaultsDisputes: StatementDefaultsDispute[];
    propertyChanges: StatementPropertyChange[];
  }) => {
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    let csv = `eHomes Developer Statement - ${monthNames[statement.statement_month - 1]} ${statement.statement_year}\n\n`;
    
    // Earnings Summary
    csv += `EARNINGS SUMMARY\n`;
    csv += `Total Earnings,₦${statement.total_earnings.toLocaleString()}\n`;
    csv += `Platform Commission,₦${statement.platform_commission_paid.toLocaleString()}\n`;
    csv += `Net Earnings,₦${statement.net_earnings.toLocaleString()}\n\n`;
    
    // Contracts Overview
    csv += `CONTRACTS OVERVIEW\n`;
    csv += `Rent-to-Own Contracts,${statement.active_rent_to_own_contracts}\n`;
    csv += `Pay-to-Own Contracts,${statement.active_pay_to_own_contracts}\n`;
    csv += `Total Property Value,₦${statement.total_property_value_managed.toLocaleString()}\n`;
    csv += `Contracts Over 50% Complete,${statement.contracts_over_50_percent}\n\n`;
    
    // Issues Summary
    csv += `ISSUES SUMMARY\n`;
    csv += `Missed Payments,${statement.users_with_missed_payments}\n`;
    csv += `Late Payments,${statement.users_with_late_payments}\n`;
    csv += `Open Disputes,${statement.open_disputes}\n\n`;
    
    // Trust Badge
    csv += `TRUST BADGE\n`;
    csv += `Badge Level,${statement.trust_badge_level.toUpperCase()}\n`;
    csv += `Trust Score,${statement.trust_score}/100\n\n`;

    // Payment Details (if available)
    if (details?.paymentItems?.length > 0) {
      csv += `PAYMENT DETAILS\n`;
      csv += `Property,Buyer,Amount Paid,Commission,Net Credited,Status,Days Late\n`;
      details.paymentItems.forEach(item => {
        csv += `"${item.property_title}","${item.buyer_name}",₦${item.amount_paid.toLocaleString()},₦${item.commission_deducted.toLocaleString()},₦${item.net_credited.toLocaleString()},${item.payment_status},${item.days_late}\n`;
      });
      csv += '\n';
    }

    csv += `Generated on ${new Date().toLocaleDateString()}\n`;
    csv += `eHomes Developer Portal\n`;

    return csv;
  };

  useEffect(() => {
    if (user) {
      fetchStatements();
    }
  }, [user]);

  return {
    statements,
    loading,
    generating,
    fetchStatements,
    generateStatement,
    sendStatementEmail,
    getStatementDetails,
    generateCSVContent
  };
};