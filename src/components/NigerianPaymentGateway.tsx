import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { CreditCard, Smartphone, Building2, Loader2 } from 'lucide-react';

interface PaystackResponse {
  authorization_url: string;
  access_code: string;
  reference: string;
}

export const NigerianPaymentGateway = () => {
  const [amount, setAmount] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handlePayment = async () => {
    if (!amount || !email) {
      toast({
        title: "Missing Information",
        description: "Please provide amount and email address",
        variant: "destructive"
      });
      return;
    }

    try {
      setLoading(true);
      
      const { data, error } = await supabase.functions.invoke('paystack-payment', {
        body: {
          amount: parseFloat(amount),
          email: email,
        }
      });

      if (error) throw error;

      const response = data as PaystackResponse;
      
      // Redirect to Paystack payment page
      window.open(response.authorization_url, '_blank');
      
      toast({
        title: "Payment Initiated",
        description: "You will be redirected to complete your payment",
      });

    } catch (error) {
      console.error('Payment error:', error);
      toast({
        title: "Payment Failed",
        description: "Unable to process payment. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="card-elevated max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="w-5 h-5" />
          Nigerian Payment Gateway
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2 mb-4">
          <Badge variant="secondary" className="flex items-center gap-1">
            <CreditCard className="w-3 h-3" />
            Cards
          </Badge>
          <Badge variant="secondary" className="flex items-center gap-1">
            <Smartphone className="w-3 h-3" />
            USSD
          </Badge>
          <Badge variant="secondary" className="flex items-center gap-1">
            <Building2 className="w-3 h-3" />
            Bank Transfer
          </Badge>
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email Address</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="amount">Amount (₦)</Label>
          <Input
            id="amount"
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Enter amount"
            min="100"
          />
        </div>

        <Button 
          onClick={handlePayment} 
          className="w-full"
          disabled={loading}
        >
          {loading ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <CreditCard className="w-4 h-4 mr-2" />
          )}
          Pay with Paystack
        </Button>

        <p className="text-xs text-muted-foreground text-center">
          Powered by Paystack - Secure payments for Nigeria
        </p>
      </CardContent>
    </Card>
  );
};