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
  Search
} from "lucide-react";

export default function AdminLoyaltyPoints() {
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
            <div className="text-2xl font-bold">2,847</div>
            <p className="text-xs text-muted-foreground">
              +12% from last month
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Points Distributed</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,234,567</div>
            <p className="text-xs text-muted-foreground">
              +8.2% from last month
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Points Redeemed</CardTitle>
            <Gift className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">567,890</div>
            <p className="text-xs text-muted-foreground">
              +15.3% from last month
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Redemption Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">46%</div>
            <p className="text-xs text-muted-foreground">
              +2.1% from last month
            </p>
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
                  <p className="text-sm text-muted-foreground">847 users</p>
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
                  <p className="text-sm text-muted-foreground">1,245 users</p>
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
                  <p className="text-sm text-muted-foreground">623 users</p>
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
                  <p className="text-sm text-muted-foreground">132 users</p>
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
                  <TableRow>
                    <TableCell>
                      <div>
                        <p className="font-medium">John Doe</p>
                        <p className="text-sm text-muted-foreground">john@example.com</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-green-100 text-green-800">Earned</Badge>
                    </TableCell>
                    <TableCell>+250</TableCell>
                    <TableCell>Property Purchase</TableCell>
                    <TableCell>12,750</TableCell>
                    <TableCell>2024-01-20</TableCell>
                    <TableCell>
                      <Button size="sm" variant="ghost">
                        <Eye className="w-3 h-3" />
                      </Button>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <div>
                        <p className="font-medium">Sarah Smith</p>
                        <p className="text-sm text-muted-foreground">sarah@example.com</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-red-100 text-red-800">Redeemed</Badge>
                    </TableCell>
                    <TableCell>-500</TableCell>
                    <TableCell>Discount Redemption</TableCell>
                    <TableCell>8,200</TableCell>
                    <TableCell>2024-01-19</TableCell>
                    <TableCell>
                      <Button size="sm" variant="ghost">
                        <Eye className="w-3 h-3" />
                      </Button>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <div>
                        <p className="font-medium">Mike Johnson</p>
                        <p className="text-sm text-muted-foreground">mike@example.com</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-blue-100 text-blue-800">Bonus</Badge>
                    </TableCell>
                    <TableCell>+2,500</TableCell>
                    <TableCell>Referral Bonus</TableCell>
                    <TableCell>15,300</TableCell>
                    <TableCell>2024-01-19</TableCell>
                    <TableCell>
                      <Button size="sm" variant="ghost">
                        <Eye className="w-3 h-3" />
                      </Button>
                    </TableCell>
                  </TableRow>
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
                  <TableRow>
                    <TableCell>
                      <div>
                        <p className="font-medium">Alice Cooper</p>
                        <p className="text-sm text-muted-foreground">alice@example.com</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-purple-100 text-purple-800">Platinum</Badge>
                    </TableCell>
                    <TableCell>67,450</TableCell>
                    <TableCell>12,300</TableCell>
                    <TableCell>-</TableCell>
                    <TableCell>2023-03-15</TableCell>
                    <TableCell>
                      <Button size="sm" variant="outline">
                        Manage
                      </Button>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <div>
                        <p className="font-medium">Bob Wilson</p>
                        <p className="text-sm text-muted-foreground">bob@example.com</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-yellow-100 text-yellow-800">Gold</Badge>
                    </TableCell>
                    <TableCell>34,200</TableCell>
                    <TableCell>8,750</TableCell>
                    <TableCell>15,800</TableCell>
                    <TableCell>2023-07-22</TableCell>
                    <TableCell>
                      <Button size="sm" variant="outline">
                        Manage
                      </Button>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <div>
                        <p className="font-medium">Carol Davis</p>
                        <p className="text-sm text-muted-foreground">carol@example.com</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-gray-100 text-gray-800">Silver</Badge>
                    </TableCell>
                    <TableCell>12,850</TableCell>
                    <TableCell>3,400</TableCell>
                    <TableCell>7,150</TableCell>
                    <TableCell>2023-11-08</TableCell>
                    <TableCell>
                      <Button size="sm" variant="outline">
                        Manage
                      </Button>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}