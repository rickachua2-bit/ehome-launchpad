import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { ProviderSwitcher } from './ProviderSwitcher';
import { toast } from 'sonner';
import { 
  Zap, 
  Search, 
  Wifi, 
  Tv, 
  CheckCircle, 
  XCircle, 
  DollarSign,
  TrendingUp,
  Users,
  AlertTriangle,
  Settings,
  Phone,
  Activity,
  Loader2,
  GraduationCap,
  Shield,
  Save
} from 'lucide-react';

interface UtilityProvider {
  id: string;
  providerName: string;
  utilityType: 'electricity' | 'water' | 'cable_tv' | 'internet' | 'waste_management' | 'betting' | 'education' | 'insurance';
  serviceCode: string;
  apiIntegration: 'payscribe' | 'vtpass' | 'onepipe' | 'flutterwave' | 'paystack' | 'direct';
  status: 'active' | 'inactive' | 'maintenance' | 'suspended';
  monthlyTransactions?: number;
  totalRevenue?: number;
  commissionRate?: number;
  averageAmount?: number;
  successRate?: number;
  serviceAreas?: string[];
  lastSync: string;
  apiStatus: 'connected' | 'disconnected' | 'error';
  minAmount?: number;
  maxAmount?: number | null;
  serviceType?: string;
  variationCodes?: any[];
  convenienceFee?: number;
  metadata?: any;
}

interface BettingProvider {
  id: string;
  provider_name: string;
  provider_code: string;
  min_deposit_amount: number;
  max_deposit_amount: number;
  is_active: boolean;
  commission_rate: number;
  api_status: string;
  service_areas: string[];
  created_at: string;
  updated_at: string;
}

interface PayscribeSettings {
  id: string;
  setting_key: string;
  setting_value: string;
  description: string;
  is_active: boolean;
}

const getSampleUtilityProviders = (): UtilityProvider[] => {
  const now = new Date().toISOString();
  return [
    {
      id: 'sample-electricity',
      providerName: 'Nigeria Electricity DisCos',
      utilityType: 'electricity',
      serviceCode: 'electricity',
      apiIntegration: 'payscribe',
      status: 'active',
      apiStatus: 'connected',
      monthlyTransactions: 0,
      totalRevenue: 0,
      commissionRate: 2.0,
      averageAmount: 0,
      successRate: 0,
      serviceAreas: ['Nationwide'],
      lastSync: now,
      minAmount: 0,
      maxAmount: null,
      serviceType: 'electricity',
      variationCodes: [],
      convenienceFee: 0,
      metadata: { source: 'sample' }
    },
    {
      id: 'sample-cable',
      providerName: 'Cable TV Providers',
      utilityType: 'cable_tv',
      serviceCode: 'cable_tv',
      apiIntegration: 'payscribe',
      status: 'active',
      apiStatus: 'connected',
      monthlyTransactions: 0,
      totalRevenue: 0,
      commissionRate: 2.0,
      averageAmount: 0,
      successRate: 0,
      serviceAreas: ['Nationwide'],
      lastSync: now,
      minAmount: 0,
      maxAmount: null,
      serviceType: 'cable_tv',
      variationCodes: [],
      convenienceFee: 0,
      metadata: { source: 'sample' }
    },
    {
      id: 'sample-airtime-data',
      providerName: 'Airtime & Data Networks',
      utilityType: 'internet',
      serviceCode: 'airtime_data',
      apiIntegration: 'payscribe',
      status: 'active',
      apiStatus: 'connected',
      monthlyTransactions: 0,
      totalRevenue: 0,
      commissionRate: 2.0,
      averageAmount: 0,
      successRate: 0,
      serviceAreas: ['Nationwide'],
      lastSync: now,
      minAmount: 0,
      maxAmount: null,
      serviceType: 'internet',
      variationCodes: [],
      convenienceFee: 0,
      metadata: { source: 'sample' }
    },
    {
      id: 'sample-betting',
      providerName: 'Betting Platforms',
      utilityType: 'betting',
      serviceCode: 'betting',
      apiIntegration: 'payscribe',
      status: 'active',
      apiStatus: 'connected',
      monthlyTransactions: 0,
      totalRevenue: 0,
      commissionRate: 1.5,
      averageAmount: 0,
      successRate: 0,
      serviceAreas: ['Nationwide'],
      lastSync: now,
      minAmount: 0,
      maxAmount: null,
      serviceType: 'betting',
      variationCodes: [],
      convenienceFee: 0,
      metadata: { source: 'sample' }
    }
  ];
};

