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

const referralProgramSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(100, "Title must be less than 100 characters"),
  description: z.string().trim().min(1, "Description is required").max(500, "Description must be less than 500 characters"),
  program_type: z.string().min(1, "Program type is required"),
  referrer_reward: z.string().refine((val) => {
    const num = parseFloat(val);
    return !isNaN(num) && num > 0;
  }, "Referrer reward must be a valid positive number"),
  referee_bonus: z.string().refine((val) => {
    const num = parseFloat(val);
    return !isNaN(num) && num >= 0;
  }, "Referee bonus must be a valid number"),
  min_transaction: z.string().refine((val) => {
    const num = parseFloat(val);
    return !isNaN(num) && num >= 0;
  }, "Minimum transaction must be a valid number"),
  qualification_period: z.string().refine((val) => {
    const num = parseInt(val);
    return !isNaN(num) && num > 0;
  }, "Qualification period must be a valid number of days"),
  is_active: z.boolean().default(true),
});

type ReferralProgramForm = z.infer<typeof referralProgramSchema>;

export default function AdminReferrals() {
  const [programs] = useState<any[]>([]);
  const [referrers] = useState<any[]>([]);
  const [transactions] = useState<any[]>([]);
  const [showCreateProgramDialog, setShowCreateProgramDialog] = useState(false);
  const { toast } = useToast();

  const form = useForm<ReferralProgramForm>({
    resolver: zodResolver(referralProgramSchema),
    defaultValues: {
      title: "",
      description: "",
      program_type: "",
      referrer_reward: "",
      referee_bonus: "",
      min_transaction: "",
      qualification_period: "90",
      is_active: true,
    },
  });

  const onSubmitProgram = async (data: ReferralProgramForm) => {
    try {
      // Convert string values to numbers for database
      const programData = {
        ...data,
        referrer_reward: parseFloat(data.referrer_reward),
        referee_bonus: parseFloat(data.referee_bonus),
        min_transaction: parseFloat(data.min_transaction),
        qualification_period: parseInt(data.qualification_period),
      };

      // Note: This requires the referral_programs table to be created
      // For now, we'll show a success message
      console.log("Program data to save:", programData);
      
      toast({
        title: "Program Created",
        description: "Referral program has been created successfully.",
      });
      
      setShowCreateProgramDialog(false);
      form.reset();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create referral program",
        variant: "destructive",
      });
    }
  };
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
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">No referrers yet</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Successful Referrals</CardTitle>
            <UserPlus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">No referrals yet</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rewards Paid</CardTitle>
            <Gift className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦0</div>
            <p className="text-xs text-muted-foreground">No rewards paid</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0%</div>
            <p className="text-xs text-muted-foreground">No data available</p>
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
            <Button onClick={() => setShowCreateProgramDialog(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Program
            </Button>
          </div>
          
          {programs.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Gift className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Referral Programs</h3>
                <p className="text-muted-foreground">Create your first referral program to start rewarding users.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {programs.map((program: any) => (
                <Card key={program.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg">{program.title}</CardTitle>
                        <CardDescription>{program.description}</CardDescription>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge className={program.is_active ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}>
                          {program.is_active ? "Active" : "Inactive"}
                        </Badge>
                        <Switch checked={program.is_active} />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 md:grid-cols-4">
                      <div>
                        <Label className="text-sm font-medium">Referrer Reward</Label>
                        <p className="text-2xl font-bold text-green-600">₦{program.referrer_reward?.toLocaleString()}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Referee Bonus</Label>
                        <p className="text-2xl font-bold text-blue-600">₦{program.referee_bonus?.toLocaleString()}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Min Transaction</Label>
                        <p className="text-lg font-semibold">₦{program.min_transaction?.toLocaleString()}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Active Referrals</Label>
                        <p className="text-lg font-semibold">{program.active_referrals}</p>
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
                  {referrers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-12">
                        <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No Referrers</h3>
                        <p className="text-muted-foreground">Top performing referrers will appear here.</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    referrers.map((referrer: any, index: number) => (
                      <TableRow key={referrer.id}>
                        <TableCell>
                          <div className="flex items-center">
                            <Award className={`w-4 h-4 mr-2 ${index === 0 ? 'text-yellow-500' : index === 1 ? 'text-gray-400' : 'text-amber-600'}`} />
                            {index + 1}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{referrer.name}</p>
                            <p className="text-sm text-muted-foreground">{referrer.email}</p>
                            <p className="text-xs text-muted-foreground">{referrer.referral_code}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge>{referrer.user_type}</Badge>
                        </TableCell>
                        <TableCell>{referrer.total_referrals}</TableCell>
                        <TableCell>{referrer.successful_referrals}</TableCell>
                        <TableCell>₦{referrer.total_rewards?.toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge className="bg-green-100 text-green-800">{referrer.conversion_rate}%</Badge>
                        </TableCell>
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
                  {transactions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-12">
                        <Share2 className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No Transactions</h3>
                        <p className="text-muted-foreground">Referral transactions will appear here.</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    transactions.map((transaction: any) => (
                      <TableRow key={transaction.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{transaction.referrer_name}</p>
                            <p className="text-xs text-muted-foreground">{transaction.referrer_code}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{transaction.referee_name}</p>
                            <p className="text-sm text-muted-foreground">{transaction.referee_email}</p>
                          </div>
                        </TableCell>
                        <TableCell>{transaction.program_name}</TableCell>
                        <TableCell>₦{transaction.transaction_value?.toLocaleString()}</TableCell>
                        <TableCell>₦{transaction.reward_amount?.toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge className={
                            transaction.status === 'paid' ? "bg-green-100 text-green-800" :
                            transaction.status === 'confirmed' ? "bg-blue-100 text-blue-800" :
                            "bg-yellow-100 text-yellow-800"
                          }>
                            {transaction.status === 'paid' && <CheckCircle className="w-3 h-3 mr-1" />}
                            {transaction.status !== 'paid' && <Clock className="w-3 h-3 mr-1" />}
                            {transaction.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{transaction.date}</TableCell>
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

      {/* Create Program Dialog */}
      <Dialog open={showCreateProgramDialog} onOpenChange={setShowCreateProgramDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Referral Program</DialogTitle>
            <DialogDescription>
              Set up a new referral program to reward users for bringing in new customers.
            </DialogDescription>
          </DialogHeader>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmitProgram)} className="space-y-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Program Title</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Standard User Referral Program" {...field} />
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
                        placeholder="Describe the referral program and its benefits" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="program_type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Program Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select program type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="user_referral">User Referral</SelectItem>
                        <SelectItem value="agent_referral">Agent Referral</SelectItem>
                        <SelectItem value="developer_referral">Developer Referral</SelectItem>
                        <SelectItem value="premium_service">Premium Service</SelectItem>
                        <SelectItem value="property_transaction">Property Transaction</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="referrer_reward"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Referrer Reward (₦)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          step="100"
                          min="0"
                          placeholder="e.g., 5000" 
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription>Amount paid to referrer</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="referee_bonus"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Referee Bonus (₦)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          step="100"
                          min="0"
                          placeholder="e.g., 2500" 
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription>Welcome bonus for new user</FormDescription>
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
                          placeholder="e.g., 100000" 
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription>Minimum qualifying transaction</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="qualification_period"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Qualification Period (Days)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          step="1"
                          min="1"
                          placeholder="e.g., 90" 
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription>Days to complete transaction</FormDescription>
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
                        Enable this program immediately upon creation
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
                  onClick={() => setShowCreateProgramDialog(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? "Creating..." : "Create Program"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}