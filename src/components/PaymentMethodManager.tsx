import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  CreditCard, 
  Plus, 
  Trash2, 
  Shield, 
  CheckCircle, 
  AlertCircle,
  Eye,
  EyeOff
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { toast } from 'sonner';

interface PaymentMethod {
  id: string;
  payment_provider: string;
  card_type: string;
  last_4_digits: string;
  expiry_month: number;
  expiry_year: number;
  bank_name?: string;
  account_name?: string;
  is_default: boolean;
  is_active: boolean;
  created_at: string;
}

interface PaymentMethodManagerProps {
  providerType: string;
  providerId: string;
  onPaymentMethodAdded?: (method: PaymentMethod) => void;
}

export const PaymentMethodManager = ({ 
  providerType, 
  providerId, 
  onPaymentMethodAdded 
}: PaymentMethodManagerProps) => {
  const { user } = useCustomAuth();
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [showDetails, setShowDetails] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchPaymentMethods();
    }
  }, [user, providerType, providerId]);

  const fetchPaymentMethods = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('payment_methods')
        .select('*')
        .eq('user_id', user?.id)
        .eq('provider_type', providerType)
        .eq('provider_id', providerId)
        .eq('is_active', true)
        .order('is_default', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPaymentMethods(data || []);
    } catch (error) {
      console.error('Error fetching payment methods:', error);
      toast.error('Failed to load payment methods');
    } finally {
      setLoading(false);
    }
  };

  const initializePaystackPayment = () => {
    setProcessing(true);

    // @ts-ignore - PaystackPop is loaded from external script
    const handler = PaystackPop.setup({
      key: 'pk_test_your_public_key', // Replace with your Paystack public key
      email: user?.email,
      amount: 100, // ₦1 authorization charge (will be refunded)
      currency: 'NGN',
      ref: `AUTH_${Date.now()}`,
      metadata: {
        provider_type: providerType,
        provider_id: providerId,
        purpose: 'payment_method_authorization'
      },
      callback: function(response: any) {
        handlePaymentMethodAuthorization(response.reference);
      },
      onClose: function() {
        setProcessing(false);
        setShowAddDialog(false);
      }
    });

    handler.openIframe();
  };

  const handlePaymentMethodAuthorization = async (reference: string) => {
    try {
      // Verify the transaction and get authorization code
      const { data, error } = await supabase.functions.invoke('paystack-verify', {
        body: { reference }
      });

      if (error) throw error;

      if (data.success && data.authorization_code) {
        // Save payment method
        const { data: newMethod, error: saveError } = await supabase
          .from('payment_methods')
          .insert({
            user_id: user?.id,
            provider_type: providerType,
            provider_id: providerId,
            payment_provider: 'paystack',
            authorization_code: data.authorization_code,
            card_type: data.card_type,
            last_4_digits: data.last4,
            expiry_month: data.exp_month,
            expiry_year: data.exp_year,
            bank_name: data.bank,
            is_default: paymentMethods.length === 0
          })
          .select()
          .single();

        if (saveError) throw saveError;

        setPaymentMethods([newMethod, ...paymentMethods]);
        onPaymentMethodAdded?.(newMethod);
        toast.success('Payment method added successfully');
        setShowAddDialog(false);
      }
    } catch (error) {
      console.error('Error saving payment method:', error);
      toast.error('Failed to save payment method');
    } finally {
      setProcessing(false);
    }
  };

  const setAsDefault = async (methodId: string) => {
    try {
      // First, unset all other defaults
      await supabase
        .from('payment_methods')
        .update({ is_default: false })
        .eq('user_id', user?.id)
        .eq('provider_type', providerType)
        .eq('provider_id', providerId);

      // Set the selected method as default
      const { error } = await supabase
        .from('payment_methods')
        .update({ is_default: true })
        .eq('id', methodId);

      if (error) throw error;

      // Update local state
      setPaymentMethods(methods => 
        methods.map(method => ({
          ...method,
          is_default: method.id === methodId
        }))
      );

      toast.success('Default payment method updated');
    } catch (error) {
      console.error('Error updating default payment method:', error);
      toast.error('Failed to update default payment method');
    }
  };

  const removePaymentMethod = async (methodId: string) => {
    try {
      const { error } = await supabase
        .from('payment_methods')
        .update({ is_active: false })
        .eq('id', methodId);

      if (error) throw error;

      setPaymentMethods(methods => methods.filter(method => method.id !== methodId));
      toast.success('Payment method removed');
    } catch (error) {
      console.error('Error removing payment method:', error);
      toast.error('Failed to remove payment method');
    }
  };

  const getCardBrandIcon = (cardType: string) => {
    // Return appropriate card brand icon based on card type
    return <CreditCard className="h-4 w-4" />;
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-1/4" />
            <div className="h-20 bg-muted rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          Payment Methods
        </CardTitle>
        <CardDescription>
          Manage your saved payment methods for auto-renewals
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {paymentMethods.length === 0 ? (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              No payment methods saved. Add a payment method to enable auto-renewals.
            </AlertDescription>
          </Alert>
        ) : (
          <div className="space-y-3">
            {paymentMethods.map((method) => (
              <div
                key={method.id}
                className="flex items-center justify-between p-4 border rounded-lg"
              >
                <div className="flex items-center gap-3">
                  {getCardBrandIcon(method.card_type)}
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">
                        •••• •••• •••• {method.last_4_digits}
                      </span>
                      {method.is_default && (
                        <Badge className="text-xs">Default</Badge>
                      )}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {method.card_type} • Expires {method.expiry_month.toString().padStart(2, '0')}/{method.expiry_year}
                    </div>
                    {method.bank_name && (
                      <div className="text-xs text-muted-foreground">
                        {method.bank_name}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowDetails(showDetails === method.id ? null : method.id)}
                  >
                    {showDetails === method.id ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>

                  {!method.is_default && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setAsDefault(method.id)}
                    >
                      Set Default
                    </Button>
                  )}

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removePaymentMethod(method.id)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Add Payment Method
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Payment Method</DialogTitle>
              <DialogDescription>
                Add a new payment method for auto-renewals. A small authorization charge of ₦1 will be made and immediately refunded.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <Alert>
                <Shield className="h-4 w-4" />
                <AlertDescription>
                  Your payment information is securely processed by Paystack and encrypted for your safety.
                </AlertDescription>
              </Alert>

              <div className="flex gap-3">
                <Button 
                  onClick={initializePaystackPayment} 
                  disabled={processing}
                  className="flex-1"
                >
                  {processing ? 'Processing...' : 'Add Card via Paystack'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {paymentMethods.length > 0 && (
          <div className="pt-4 border-t">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle className="h-4 w-4 text-green-500" />
              Auto-renewals enabled with saved payment methods
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};