import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  RefreshCw, 
  Calendar, 
  CreditCard, 
  AlertTriangle, 
  CheckCircle,
  Clock,
  XCircle,
  Settings
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { toast } from 'sonner';

interface AutoRenewalSettingsProps {
  providerType: string;
  providerId: string;
  subscriptionId?: string;
  featuredListingId?: string;
  type: 'subscription' | 'featured_listing';
}

interface RenewalData {
  id: string;
  auto_renew: boolean;
  next_billing_date: string;
  payment_method_token: string;
  renewal_attempts: number;
  renewal_failure_reason?: string;
  status?: string;
  is_active?: boolean;
  plan_name?: string;
  price?: number;
  listing_type?: string;
  price_paid?: number;
  subscription_plans?: {
    plan_name: string;
    price: number;
  };
}

export const AutoRenewalSettings = ({
  providerType,
  providerId,
  subscriptionId,
  featuredListingId,
  type
}: AutoRenewalSettingsProps) => {
  const { user } = useCustomAuth();
  const [renewalData, setRenewalData] = useState<RenewalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);

  useEffect(() => {
    if (user && (subscriptionId || featuredListingId)) {
      fetchRenewalData();
      fetchPaymentMethods();
    }
  }, [user, subscriptionId, featuredListingId]);

  const fetchRenewalData = async () => {
    try {
      setLoading(true);
      
      let query;
      const id = subscriptionId || featuredListingId;
      
      if (type === 'subscription') {
        query = supabase
          .from('provider_subscriptions')
          .select(`
            id,
            auto_renew,
            next_billing_date,
            payment_method_token,
            renewal_attempts,
            renewal_failure_reason,
            status,
            subscription_plans(plan_name, price)
          `)
          .eq('id', id)
          .single();
      } else {
        query = supabase
          .from('featured_listings')
          .select(`
            id,
            auto_renew,
            next_billing_date,
            payment_method_token,
            renewal_attempts,
            renewal_failure_reason,
            is_active,
            listing_type,
            price_paid
          `)
          .eq('id', id)
          .single();
      }

      const { data, error } = await query;
      if (error) throw error;

      setRenewalData(data);
    } catch (error) {
      console.error('Error fetching renewal data:', error);
      toast.error('Failed to load auto-renewal settings');
    } finally {
      setLoading(false);
    }
  };

  const fetchPaymentMethods = async () => {
    try {
      const { data, error } = await supabase
        .from('payment_methods')
        .select('*')
        .eq('user_id', user?.id)
        .eq('provider_type', providerType)
        .eq('provider_id', providerId)
        .eq('is_active', true)
        .order('is_default', { ascending: false });

      if (error) throw error;
      setPaymentMethods(data || []);
    } catch (error) {
      console.error('Error fetching payment methods:', error);
    }
  };

  const toggleAutoRenewal = async () => {
    if (!renewalData) return;

    // Check if payment method exists when enabling auto-renewal
    if (!renewalData.auto_renew && paymentMethods.length === 0) {
      toast.error('Please add a payment method first to enable auto-renewal');
      return;
    }

    try {
      setUpdating(true);
      
      const table = type === 'subscription' ? 'provider_subscriptions' : 'featured_listings';
      const id = subscriptionId || featuredListingId;
      
      const updateData: any = {
        auto_renew: !renewalData.auto_renew
      };

      // If enabling auto-renewal and no payment method is set, use default
      if (!renewalData.auto_renew && !renewalData.payment_method_token && paymentMethods.length > 0) {
        const defaultMethod = paymentMethods.find(method => method.is_default) || paymentMethods[0];
        updateData.payment_method_token = defaultMethod.authorization_code;
      }

      // If disabling auto-renewal, reset renewal attempts
      if (renewalData.auto_renew) {
        updateData.renewal_attempts = 0;
        updateData.renewal_failure_reason = null;
      }

      const { error } = await supabase
        .from(table)
        .update(updateData)
        .eq('id', id);

      if (error) throw error;

      setRenewalData(prev => prev ? {
        ...prev,
        auto_renew: !prev.auto_renew,
        payment_method_token: updateData.payment_method_token || prev.payment_method_token,
        renewal_attempts: updateData.renewal_attempts ?? prev.renewal_attempts,
        renewal_failure_reason: updateData.renewal_failure_reason ?? prev.renewal_failure_reason
      } : null);

      toast.success(
        !renewalData.auto_renew 
          ? 'Auto-renewal enabled successfully' 
          : 'Auto-renewal disabled successfully'
      );
    } catch (error) {
      console.error('Error updating auto-renewal:', error);
      toast.error('Failed to update auto-renewal setting');
    } finally {
      setUpdating(false);
    }
  };

  const retryFailedRenewal = async () => {
    if (!renewalData) return;

    try {
      setUpdating(true);
      
      const { error } = await supabase.functions.invoke('auto-renewal-processor', {
        body: {
          force_retry: true,
          reference_id: renewalData.id,
          reference_type: type
        }
      });

      if (error) throw error;
      
      toast.success('Renewal retry initiated');
      await fetchRenewalData();
    } catch (error) {
      console.error('Error retrying renewal:', error);
      toast.error('Failed to retry renewal');
    } finally {
      setUpdating(false);
    }
  };

  const getStatusBadge = () => {
    if (!renewalData) return null;

    if (renewalData.renewal_attempts > 0) {
      return (
        <Badge variant="destructive">
          <XCircle className="h-3 w-3 mr-1" />
          Renewal Failed
        </Badge>
      );
    }

    if (renewalData.auto_renew) {
      return (
        <Badge className="bg-green-100 text-green-800">
          <CheckCircle className="h-3 w-3 mr-1" />
          Auto-Renewal Active
        </Badge>
      );
    }

    return (
      <Badge variant="secondary">
        <Clock className="h-3 w-3 mr-1" />
        Manual Renewal
      </Badge>
    );
  };

  const formatNextBillingDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-1/3" />
            <div className="h-20 bg-muted rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!renewalData) {
    return (
      <Card>
        <CardContent className="p-6">
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              No renewal data found for this {type.replace('_', ' ')}.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <RefreshCw className="h-5 w-5 text-primary" />
          Auto-Renewal Settings
          {getStatusBadge()}
        </CardTitle>
        <CardDescription>
          Manage automatic renewal for your {type.replace('_', ' ')}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Auto-Renewal Toggle */}
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="font-medium">Auto-Renewal</div>
            <div className="text-sm text-muted-foreground">
              Automatically renew when the current period expires
            </div>
          </div>
          <Switch
            checked={renewalData.auto_renew}
            onCheckedChange={toggleAutoRenewal}
            disabled={updating}
          />
        </div>

        {/* Billing Information */}
        {renewalData.auto_renew && (
          <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Calendar className="h-4 w-4" />
              Next Billing Date
            </div>
            <div className="text-lg font-semibold">
              {formatNextBillingDate(renewalData.next_billing_date)}
            </div>
            
            {type === 'subscription' && renewalData.subscription_plans && (
              <div className="text-sm text-muted-foreground">
                {renewalData.subscription_plans.plan_name} - ₦{renewalData.subscription_plans.price?.toLocaleString()}/month
              </div>
            )}

            {type === 'featured_listing' && (
              <div className="text-sm text-muted-foreground">
                Featured {renewalData.listing_type} - ₦{renewalData.price_paid?.toLocaleString()}
              </div>
            )}
          </div>
        )}

        {/* Payment Method Status */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium">
            <CreditCard className="h-4 w-4" />
            Payment Method
          </div>
          
          {renewalData.payment_method_token ? (
            <div className="flex items-center gap-2 text-sm text-green-600">
              <CheckCircle className="h-4 w-4" />
              Payment method configured
            </div>
          ) : (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                No payment method configured. Auto-renewal will not work without a payment method.
              </AlertDescription>
            </Alert>
          )}
        </div>

        {/* Renewal Failure Alert */}
        {renewalData.renewal_attempts > 0 && renewalData.renewal_failure_reason && (
          <Alert className="border-destructive bg-destructive/10">
            <XCircle className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-2">
                <div className="font-medium">
                  Renewal failed ({renewalData.renewal_attempts}/3 attempts)
                </div>
                <div className="text-sm">
                  {renewalData.renewal_failure_reason}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={retryFailedRenewal}
                  disabled={updating}
                  className="mt-2"
                >
                  Retry Renewal
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* Actions */}
        {renewalData.auto_renew && paymentMethods.length === 0 && (
          <Alert>
            <Settings className="h-4 w-4" />
            <AlertDescription>
              Add a payment method to complete auto-renewal setup.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
};