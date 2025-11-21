import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Star, 
  Settings, 
  Users, 
  TrendingUp, 
  Gift,
  Crown,
  Award,
  Plus,
  Edit,
  Eye,
  Search,
  Loader2
} from "lucide-react";

export default function AdminLoyaltyPoints() {
  const [loading, setLoading] = useState(true);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [settings, setSettings] = useState<any[]>([]);

  useEffect(() => {
    fetchLoyaltyData();
  }, []);

  const fetchLoyaltyData = async () => {
    try {
      setLoading(true);
      
      const [profilesRes, transactionsRes, settingsRes] = await Promise.all([
        supabase.from('user_loyalty_profiles').select('*').order('total_points_earned', { ascending: false }).limit(50),
        supabase.from('loyalty_transactions').select('*').order('created_at', { ascending: false }).limit(50),
        supabase.from('loyalty_settings').select('*').eq('is_active', true)
      ]);

      if (profilesRes.data) setProfiles(profilesRes.data);
      if (transactionsRes.data) setTransactions(transactionsRes.data);
      if (settingsRes.data) setSettings(settingsRes.data);
    } catch (error) {
      console.error('Error fetching loyalty data:', error);
    } finally {
      setLoading(false);
    }
  };

  const tierStats = {
    bronze: profiles.filter(p => p.current_tier === 'bronze').length,
    silver: profiles.filter(p => p.current_tier === 'silver').length,
    gold: profiles.filter(p => p.current_tier === 'gold').length,
    platinum: profiles.filter(p => p.current_tier === 'platinum').length,
  };

  const stats = {
    totalUsers: profiles.length,
    pointsDistributed: profiles.reduce((sum, p) => sum + (p.total_points_earned || 0), 0),
    pointsRedeemed: profiles.reduce((sum, p) => sum + ((p.total_points_earned || 0) - (p.current_points_balance || 0)), 0),
  };
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Loyalty Points Management</h1>
        <p className="text-muted-foreground">Manage loyalty points system, tiers, and user rewards</p>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Active Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <>
                <div className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">
                  Loyalty members
                </p>
              </>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Points Distributed</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <>
                <div className="text-2xl font-bold">{stats.pointsDistributed.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">
                  Total points earned
                </p>
              </>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Points Redeemed</CardTitle>
            <Gift className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <>
                <div className="text-2xl font-bold">{stats.pointsRedeemed.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">
                  Total redeemed
                </p>
              </>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Redemption Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {stats.pointsDistributed > 0 ? ((stats.pointsRedeemed / stats.pointsDistributed) * 100).toFixed(1) : 0}%
                </div>
                <p className="text-xs text-muted-foreground">
                  Redemption vs earned
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="tiers" className="space-y-6">
        <TabsList>
          <TabsTrigger value="tiers">Loyalty Tiers</TabsTrigger>
          <TabsTrigger value="settings">Points Settings</TabsTrigger>
          <TabsTrigger value="transactions">Recent Transactions</TabsTrigger>
          <TabsTrigger value="users">User Management</TabsTrigger>
        </TabsList>

        <TabsContent value="tiers" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Loyalty Tiers Configuration</h3>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Tier
            </Button>
          </div>
          
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card className="border-amber-200 bg-amber-50">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center">
                    <Award className="w-5 h-5 mr-2 text-amber-600" />
                    Bronze
                  </CardTitle>
                  <Badge variant="secondary">Entry Level</Badge>
                </div>
              </CardHeader>
              <CardContent>
                 <div className="space-y-2">
                  <p className="text-sm"><strong>Requirements:</strong> 0 - 4,999 points</p>
                  <p className="text-sm"><strong>Benefits:</strong> 1x points on purchases</p>
                  <p className="text-sm text-muted-foreground">{tierStats.bronze} users</p>
                  <Button size="sm" variant="outline" className="w-full mt-3">
                    <Edit className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-gray-300 bg-gray-50">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center">
                    <Award className="w-5 h-5 mr-2 text-gray-600" />
                    Silver
                  </CardTitle>
                  <Badge variant="secondary">Mid Tier</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="text-sm"><strong>Requirements:</strong> 5,000 - 19,999 points</p>
                  <p className="text-sm"><strong>Benefits:</strong> 1.2x points, priority support</p>
                  <p className="text-sm text-muted-foreground">{tierStats.silver} users</p>
                  <Button size="sm" variant="outline" className="w-full mt-3">
                    <Edit className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-yellow-300 bg-yellow-50">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center">
                    <Award className="w-5 h-5 mr-2 text-yellow-600" />
                    Gold
                  </CardTitle>
                  <Badge className="bg-yellow-100 text-yellow-800">Premium</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="text-sm"><strong>Requirements:</strong> 20,000 - 49,999 points</p>
                  <p className="text-sm"><strong>Benefits:</strong> 1.5x points, exclusive offers</p>
                  <p className="text-sm text-muted-foreground">{tierStats.gold} users</p>
                  <Button size="sm" variant="outline" className="w-full mt-3">
                    <Edit className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-purple-300 bg-purple-50">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center">
                    <Crown className="w-5 h-5 mr-2 text-purple-600" />
                    Platinum
                  </CardTitle>
                  <Badge className="bg-purple-100 text-purple-800">VIP</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="text-sm"><strong>Requirements:</strong> 50,000+ points</p>
                  <p className="text-sm"><strong>Benefits:</strong> 2x points, VIP concierge</p>
                  <p className="text-sm text-muted-foreground">{tierStats.platinum} users</p>
                  <Button size="sm" variant="outline" className="w-full mt-3">
                    <Edit className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="w-5 h-5 mr-2" />
                Points Configuration
              </CardTitle>
              <CardDescription>Configure how points are earned and spent</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="signup-bonus">Signup Bonus Points</Label>
                  <Input id="signup-bonus" defaultValue="1000" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="referral-bonus">Referral Bonus Points</Label>
                  <Input id="referral-bonus" defaultValue="2500" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="purchase-rate">Points per ₦1 spent</Label>
                  <Input id="purchase-rate" defaultValue="1" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="redemption-rate">₦1 = X points</Label>
                  <Input id="redemption-rate" defaultValue="100" />
                </div>
              </div>
              
              <div className="space-y-4">
                <h4 className="font-semibold">Activity-Based Points</h4>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="property-view">Property View</Label>
                    <Input id="property-view" defaultValue="5" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="inspection-book">Inspection Booking</Label>
                    <Input id="inspection-book" defaultValue="50" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="review-write">Write Review</Label>
                    <Input id="review-write" defaultValue="25" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="social-share">Social Share</Label>
                    <Input id="social-share" defaultValue="10" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="profile-complete">Complete Profile</Label>
                    <Input id="profile-complete" defaultValue="100" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="monthly-active">Monthly Active Bonus</Label>
                    <Input id="monthly-active" defaultValue="200" />
                  </div>
                </div>
              </div>
              
              <Button className="w-full">
                Save Configuration
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Recent Points Transactions</h3>
            <div className="flex space-x-2">
              <Select defaultValue="all">
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="earned">Points Earned</SelectItem>
                  <SelectItem value="redeemed">Points Redeemed</SelectItem>
                  <SelectItem value="expired">Points Expired</SelectItem>
                </SelectContent>
              </Select>
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search users..." className="pl-8 w-64" />
              </div>
            </div>
          </div>
          
          <Card>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Transaction Type</TableHead>
                    <TableHead>Points</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead>Balance After</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
                        <p className="text-muted-foreground mt-2">Loading transactions...</p>
                      </TableCell>
                    </TableRow>
                  ) : transactions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <p className="text-muted-foreground">No loyalty transactions found</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    transactions.map((transaction) => (
                      <TableRow key={transaction.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{transaction.user_id}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={
                            transaction.transaction_type === 'earning' ? 'bg-green-100 text-green-800' :
                            transaction.transaction_type === 'redemption' ? 'bg-red-100 text-red-800' :
                            'bg-blue-100 text-blue-800'
                          }>
                            {transaction.transaction_type}
                          </Badge>
                        </TableCell>
                        <TableCell>{transaction.points_amount > 0 ? '+' : ''}{transaction.points_amount}</TableCell>
                        <TableCell>{transaction.source || transaction.description}</TableCell>
                        <TableCell>{transaction.points_balance_after}</TableCell>
                        <TableCell>{new Date(transaction.created_at).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <Button size="sm" variant="ghost">
                            <Eye className="w-3 h-3" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">User Loyalty Management</h3>
            <div className="flex space-x-2">
              <Select defaultValue="all">
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Tiers</SelectItem>
                  <SelectItem value="bronze">Bronze</SelectItem>
                  <SelectItem value="silver">Silver</SelectItem>
                  <SelectItem value="gold">Gold</SelectItem>
                  <SelectItem value="platinum">Platinum</SelectItem>
                </SelectContent>
              </Select>
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search users..." className="pl-8 w-64" />
              </div>
            </div>
          </div>
          
          <Card>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Tier</TableHead>
                    <TableHead>Total Points</TableHead>
                    <TableHead>Available Points</TableHead>
                    <TableHead>Points to Next Tier</TableHead>
                    <TableHead>Member Since</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
                        <p className="text-muted-foreground mt-2">Loading users...</p>
                      </TableCell>
                    </TableRow>
                  ) : profiles.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <p className="text-muted-foreground">No loyalty program members found</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    profiles.map((profile) => (
                      <TableRow key={profile.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{profile.user_id}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={
                            profile.current_tier === 'platinum' ? 'bg-purple-100 text-purple-800' :
                            profile.current_tier === 'gold' ? 'bg-yellow-100 text-yellow-800' :
                            profile.current_tier === 'silver' ? 'bg-gray-100 text-gray-800' :
                            'bg-amber-100 text-amber-800'
                          }>
                            {profile.current_tier}
                          </Badge>
                        </TableCell>
                        <TableCell>{profile.total_points_earned?.toLocaleString() || 0}</TableCell>
                        <TableCell>{profile.current_points_balance?.toLocaleString() || 0}</TableCell>
                        <TableCell>{profile.next_tier_points_needed?.toLocaleString() || '-'}</TableCell>
                        <TableCell>{new Date(profile.created_at).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <Button size="sm" variant="outline">
                            Manage
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}