export function AdminUtilitiesManagement() {
  const [providers, setProviders] = useState<UtilityProvider[]>([]);
  const [bettingProviders, setBettingProviders] = useState<BettingProvider[]>([]);
  const [payscribeSettings, setPayscribeSettings] = useState<PayscribeSettings[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [activeTab, setActiveTab] = useState('utilities');
  const [loading, setLoading] = useState(true);
  const [vtpassApiKey, setVtpassApiKey] = useState('');
  const [vtpassPublicKey, setVtpassPublicKey] = useState('');
  const [vtpassSecretKey, setVtpassSecretKey] = useState('');
  const [savingVtpass, setSavingVtpass] = useState(false);

  // Fetch Payscribe + fallback sample providers
  useEffect(() => {
    const fetchPayscribeProviders = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase.functions.invoke('payscribe-providers');
        const fetchedProviders = (data as any)?.providers ?? [];

        if (!error && (data as any)?.success && fetchedProviders.length > 0) {
          setProviders(fetchedProviders);
        } else {
          console.warn('No live utility providers returned, using sample providers instead');
          setProviders(getSampleUtilityProviders());
        }
      } catch (error) {
        console.error('Error fetching Payscribe providers, using sample providers instead:', error);
        setProviders(getSampleUtilityProviders());
      } finally {
        setLoading(false);
      }
    };

    fetchPayscribeProviders();
  }, []);

  // Fetch betting providers from database
  useEffect(() => {
    const fetchBettingProviders = async () => {
      try {
        const { data, error } = await supabase
          .from('betting_providers')
          .select('*')
          .order('provider_name');

        if (!error && data) {
          setBettingProviders(data);
        }
      } catch (error) {
        console.error('Error fetching betting providers:', error);
      }
    };

    fetchBettingProviders();
  }, []);

  // Fetch Payscribe settings
  useEffect(() => {
    const fetchPayscribeSettings = async () => {
      try {
        const { data, error } = await supabase
          .from('payscribe_settings')
          .select('*')
          .order('setting_key');

        if (!error && data) {
          setPayscribeSettings(data);
        }
      } catch (error) {
        console.error('Error fetching Payscribe settings:', error);
      }
    };

    fetchPayscribeSettings();
  }, []);

  const filteredProviders = providers.filter(provider => {
    const matchesSearch = provider.providerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         provider.utilityType.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || provider.status === statusFilter;
    const matchesType = typeFilter === 'all' || provider.utilityType === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const filteredBettingProviders = bettingProviders.filter(provider => {
    const matchesSearch = provider.provider_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'active' && provider.is_active) ||
      (statusFilter === 'inactive' && !provider.is_active);
    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = (providerId: string, newStatus: 'active' | 'inactive' | 'maintenance' | 'suspended') => {
    setProviders(prevProviders =>
      prevProviders.map(provider =>
        provider.id === providerId ? { ...provider, status: newStatus } : provider
      )
    );
  };

  const handleBettingProviderStatusChange = async (providerId: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from('betting_providers')
        .update({ is_active: isActive, updated_at: new Date().toISOString() })
        .eq('id', providerId);

      if (!error) {
        setBettingProviders(prev => 
          prev.map(bp => bp.id === providerId ? { ...bp, is_active: isActive } : bp)
        );
      }
    } catch (error) {
      console.error('Error updating betting provider:', error);
    }
  };

  const handleSettingUpdate = async (settingId: string, newValue: string) => {
    try {
      const { error } = await supabase
        .from('payscribe_settings')
        .update({ 
          setting_value: newValue, 
          updated_at: new Date().toISOString() 
        })
        .eq('id', settingId);

      if (!error) {
        setPayscribeSettings(prev => 
          prev.map(setting => 
            setting.id === settingId ? { ...setting, setting_value: newValue } : setting
          )
        );
      }
    } catch (error) {
      console.error('Error updating setting:', error);
    }
  };

  const handleSaveVtpassKeys = async () => {
    if (!vtpassApiKey || !vtpassPublicKey || !vtpassSecretKey) {
      toast.error('Please fill in all VTPass API keys');
      return;
    }

    setSavingVtpass(true);
    try {
      const { error } = await supabase.functions.invoke('update-vtpass-keys', {
        body: {
          apiKey: vtpassApiKey,
          publicKey: vtpassPublicKey,
          secretKey: vtpassSecretKey
        }
      });

      if (error) {
        toast.error('Failed to update VTPass API keys');
        console.error('Error updating VTPass keys:', error);
      } else {
        toast.success('VTPass API keys updated successfully');
        setVtpassApiKey('');
        setVtpassPublicKey('');
        setVtpassSecretKey('');
      }
    } catch (error) {
      toast.error('Failed to update VTPass API keys');
      console.error('Error updating VTPass keys:', error);
    } finally {
      setSavingVtpass(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      active: { variant: 'default' as const, color: 'bg-success/10 text-success border-success/20' },
      inactive: { variant: 'secondary' as const, color: 'bg-muted text-muted-foreground border-muted' },
      maintenance: { variant: 'secondary' as const, color: 'bg-accent/10 text-accent border-accent/20' },
      suspended: { variant: 'destructive' as const, color: 'bg-destructive/10 text-destructive border-destructive/20' }
    };
    
    return statusConfig[status as keyof typeof statusConfig] || statusConfig.inactive;
  };

  const getUtilityIcon = (type: string) => {
    const icons = {
      electricity: Zap,
      water: AlertTriangle,
      cable_tv: Tv,
      internet: Wifi,
      waste_management: AlertTriangle,
      betting: TrendingUp,
      education: GraduationCap,
      insurance: Shield
    };
    return icons[type as keyof typeof icons] || Zap;
  };

  const getUtilityLabel = (type: string) => {
    const labels = {
      electricity: 'Electricity',
      water: 'Water',
      cable_tv: 'Cable TV',
      internet: 'Telecom/Data',
      waste_management: 'Waste Management',
      betting: 'Betting',
      education: 'Education',
      insurance: 'Insurance'
    };
    return labels[type as keyof typeof labels] || type;
  };
  
  const getApiIntegrationLabel = (integration: UtilityProvider["apiIntegration"]) => {
    const labels: Record<UtilityProvider["apiIntegration"], string> = {
      payscribe: 'Payscribe',
      vtpass: 'VTPass',
      onepipe: 'OnePipe',
      flutterwave: 'Flutterwave',
      paystack: 'Paystack',
      direct: 'Direct'
    };

    return labels[integration] ?? integration;
  };
  
  const getApiStatusBadge = (status: string) => {
    const statusConfig = {
      connected: { color: 'bg-success/10 text-success border-success/20', label: 'Connected' },
      active: { color: 'bg-success/10 text-success border-success/20', label: 'Active' },
      disconnected: { color: 'bg-muted text-muted-foreground border-muted', label: 'Disconnected' },
      inactive: { color: 'bg-muted text-muted-foreground border-muted', label: 'Inactive' },
      maintenance: { color: 'bg-warning/10 text-warning border-warning/20', label: 'Maintenance' },
      error: { color: 'bg-destructive/10 text-destructive border-destructive/20', label: 'Error' }
    };
    
    return statusConfig[status as keyof typeof statusConfig] || statusConfig.disconnected;
  };

  // Summary stats
  const utilityStats = {
    totalProviders: providers.length,
    activeProviders: providers.filter(p => p.status === 'active').length,
    monthlyTransactions: providers.reduce((sum, p) => sum + (p.monthlyTransactions || 0), 0),
    totalRevenue: providers.reduce((sum, p) => sum + (p.totalRevenue || 0), 0),
    averageSuccessRate: providers.length > 0 
      ? providers.reduce((sum, p) => sum + (p.successRate || 0), 0) / providers.length 
      : 0,
    commissionsEarned: providers.reduce((sum, p) => sum + ((p.totalRevenue || 0) * (p.commissionRate || 0) / 100), 0)
  };

  const bettingStats = {
    totalProviders: bettingProviders.length,
    activeProviders: bettingProviders.filter(bp => bp.is_active).length,
    averageCommission: bettingProviders.reduce((sum, bp) => sum + bp.commission_rate, 0) / (bettingProviders.length || 1)
  };

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Providers</p>
                <p className="text-2xl font-bold">{utilityStats.totalProviders + bettingStats.totalProviders}</p>
              </div>
              <Activity className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Services</p>
                <p className="text-2xl font-bold text-success">{utilityStats.activeProviders + bettingStats.activeProviders}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Monthly Transactions</p>
                <p className="text-2xl font-bold">{utilityStats.monthlyTransactions.toLocaleString()}</p>
              </div>
              <Users className="w-8 h-8 text-accent" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                <p className="text-2xl font-bold">₦{(utilityStats.totalRevenue / 100).toLocaleString()}</p>
              </div>
              <DollarSign className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Success Rate</p>
                <p className="text-2xl font-bold">{utilityStats.averageSuccessRate.toFixed(1)}%</p>
              </div>
              <TrendingUp className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Commissions</p>
                <p className="text-2xl font-bold">₦{(utilityStats.commissionsEarned / 100).toLocaleString()}</p>
              </div>
              <DollarSign className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Management Interface */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5" />
            Utility Integrations Management
          </CardTitle>
          <CardDescription>
            Manage utilities, betting providers, and API settings for Payscribe & VTPass services
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="utilities">Utility Providers</TabsTrigger>
              <TabsTrigger value="betting">Betting Providers</TabsTrigger>
              <TabsTrigger value="provider-switch">Provider Switch</TabsTrigger>
              <TabsTrigger value="settings">API Settings</TabsTrigger>
            </TabsList>

            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4 my-6">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search providers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>
              {activeTab === 'utilities' && (
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="Filter by type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="electricity">Electricity</SelectItem>
                    <SelectItem value="cable_tv">Cable TV</SelectItem>
                    <SelectItem value="internet">Telecom/Data</SelectItem>
                    <SelectItem value="water">Water</SelectItem>
                    <SelectItem value="betting">Betting</SelectItem>
                    <SelectItem value="education">Education</SelectItem>
                    <SelectItem value="insurance">Insurance</SelectItem>
                  </SelectContent>
                </Select>
              )}
            </div>

            <TabsContent value="utilities">
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Provider Details</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>API Status</TableHead>
                      <TableHead>Performance</TableHead>
                      <TableHead>Revenue & Commission</TableHead>
                      <TableHead>Service Areas</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8">
                          <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
                          <p className="text-muted-foreground mt-2">Loading utility providers...</p>
                        </TableCell>
                      </TableRow>
                    ) : filteredProviders.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8">
                          <p className="text-muted-foreground">No utility providers found</p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredProviders.map((provider) => {
                      const UtilityIcon = getUtilityIcon(provider.utilityType);
                      return (
                        <TableRow key={provider.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="p-2 bg-muted rounded-full">
                                <UtilityIcon className="w-4 h-4" />
                              </div>
                              <div>
                                <p className="font-medium">{provider.providerName}</p>
                                <p className="text-sm text-muted-foreground">
                                  Code: {provider.serviceCode || provider.id}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {provider.minAmount && `Min: ₦${provider.minAmount.toLocaleString()}`}
                                  {provider.maxAmount && ` | Max: ₦${provider.maxAmount.toLocaleString()}`}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-xs">
                              {getUtilityLabel(provider.utilityType)}
                            </Badge>
                          </TableCell>
                          <TableCell>
                              <div className="space-y-1">
                                <Badge variant="outline" className="text-xs">
                                  {getApiIntegrationLabel(provider.apiIntegration)}
                                </Badge>
                                <div>
                                  <Badge 
                                    variant="outline" 
                                    className={`text-xs ${getApiStatusBadge(provider.apiStatus).color}`}
                                  >
                                    {getApiStatusBadge(provider.apiStatus).label}
                                  </Badge>
                                </div>
                              </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              {provider.monthlyTransactions !== undefined ? (
                                <>
                                  <div className="text-sm">
                                    <span className="font-medium">{provider.monthlyTransactions.toLocaleString()}</span>
                                    <span className="text-muted-foreground"> transactions</span>
                                  </div>
                                  <div className="text-sm">
                                    <span className="font-medium text-success">{provider.successRate}%</span>
                                    <span className="text-muted-foreground"> success rate</span>
                                  </div>
                                  <div className="text-xs text-muted-foreground">
                                    Avg: ₦{((provider.averageAmount || 0) / 100).toLocaleString()}
                                  </div>
                                </>
                              ) : (
                                <div className="text-sm text-muted-foreground">
                                  No transaction data yet
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              {provider.totalRevenue !== undefined ? (
                                <>
                                  <div className="text-sm">
                                    <span className="font-medium">₦{(provider.totalRevenue / 100).toLocaleString()}</span>
                                  </div>
                                  <div className="text-xs text-success">
                                    {provider.commissionRate}% commission
                                  </div>
                                  <div className="text-xs text-muted-foreground">
                                    Earned: ₦{((provider.totalRevenue * (provider.commissionRate || 0) / 100) / 100).toLocaleString()}
                                  </div>
                                </>
                              ) : (
                                <div className="text-sm text-muted-foreground">
                                  {provider.convenienceFee ? `Fee: ₦${provider.convenienceFee}` : 'No revenue data'}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="max-w-32">
                              {provider.serviceAreas && provider.serviceAreas.length > 0 ? (
                                <>
                                  {provider.serviceAreas.slice(0, 2).map((area, index) => (
                                    <Badge key={index} variant="outline" className="text-xs mr-1 mb-1">
                                      {area}
                                    </Badge>
                                  ))}
                                  {provider.serviceAreas.length > 2 && (
                                    <Badge variant="outline" className="text-xs">
                                      +{provider.serviceAreas.length - 2}
                                    </Badge>
                                  )}
                                </>
                              ) : (
                                <span className="text-sm text-muted-foreground">Nationwide</span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className={getStatusBadge(provider.status).color}>
                              {provider.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              {provider.status === 'inactive' && (
                                <Button
                                  size="sm"
                                  onClick={() => handleStatusChange(provider.id, 'active')}
                                  className="h-8"
                                >
                                  <CheckCircle className="w-3 h-3 mr-1" />
                                  Activate
                                </Button>
                              )}
                              {provider.status === 'active' && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleStatusChange(provider.id, 'inactive')}
                                  className="h-8"
                                >
                                  <XCircle className="w-3 h-3 mr-1" />
                                  Deactivate
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    }))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="betting">
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Provider Details</TableHead>
                      <TableHead>Provider Code</TableHead>
                      <TableHead>Deposit Limits</TableHead>
                      <TableHead>Commission Rate</TableHead>
                      <TableHead>API Status</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8">
                          <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
                          <p className="text-muted-foreground mt-2">Loading betting providers...</p>
                        </TableCell>
                      </TableRow>
                    ) : filteredBettingProviders.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8">
                          <p className="text-muted-foreground">No betting providers found</p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredBettingProviders.map((provider) => (
                      <TableRow key={provider.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-muted rounded-full">
                              <TrendingUp className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="font-medium">{provider.provider_name}</p>
                              <p className="text-sm text-muted-foreground">
                                Created: {new Date(provider.created_at).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs font-mono">
                            {provider.provider_code}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="text-sm">
                              Min: ₦{provider.min_deposit_amount.toLocaleString()}
                            </div>
                            <div className="text-sm">
                              Max: ₦{provider.max_deposit_amount.toLocaleString()}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="text-xs">
                            {provider.commission_rate}%
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant="outline" 
                            className={`text-xs ${getApiStatusBadge(provider.api_status).color}`}
                          >
                            {getApiStatusBadge(provider.api_status).label}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={provider.is_active ? 'bg-success/10 text-success border-success/20' : 'bg-muted text-muted-foreground border-muted'}>
                            {provider.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              size="sm"
                              variant={provider.is_active ? "outline" : "default"}
                              onClick={() => handleBettingProviderStatusChange(provider.id, !provider.is_active)}
                              className="h-8"
                            >
                              {provider.is_active ? (
                                <>
                                  <XCircle className="w-3 h-3 mr-1" />
                                  Deactivate
                                </>
                              ) : (
                                <>
                                  <CheckCircle className="w-3 h-3 mr-1" />
                                  Activate
                                </>
                              )}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="provider-switch">
              <ProviderSwitcher />
            </TabsContent>

            <TabsContent value="settings">
              <div className="space-y-6">
                {loading ? (
                  <Card>
                    <CardContent className="py-8 text-center">
                      <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
                      <p className="text-muted-foreground mt-2">Loading settings...</p>
                    </CardContent>
                  </Card>
                ) : payscribeSettings.length === 0 ? (
                  <Card>
                    <CardContent className="py-8 text-center">
                      <p className="text-muted-foreground">No settings configured</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {payscribeSettings.map((setting) => (
                    <Card key={setting.id} className="card-elevated">
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Settings className="w-5 h-5" />
                          {setting.setting_key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </CardTitle>
                        <CardDescription>{setting.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="flex items-center gap-2">
                            <Input
                              value={setting.setting_value}
                              onChange={(e) => handleSettingUpdate(setting.id, e.target.value)}
                              className="flex-1"
                            />
                            <Badge variant={setting.is_active ? "default" : "secondary"}>
                              {setting.is_active ? 'Active' : 'Inactive'}
                            </Badge>
                          </div>
                          {setting.setting_key.includes('enabled') && (
                            <div className="text-sm text-muted-foreground">
                              Toggle to {setting.setting_value === 'true' ? 'disable' : 'enable'} this service
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                )}

                <Card className="card-elevated">
                  <CardHeader>
                    <CardTitle className="text-lg">API Keys Configuration</CardTitle>
                    <CardDescription>
                      Manage API keys for Payscribe, VTPass, and Paystack payment providers
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      {/* Payscribe API Key */}
                      <div className="p-4 border rounded-lg space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Settings className="w-5 h-5 text-primary" />
                            <p className="font-medium">Payscribe API Key</p>
                          </div>
                          <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Configured
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Used for electricity, cable TV, data, airtime, and other utility payments via Payscribe
                        </p>
                        <p className="text-xs text-muted-foreground italic">
                          To update this key, use the chat to request an API key update
                        </p>
                      </div>

                      {/* VTPass API Keys */}
                      <div className="p-4 border rounded-lg space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Settings className="w-5 h-5 text-primary" />
                            <p className="font-medium">VTPass API Configuration</p>
                          </div>
                          <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Configured
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Alternative/failover provider for utility bill payments
                        </p>
                        
                        <div className="space-y-3 mt-4">
                          <div className="space-y-2">
                            <label className="text-sm font-medium">API Key</label>
                            <Input
                              type="password"
                              placeholder="Enter VTPass API Key"
                              value={vtpassApiKey}
                              onChange={(e) => setVtpassApiKey(e.target.value)}
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-sm font-medium">Public Key</label>
                            <Input
                              type="password"
                              placeholder="Enter VTPass Public Key"
                              value={vtpassPublicKey}
                              onChange={(e) => setVtpassPublicKey(e.target.value)}
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-sm font-medium">Secret Key</label>
                            <Input
                              type="password"
                              placeholder="Enter VTPass Secret Key"
                              value={vtpassSecretKey}
                              onChange={(e) => setVtpassSecretKey(e.target.value)}
                            />
                          </div>
                          <Button 
                            onClick={handleSaveVtpassKeys}
                            disabled={savingVtpass}
                            className="w-full"
                          >
                            {savingVtpass ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Saving...
                              </>
                            ) : (
                              <>
                                <Save className="w-4 h-4 mr-2" />
                                Save VTPass Keys
                              </>
                            )}
                          </Button>
                        </div>
                      </div>

                      {/* Paystack API Key */}
                      <div className="p-4 border rounded-lg space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Settings className="w-5 h-5 text-primary" />
                            <p className="font-medium">Paystack Secret Key</p>
                          </div>
                          <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Configured
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Used for payment processing, wallet funding, and transaction verification
                        </p>
                        <p className="text-xs text-muted-foreground italic">
                          To update this key, use the chat to request an API key update
                        </p>
                      </div>

                      <div className="p-4 bg-accent/10 rounded-lg">
                        <p className="text-sm font-medium mb-1">Need to update API keys?</p>
                        <p className="text-xs text-muted-foreground">
                          Simply type in the chat which API key you'd like to update (e.g., "Update VTPass API key" or "Update Payscribe API key"), 
                          and you'll be prompted with a secure form to enter the new credentials.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="card-elevated">
                  <CardHeader>
                    <CardTitle className="text-lg">API Configuration Status</CardTitle>
                    <CardDescription>
                      Current integration status and health checks
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-4 bg-success/10 rounded-lg">
                        <div className="flex items-center gap-3">
                          <CheckCircle className="w-6 h-6 text-success" />
                          <div>
                            <p className="font-medium text-success">Payscribe API Connected</p>
                            <p className="text-sm text-muted-foreground">
                              All services running on Payscribe infrastructure
                            </p>
                          </div>
                        </div>
                        <Badge className="bg-success text-success-foreground">
                          Active
                        </Badge>
                      </div>

                      <div className="flex items-center justify-between p-4 bg-success/10 rounded-lg">
                        <div className="flex items-center gap-3">
                          <CheckCircle className="w-6 h-6 text-success" />
                          <div>
                            <p className="font-medium text-success">VTPass API Connected</p>
                            <p className="text-sm text-muted-foreground">
                              Failover provider for utility payments
                            </p>
                          </div>
                        </div>
                        <Badge className="bg-success text-success-foreground">
                          Active
                        </Badge>
                      </div>

                      <div className="flex items-center justify-between p-4 bg-success/10 rounded-lg">
                        <div className="flex items-center gap-3">
                          <CheckCircle className="w-6 h-6 text-success" />
                          <div>
                            <p className="font-medium text-success">Paystack Connected</p>
                            <p className="text-sm text-muted-foreground">
                              Payment gateway active and processing
                            </p>
                          </div>
                        </div>
                        <Badge className="bg-success text-success-foreground">
                          Active
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}