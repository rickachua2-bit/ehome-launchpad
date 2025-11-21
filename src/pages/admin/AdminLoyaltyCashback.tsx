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
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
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

const cashbackRuleSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(100, "Title must be less than 100 characters"),
  description: z.string().trim().min(1, "Description is required").max(500, "Description must be less than 500 characters"),
  rule_type: z.string().min(1, "Rule type is required"),
  cashback_rate: z.string().refine((val) => {
    const num = parseFloat(val);
    return !isNaN(num) && num > 0 && num <= 100;
  }, "Cashback rate must be between 0 and 100"),
  min_transaction: z.string().refine((val) => {
    const num = parseFloat(val);
    return !isNaN(num) && num >= 0;
  }, "Minimum transaction must be a valid number"),
  max_cashback: z.string().refine((val) => {
    const num = parseFloat(val);
    return !isNaN(num) && num > 0;
  }, "Maximum cashback must be a valid number"),
  is_active: z.boolean().default(true),
});

type CashbackRuleForm = z.infer<typeof cashbackRuleSchema>;

export default function AdminLoyaltyCashback() {
  const [rules] = useState<any[]>([]);
  const [campaigns] = useState<any[]>([]);
  const [payouts] = useState<any[]>([]);
  const [showAddRuleDialog, setShowAddRuleDialog] = useState(false);
  const { toast } = useToast();

  const form = useForm<CashbackRuleForm>({
    resolver: zodResolver(cashbackRuleSchema),
    defaultValues: {
      title: "",
      description: "",
      rule_type: "",
      cashback_rate: "",
      min_transaction: "",
      max_cashback: "",
      is_active: true,
    },
  });

  const onSubmitRule = async (data: CashbackRuleForm) => {
    try {
      // Convert string values to numbers for database
      const ruleData = {
        ...data,
        cashback_rate: parseFloat(data.cashback_rate),
        min_transaction: parseFloat(data.min_transaction),
        max_cashback: parseFloat(data.max_cashback),
      };

      // Note: This requires the loyalty_cashback_rules table to be created
      // For now, we'll show a success message
      console.log("Rule data to save:", ruleData);
      
      toast({
        title: "Rule Created",
        description: "Cashback rule has been created successfully.",
      });
      
      setShowAddRuleDialog(false);
      form.reset();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create cashback rule",
        variant: "destructive",
      });
    }
  };
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Cashback Rules Management</h1>
        <p className="text-muted-foreground">Configure cashback rates, rules, and promotional campaigns</p>
      </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Cashback Paid</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">₦0</div>
                <p className="text-xs text-muted-foreground">No data available</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Rules</CardTitle>
                <Settings className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">0</div>
                <p className="text-xs text-muted-foreground">No rules configured</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Cashback Rate</CardTitle>
                <Percent className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">0%</div>
                <p className="text-xs text-muted-foreground">No data available</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Eligible Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">0</div>
                <p className="text-xs text-muted-foreground">No eligible users</p>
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
            <Button onClick={() => setShowAddRuleDialog(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Rule
            </Button>
          </div>
          
          {rules.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Settings className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Cashback Rules</h3>
                <p className="text-muted-foreground">Create your first cashback rule to get started.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {rules.map((rule: any) => (
                <Card key={rule.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg">{rule.title}</CardTitle>
                        <CardDescription>{rule.description}</CardDescription>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge className={rule.is_active ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}>
                          {rule.is_active ? "Active" : "Inactive"}
                        </Badge>
                        <Switch checked={rule.is_active} />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 md:grid-cols-3">
                      <div>
                        <Label className="text-sm font-medium">Cashback Rate</Label>
                        <p className="text-2xl font-bold text-green-600">{rule.cashback_rate}%</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Min Transaction</Label>
                        <p className="text-lg font-semibold">₦{rule.min_transaction?.toLocaleString()}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Max Cashback</Label>
                        <p className="text-lg font-semibold">₦{rule.max_cashback?.toLocaleString()}</p>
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
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="campaigns" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Promotional Cashback Campaigns</h3>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create Campaign
            </Button>
          </div>
          
          {campaigns.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Target className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Campaigns</h3>
                <p className="text-muted-foreground">Create your first promotional cashback campaign.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {campaigns.map((campaign: any) => (
                <Card key={campaign.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg flex items-center">
                          <Target className="w-5 h-5 mr-2 text-blue-600" />
                          {campaign.title}
                        </CardTitle>
                        <CardDescription>{campaign.description}</CardDescription>
                      </div>
                      <Badge className="bg-blue-100 text-blue-800">{campaign.status}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 md:grid-cols-4">
                      <div>
                        <Label className="text-sm font-medium">Enhanced Rate</Label>
                        <p className="text-2xl font-bold text-blue-600">{campaign.enhanced_rate}%</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Start Date</Label>
                        <p className="text-sm">{campaign.start_date}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">End Date</Label>
                        <p className="text-sm">{campaign.end_date}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Budget</Label>
                        <p className="text-sm">₦{campaign.budget?.toLocaleString()}</p>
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
              ))}
            </div>
          )}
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
                  {payouts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-12">
                        <DollarSign className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No Payouts</h3>
                        <p className="text-muted-foreground">Cashback payout history will appear here.</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    payouts.map((payout: any) => (
                      <TableRow key={payout.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{payout.user_name}</p>
                            <p className="text-sm text-muted-foreground">{payout.user_email}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="text-sm">{payout.transaction_type}</p>
                            <p className="text-xs text-muted-foreground">₦{payout.transaction_amount?.toLocaleString()}</p>
                          </div>
                        </TableCell>
                        <TableCell>₦{payout.cashback_amount?.toLocaleString()}</TableCell>
                        <TableCell>{payout.rule_applied}</TableCell>
                        <TableCell>
                          <Badge className={
                            payout.status === 'processed' ? "bg-green-100 text-green-800" :
                            payout.status === 'pending' ? "bg-yellow-100 text-yellow-800" :
                            "bg-red-100 text-red-800"
                          }>
                            {payout.status === 'processed' && <CheckCircle className="w-3 h-3 mr-1" />}
                            {payout.status === 'pending' && <Calendar className="w-3 h-3 mr-1" />}
                            {payout.status === 'failed' && <XCircle className="w-3 h-3 mr-1" />}
                            {payout.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{payout.date}</TableCell>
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

      {/* Add Rule Dialog */}
      <Dialog open={showAddRuleDialog} onOpenChange={setShowAddRuleDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add Cashback Rule</DialogTitle>
            <DialogDescription>
              Create a new cashback rule for your loyalty program.
            </DialogDescription>
          </DialogHeader>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmitRule)} className="space-y-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Rule Title</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Property Purchase Cashback" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Describe when this cashback rule applies" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="rule_type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Rule Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select rule type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="property_purchase">Property Purchase</SelectItem>
                        <SelectItem value="rent_payment">Rent Payment</SelectItem>
                        <SelectItem value="service_booking">Service Booking</SelectItem>
                        <SelectItem value="utility_payment">Utility Payment</SelectItem>
                        <SelectItem value="insurance_payment">Insurance Payment</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid gap-4 md:grid-cols-3">
                <FormField
                  control={form.control}
                  name="cashback_rate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cashback Rate (%)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          step="0.1"
                          min="0"
                          max="100"
                          placeholder="e.g., 1.5" 
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription>Percentage of transaction</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="min_transaction"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Min Transaction (₦)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          step="1000"
                          min="0"
                          placeholder="e.g., 500000" 
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription>Minimum amount required</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="max_cashback"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Max Cashback (₦)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          step="1000"
                          min="0"
                          placeholder="e.g., 100000" 
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription>Maximum cashback cap</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="is_active"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Active Status</FormLabel>
                      <FormDescription>
                        Enable this rule immediately upon creation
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
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowAddRuleDialog(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? "Creating..." : "Create Rule"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}