import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { KycTierBadge } from './KycTierBadge';
import { useToast } from '@/hooks/use-toast';
import { Shield, Users, TrendingUp, AlertTriangle, Edit, Check, X, Settings } from 'lucide-react';

type KycTier = 'tier_1_basic' | 'tier_2_business_lite' | 'tier_3_verified_business' | 'tier_4_enterprise';

interface UserWithTier {
  id: string;
  email: string;
  name?: string;
  kyc_tier: KycTier;
  created_at: string;
  wallet_balance?: number;
  daily_usage?: number;
}

interface TierLimits {
  tier: KycTier;
  wallet_balance_cap: number;
  daily_transaction_limit: number;
  can_use_escrow: boolean;
  can_use_rent_to_own: boolean;
  can_run_featured_ads: boolean;
  property_listing_limit?: number;
}

export const AdminKycLimitsDashboard = () => {
  const [users, setUsers] = useState<UserWithTier[]>([]);
  const [tierLimits, setTierLimits] = useState<TierLimits[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<UserWithTier | null>(null);
  const [selectedTier, setSelectedTier] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showEditLimits, setShowEditLimits] = useState(false);
  const [editingLimits, setEditingLimits] = useState<TierLimits | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchUsers();
    fetchTierLimits();
  }, []);

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select(`
          id, email, name, kyc_tier, created_at,
          wallets(balance),
          wallet_daily_usage(total_debited_today)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const processedUsers = data?.map((user: any) => ({
        id: user.id,
        email: user.email,
        name: user.name,
        kyc_tier: (user.kyc_tier || 'tier_1_basic') as KycTier,
        created_at: user.created_at,
        wallet_balance: user.wallets?.[0]?.balance || 0,
        daily_usage: user.wallet_daily_usage?.[0]?.total_debited_today || 0
      })) || [];

      setUsers(processedUsers);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast({
        title: "Error",
        description: "Failed to fetch users data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchTierLimits = async () => {
    try {
      const { data, error } = await supabase
        .from('kyc_tier_limits')
        .select('*')
        .order('tier');

      if (error) throw error;
      setTierLimits(data || []);
    } catch (error) {
      console.error('Error fetching tier limits:', error);
    }
  };

  const updateUserTier = async (userId: string, newTier: KycTier) => {
    try {
      const { error } = await supabase
        .from('users')
        .update({ kyc_tier: newTier })
        .eq('id', userId);

      if (error) throw error;

      // Send notification to user
      await supabase.functions.invoke('kyc-tier-notifications', {
        body: {
          user_id: userId,
          notification_type: 'upgrade_approved',
          new_tier: newTier,
          previous_tier: selectedUser?.kyc_tier
        }
      });

      toast({
        title: "Success",
        description: "User tier updated successfully",
      });

      fetchUsers();
      setSelectedUser(null);
    } catch (error) {
      console.error('Error updating user tier:', error);
      toast({
        title: "Error",
        description: "Failed to update user tier",
        variant: "destructive",
      });
    }
  };

  const updateTierLimits = async () => {
    try {
      if (!editingLimits) return;

      const { error } = await supabase
        .from('kyc_tier_limits')
        .update({
          wallet_balance_cap: editingLimits.wallet_balance_cap,
          daily_transaction_limit: editingLimits.daily_transaction_limit,
          can_use_escrow: editingLimits.can_use_escrow,
          can_use_rent_to_own: editingLimits.can_use_rent_to_own,
          can_run_featured_ads: editingLimits.can_run_featured_ads,
          property_listing_limit: editingLimits.property_listing_limit
        })
        .eq('tier', editingLimits.tier);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Tier limits updated successfully",
      });

      fetchTierLimits();
      setShowEditLimits(false);
      setEditingLimits(null);
    } catch (error) {
      console.error('Error updating tier limits:', error);
      toast({
        title: "Error",
        description: "Failed to update tier limits",
        variant: "destructive",
      });
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesTier = selectedTier === 'all' || user.kyc_tier === selectedTier;
    const matchesSearch = user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (user.name?.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesTier && matchesSearch;
  });

  const getTierStats = () => {
    const stats = {
      tier_1_basic: users.filter(u => u.kyc_tier === 'tier_1_basic').length,
      tier_2_business_lite: users.filter(u => u.kyc_tier === 'tier_2_business_lite').length,
      tier_3_verified_business: users.filter(u => u.kyc_tier === 'tier_3_verified_business').length,
      tier_4_enterprise: users.filter(u => u.kyc_tier === 'tier_4_enterprise').length,
    };
    return stats;
  };

  const tierStats = getTierStats();

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Tier 1 Users</p>
                <p className="text-2xl font-bold">{tierStats.tier_1_basic}</p>
              </div>
              <Users className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Tier 2 Users</p>
                <p className="text-2xl font-bold">{tierStats.tier_2_business_lite}</p>
              </div>
              <Users className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Tier 3 Users</p>
                <p className="text-2xl font-bold">{tierStats.tier_3_verified_business}</p>
              </div>
              <Users className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Tier 4 Users</p>
                <p className="text-2xl font-bold">{tierStats.tier_4_enterprise}</p>
              </div>
              <Users className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="users" className="w-full">
        <TabsList>
          <TabsTrigger value="users">User Management</TabsTrigger>
          <TabsTrigger value="limits">Tier Limits</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex gap-4">
                <Input
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="flex-1"
                />
                <Select value={selectedTier} onValueChange={setSelectedTier}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Tiers</SelectItem>
                    <SelectItem value="tier_1_basic">Tier 1 - Basic</SelectItem>
                    <SelectItem value="tier_2_business_lite">Tier 2 - Business Lite</SelectItem>
                    <SelectItem value="tier_3_verified_business">Tier 3 - Verified Business</SelectItem>
                    <SelectItem value="tier_4_enterprise">Tier 4 - Enterprise</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Users List */}
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="border-b">
                    <tr className="text-left">
                      <th className="p-4 font-medium">User</th>
                      <th className="p-4 font-medium">KYC Tier</th>
                      <th className="p-4 font-medium">Wallet Balance</th>
                      <th className="p-4 font-medium">Today's Usage</th>
                      <th className="p-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user) => (
                      <tr key={user.id} className="border-b hover:bg-muted/50">
                        <td className="p-4">
                          <div>
                            <p className="font-medium">{user.name || 'N/A'}</p>
                            <p className="text-sm text-muted-foreground">{user.email}</p>
                          </div>
                        </td>
                        <td className="p-4">
                          <KycTierBadge tier={user.kyc_tier} />
                        </td>
                        <td className="p-4">
                          <p className="font-mono">₦{user.wallet_balance?.toLocaleString() || '0'}</p>
                        </td>
                        <td className="p-4">
                          <p className="font-mono">₦{user.daily_usage?.toLocaleString() || '0'}</p>
                        </td>
                        <td className="p-4">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedUser(user)}
                          >
                            Manage
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="limits" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Tier Limits Configuration</h3>
            <Button
              onClick={() => setShowEditLimits(true)}
              variant="outline"
            >
              <Settings className="w-4 h-4 mr-2" />
              Edit Limits
            </Button>
          </div>

          <div className="grid gap-4">
            {tierLimits.map((limits) => (
              <Card key={limits.tier}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="space-y-4">
                      <KycTierBadge tier={limits.tier} />
                      
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Wallet Cap</p>
                          <p className="font-medium">₦{limits.wallet_balance_cap.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Daily Limit</p>
                          <p className="font-medium">₦{limits.daily_transaction_limit.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Property Listings</p>
                          <p className="font-medium">{limits.property_listing_limit || 'Unlimited'}</p>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Badge variant={limits.can_use_escrow ? "default" : "secondary"}>
                          {limits.can_use_escrow ? "✓" : "✗"} Escrow
                        </Badge>
                        <Badge variant={limits.can_use_rent_to_own ? "default" : "secondary"}>
                          {limits.can_use_rent_to_own ? "✓" : "✗"} Rent-to-Own
                        </Badge>
                        <Badge variant={limits.can_run_featured_ads ? "default" : "secondary"}>
                          {limits.can_run_featured_ads ? "✓" : "✗"} Featured Ads
                        </Badge>
                      </div>
                    </div>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setEditingLimits(limits);
                        setShowEditLimits(true);
                      }}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* User Management Dialog */}
      {selectedUser && (
        <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Manage User KYC Tier</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label>User</Label>
                <p className="font-medium">{selectedUser.name || selectedUser.email}</p>
              </div>

              <div>
                <Label>Current Tier</Label>
                <div className="mt-1">
                  <KycTierBadge tier={selectedUser.kyc_tier} />
                </div>
              </div>

              <div>
                <Label>Upgrade To</Label>
                <Select onValueChange={(value) => updateUserTier(selectedUser.id, value as KycTier)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select new tier" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tier_1_basic">Tier 1 - Basic</SelectItem>
                    <SelectItem value="tier_2_business_lite">Tier 2 - Business Lite</SelectItem>
                    <SelectItem value="tier_3_verified_business">Tier 3 - Verified Business</SelectItem>
                    <SelectItem value="tier_4_enterprise">Tier 4 - Enterprise</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Edit Limits Dialog */}
      {showEditLimits && editingLimits && (
        <Dialog open={showEditLimits} onOpenChange={setShowEditLimits}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Tier Limits</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <KycTierBadge tier={editingLimits.tier} />
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="wallet_cap">Wallet Balance Cap (₦)</Label>
                  <Input
                    id="wallet_cap"
                    type="number"
                    value={editingLimits.wallet_balance_cap}
                    onChange={(e) => setEditingLimits({
                      ...editingLimits,
                      wallet_balance_cap: parseInt(e.target.value)
                    })}
                  />
                </div>
                
                <div>
                  <Label htmlFor="daily_limit">Daily Transaction Limit (₦)</Label>
                  <Input
                    id="daily_limit"
                    type="number"
                    value={editingLimits.daily_transaction_limit}
                    onChange={(e) => setEditingLimits({
                      ...editingLimits,
                      daily_transaction_limit: parseInt(e.target.value)
                    })}
                  />
                </div>
              </div>

              <div className="flex gap-4 items-center">
                <Button
                  variant={editingLimits.can_use_escrow ? "default" : "outline"}
                  onClick={() => setEditingLimits({
                    ...editingLimits,
                    can_use_escrow: !editingLimits.can_use_escrow
                  })}
                >
                  {editingLimits.can_use_escrow ? <Check className="w-4 h-4 mr-2" /> : <X className="w-4 h-4 mr-2" />}
                  Escrow Access
                </Button>
                
                <Button
                  variant={editingLimits.can_use_rent_to_own ? "default" : "outline"}
                  onClick={() => setEditingLimits({
                    ...editingLimits,
                    can_use_rent_to_own: !editingLimits.can_use_rent_to_own
                  })}
                >
                  {editingLimits.can_use_rent_to_own ? <Check className="w-4 h-4 mr-2" /> : <X className="w-4 h-4 mr-2" />}
                  Rent-to-Own
                </Button>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowEditLimits(false)}>
                  Cancel
                </Button>
                <Button onClick={updateTierLimits}>
                  Save Changes
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};