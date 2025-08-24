import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { 
  Users, 
  UserPlus, 
  Gift, 
  TrendingUp, 
  Share2,
  Copy,
  Plus,
  Edit,
  Eye,
  Search,
  Award,
  Link,
  CheckCircle,
  Clock,
  XCircle
} from "lucide-react";

export default function AdminReferrals() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Referral Program Management</h1>
        <p className="text-muted-foreground">Manage referral programs, track performance, and configure rewards</p>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Referrers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,847</div>
            <p className="text-xs text-muted-foreground">
              +23% from last month
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Successful Referrals</CardTitle>
            <UserPlus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4,329</div>
            <p className="text-xs text-muted-foreground">
              +15.2% from last month
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rewards Paid</CardTitle>
            <Gift className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦8,547,320</div>
            <p className="text-xs text-muted-foreground">
              +28.1% from last month
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12.3%</div>
            <p className="text-xs text-muted-foreground">
              +2.4% from last month
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="programs" className="space-y-6">
        <TabsList>
          <TabsTrigger value="programs">Referral Programs</TabsTrigger>
          <TabsTrigger value="referrers">Top Referrers</TabsTrigger>
          <TabsTrigger value="transactions">Referral Transactions</TabsTrigger>
          <TabsTrigger value="settings">Program Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="programs" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Active Referral Programs</h3>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create Program
            </Button>
          </div>
          
          <div className="grid gap-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">Standard User Referral</CardTitle>
                    <CardDescription>Refer friends to earn rewards for property transactions</CardDescription>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className="bg-green-100 text-green-800">Active</Badge>
                    <Switch defaultChecked />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-4">
                  <div>
                    <Label className="text-sm font-medium">Referrer Reward</Label>
                    <p className="text-2xl font-bold text-green-600">₦5,000</p>
                    <p className="text-xs text-muted-foreground">Per successful referral</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Referee Bonus</Label>
                    <p className="text-2xl font-bold text-blue-600">₦2,500</p>
                    <p className="text-xs text-muted-foreground">Welcome bonus</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Min Transaction</Label>
                    <p className="text-lg font-semibold">₦100,000</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Active Referrals</Label>
                    <p className="text-lg font-semibold">3,247</p>
                  </div>
                </div>
                <div className="flex space-x-2 mt-4">
                  <Button size="sm" variant="outline">
                    <Edit className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                  <Button size="sm" variant="ghost">
                    <Eye className="w-3 h-3 mr-1" />
                    View Details
                  </Button>
                  <Button size="sm" variant="ghost">
                    <Share2 className="w-3 h-3 mr-1" />
                    Share Program
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">Agent Referral Program</CardTitle>
                    <CardDescription>Agents earn higher rewards for referring property developers</CardDescription>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className="bg-green-100 text-green-800">Active</Badge>
                    <Switch defaultChecked />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-4">
                  <div>
                    <Label className="text-sm font-medium">Agent Reward</Label>
                    <p className="text-2xl font-bold text-green-600">₦25,000</p>
                    <p className="text-xs text-muted-foreground">Per developer referral</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Developer Bonus</Label>
                    <p className="text-2xl font-bold text-blue-600">₦10,000</p>
                    <p className="text-xs text-muted-foreground">Welcome bonus</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Min Portfolio</Label>
                    <p className="text-lg font-semibold">5 properties</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Active Referrals</Label>
                    <p className="text-lg font-semibold">148</p>
                  </div>
                </div>
                <div className="flex space-x-2 mt-4">
                  <Button size="sm" variant="outline">
                    <Edit className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                  <Button size="sm" variant="ghost">
                    <Eye className="w-3 h-3 mr-1" />
                    View Details
                  </Button>
                  <Button size="sm" variant="ghost">
                    <Share2 className="w-3 h-3 mr-1" />
                    Share Program
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">Premium Service Referral</CardTitle>
                    <CardDescription>Special rewards for referring premium service users</CardDescription>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className="bg-yellow-100 text-yellow-800">Paused</Badge>
                    <Switch />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-4">
                  <div>
                    <Label className="text-sm font-medium">Referrer Reward</Label>
                    <p className="text-2xl font-bold text-gray-500">₦15,000</p>
                    <p className="text-xs text-muted-foreground">Per premium user</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Referee Discount</Label>
                    <p className="text-2xl font-bold text-gray-500">20%</p>
                    <p className="text-xs text-muted-foreground">First month premium</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Min Subscription</Label>
                    <p className="text-lg font-semibold">₦50,000/month</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Active Referrals</Label>
                    <p className="text-lg font-semibold">89</p>
                  </div>
                </div>
                <div className="flex space-x-2 mt-4">
                  <Button size="sm" variant="outline">
                    <Edit className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                  <Button size="sm" variant="ghost">
                    <Eye className="w-3 h-3 mr-1" />
                    View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="referrers" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Top Performing Referrers</h3>
            <div className="flex space-x-2">
              <Select defaultValue="all-time">
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all-time">All Time</SelectItem>
                  <SelectItem value="this-month">This Month</SelectItem>
                  <SelectItem value="last-month">Last Month</SelectItem>
                  <SelectItem value="this-quarter">This Quarter</SelectItem>
                </SelectContent>
              </Select>
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search referrers..." className="pl-8 w-64" />
              </div>
            </div>
          </div>
          
          <Card>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Rank</TableHead>
                    <TableHead>Referrer</TableHead>
                    <TableHead>User Type</TableHead>
                    <TableHead>Total Referrals</TableHead>
                    <TableHead>Successful Referrals</TableHead>
                    <TableHead>Total Rewards Earned</TableHead>
                    <TableHead>Conversion Rate</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>
                      <div className="flex items-center">
                        <Award className="w-4 h-4 text-yellow-500 mr-2" />
                        1
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">David Chen</p>
                        <p className="text-sm text-muted-foreground">david@example.com</p>
                        <p className="text-xs text-muted-foreground">REF001234</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-purple-100 text-purple-800">Agent</Badge>
                    </TableCell>
                    <TableCell>247</TableCell>
                    <TableCell>189</TableCell>
                    <TableCell>₦4,725,000</TableCell>
                    <TableCell>
                      <Badge className="bg-green-100 text-green-800">76.5%</Badge>
                    </TableCell>
                    <TableCell>
                      <Button size="sm" variant="ghost">
                        <Eye className="w-3 h-3" />
                      </Button>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <div className="flex items-center">
                        <Award className="w-4 h-4 text-gray-400 mr-2" />
                        2
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">Sarah Johnson</p>
                        <p className="text-sm text-muted-foreground">sarah@example.com</p>
                        <p className="text-xs text-muted-foreground">REF005678</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">User</Badge>
                    </TableCell>
                    <TableCell>198</TableCell>
                    <TableCell>142</TableCell>
                    <TableCell>₦710,000</TableCell>
                    <TableCell>
                      <Badge className="bg-green-100 text-green-800">71.7%</Badge>
                    </TableCell>
                    <TableCell>
                      <Button size="sm" variant="ghost">
                        <Eye className="w-3 h-3" />
                      </Button>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <div className="flex items-center">
                        <Award className="w-4 h-4 text-amber-600 mr-2" />
                        3
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">Michael Rodriguez</p>
                        <p className="text-sm text-muted-foreground">michael@example.com</p>
                        <p className="text-xs text-muted-foreground">REF009012</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-blue-100 text-blue-800">Developer</Badge>
                    </TableCell>
                    <TableCell>156</TableCell>
                    <TableCell>121</TableCell>
                    <TableCell>₦3,025,000</TableCell>
                    <TableCell>
                      <Badge className="bg-green-100 text-green-800">77.6%</Badge>
                    </TableCell>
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

        <TabsContent value="transactions" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Recent Referral Transactions</h3>
            <div className="flex space-x-2">
              <Select defaultValue="all">
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search transactions..." className="pl-8 w-64" />
              </div>
            </div>
          </div>
          
          <Card>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Referrer</TableHead>
                    <TableHead>Referee</TableHead>
                    <TableHead>Program</TableHead>
                    <TableHead>Transaction Value</TableHead>
                    <TableHead>Reward Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>
                      <div>
                        <p className="font-medium">Alice Cooper</p>
                        <p className="text-xs text-muted-foreground">REF001234</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">John Doe</p>
                        <p className="text-sm text-muted-foreground">john@example.com</p>
                      </div>
                    </TableCell>
                    <TableCell>Standard User Referral</TableCell>
                    <TableCell>₦2,500,000</TableCell>
                    <TableCell>₦5,000</TableCell>
                    <TableCell>
                      <Badge className="bg-green-100 text-green-800">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Paid
                      </Badge>
                    </TableCell>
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
                        <p className="font-medium">Bob Wilson</p>
                        <p className="text-xs text-muted-foreground">REF005678</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">Jane Smith</p>
                        <p className="text-sm text-muted-foreground">jane@example.com</p>
                      </div>
                    </TableCell>
                    <TableCell>Agent Referral Program</TableCell>
                    <TableCell>₦15,000,000</TableCell>
                    <TableCell>₦25,000</TableCell>
                    <TableCell>
                      <Badge className="bg-blue-100 text-blue-800">
                        <Clock className="w-3 h-3 mr-1" />
                        Confirmed
                      </Badge>
                    </TableCell>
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
                        <p className="font-medium">Carol Davis</p>
                        <p className="text-xs text-muted-foreground">REF009012</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">Mike Johnson</p>
                        <p className="text-sm text-muted-foreground">mike@example.com</p>
                      </div>
                    </TableCell>
                    <TableCell>Standard User Referral</TableCell>
                    <TableCell>₦850,000</TableCell>
                    <TableCell>₦5,000</TableCell>
                    <TableCell>
                      <Badge className="bg-yellow-100 text-yellow-800">
                        <Clock className="w-3 h-3 mr-1" />
                        Pending
                      </Badge>
                    </TableCell>
                    <TableCell>2024-01-18</TableCell>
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

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="w-5 h-5 mr-2" />
                Global Referral Settings
              </CardTitle>
              <CardDescription>Configure system-wide referral program parameters</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="min-transaction">Minimum Transaction Value (₦)</Label>
                  <Input id="min-transaction" defaultValue="50000" />
                  <p className="text-xs text-muted-foreground">Minimum transaction to qualify for referral rewards</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="max-reward">Maximum Reward Per Referral (₦)</Label>
                  <Input id="max-reward" defaultValue="100000" />
                  <p className="text-xs text-muted-foreground">Cap on individual referral rewards</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="qualification-period">Qualification Period (Days)</Label>
                  <Input id="qualification-period" defaultValue="90" />
                  <p className="text-xs text-muted-foreground">Time limit for referee to complete qualifying transaction</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="payout-delay">Reward Payout Delay (Days)</Label>
                  <Input id="payout-delay" defaultValue="30" />
                  <p className="text-xs text-muted-foreground">Waiting period before processing rewards</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <h4 className="font-semibold">Referral Code Settings</h4>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Auto-generate referral codes</Label>
                      <p className="text-sm text-muted-foreground">Automatically create unique codes for new users</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Allow custom referral codes</Label>
                      <p className="text-sm text-muted-foreground">Let users create personalized referral codes</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Case-sensitive codes</Label>
                      <p className="text-sm text-muted-foreground">Require exact case matching for referral codes</p>
                    </div>
                    <Switch />
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <h4 className="font-semibold">Notification Settings</h4>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Email notifications</Label>
                      <p className="text-sm text-muted-foreground">Send email updates for referral activities</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>SMS notifications</Label>
                      <p className="text-sm text-muted-foreground">Send SMS alerts for successful referrals</p>
                    </div>
                    <Switch />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Push notifications</Label>
                      <p className="text-sm text-muted-foreground">Send mobile push notifications</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </div>
              </div>
              
              <Button className="w-full">
                Save Configuration
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}