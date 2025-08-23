import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Zap, 
  Search, 
  Wifi, 
  Droplets, 
  Tv, 
  CheckCircle, 
  XCircle, 
  Eye,
  DollarSign,
  TrendingUp,
  Users,
  AlertTriangle,
  Settings
} from 'lucide-react';

interface UtilityProvider {
  id: string;
  providerName: string;
  utilityType: 'electricity' | 'water' | 'cable_tv' | 'internet' | 'waste_management';
  apiIntegration: 'vtpass' | 'onepipe' | 'flutterwave' | 'paystack' | 'direct';
  status: 'active' | 'inactive' | 'maintenance' | 'suspended';
  monthlyTransactions: number;
  totalRevenue: number;
  commissionRate: number;
  averageAmount: number;
  successRate: number;
  serviceAreas: string[];
  lastSync: string;
  apiStatus: 'connected' | 'disconnected' | 'error';
}

const mockProviders: UtilityProvider[] = [
  {
    id: '1',
    providerName: 'PHCN (Port Harcourt Electricity)',
    utilityType: 'electricity',
    apiIntegration: 'vtpass',
    status: 'active',
    monthlyTransactions: 8945,
    totalRevenue: 4250000000, // ₦42.5M in kobo
    commissionRate: 2.5,
    averageAmount: 1250000, // ₦12.5k in kobo
    successRate: 94.2,
    serviceAreas: ['Lagos', 'Ogun', 'Port Harcourt'],
    lastSync: '2025-01-22T10:30:00Z',
    apiStatus: 'connected'
  },
  {
    id: '2',
    providerName: 'Lagos Water Corporation (LWC)',
    utilityType: 'water',
    apiIntegration: 'onepipe',
    status: 'active',
    monthlyTransactions: 3247,
    totalRevenue: 890000000, // ₦8.9M in kobo
    commissionRate: 3.0,
    averageAmount: 850000, // ₦8.5k in kobo
    successRate: 91.8,
    serviceAreas: ['Lagos', 'Ogun'],
    lastSync: '2025-01-22T09:45:00Z',
    apiStatus: 'connected'
  },
  {
    id: '3',
    providerName: 'DStv Nigeria',
    utilityType: 'cable_tv',
    apiIntegration: 'vtpass',
    status: 'active',
    monthlyTransactions: 15678,
    totalRevenue: 2100000000, // ₦21M in kobo
    commissionRate: 1.8,
    averageAmount: 650000, // ₦6.5k in kobo
    successRate: 97.5,
    serviceAreas: ['Nationwide'],
    lastSync: '2025-01-22T11:15:00Z',
    apiStatus: 'connected'
  },
  {
    id: '4',
    providerName: 'MTN Data Services',
    utilityType: 'internet',
    apiIntegration: 'flutterwave',
    status: 'active',
    monthlyTransactions: 23456,
    totalRevenue: 1650000000, // ₦16.5M in kobo
    commissionRate: 2.0,
    averageAmount: 350000, // ₦3.5k in kobo
    successRate: 95.8,
    serviceAreas: ['Nationwide'],
    lastSync: '2025-01-22T10:45:00Z',
    apiStatus: 'connected'
  },
  {
    id: '5',
    providerName: 'LAWMA Waste Management',
    utilityType: 'waste_management',
    apiIntegration: 'direct',
    status: 'maintenance',
    monthlyTransactions: 1234,
    totalRevenue: 125000000, // ₦1.25M in kobo
    commissionRate: 4.0,
    averageAmount: 450000, // ₦4.5k in kobo
    successRate: 88.3,
    serviceAreas: ['Lagos'],
    lastSync: '2025-01-21T14:20:00Z',
    apiStatus: 'error'
  }
];

