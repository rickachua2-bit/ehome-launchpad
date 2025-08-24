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
  DollarSign, 
  Settings, 
  TrendingUp, 
  Users, 
  Percent,
  Plus,
  Edit,
  Eye,
  Search,
  Calendar,
  Target,
  CheckCircle,
  XCircle
} from "lucide-react";

export default function AdminLoyaltyCashback() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Cashback Rules Management</h1>
        <p className="text-muted-foreground">Configure cashback rates, rules, and promotional campaigns</p>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Cashback Paid</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦2,847,230</div>
            <p className="text-xs text-muted-foreground">
              +18% from last month
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Rules</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">
              3 new this month
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Cashback Rate</CardTitle>
            <Percent className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2.8%</div>
            <p className="text-xs text-muted-foreground">
              +0.3% from last month
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Eligible Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8,432</div>
            <p className="text-xs text-muted-foreground">
              +12.5% from last month
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="rules" className="space-y-6">
        <TabsList>
          <TabsTrigger value="rules">Cashback Rules</TabsTrigger>
          <TabsTrigger value="campaigns">Promotional Campaigns</TabsTrigger>
          <TabsTrigger value="payouts">Cashback Payouts</TabsTrigger>
          <TabsTrigger value="settings">System Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="rules" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Cashback Rules Configuration</h3>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Rule
            </Button>
          </div>
          
          <div className="grid gap-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">Property Purchase Cashback</CardTitle>
                    <CardDescription>Cashback for completed property transactions</CardDescription>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className="bg-green-100 text-green-800">Active</Badge>
                    <Switch defaultChecked />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  <div>
                    <Label className="text-sm font-medium">Cashback Rate</Label>
                    <p className="text-2xl font-bold text-green-600">1.5%</p>
                    <p className="text-xs text-muted-foreground">Of transaction amount</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Min Transaction</Label>
                    <p className="text-lg font-semibold">₦500,000</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Max Cashback</Label>
                    <p className="text-lg font-semibold">₦100,000</p>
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

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">Rent Payment Cashback</CardTitle>
                    <CardDescription>Monthly cashback for on-time rent payments</CardDescription>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className="bg-green-100 text-green-800">Active</Badge>
                    <Switch defaultChecked />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  <div>
                    <Label className="text-sm font-medium">Cashback Rate</Label>
                    <p className="text-2xl font-bold text-green-600">0.5%</p>
                    <p className="text-xs text-muted-foreground">Of rent amount</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Payment Window</Label>
                    <p className="text-lg font-semibold">5 days early</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Max Cashback</Label>
                    <p className="text-lg font-semibold">₦5,000</p>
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

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">Service Booking Cashback</CardTitle>
                    <CardDescription>Cashback for home services and utilities</CardDescription>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className="bg-yellow-100 text-yellow-800">Inactive</Badge>
                    <Switch />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  <div>
                    <Label className="text-sm font-medium">Cashback Rate</Label>
                    <p className="text-2xl font-bold text-gray-500">2.0%</p>
                    <p className="text-xs text-muted-foreground">Of service amount</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Min Booking</Label>
                    <p className="text-lg font-semibold">₦10,000</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Max Cashback</Label>
                    <p className="text-lg font-semibold">₦2,000</p>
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

        <TabsContent value="campaigns" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Promotional Cashback Campaigns</h3>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create Campaign
            </Button>
          </div>
          
          <div className="grid gap-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg flex items-center">
                      <Target className="w-5 h-5 mr-2 text-blue-600" />
                      New Year Property Sale
                    </CardTitle>
                    <CardDescription>Limited time enhanced cashback for property purchases</CardDescription>
                  </div>
                  <Badge className="bg-blue-100 text-blue-800">Running</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-4">
                  <div>
                    <Label className="text-sm font-medium">Enhanced Rate</Label>
                    <p className="text-2xl font-bold text-blue-600">3.0%</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Start Date</Label>
                    <p className="text-sm">Jan 1, 2024</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">End Date</Label>
                    <p className="text-sm">Jan 31, 2024</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Budget Used</Label>
                    <p className="text-sm">₦450K / ₦1M</p>
                  </div>
                </div>
                <div className="flex space-x-2 mt-4">
                  <Button size="sm" variant="outline">
                    <Edit className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                  <Button size="sm" variant="ghost">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    Performance
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg flex items-center">
                      <Calendar className="w-5 h-5 mr-2 text-green-600" />
                      Weekend Service Boost
                    </CardTitle>
                    <CardDescription>Double cashback on weekend service bookings</CardDescription>
                  </div>
                  <Badge className="bg-green-100 text-green-800">Scheduled</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-4">
                  <div>
                    <Label className="text-sm font-medium">Enhanced Rate</Label>
                    <p className="text-2xl font-bold text-green-600">4.0%</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Start Date</Label>
                    <p className="text-sm">Feb 3, 2024</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">End Date</Label>
                    <p className="text-sm">Feb 25, 2024</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Budget</Label>
                    <p className="text-sm">₦500K allocated</p>
                  </div>
                </div>
                <div className="flex space-x-2 mt-4">
                  <Button size="sm" variant="outline">
                    <Edit className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                  <Button size="sm" variant="ghost">
                    <Eye className="w-3 h-3 mr-1" />
                    Preview
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="payouts" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Cashback Payout History</h3>
            <div className="flex space-x-2">
              <Select defaultValue="all">
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="processed">Processed</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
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
                    <TableHead>Transaction</TableHead>
                    <TableHead>Cashback Amount</TableHead>
                    <TableHead>Rule Applied</TableHead>
                    <TableHead>Status</TableHead>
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
                      <div>
                        <p className="text-sm">Property Purchase</p>
                        <p className="text-xs text-muted-foreground">₦2,500,000</p>
                      </div>
                    </TableCell>
                    <TableCell>₦37,500</TableCell>
                    <TableCell>Property Purchase (1.5%)</TableCell>
                    <TableCell>
                      <Badge className="bg-green-100 text-green-800">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Processed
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
                        <p className="font-medium">Sarah Smith</p>
                        <p className="text-sm text-muted-foreground">sarah@example.com</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-sm">Rent Payment</p>
                        <p className="text-xs text-muted-foreground">₦150,000</p>
                      </div>
                    </TableCell>
                    <TableCell>₦750</TableCell>
                    <TableCell>Rent Payment (0.5%)</TableCell>
                    <TableCell>
                      <Badge className="bg-yellow-100 text-yellow-800">
                        <Calendar className="w-3 h-3 mr-1" />
                        Pending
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
                        <p className="font-medium">Mike Johnson</p>
                        <p className="text-sm text-muted-foreground">mike@example.com</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-sm">Service Booking</p>
                        <p className="text-xs text-muted-foreground">₦25,000</p>
                      </div>
                    </TableCell>
                    <TableCell>₦500</TableCell>
                    <TableCell>Service Booking (2.0%)</TableCell>
                    <TableCell>
                      <Badge className="bg-red-100 text-red-800">
                        <XCircle className="w-3 h-3 mr-1" />
                        Failed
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
                <Settings className="w-5 h-5 mr-2" />
                Cashback System Settings
              </CardTitle>
              <CardDescription>Configure global cashback system parameters</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="min-cashback">Minimum Cashback Amount</Label>
                  <Input id="min-cashback" defaultValue="50" />
                  <p className="text-xs text-muted-foreground">Minimum ₦ amount to process cashback</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="max-cashback">Maximum Cashback Per Transaction</Label>
                  <Input id="max-cashback" defaultValue="500000" />
                  <p className="text-xs text-muted-foreground">Maximum ₦ cashback per single transaction</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="processing-delay">Processing Delay (Days)</Label>
                  <Input id="processing-delay" defaultValue="3" />
                  <p className="text-xs text-muted-foreground">Days to wait before processing cashback</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="monthly-cap">Monthly Cashback Cap</Label>
                  <Input id="monthly-cap" defaultValue="50000" />
                  <p className="text-xs text-muted-foreground">Maximum ₦ cashback per user per month</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <h4 className="font-semibold">Automatic Processing</h4>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Auto-process cashback</Label>
                      <p className="text-sm text-muted-foreground">Automatically process eligible cashback</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Email notifications</Label>
                      <p className="text-sm text-muted-foreground">Send email notifications for cashback</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>SMS notifications</Label>
                      <p className="text-sm text-muted-foreground">Send SMS notifications for cashback</p>
                    </div>
                    <Switch />
                  </div>
                </div>
              </div>
              
              <Button className="w-full">
                Save Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}