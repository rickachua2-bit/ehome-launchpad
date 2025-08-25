import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Shield, 
  Users, 
  Search, 
  Settings, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  FileText,
  Clock,
  TrendingUp,
  Eye
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { KycTier } from '@/hooks/useKycTiers';

interface UserKycInfo {
  id: string;
  name: string;
  email: string;
  role: string;
  kyc_tier: KycTier;
  verification_status: string;
  is_verified: boolean;
  created_at: string;
  company_name?: string;
  phone?: string;
  documents_count: number;
  last_document_upload?: string;
}

interface KycStats {
  total_users: number;
  tier_1_count: number;
  tier_2_count: number;
  tier_3_count: number;
  tier_4_count: number;
  pending_verifications: number;
  verified_users: number;
}

export const KycTierManagement: React.FC = () => {
  const [users, setUsers] = useState<UserKycInfo[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<UserKycInfo[]>([]);
  const [stats, setStats] = useState<KycStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [filterTier, setFilterTier] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const { toast } = useToast();

  useEffect(() => {
    loadKycData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [users, searchTerm, filterRole, filterTier, filterStatus]);

  const loadKycData = async () => {
    try {
      setLoading(true);
      
      // Load users with KYC information
      const { data: usersData, error: usersError } = await supabase
        .from('users')
        .select(`
          id,
          name,
          email,
          role,
          kyc_tier,
          verification_status,
          is_verified,
          created_at,
          company_name,
          phone
        `)
        .in('role', ['agent', 'developer'])
        .order('created_at', { ascending: false });

      if (usersError) throw usersError;

      // Get document counts for each user
      const userIds = usersData?.map(u => u.id) || [];
      const { data: documentsData, error: docsError } = await supabase
        .from('user_documents')
        .select('user_id, created_at')
        .in('user_id', userIds);

      if (docsError) throw docsError;

      // Process user data with document counts
      const processedUsers: UserKycInfo[] = (usersData || []).map(user => {
        const userDocs = documentsData?.filter(doc => doc.user_id === user.id) || [];
        const lastDoc = userDocs.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0];
        
        return {
          ...user,
          documents_count: userDocs.length,
          last_document_upload: lastDoc?.created_at
        };
      });

      setUsers(processedUsers);

      // Calculate stats
      const stats: KycStats = {
        total_users: processedUsers.length,
        tier_1_count: processedUsers.filter(u => u.kyc_tier === 'tier_1_basic').length,
        tier_2_count: processedUsers.filter(u => u.kyc_tier === 'tier_2_business_lite').length,
        tier_3_count: processedUsers.filter(u => u.kyc_tier === 'tier_3_verified_business').length,
        tier_4_count: processedUsers.filter(u => u.kyc_tier === 'tier_4_enterprise').length,
        pending_verifications: processedUsers.filter(u => u.verification_status === 'pending' || u.verification_status === 'documents_submitted').length,
        verified_users: processedUsers.filter(u => u.is_verified).length
      };

      setStats(stats);
    } catch (error) {
      console.error('Error loading KYC data:', error);
      toast({
        title: "Error",
        description: "Failed to load KYC data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = users;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(user => 
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.company_name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Role filter
    if (filterRole !== 'all') {
      filtered = filtered.filter(user => user.role === filterRole);
    }

    // Tier filter
    if (filterTier !== 'all') {
      filtered = filtered.filter(user => user.kyc_tier === filterTier);
    }

    // Status filter
    if (filterStatus !== 'all') {
      if (filterStatus === 'verified') {
        filtered = filtered.filter(user => user.is_verified);
      } else if (filterStatus === 'pending') {
        filtered = filtered.filter(user => ['pending', 'documents_submitted'].includes(user.verification_status));
      } else if (filterStatus === 'rejected') {
        filtered = filtered.filter(user => user.verification_status === 'rejected');
      }
    }

    setFilteredUsers(filtered);
  };

  const updateUserTier = async (userId: string, newTier: KycTier, reason?: string) => {
    try {
      const { error } = await supabase
        .from('users')
        .update({ 
          kyc_tier: newTier,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId);

      if (error) throw error;

      // Log the tier change
      await supabase
        .from('kyc_tier_upgrade_requests')
        .insert({
          user_id: userId,
          current_tier: users.find(u => u.id === userId)?.kyc_tier || 'tier_1_basic',
          requested_tier: newTier,
          request_status: 'approved_by_admin',
          admin_notes: reason || 'Manually updated by admin',
          processed_at: new Date().toISOString()
        });

      toast({
        title: "Tier Updated",
        description: `User tier successfully updated to ${newTier.replace('_', ' ').replace('tier', 'Tier')}`,
      });

      await loadKycData();
    } catch (error) {
      console.error('Error updating tier:', error);
      toast({
        title: "Error",
        description: "Failed to update user tier",
        variant: "destructive"
      });
    }
  };

  const updateVerificationStatus = async (userId: string, status: string, reason?: string) => {
    try {
      const { error } = await supabase
        .from('users')
        .update({ 
          verification_status: status,
          is_verified: status === 'approved',
          updated_at: new Date().toISOString()
        })
        .eq('id', userId);

      if (error) throw error;

      toast({
        title: "Status Updated",
        description: `Verification status updated to ${status}`,
      });

      await loadKycData();
    } catch (error) {
      console.error('Error updating status:', error);
      toast({
        title: "Error",
        description: "Failed to update verification status",
        variant: "destructive"
      });
    }
  };

  const getTierBadgeVariant = (tier: KycTier) => {
    switch (tier) {
      case 'tier_1_basic': return 'secondary';
      case 'tier_2_business_lite': return 'default';
      case 'tier_3_verified_business': return 'default';
      case 'tier_4_enterprise': return 'default';
      default: return 'secondary';
    }
  };

  const getTierColor = (tier: KycTier) => {
    switch (tier) {
      case 'tier_1_basic': return 'text-gray-600';
      case 'tier_2_business_lite': return 'text-blue-600';
      case 'tier_3_verified_business': return 'text-green-600';
      case 'tier_4_enterprise': return 'text-purple-600';
      default: return 'text-gray-600';
    }
  };

  const formatTierName = (tier: KycTier) => {
    return tier.replace('_', ' ').replace('tier', 'Tier').replace(/\b\w/g, l => l.toUpperCase());
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <Shield className="w-8 h-8 animate-pulse mx-auto mb-2" />
          <p>Loading KYC data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="w-6 h-6" />
            KYC Tier Management
          </h1>
          <p className="text-muted-foreground">Manage agent and developer verification tiers</p>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Users className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-sm font-medium">Total Users</p>
                  <p className="text-2xl font-bold">{stats.total_users}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <div>
                  <p className="text-sm font-medium">Verified</p>
                  <p className="text-2xl font-bold">{stats.verified_users}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Clock className="w-5 h-5 text-amber-600" />
                <div>
                  <p className="text-sm font-medium">Pending</p>
                  <p className="text-2xl font-bold">{stats.pending_verifications}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-purple-600" />
                <div>
                  <p className="text-sm font-medium">Tier 3+ Users</p>
                  <p className="text-2xl font-bold">{stats.tier_3_count + stats.tier_4_count}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Role</Label>
              <Select value={filterRole} onValueChange={setFilterRole}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="agent">Agents</SelectItem>
                  <SelectItem value="developer">Developers</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>KYC Tier</Label>
              <Select value={filterTier} onValueChange={setFilterTier}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Tiers</SelectItem>
                  <SelectItem value="tier_1_basic">Tier 1 - Basic</SelectItem>
                  <SelectItem value="tier_2_business_lite">Tier 2 - Business</SelectItem>
                  <SelectItem value="tier_3_verified_business">Tier 3 - Verified</SelectItem>
                  <SelectItem value="tier_4_enterprise">Tier 4 - Enterprise</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="verified">Verified</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Users ({filteredUsers.length})</span>
            <Button onClick={loadKycData} variant="outline" size="sm">
              <Settings className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredUsers.map((user) => (
              <div key={user.id} className="border rounded-lg p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <h3 className="font-medium">{user.name}</h3>
                      <Badge variant="outline" className="text-xs">
                        {user.role === 'agent' ? 'Agent' : 'Developer'}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                    {user.company_name && (
                      <p className="text-sm text-muted-foreground">{user.company_name}</p>
                    )}
                    <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                      <span>Joined: {new Date(user.created_at).toLocaleDateString()}</span>
                      <span>Documents: {user.documents_count}</span>
                      {user.last_document_upload && (
                        <span>Last Upload: {new Date(user.last_document_upload).toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Badge variant={getTierBadgeVariant(user.kyc_tier)} className={getTierColor(user.kyc_tier)}>
                      {formatTierName(user.kyc_tier)}
                    </Badge>
                    {user.is_verified ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : user.verification_status === 'pending' || user.verification_status === 'documents_submitted' ? (
                      <Clock className="w-5 h-5 text-amber-600" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600" />
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t">
                  <div className="flex items-center space-x-2">
                    <Select
                      value={user.kyc_tier}
                      onValueChange={(value) => updateUserTier(user.id, value as KycTier)}
                    >
                      <SelectTrigger className="w-48">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="tier_1_basic">Tier 1 - Basic</SelectItem>
                        <SelectItem value="tier_2_business_lite">Tier 2 - Business</SelectItem>
                        <SelectItem value="tier_3_verified_business">Tier 3 - Verified</SelectItem>
                        <SelectItem value="tier_4_enterprise">Tier 4 - Enterprise</SelectItem>
                      </SelectContent>
                    </Select>

                    <Select
                      value={user.verification_status}
                      onValueChange={(value) => updateVerificationStatus(user.id, value)}
                    >
                      <SelectTrigger className="w-36">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="approved">Approved</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button variant="outline" size="sm">
                    <Eye className="w-4 h-4 mr-2" />
                    View Details
                  </Button>
                </div>
              </div>
            ))}

            {filteredUsers.length === 0 && (
              <div className="text-center py-8">
                <Users className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                <p className="text-muted-foreground">No users found matching your filters</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};