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
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { ExamPinsService } from '@/components/ExamPinsService';
import { Zap, Phone, Loader2, CheckCircle, TrendingUp, Tv, Wifi, GraduationCap } from 'lucide-react';

interface UtilityService {
  id: string;
  name: string;
  type: string;
  icon: typeof Zap;
  provider_code: string;
}

interface LiveProvider {
  id: string;
  providerName: string;
  utilityType: string;
  serviceCode: string;
  apiIntegration: string;
  status: string;
  apiStatus: string;
  minAmount?: number;
  maxAmount?: number | null;
  metadata?: any;
}

interface BettingProvider {
  id: string;
  provider_name: string;
  provider_code: string;
  min_deposit_amount: number;
  max_deposit_amount: number;
}

interface UtilityPaymentHubProps {
  selectedCategory?: string | null;
}

export const UtilityPaymentHub = ({ selectedCategory }: UtilityPaymentHubProps = {}) => {
  const [selectedService, setSelectedService] = useState('');
  const [amount, setAmount] = useState('');
  const [accountId, setAccountId] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [bettingProviders, setBettingProviders] = useState<BettingProvider[]>([]);
  const [liveProviders, setLiveProviders] = useState<LiveProvider[]>([]);
  const [providersLoading, setProvidersLoading] = useState(true);
  const [activeProvider, setActiveProvider] = useState<'payscribe' | 'vtpass'>('vtpass');
  
  const { toast } = useToast();
  const { wallet } = useWallet();
  const { user: customUser } = useCustomAuth();

  // If education category is selected, show dedicated exam pins service
  if (selectedCategory === 'education') {
    return <ExamPinsService />;
  }

  // Fetch live providers from VTPass/Payscribe aggregator
  useEffect(() => {
    const fetchLiveProviders = async () => {
      setProvidersLoading(true);
      try {
        const { data, error } = await supabase.functions.invoke('payscribe-providers');
        
        if (!error && data?.success && data?.providers) {
          setLiveProviders(data.providers);
          console.log('Loaded providers from API:', data.providers.length);
        } else {
          console.warn('Failed to load live providers:', error);
        }
      } catch (err) {
        console.error('Error fetching live providers:', err);
      } finally {
        setProvidersLoading(false);
      }
    };

    fetchLiveProviders();
  }, []);

  // Fetch betting providers from database
  useEffect(() => {
    const fetchBettingProviders = async () => {
      const { data, error } = await supabase
        .from('betting_providers')
        .select('*')
        .eq('is_active', true)
        .order('provider_name');

      if (!error && data) {
        setBettingProviders(data);
      }
    };

    fetchBettingProviders();
  }, []);

  // Fetch active provider setting
  useEffect(() => {
    const fetchProviderSetting = async () => {
      const { data } = await supabase
        .from('utilities_provider_settings')
        .select('active_provider')
        .single();
      
      if (data?.active_provider) {
        setActiveProvider(data.active_provider as 'payscribe' | 'vtpass');
      }
    };

    fetchProviderSetting();
  }, []);

  // Auto-select service based on category
  useEffect(() => {
    if (selectedCategory && !providersLoading) {
      if (selectedCategory === 'betting') {
        if (bettingProviders.length > 0) {
          setSelectedService(bettingProviders[0].provider_code);
        }
        return;
      }

      // Map category to utility type
      const typeMap: Record<string, string> = {
        'airtime': 'internet',
        'data': 'internet', 
        'electricity': 'electricity',
        'cable_tv': 'cable_tv',
        'internet': 'internet'
      };

      const targetType = typeMap[selectedCategory];
      const categoryProviders = liveProviders.filter(p => 
        p.utilityType === targetType && 
        p.status === 'active' &&
        (selectedCategory === 'airtime' ? p.serviceCode.includes('airtime') : 
         selectedCategory === 'data' ? p.serviceCode.includes('data') && !p.serviceCode.includes('airtime') :
         true)
      );

      if (categoryProviders.length > 0) {
        setSelectedService(categoryProviders[0].serviceCode);
      }
    }
  }, [selectedCategory, bettingProviders, liveProviders, providersLoading]);

  const getServiceType = (serviceCode: string) => {
    if (selectedCategory === 'betting' || bettingProviders.some(bp => bp.provider_code === serviceCode)) {
      return 'betting';
    }
    
    const provider = liveProviders.find(p => p.serviceCode === serviceCode);
    if (provider) {
      // Prefer the normalized utilityType from the providers API
      if (['airtime', 'data', 'electricity', 'cable_tv', 'internet', 'betting'].includes(provider.utilityType)) {
        return provider.utilityType as any;
      }

      const codeLower = serviceCode.toLowerCase();
      if (codeLower.includes('airtime')) return 'airtime';
      if (codeLower.includes('data')) return 'data';
      if (codeLower.includes('electric') || codeLower.includes('disco')) return 'electricity';
      if (codeLower.includes('dstv') || codeLower.includes('gotv') || codeLower.includes('startimes') || codeLower.includes('showmax')) return 'cable_tv';
      if (provider.utilityType === 'cable_tv') return 'cable_tv';
      if (provider.utilityType === 'electricity') return 'electricity';
      return 'internet';
    }
    
    return 'utilities';
  };

  const handlePayment = async () => {
    if (!selectedService || !amount) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    const serviceType = getServiceType(selectedService);
    const paymentAmount = parseFloat(amount);

    // Validate service-specific requirements
    if (serviceType === 'betting' && !accountId) {
      toast({
        title: "Account ID Required",
        description: "Please enter your betting account ID/username",
        variant: "destructive"
      });
      return;
    }

    if ((serviceType === 'airtime' || serviceType === 'data') && !phone) {
      toast({
        title: "Phone Number Required", 
        description: "Please enter your phone number",
        variant: "destructive"
      });
      return;
    }

    if (wallet && wallet.balance < paymentAmount) {
      toast({
        title: "Insufficient Balance",
        description: "Please add funds to your wallet first",
        variant: "destructive"
      });
      return;
    }

    // Check betting provider limits
    if (serviceType === 'betting') {
      const provider = bettingProviders.find(bp => bp.provider_code === selectedService);
      if (provider) {
        if (paymentAmount < provider.min_deposit_amount) {
          toast({
            title: "Amount Too Low",
            description: `Minimum deposit amount for ${provider.provider_name} is ₦${provider.min_deposit_amount.toLocaleString()}`,
            variant: "destructive"
          });
          return;
        }
        if (paymentAmount > provider.max_deposit_amount) {
          toast({
            title: "Amount Too High",
            description: `Maximum deposit amount for ${provider.provider_name} is ₦${provider.max_deposit_amount.toLocaleString()}`,
            variant: "destructive"
          });
          return;
        }
      }
    }

    try {
      setLoading(true);
      
      // Get active provider setting
      const { data: providerSettings } = await supabase
        .from('utilities_provider_settings')
        .select('active_provider, auto_failover')
        .single();

      const activeProvider = providerSettings?.active_provider || 'payscribe';
      const autoFailover = providerSettings?.auto_failover || false;

      // Determine which edge function to call
      const edgeFunctionName = activeProvider === 'vtpass' ? 'vtpass-utilities' : 'payscribe-utilities';
      
      const { data, error } = await supabase.functions.invoke(edgeFunctionName, {
        body: {
          service_type: serviceType,
          provider_code: selectedService,
          account_id: accountId || undefined,
          phone: phone || undefined,
          amount: paymentAmount,
          user_id: customUser?.id, // Pass custom user ID for wallet lookups
        }
      });

      // Handle failover if primary provider fails and auto-failover is enabled
      if (error && autoFailover) {
        console.log(`Primary provider (${activeProvider}) failed, attempting failover...`);
        const fallbackProvider = activeProvider === 'vtpass' ? 'payscribe-utilities' : 'vtpass-utilities';
        
        const { data: fallbackData, error: fallbackError } = await supabase.functions.invoke(fallbackProvider, {
          body: {
            service_type: serviceType,
            provider_code: selectedService,
            account_id: accountId || undefined,
            phone: phone || undefined,
            amount: paymentAmount,
            user_id: customUser?.id, // Pass custom user ID for wallet lookups
          }
        });

        if (fallbackError) throw fallbackError;
        if (fallbackData.success) {
          setPaymentSuccess(true);
          toast({
            title: "Payment Successful (via backup)",
            description: fallbackData.message + " - Processed by backup provider",
          });
          
          // Clear form
          setSelectedService('');
          setAmount('');
          setAccountId('');
          setPhone('');
          return;
        }
      }

      if (error) throw error;

      if (data.success) {
        setPaymentSuccess(true);
        toast({
          title: "Payment Successful",
          description: data.message,
        });
        
        // Clear form
        setSelectedService('');
        setAmount('');
        setAccountId('');
        setPhone('');
      } else {
        throw new Error(data.error || data.message || 'Payment failed');
      }

    } catch (error) {
      console.error('Payment error:', error);
      toast({
        title: "Payment Failed",
        description: error.message || "Unable to process payment. Please try again.",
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
          <CheckCircle className="w-16 h-16 text-success mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Payment Successful!</h3>
          <p className="text-muted-foreground mb-4">
            Your payment has been processed successfully
          </p>
          <Button onClick={() => setPaymentSuccess(false)}>
            Make Another Payment
          </Button>
        </CardContent>
      </Card>
    );
  }

  const getIconForType = (type: string, serviceCode: string) => {
    const codeLower = serviceCode.toLowerCase();
    if (codeLower.includes('airtime')) return Phone;
    if (codeLower.includes('data')) return Wifi;
    if (codeLower.includes('electric') || codeLower.includes('disco')) return Zap;
    if (codeLower.includes('dstv') || codeLower.includes('gotv') || codeLower.includes('startimes') || codeLower.includes('showmax')) return Tv;
    
    if (type === 'electricity') return Zap;
    if (type === 'cable_tv') return Tv;
    if (type === 'internet') return Wifi;
    return Zap;
  };

  const getCurrentServices = () => {
    if (selectedCategory === 'betting') {
      return bettingProviders.map(bp => ({
        id: bp.provider_code,
        name: bp.provider_name,
        type: 'betting',
        icon: TrendingUp,
        provider_code: bp.provider_code
      }));
    }

    // Filter live providers based on category
    const filteredLive = liveProviders.filter(provider => {
      if (provider.status !== 'active') return false;
      
      if (!selectedCategory) return true;

      switch (selectedCategory) {
        case 'airtime':
          return provider.utilityType === 'airtime';
        case 'data':
          return provider.utilityType === 'data';
        case 'electricity': {
          const codeLower = provider.serviceCode.toLowerCase();
          return provider.utilityType === 'electricity' || codeLower.includes('electric') || codeLower.includes('disco');
        }
        case 'cable_tv': {
          const codeLower = provider.serviceCode.toLowerCase();
          return provider.utilityType === 'cable_tv' || codeLower.includes('dstv') || codeLower.includes('gotv') || codeLower.includes('startimes');
        }
        case 'internet': {
          const codeLower = provider.serviceCode.toLowerCase();
          return provider.utilityType === 'internet' && !codeLower.includes('airtime') && !codeLower.includes('data');
        }
        default:
          return true;
      }
    }).map(provider => ({
      id: provider.id,
      name: provider.providerName,
      type: provider.utilityType,
      icon: getIconForType(provider.utilityType, provider.serviceCode),
      provider_code: provider.serviceCode
    }));

    // Add betting providers if no category or all categories
    if (!selectedCategory) {
      return [...filteredLive, ...bettingProviders.map(bp => ({
        id: bp.provider_code,
        name: bp.provider_name,
        type: 'betting',
        icon: TrendingUp,
        provider_code: bp.provider_code
      }))];
    }

    return filteredLive;
  };

  const currentServices = getCurrentServices();
  const serviceType = getServiceType(selectedService);
  const selectedProvider = bettingProviders.find(bp => bp.provider_code === selectedService);

  return (
    <Card className="card-elevated max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {selectedCategory === 'betting' ? (
            <>
              <TrendingUp className="w-5 h-5" />
              Fund Betting Account
            </>
          ) : (
            <>
              <Zap className="w-5 h-5" />
              {selectedCategory ? 
                `Pay ${selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)} Bills` :
                'Nigerian Utility & Betting Payments'
              }
            </>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2 mb-4 flex-wrap">
          <Badge variant="secondary" className="flex items-center gap-1">
            <Zap className="w-3 h-3" />
            Electricity
          </Badge>
          <Badge variant="secondary" className="flex items-center gap-1">
            <Phone className="w-3 h-3" />
            Airtime
          </Badge>
          <Badge variant="secondary" className="flex items-center gap-1">
            <Tv className="w-3 h-3" />
            Cable TV
          </Badge>
          <Badge variant="secondary" className="flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            Betting
          </Badge>
        </div>

        <div className="space-y-2">
          <Label htmlFor="service">Select Service Provider</Label>
          <Select value={selectedService} onValueChange={setSelectedService}>
            <SelectTrigger>
              <SelectValue placeholder="Choose a service provider" />
            </SelectTrigger>
            <SelectContent>
              {currentServices.map((service) => {
                const Icon = service.icon;
                return (
                  <SelectItem key={service.provider_code} value={service.provider_code}>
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

        {/* Service-specific input fields */}
        {(serviceType === 'airtime' || serviceType === 'data') && (
          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="08012345678"
            />
          </div>
        )}

        {serviceType === 'betting' && (
          <div className="space-y-2">
            <Label htmlFor="accountId">Betting Account ID/Username</Label>
            <Input
              id="accountId"
              type="text"
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              placeholder="Enter your betting account ID or username"
            />
          </div>
        )}

        {(serviceType === 'electricity' || serviceType === 'cable_tv' || serviceType === 'internet') && (
          <div className="space-y-2">
            <Label htmlFor="accountId">
              {serviceType === 'electricity' ? 'Meter Number' : 
               serviceType === 'cable_tv' ? 'Decoder/Smart Card Number' :
               'Account Number'}
            </Label>
            <Input
              id="accountId"
              type="text"
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              placeholder={
                serviceType === 'electricity' ? 'Enter meter number' :
                serviceType === 'cable_tv' ? 'Enter decoder number' :
                'Enter account number'
              }
            />
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="amount">Amount (₦)</Label>
          <Input
            id="amount"
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder={`Enter amount${selectedProvider ? ` (Min: ₦${selectedProvider.min_deposit_amount}, Max: ₦${selectedProvider.max_deposit_amount.toLocaleString()})` : ''}`}
            min={selectedProvider?.min_deposit_amount || 100}
            max={selectedProvider?.max_deposit_amount}
          />
          
          {/* Quick amount buttons for airtime and betting */}
          {(serviceType === 'airtime' || serviceType === 'betting') && (
            <div className="flex gap-2 mt-2 flex-wrap">
              {serviceType === 'airtime' ? (
                [100, 200, 500, 1000, 2000].map(preset => (
                  <Button
                    key={preset}
                    variant="outline"
                    size="sm"
                    onClick={() => setAmount(preset.toString())}
                    className="text-xs"
                  >
                    ₦{preset}
                  </Button>
                ))
              ) : (
                [500, 1000, 2000, 5000, 10000].map(preset => (
                  <Button
                    key={preset}
                    variant="outline"
                    size="sm"
                    onClick={() => setAmount(preset.toString())}
                    className="text-xs"
                  >
                    ₦{preset.toLocaleString()}
                  </Button>
                ))
              )}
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
            <TrendingUp className="w-4 h-4 mr-2" />
          )}
          {serviceType === 'betting' ? 'Fund Betting Account' : 'Pay Bill'}
        </Button>

        <p className="text-xs text-muted-foreground text-center">
          {providersLoading ? 'Loading providers...' : `Powered by ${activeProvider === 'vtpass' ? 'VTPass' : 'Payscribe'} - Trusted payments in Nigeria`}
        </p>
      </CardContent>
    </Card>
  );
};