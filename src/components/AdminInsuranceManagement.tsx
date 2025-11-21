import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Shield, 
  Search, 
  FileText, 
  CheckCircle, 
  XCircle, 
  Eye,
  DollarSign,
  TrendingUp,
  Users,
  AlertCircle,
  Clock,
  Home,
  Loader2
} from 'lucide-react';

interface InsuranceProvider {
  id: string;
  providerName: string;
  shortName: string;
  category: 'homeowners' | 'renters' | 'household_items' | 'security_systems';
  status: 'active' | 'inactive' | 'suspended';
  monthlyPolicies: number;
  totalPremiums: number;
  activeClaims: number;
  claimsProcessed: number;
  claimsApprovalRate: number;
  averagePremium: number;
  licenseNumber: string;
  establishedYear: number;
  rating: number;
  lastAudit: string;
  isVerified: boolean;
}

interface InsuranceClaim {
  id: string;
  claimNumber: string;
  policyHolder: string;
  providerName: string;
  claimType: string;
  claimAmount: number;
  status: 'pending' | 'approved' | 'rejected' | 'under_review';
  submittedDate: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
}

export function AdminInsuranceManagement() {
  const [providers, setProviders] = useState<InsuranceProvider[]>([]);
  const [claims, setClaims] = useState<InsuranceClaim[]>([]);
  const [activeTab, setActiveTab] = useState<'providers' | 'claims'>('providers');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  // Simulate loading
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const filteredProviders = providers.filter(provider => {
    const matchesSearch = provider.providerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         provider.shortName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || provider.status === statusFilter;
    const matchesCategory = categoryFilter === 'all' || provider.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const filteredClaims = claims.filter(claim => {
    const matchesSearch = claim.claimNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         claim.policyHolder.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         claim.providerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || claim.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleProviderStatusChange = (providerId: string, newStatus: 'active' | 'inactive' | 'suspended') => {
    setProviders(prevProviders =>
      prevProviders.map(provider =>
        provider.id === providerId ? { ...provider, status: newStatus } : provider
      )
    );
  };

  const handleClaimStatusChange = (claimId: string, newStatus: 'approved' | 'rejected') => {
    setClaims(prevClaims =>
      prevClaims.map(claim =>
        claim.id === claimId ? { ...claim, status: newStatus } : claim
      )
    );
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      active: { color: 'bg-success/10 text-success border-success/20' },
      inactive: { color: 'bg-muted text-muted-foreground border-muted' },
      suspended: { color: 'bg-destructive/10 text-destructive border-destructive/20' },
      approved: { color: 'bg-success/10 text-success border-success/20' },
      rejected: { color: 'bg-destructive/10 text-destructive border-destructive/20' },
      pending: { color: 'bg-accent/10 text-accent border-accent/20' },
      under_review: { color: 'bg-primary/10 text-primary border-primary/20' }
    };
    
    return statusConfig[status as keyof typeof statusConfig] || statusConfig.inactive;
  };

  const getCategoryLabel = (category: string) => {
    const categories = {
      homeowners: 'Homeowners Insurance',
      renters: 'Renters Insurance',
      household_items: 'Household Items',
      security_systems: 'Security Systems'
    };
    return categories[category as keyof typeof categories] || category;
  };

  const getPriorityBadge = (priority: string) => {
    const priorityConfig = {
      low: { color: 'bg-muted text-muted-foreground border-muted' },
      medium: { color: 'bg-accent/10 text-accent border-accent/20' },
      high: { color: 'bg-primary/10 text-primary border-primary/20' },
      critical: { color: 'bg-destructive/10 text-destructive border-destructive/20' }
    };
    
    return priorityConfig[priority as keyof typeof priorityConfig] || priorityConfig.low;
  };

  // Summary stats
  const stats = {
    totalProviders: providers.length,
    activeProviders: providers.filter(p => p.status === 'active').length,
    totalPolicies: providers.reduce((sum, p) => sum + p.monthlyPolicies, 0),
    totalPremiums: providers.reduce((sum, p) => sum + p.totalPremiums, 0),
    activeClaims: claims.filter(c => c.status === 'pending' || c.status === 'under_review').length,
    totalClaimsValue: claims.reduce((sum, c) => sum + c.claimAmount, 0)
  };

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Insurance Providers</p>
                <p className="text-2xl font-bold">{stats.totalProviders}</p>
              </div>
              <Shield className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Providers</p>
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
                <p className="text-sm text-muted-foreground">Active Policies</p>
                <p className="text-2xl font-bold">{stats.totalPolicies.toLocaleString()}</p>
              </div>
              <FileText className="w-8 h-8 text-accent" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Premium Revenue</p>
                <p className="text-2xl font-bold">₦{(stats.totalPremiums / 100).toLocaleString()}</p>
              </div>
              <DollarSign className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Claims</p>
                <p className="text-2xl font-bold text-accent">{stats.activeClaims}</p>
              </div>
              <AlertCircle className="w-8 h-8 text-accent" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Claims Value</p>
                <p className="text-2xl font-bold">₦{(stats.totalClaimsValue / 100).toLocaleString()}</p>
              </div>
              <DollarSign className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 border-b">
        <Button
          variant={activeTab === 'providers' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('providers')}
          className="text-sm"
        >
          <Shield className="w-4 h-4 mr-2" />
          Insurance Providers
        </Button>
        <Button
          variant={activeTab === 'claims' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('claims')}
          className="text-sm"
        >
          <FileText className="w-4 h-4 mr-2" />
          Claims Management
        </Button>
      </div>

      {activeTab === 'providers' && (
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Insurance Provider Management
            </CardTitle>
            <CardDescription>
              Manage insurance providers (Leadway, AIICO, AXA Mansard) and monitor their performance
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search providers by name..."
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
                  <SelectItem value="suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="homeowners">Homeowners</SelectItem>
                  <SelectItem value="renters">Renters</SelectItem>
                  <SelectItem value="household_items">Household Items</SelectItem>
                  <SelectItem value="security_systems">Security Systems</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Provider Details</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Performance</TableHead>
                    <TableHead>Claims & Approval</TableHead>
                    <TableHead>Revenue</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
                        <p className="text-muted-foreground mt-2">Loading insurance providers...</p>
                      </TableCell>
                    </TableRow>
                  ) : filteredProviders.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <p className="text-muted-foreground">No insurance providers found</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredProviders.map((provider) => (
                    <TableRow key={provider.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-muted rounded-full">
                            <Shield className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-medium">{provider.providerName}</p>
                            <p className="text-sm text-muted-foreground">
                              License: {provider.licenseNumber}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline" className="text-xs">
                                Est. {provider.establishedYear}
                              </Badge>
                              {provider.isVerified && (
                                <Badge variant="outline" className="text-xs border-success text-success">
                                  Verified
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {getCategoryLabel(provider.category)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="text-sm">
                            <span className="font-medium">{provider.monthlyPolicies.toLocaleString()}</span>
                            <span className="text-muted-foreground"> policies</span>
                          </div>
                          <div className="flex items-center gap-1 text-sm">
                            <span className="text-accent">★</span>
                            {provider.rating}/5.0
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Last audit: {new Date(provider.lastAudit).toLocaleDateString()}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="text-sm">
                            <span className="font-medium text-accent">{provider.activeClaims}</span>
                            <span className="text-muted-foreground"> active</span>
                          </div>
                          <div className="text-sm">
                            <span className="font-medium">{provider.claimsProcessed}</span>
                            <span className="text-muted-foreground"> processed</span>
                          </div>
                          <div className="text-xs text-success">
                            {provider.claimsApprovalRate}% approved
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="text-sm font-medium">
                            ₦{(provider.totalPremiums / 100).toLocaleString()}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Avg: ₦{(provider.averagePremium / 100).toLocaleString()}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-success">
                            <TrendingUp className="w-3 h-3" />
                            +18.5%
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusBadge(provider.status).color}>
                          {provider.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          {provider.status === 'suspended' && (
                            <Button
                              size="sm"
                              onClick={() => handleProviderStatusChange(provider.id, 'active')}
                              className="h-8"
                            >
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Reactivate
                            </Button>
                          )}
                          {provider.status === 'active' && (
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleProviderStatusChange(provider.id, 'suspended')}
                              className="h-8"
                            >
                              <XCircle className="w-3 h-3 mr-1" />
                              Suspend
                            </Button>
                          )}
                          <Button size="sm" variant="outline" className="h-8">
                            <Eye className="w-3 h-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'claims' && (
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Insurance Claims Management
            </CardTitle>
            <CardDescription>
              Review and approve/reject insurance claims from Nigerian policyholders
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search claims by number, policyholder, or provider..."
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
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="under_review">Under Review</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Claim Details</TableHead>
                    <TableHead>Policy Holder</TableHead>
                    <TableHead>Provider</TableHead>
                    <TableHead>Claim Amount</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
                        <p className="text-muted-foreground mt-2">Loading insurance claims...</p>
                      </TableCell>
                    </TableRow>
                  ) : filteredClaims.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <p className="text-muted-foreground">No insurance claims found</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredClaims.map((claim) => (
                    <TableRow key={claim.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{claim.claimNumber}</p>
                          <p className="text-sm font-medium text-primary">{claim.claimType}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {claim.description}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Submitted: {new Date(claim.submittedDate).toLocaleDateString()}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="p-2 bg-muted rounded-full">
                            <Users className="w-3 h-3" />
                          </div>
                          <span className="font-medium">{claim.policyHolder}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {claim.providerName}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium text-lg">
                          ₦{(claim.claimAmount / 100).toLocaleString()}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getPriorityBadge(claim.priority).color}>
                          {claim.priority}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusBadge(claim.status).color}>
                          {claim.status.replace('_', ' ')}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          {(claim.status === 'pending' || claim.status === 'under_review') && (
                            <>
                              <Button
                                size="sm"
                                onClick={() => handleClaimStatusChange(claim.id, 'approved')}
                                className="h-8"
                              >
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleClaimStatusChange(claim.id, 'rejected')}
                                className="h-8"
                              >
                                <XCircle className="w-3 h-3 mr-1" />
                                Reject
                              </Button>
                            </>
                          )}
                          <Button size="sm" variant="outline" className="h-8">
                            <Eye className="w-3 h-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}