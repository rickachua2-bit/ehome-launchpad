import { useState } from "react";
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
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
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

const affiliatePartnerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  website: z.string().url("Invalid URL").optional().or(z.literal("")),
  company_name: z.string().min(2, "Company name must be at least 2 characters"),
  tier: z.enum(["bronze", "silver", "gold", "platinum"]),
  commission_rate: z.number().min(0).max(100),
  phone: z.string().optional(),
  description: z.string().optional(),
  is_active: z.boolean().default(true),
});

type AffiliatePartnerFormData = z.infer<typeof affiliatePartnerSchema>;

export default function AdminAffiliates() {
  const [partners] = useState<any[]>([]);
  const [tiers] = useState<any[]>([]);
  const [payouts] = useState<any[]>([]);
  const [applications] = useState<any[]>([]);
  const [showAddPartnerDialog, setShowAddPartnerDialog] = useState(false);
  const { toast } = useToast();

  const form = useForm<AffiliatePartnerFormData>({
    resolver: zodResolver(affiliatePartnerSchema),
    defaultValues: {
      name: "",
      email: "",
      website: "",
      company_name: "",
      tier: "bronze",
      commission_rate: 12,
      phone: "",
      description: "",
      is_active: true,
    },
  });

  const onSubmitPartner = (data: AffiliatePartnerFormData) => {
    console.log("New affiliate partner:", data);
    toast({
      title: "Partner Added",
      description: "The affiliate partner has been successfully added.",
    });
    setShowAddPartnerDialog(false);
    form.reset();
  };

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
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">No affiliates yet</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦0</div>
            <p className="text-xs text-muted-foreground">No sales yet</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Commissions Paid</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦0</div>
            <p className="text-xs text-muted-foreground">No commissions paid</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Commission Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0%</div>
            <p className="text-xs text-muted-foreground">No data available</p>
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
              <Button onClick={() => setShowAddPartnerDialog(true)}>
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
                  {partners.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-12">
                        <Handshake className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No Affiliate Partners</h3>
                        <p className="text-muted-foreground">Add your first affiliate partner to get started.</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    partners.map((partner: any) => (
                      <TableRow key={partner.id}>
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                              <Globe className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                              <p className="font-medium">{partner.name}</p>
                              <p className="text-sm text-muted-foreground">{partner.website}</p>
                              <p className="text-xs text-muted-foreground">{partner.code}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge>{partner.tier}</Badge>
                        </TableCell>
                        <TableCell>{partner.commission_rate}%</TableCell>
                        <TableCell>₦{partner.total_sales?.toLocaleString()}</TableCell>
                        <TableCell>₦{partner.commissions_earned?.toLocaleString()}</TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span>Monthly Target</span>
                              <span>{partner.performance}%</span>
                            </div>
                            <Progress value={partner.performance} className="h-2" />
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={partner.is_active ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}>
                            {partner.is_active ? <CheckCircle className="w-3 h-3 mr-1" /> : <Clock className="w-3 h-3 mr-1" />}
                            {partner.status}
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
                    ))
                  )}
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
                  {payouts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-12">
                        <DollarSign className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No Commission Payouts</h3>
                        <p className="text-muted-foreground">Commission payout history will appear here.</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    payouts.map((payout: any) => (
                      <TableRow key={payout.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{payout.partner_name}</p>
                            <p className="text-xs text-muted-foreground">{payout.partner_code}</p>
                          </div>
                        </TableCell>
                        <TableCell>{payout.period}</TableCell>
                        <TableCell>₦{payout.total_sales?.toLocaleString()}</TableCell>
                        <TableCell>{payout.commission_rate}%</TableCell>
                        <TableCell>₦{payout.commission_amount?.toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge className={
                            payout.status === 'processed' ? "bg-green-100 text-green-800" :
                            payout.status === 'pending' ? "bg-yellow-100 text-yellow-800" :
                            "bg-red-100 text-red-800"
                          }>
                            {payout.status === 'processed' && <CheckCircle className="w-3 h-3 mr-1" />}
                            {payout.status === 'pending' && <Clock className="w-3 h-3 mr-1" />}
                            {payout.status === 'failed' && <XCircle className="w-3 h-3 mr-1" />}
                            {payout.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{payout.payment_date || '-'}</TableCell>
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
                  {applications.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-12">
                        <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No Applications</h3>
                        <p className="text-muted-foreground">New affiliate applications will appear here for review.</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    applications.map((app: any) => (
                      <TableRow key={app.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{app.contact_name}</p>
                            <p className="text-sm text-muted-foreground">{app.email}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{app.company_name}</p>
                            <p className="text-sm text-muted-foreground">{app.website}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge>{app.proposed_tier}</Badge>
                        </TableCell>
                        <TableCell>₦{app.expected_sales?.toLocaleString()}</TableCell>
                        <TableCell>{app.application_date}</TableCell>
                        <TableCell>
                          <Badge className="bg-yellow-100 text-yellow-800">
                            <Clock className="w-3 h-3 mr-1" />
                            {app.status}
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
                    ))
                  )}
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

      {/* Add Partner Dialog */}
      <Dialog open={showAddPartnerDialog} onOpenChange={setShowAddPartnerDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Affiliate Partner</DialogTitle>
            <DialogDescription>
              Add a new affiliate partner to your program. They will receive a unique tracking code.
            </DialogDescription>
          </DialogHeader>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmitPartner)} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contact Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email *</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="john@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="company_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Company Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="Acme Corp" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone</FormLabel>
                      <FormControl>
                        <Input placeholder="+234 800 000 0000" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="website"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Website</FormLabel>
                    <FormControl>
                      <Input type="url" placeholder="https://example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="tier"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Commission Tier *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select tier" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="bronze">Bronze (12%)</SelectItem>
                          <SelectItem value="silver">Silver (15%)</SelectItem>
                          <SelectItem value="gold">Gold (18%)</SelectItem>
                          <SelectItem value="platinum">Platinum (22%)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="commission_rate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Custom Commission Rate (%)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          min="0" 
                          max="100"
                          step="0.01"
                          {...field} 
                          onChange={(e) => field.onChange(parseFloat(e.target.value))}
                        />
                      </FormControl>
                      <FormDescription>
                        Override tier default if needed
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description / Notes</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Additional notes about this partner..."
                        className="resize-none"
                        rows={3}
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="is_active"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Active Status</FormLabel>
                      <FormDescription>
                        Partner can immediately start earning commissions
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setShowAddPartnerDialog(false)}>
                  Cancel
                </Button>
                <Button type="submit">Add Partner</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}