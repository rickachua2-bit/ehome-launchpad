import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useWallet } from '@/hooks/useWallet';
import { Zap, Droplets, Wifi, Phone, Loader2, CheckCircle } from 'lucide-react';

interface UtilityService {
  id: string;
  name: string;
  type: string;
  icon: typeof Zap;
}

const utilityServices: UtilityService[] = [
  { id: 'ikeja-electric', name: 'Ikeja Electric', type: 'electricity', icon: Zap },
  { id: 'eko-electric', name: 'Eko Electricity', type: 'electricity', icon: Zap },
  { id: 'abuja-electric', name: 'AEDC', type: 'electricity', icon: Zap },
  { id: 'mtn', name: 'MTN', type: 'telecom', icon: Phone },
  { id: 'airtel', name: 'Airtel', type: 'telecom', icon: Phone },
  { id: 'glo', name: 'Glo', type: 'telecom', icon: Phone },
  { id: '9mobile', name: '9mobile', type: 'telecom', icon: Phone },
];

interface UtilityPaymentHubProps {
  selectedCategory?: string | null;
}

export const UtilityPaymentHub = ({ selectedCategory }: UtilityPaymentHubProps = {}) => {
  const [selectedService, setSelectedService] = useState('');
  const [amount, setAmount] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  
  const { toast } = useToast();
  const { wallet } = useWallet();

  // Auto-select service based on category
  React.useEffect(() => {
    if (selectedCategory) {
      const categoryServices = utilityServices.filter(service => 
        (selectedCategory === 'airtime' && service.type === 'telecom') ||
        (selectedCategory === 'electricity' && service.type === 'electricity') ||
        (selectedCategory === 'internet' && service.type === 'telecom')
      );
      if (categoryServices.length > 0) {
        setSelectedService(categoryServices[0].id);
      }
    }
  }, [selectedCategory]);

  const handlePayment = async () => {
    if (!selectedService || !amount || !phone) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    const paymentAmount = parseFloat(amount);
    if (wallet && wallet.balance < paymentAmount) {
      toast({
        title: "Insufficient Balance",
        description: "Please add funds to your wallet first",
        variant: "destructive"
      });
      return;
    }

    try {
      setLoading(true);
      
      const { data, error } = await supabase.functions.invoke('vtpass-utilities', {
        body: {
          serviceID: selectedService,
          amount: paymentAmount,
          phone: phone,
        }
      });

      if (error) throw error;

      if (data.success) {
        setPaymentSuccess(true);
        toast({
          title: "Payment Successful",
          description: `Your ${selectedService} payment has been processed`,
        });
        
        // Clear form
        setSelectedService('');
        setAmount('');
        setPhone('');
      } else {
        throw new Error(data.message || 'Payment failed');
      }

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

  if (paymentSuccess) {
    return (
      <Card className="card-elevated max-w-md mx-auto">
        <CardContent className="text-center py-8">
          <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Payment Successful!</h3>
          <p className="text-muted-foreground mb-4">
            Your utility payment has been processed successfully
          </p>
          <Button onClick={() => setPaymentSuccess(false)}>
            Make Another Payment
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="card-elevated max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="w-5 h-5" />
          {selectedCategory ? 
            `Pay ${selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)} Bills` :
            'Nigerian Utility Payments'
          }
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2 mb-4">
          <Badge variant="secondary" className="flex items-center gap-1">
            <Zap className="w-3 h-3" />
            Electricity
          </Badge>
          <Badge variant="secondary" className="flex items-center gap-1">
            <Phone className="w-3 h-3" />
            Telecom
          </Badge>
          <Badge variant="secondary" className="flex items-center gap-1">
            <Wifi className="w-3 h-3" />
            Internet
          </Badge>
        </div>

        <div className="space-y-2">
          <Label htmlFor="service">Select Service Provider</Label>
          <Select value={selectedService} onValueChange={setSelectedService}>
            <SelectTrigger>
              <SelectValue placeholder="Choose a service provider" />
            </SelectTrigger>
            <SelectContent>
              {utilityServices
                .filter(service => {
                  if (!selectedCategory) return true;
                  if (selectedCategory === 'airtime') return service.type === 'telecom';
                  if (selectedCategory === 'electricity') return service.type === 'electricity';
                  if (selectedCategory === 'internet') return service.type === 'telecom';
                  return true;
                })
                .map((service) => {
                const Icon = service.icon;
                return (
                  <SelectItem key={service.id} value={service.id}>
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4" />
                      {service.name}
                    </div>
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">{selectedCategory === 'airtime' ? 'Phone Number (for Airtime)' : 'Phone Number / Meter Number'}</Label>
          <Input
            id="phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={selectedCategory === 'airtime' ? '08012345678' : 'Account/Meter Number'}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="amount">Amount (₦)</Label>
          <Input
            id="amount"
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder={selectedCategory === 'airtime' ? 'Enter airtime amount (min ₦100)' : 'Enter amount'}
            min="100"
          />
          {selectedCategory === 'airtime' && (
            <div className="flex gap-2 mt-2">
              {[100, 200, 500, 1000, 2000].map(preset => (
                <Button
                  key={preset}
                  variant="outline"
                  size="sm"
                  onClick={() => setAmount(preset.toString())}
                  className="text-xs"
                >
                  ₦{preset}
                </Button>
              ))}
            </div>
          )}
        </div>

        {wallet && (
          <div className="p-3 bg-muted rounded-lg">
            <div className="flex justify-between text-sm">
              <span>Wallet Balance:</span>
              <span className="font-medium">₦{wallet.balance.toFixed(2)}</span>
            </div>
          </div>
        )}

        <Button 
          onClick={handlePayment} 
          className="w-full"
          disabled={loading}
        >
          {loading ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Zap className="w-4 h-4 mr-2" />
          )}
          Pay Bill
        </Button>

        <p className="text-xs text-muted-foreground text-center">
          Powered by VTPass - Trusted utility payments in Nigeria
        </p>
      </CardContent>
    </Card>
  );
};