export function AdminUtilitiesManagement() {
  const [providers, setProviders] = useState<UtilityProvider[]>(mockProviders);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  const filteredProviders = providers.filter(provider => {
    const matchesSearch = provider.providerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         provider.utilityType.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || provider.status === statusFilter;
    const matchesType = typeFilter === 'all' || provider.utilityType === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const handleStatusChange = (providerId: string, newStatus: 'active' | 'inactive' | 'maintenance' | 'suspended') => {
    setProviders(prevProviders =>
      prevProviders.map(provider =>
        provider.id === providerId ? { ...provider, status: newStatus } : provider
      )
    );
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
      water: Droplets,
      cable_tv: Tv,
      internet: Wifi,
      waste_management: AlertTriangle
    };
    return icons[type as keyof typeof icons] || Zap;
  };

  const getUtilityLabel = (type: string) => {
    const labels = {
      electricity: 'Electricity',
      water: 'Water',
      cable_tv: 'Cable TV',
      internet: 'Internet/Data',
      waste_management: 'Waste Management'
    };
    return labels[type as keyof typeof labels] || type;
  };

  const getApiStatusBadge = (status: string) => {
    const statusConfig = {
      connected: { color: 'bg-success/10 text-success border-success/20', label: 'Connected' },
      disconnected: { color: 'bg-muted text-muted-foreground border-muted', label: 'Disconnected' },
      error: { color: 'bg-destructive/10 text-destructive border-destructive/20', label: 'Error' }
    };
    
    return statusConfig[status as keyof typeof statusConfig] || statusConfig.disconnected;
  };

  // Summary stats
  const stats = {
    totalProviders: providers.length,
    activeProviders: providers.filter(p => p.status === 'active').length,
    monthlyTransactions: providers.reduce((sum, p) => sum + p.monthlyTransactions, 0),
    totalRevenue: providers.reduce((sum, p) => sum + p.totalRevenue, 0),
    averageSuccessRate: providers.reduce((sum, p) => sum + p.successRate, 0) / providers.length,
    commissionsEarned: providers.reduce((sum, p) => sum + (p.totalRevenue * p.commissionRate / 100), 0)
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
                <p className="text-2xl font-bold">{stats.totalProviders}</p>
              </div>
              <Zap className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-2xl font-bold text-success">{stats.activeProviders}</p>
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
                <p className="text-2xl font-bold">{stats.monthlyTransactions.toLocaleString()}</p>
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
                <p className="text-2xl font-bold">₦{(stats.totalRevenue / 100).toLocaleString()}</p>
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
                <p className="text-2xl font-bold">{stats.averageSuccessRate.toFixed(1)}%</p>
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
                <p className="text-2xl font-bold">₦{(stats.commissionsEarned / 100).toLocaleString()}</p>
              </div>
              <DollarSign className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5" />
            Utilities Provider Management
          </CardTitle>
          <CardDescription>
            Manage utility bill providers, API integrations (VTPass, OnePipe), and monitor transaction performance
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search providers by name or utility type..."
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
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="electricity">Electricity</SelectItem>
                <SelectItem value="water">Water</SelectItem>
                <SelectItem value="cable_tv">Cable TV</SelectItem>
                <SelectItem value="internet">Internet/Data</SelectItem>
                <SelectItem value="waste_management">Waste Management</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Providers Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Provider Details</TableHead>
                  <TableHead>Utility Type</TableHead>
                  <TableHead>API Integration</TableHead>
                  <TableHead>Performance</TableHead>
                  <TableHead>Revenue & Commission</TableHead>
                  <TableHead>Service Areas</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProviders.map((provider) => {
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
                              Last sync: {new Date(provider.lastSync).toLocaleString()}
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
                            {provider.apiIntegration.toUpperCase()}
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
                          <div className="text-sm">
                            <span className="font-medium">{provider.monthlyTransactions.toLocaleString()}</span>
                            <span className="text-muted-foreground"> transactions</span>
                          </div>
                          <div className="text-sm">
                            <span className="font-medium text-success">{provider.successRate}%</span>
                            <span className="text-muted-foreground"> success rate</span>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Avg: ₦{(provider.averageAmount / 100).toLocaleString()}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="text-sm">
                            <span className="font-medium">₦{(provider.totalRevenue / 100).toLocaleString()}</span>
                          </div>
                          <div className="text-xs text-success">
                            {provider.commissionRate}% commission
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Earned: ₦{((provider.totalRevenue * provider.commissionRate / 100) / 100).toLocaleString()}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-32">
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
                              onClick={() => handleStatusChange(provider.id, 'maintenance')}
                              className="h-8"
                            >
                              <Settings className="w-3 h-3 mr-1" />
                              Maintenance
                            </Button>
                          )}
                          {provider.status === 'maintenance' && (
                            <Button
                              size="sm"
                              onClick={() => handleStatusChange(provider.id, 'active')}
                              className="h-8"
                            >
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Activate
                            </Button>
                          )}
                          <Button size="sm" variant="outline" className="h-8">
                            <Eye className="w-3 h-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}