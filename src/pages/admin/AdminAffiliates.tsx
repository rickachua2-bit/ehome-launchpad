import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { 
  Handshake, 
  Users, 
  DollarSign, 
  TrendingUp, 
  Target,
  Globe,
  Plus,
  Edit,
  Eye,
  Search,
  Star,
  Award,
  CheckCircle,
  Clock,
  XCircle,
  ExternalLink,
  Copy
} from "lucide-react";

export default function AdminAffiliates() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Affiliate Program Management</h1>
        <p className="text-muted-foreground">Manage affiliate partnerships, track performance, and configure commission structures</p>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Affiliates</CardTitle>
            <Handshake className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">247</div>
            <p className="text-xs text-muted-foreground">
              +12 new this month
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦45,847,230</div>
            <p className="text-xs text-muted-foreground">
              +28.4% from last month
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Commissions Paid</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦6,877,084</div>
            <p className="text-xs text-muted-foreground">
              +15.2% from last month
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Commission Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">15%</div>
            <p className="text-xs text-muted-foreground">
              Standard rate across partners
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="partners" className="space-y-6">
        <TabsList>
          <TabsTrigger value="partners">Affiliate Partners</TabsTrigger>
          <TabsTrigger value="tiers">Commission Tiers</TabsTrigger>
          <TabsTrigger value="payouts">Commission Payouts</TabsTrigger>
          <TabsTrigger value="applications">Applications</TabsTrigger>
          <TabsTrigger value="settings">Program Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="partners" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Active Affiliate Partners</h3>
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
                <Input placeholder="Search partners..." className="pl-8 w-64" />
              </div>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add Partner
              </Button>
            </div>
          </div>
          
          <Card>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Partner</TableHead>
                    <TableHead>Tier</TableHead>
                    <TableHead>Commission Rate</TableHead>
                    <TableHead>Total Sales</TableHead>
                    <TableHead>Commissions Earned</TableHead>
                    <TableHead>Performance</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                          <Globe className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium">PropertyHub Nigeria</p>
                          <p className="text-sm text-muted-foreground">propertyhub.ng</p>
                          <p className="text-xs text-muted-foreground">AFF001234</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-yellow-100 text-yellow-800">
                        <Award className="w-3 h-3 mr-1" />
                        Gold
                      </Badge>
                    </TableCell>
                    <TableCell>18%</TableCell>
                    <TableCell>₦12,450,000</TableCell>
                    <TableCell>₦2,241,000</TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>Monthly Target</span>
                          <span>124%</span>
                        </div>
                        <Progress value={124} className="h-2" />
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-green-100 text-green-800">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Active
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-1">
                        <Button size="sm" variant="ghost">
                          <Eye className="w-3 h-3" />
                        </Button>
                        <Button size="sm" variant="ghost">
                          <Edit className="w-3 h-3" />
                        </Button>
                        <Button size="sm" variant="ghost">
                          <ExternalLink className="w-3 h-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                          <Users className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium">Lagos Property Network</p>
                          <p className="text-sm text-muted-foreground">lagosproperty.com</p>
                          <p className="text-xs text-muted-foreground">AFF005678</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-gray-100 text-gray-800">
                        <Award className="w-3 h-3 mr-1" />
                        Silver
                      </Badge>
                    </TableCell>
                    <TableCell>15%</TableCell>
                    <TableCell>₦8,320,000</TableCell>
                    <TableCell>₦1,248,000</TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>Monthly Target</span>
                          <span>89%</span>
                        </div>
                        <Progress value={89} className="h-2" />
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-green-100 text-green-800">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Active
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-1">
                        <Button size="sm" variant="ghost">
                          <Eye className="w-3 h-3" />
                        </Button>
                        <Button size="sm" variant="ghost">
                          <Edit className="w-3 h-3" />
                        </Button>
                        <Button size="sm" variant="ghost">
                          <ExternalLink className="w-3 h-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                          <Target className="w-5 h-5 text-red-600" />
                        </div>
                        <div>
                          <p className="font-medium">Abuja Realty Solutions</p>
                          <p className="text-sm text-muted-foreground">abujarealty.ng</p>
                          <p className="text-xs text-muted-foreground">AFF009012</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-amber-100 text-amber-800">
                        <Award className="w-3 h-3 mr-1" />
                        Bronze
                      </Badge>
                    </TableCell>
                    <TableCell>12%</TableCell>
                    <TableCell>₦3,150,000</TableCell>
                    <TableCell>₦378,000</TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>Monthly Target</span>
                          <span>45%</span>
                        </div>
                        <Progress value={45} className="h-2" />
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-yellow-100 text-yellow-800">
                        <Clock className="w-3 h-3 mr-1" />
                        Under Review
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-1">
                        <Button size="sm" variant="ghost">
                          <Eye className="w-3 h-3" />
                        </Button>
                        <Button size="sm" variant="ghost">
                          <Edit className="w-3 h-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tiers" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Commission Tier Structure</h3>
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
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium">Commission Rate</p>
                    <p className="text-2xl font-bold text-amber-600">12%</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Requirements</p>
                    <p className="text-sm text-muted-foreground">₦0 - ₦5M monthly sales</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Benefits</p>
                    <ul className="text-xs text-muted-foreground space-y-1">
                      <li>• Basic marketing materials</li>
                      <li>• Monthly reports</li>
                      <li>• Email support</li>
                    </ul>
                  </div>
                  <p className="text-sm text-muted-foreground">89 partners</p>
                  <Button size="sm" variant="outline" className="w-full">
                    <Edit className="w-3 h-3 mr-1" />
                    Edit Tier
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
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium">Commission Rate</p>
                    <p className="text-2xl font-bold text-gray-600">15%</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Requirements</p>
                    <p className="text-sm text-muted-foreground">₦5M - ₦15M monthly sales</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Benefits</p>
                    <ul className="text-xs text-muted-foreground space-y-1">
                      <li>• Premium marketing kit</li>
                      <li>• Weekly reports</li>
                      <li>• Priority support</li>
                      <li>• Training resources</li>
                    </ul>
                  </div>
                  <p className="text-sm text-muted-foreground">124 partners</p>
                  <Button size="sm" variant="outline" className="w-full">
                    <Edit className="w-3 h-3 mr-1" />
                    Edit Tier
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
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium">Commission Rate</p>
                    <p className="text-2xl font-bold text-yellow-600">18%</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Requirements</p>
                    <p className="text-sm text-muted-foreground">₦15M - ₦50M monthly sales</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Benefits</p>
                    <ul className="text-xs text-muted-foreground space-y-1">
                      <li>• Custom marketing materials</li>
                      <li>• Real-time dashboards</li>
                      <li>• Dedicated account manager</li>
                      <li>• API access</li>
                    </ul>
                  </div>
                  <p className="text-sm text-muted-foreground">28 partners</p>
                  <Button size="sm" variant="outline" className="w-full">
                    <Edit className="w-3 h-3 mr-1" />
                    Edit Tier
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-purple-300 bg-purple-50">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center">
                    <Star className="w-5 h-5 mr-2 text-purple-600" />
                    Platinum
                  </CardTitle>
                  <Badge className="bg-purple-100 text-purple-800">Elite</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium">Commission Rate</p>
                    <p className="text-2xl font-bold text-purple-600">22%</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Requirements</p>
                    <p className="text-sm text-muted-foreground">₦50M+ monthly sales</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Benefits</p>
                    <ul className="text-xs text-muted-foreground space-y-1">
                      <li>• White-label solutions</li>
                      <li>• Custom integrations</li>
                      <li>• Quarterly business reviews</li>
                      <li>• Revenue sharing bonuses</li>
                    </ul>
                  </div>
                  <p className="text-sm text-muted-foreground">6 partners</p>
                  <Button size="sm" variant="outline" className="w-full">
                    <Edit className="w-3 h-3 mr-1" />
                    Edit Tier
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="payouts" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Commission Payout History</h3>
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
                <Input placeholder="Search payouts..." className="pl-8 w-64" />
              </div>
            </div>
          </div>
          
          <Card>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Partner</TableHead>
                    <TableHead>Period</TableHead>
                    <TableHead>Sales Volume</TableHead>
                    <TableHead>Commission Rate</TableHead>
                    <TableHead>Commission Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Payment Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>
                      <div>
                        <p className="font-medium">PropertyHub Nigeria</p>
                        <p className="text-xs text-muted-foreground">AFF001234</p>
                      </div>
                    </TableCell>
                    <TableCell>Jan 2024</TableCell>
                    <TableCell>₦12,450,000</TableCell>
                    <TableCell>18%</TableCell>
                    <TableCell>₦2,241,000</TableCell>
                    <TableCell>
                      <Badge className="bg-green-100 text-green-800">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Processed
                      </Badge>
                    </TableCell>
                    <TableCell>2024-02-05</TableCell>
                    <TableCell>
                      <Button size="sm" variant="ghost">
                        <Eye className="w-3 h-3" />
                      </Button>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <div>
                        <p className="font-medium">Lagos Property Network</p>
                        <p className="text-xs text-muted-foreground">AFF005678</p>
                      </div>
                    </TableCell>
                    <TableCell>Jan 2024</TableCell>
                    <TableCell>₦8,320,000</TableCell>
                    <TableCell>15%</TableCell>
                    <TableCell>₦1,248,000</TableCell>
                    <TableCell>
                      <Badge className="bg-yellow-100 text-yellow-800">
                        <Clock className="w-3 h-3 mr-1" />
                        Pending
                      </Badge>
                    </TableCell>
                    <TableCell>-</TableCell>
                    <TableCell>
                      <Button size="sm" variant="ghost">
                        <Eye className="w-3 h-3" />
                      </Button>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <div>
                        <p className="font-medium">Abuja Realty Solutions</p>
                        <p className="text-xs text-muted-foreground">AFF009012</p>
                      </div>
                    </TableCell>
                    <TableCell>Dec 2023</TableCell>
                    <TableCell>₦2,890,000</TableCell>
                    <TableCell>12%</TableCell>
                    <TableCell>₦346,800</TableCell>
                    <TableCell>
                      <Badge className="bg-red-100 text-red-800">
                        <XCircle className="w-3 h-3 mr-1" />
                        Failed
                      </Badge>
                    </TableCell>
                    <TableCell>-</TableCell>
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

        <TabsContent value="applications" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Pending Applications</h3>
            <div className="flex space-x-2">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search applications..." className="pl-8 w-64" />
              </div>
            </div>
          </div>
          
          <Card>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Applicant</TableHead>
                    <TableHead>Company/Website</TableHead>
                    <TableHead>Proposed Tier</TableHead>
                    <TableHead>Expected Monthly Sales</TableHead>
                    <TableHead>Application Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>
                      <div>
                        <p className="font-medium">Michael Adebayo</p>
                        <p className="text-sm text-muted-foreground">michael@realtyplus.ng</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">RealtyPlus Nigeria</p>
                        <p className="text-sm text-muted-foreground">realtyplus.ng</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-gray-100 text-gray-800">Silver</Badge>
                    </TableCell>
                    <TableCell>₦8,000,000</TableCell>
                    <TableCell>2024-01-15</TableCell>
                    <TableCell>
                      <Badge className="bg-yellow-100 text-yellow-800">
                        <Clock className="w-3 h-3 mr-1" />
                        Under Review
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-1">
                        <Button size="sm" variant="ghost">
                          <Eye className="w-3 h-3" />
                        </Button>
                        <Button size="sm" variant="default">
                          <CheckCircle className="w-3 h-3" />
                        </Button>
                        <Button size="sm" variant="destructive">
                          <XCircle className="w-3 h-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <div>
                        <p className="font-medium">Sarah Okafor</p>
                        <p className="text-sm text-muted-foreground">sarah@nigeriaproperties.com</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">Nigeria Properties Online</p>
                        <p className="text-sm text-muted-foreground">nigeriaproperties.com</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-yellow-100 text-yellow-800">Gold</Badge>
                    </TableCell>
                    <TableCell>₦25,000,000</TableCell>
                    <TableCell>2024-01-12</TableCell>
                    <TableCell>
                      <Badge className="bg-blue-100 text-blue-800">
                        <Clock className="w-3 h-3 mr-1" />
                        Documentation Review
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-1">
                        <Button size="sm" variant="ghost">
                          <Eye className="w-3 h-3" />
                        </Button>
                        <Button size="sm" variant="default">
                          <CheckCircle className="w-3 h-3" />
                        </Button>
                        <Button size="sm" variant="destructive">
                          <XCircle className="w-3 h-3" />
                        </Button>
                      </div>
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
                <Handshake className="w-5 h-5 mr-2" />
                Affiliate Program Settings
              </CardTitle>
              <CardDescription>Configure global affiliate program parameters and policies</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="min-payout">Minimum Payout Amount (₦)</Label>
                  <Input id="min-payout" defaultValue="50000" />
                  <p className="text-xs text-muted-foreground">Minimum commission amount for payout processing</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="payout-schedule">Payout Schedule</Label>
                  <Select defaultValue="monthly">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="bi-weekly">Bi-weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cookie-duration">Cookie Duration (Days)</Label>
                  <Input id="cookie-duration" defaultValue="30" />
                  <p className="text-xs text-muted-foreground">Attribution window for affiliate commissions</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="commission-hold">Commission Hold Period (Days)</Label>
                  <Input id="commission-hold" defaultValue="45" />
                  <p className="text-xs text-muted-foreground">Hold period before commissions become payable</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <h4 className="font-semibold">Program Features</h4>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Auto-approve new applications</Label>
                      <p className="text-sm text-muted-foreground">Automatically approve applications that meet basic criteria</p>
                    </div>
                    <Switch />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Allow custom commission rates</Label>
                      <p className="text-sm text-muted-foreground">Enable negotiated commission rates for high-value partners</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Tier auto-promotion</Label>
                      <p className="text-sm text-muted-foreground">Automatically promote partners based on performance</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Real-time tracking</Label>
                      <p className="text-sm text-muted-foreground">Provide real-time sales and commission tracking</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <h4 className="font-semibold">Notification Settings</h4>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Email notifications</Label>
                      <p className="text-sm text-muted-foreground">Send email updates for affiliate activities</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>SMS notifications</Label>
                      <p className="text-sm text-muted-foreground">Send SMS alerts for important events</p>
                    </div>
                    <Switch />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Slack notifications</Label>
                      <p className="text-sm text-muted-foreground">Send notifications to Slack channels</p>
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