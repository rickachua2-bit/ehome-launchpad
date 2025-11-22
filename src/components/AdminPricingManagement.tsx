import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  DollarSign, 
  Settings, 
  TrendingUp, 
  Percent,
  Clock,
  Calculator,
  Save,
  RotateCcw,
  AlertTriangle,
  CheckCircle,
  Building,
  Users,
  Loader2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface ServicePricing {
  id: string;
  service: string;
  category: string;
  basePrice: number;
  currency: string;
  isActive: boolean;
  lastUpdated: string;
  updatedBy: string;
}

interface CommissionRate {
  id: string;
  service: string;
  type: 'percentage' | 'fixed';
  rate: number;
  minAmount?: number;
  maxAmount?: number;
  isActive: boolean;
}

interface DynamicPricingRule {
  id: string;
  name: string;
  condition: string;
  adjustment: number;
  adjustmentType: 'percentage' | 'fixed';
  isActive: boolean;
  priority: number;
}

export function AdminPricingManagement() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);

  // Service Pricing
  const [servicePricing, setServicePricing] = useState<ServicePricing[]>([]);

  // Commission Rates
  const [commissionRates, setCommissionRates] = useState<CommissionRate[]>([]);

  // Dynamic Pricing Rules
  const [dynamicRules, setDynamicRules] = useState<DynamicPricingRule[]>([]);

  useEffect(() => {
    fetchLegalServicePricing();
  }, []);

  const fetchLegalServicePricing = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('legal_services_pricing')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Transform data to match our ServicePricing interface
      const transformedData: ServicePricing[] = (data || []).map((item) => ({
        id: item.id,
        service: item.name,
        category: item.category,
        basePrice: item.base_price,
        currency: item.currency,
        isActive: item.is_active,
        lastUpdated: new Date(item.updated_at).toISOString().split('T')[0],
        updatedBy: 'Admin'
      }));

      setServicePricing(transformedData);
    } catch (error: any) {
      console.error('Error fetching pricing:', error);
      toast({
        title: "Error",
        description: "Failed to load pricing configuration",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const [newServicePrice, setNewServicePrice] = useState({
    service: "",
    category: "",
    basePrice: 0,
    currency: "NGN"
  });

  const [newCommissionRate, setNewCommissionRate] = useState({
    service: "",
    type: "percentage" as 'percentage' | 'fixed',
    rate: 0
  });

  const handleUpdateServicePrice = (id: string, newPrice: number) => {
    setServicePricing(prev => prev.map(item => 
      item.id === id 
        ? { ...item, basePrice: newPrice, lastUpdated: new Date().toISOString().split('T')[0] }
        : item
    ));
    
    toast({
      title: "Price Updated",
      description: "Service pricing has been updated successfully.",
    });
  };

  const handleUpdateCommissionRate = (id: string, newRate: number) => {
    setCommissionRates(prev => prev.map(item =>
      item.id === id ? { ...item, rate: newRate } : item
    ));
    
    toast({
      title: "Commission Updated", 
      description: "Commission rate has been updated successfully.",
    });
  };

  const handleToggleRule = (id: string) => {
    setDynamicRules(prev => prev.map(rule =>
      rule.id === id ? { ...rule, isActive: !rule.isActive } : rule
    ));
    
    toast({
      title: "Rule Updated",
      description: "Dynamic pricing rule status has been updated.",
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Services</p>
                <p className="text-2xl font-bold">{servicePricing.filter(s => s.isActive).length}</p>
              </div>
              <DollarSign className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Commission</p>
                <p className="text-2xl font-bold">
                  {(commissionRates.reduce((sum, rate) => sum + rate.rate, 0) / commissionRates.length).toFixed(1)}%
                </p>
              </div>
              <Percent className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Dynamic Rules</p>
                <p className="text-2xl font-bold">{dynamicRules.filter(r => r.isActive).length}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Base Revenue</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(servicePricing.reduce((sum, service) => sum + service.basePrice, 0))}
                </p>
              </div>
              <Calculator className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="services" className="space-y-6">
        <TabsList>
          <TabsTrigger value="services">Service Pricing</TabsTrigger>
          <TabsTrigger value="commissions">Commission Rates</TabsTrigger>
          <TabsTrigger value="dynamic">Dynamic Pricing</TabsTrigger>
          <TabsTrigger value="settings">Global Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="services" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Service Pricing Management
              </CardTitle>
              <CardDescription>
                Manage base pricing for all platform services
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Add New Service */}
                <div className="border rounded-lg p-4">
                  <h4 className="font-medium mb-4">Add New Service Pricing</h4>
                  <div className="grid gap-4 md:grid-cols-4">
                    <div className="space-y-2">
                      <Label htmlFor="service-name">Service Name</Label>
                      <Input
                        id="service-name"
                        placeholder="e.g., Property Valuation"
                        value={newServicePrice.service}
                        onChange={(e) => setNewServicePrice(prev => ({ ...prev, service: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="service-category">Category</Label>
                      <Select 
                        value={newServicePrice.category}
                        onValueChange={(value) => setNewServicePrice(prev => ({ ...prev, category: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Inspection Services">Inspection Services</SelectItem>
                          <SelectItem value="Accommodation">Accommodation</SelectItem>
                          <SelectItem value="Moving Services">Moving Services</SelectItem>
                          <SelectItem value="Property Management">Property Management</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="service-price">Base Price (NGN)</Label>
                      <Input
                        id="service-price"
                        type="number"
                        placeholder="0"
                        value={newServicePrice.basePrice || ""}
                        onChange={(e) => setNewServicePrice(prev => ({ ...prev, basePrice: parseFloat(e.target.value) || 0 }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>&nbsp;</Label>
                      <Button className="w-full">
                        <Save className="h-4 w-4 mr-2" />
                        Add Service
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Existing Services Table */}
                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Service</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Current Price</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Last Updated</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {servicePricing.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                            No service pricing configured yet. Add your first service above.
                          </TableCell>
                        </TableRow>
                      ) : (
                        servicePricing.map((service) => (
                          <TableRow key={service.id}>
                            <TableCell className="font-medium">{service.service}</TableCell>
                            <TableCell>{service.category}</TableCell>
                            <TableCell className="font-medium">
                              {formatCurrency(service.basePrice)}
                            </TableCell>
                            <TableCell>
                              {service.isActive ? (
                                <Badge className="bg-green-100 text-green-800">Active</Badge>
                              ) : (
                                <Badge variant="secondary">Inactive</Badge>
                              )}
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {new Date(service.lastUpdated).toLocaleDateString()}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex gap-2 justify-end">
                                <Button size="sm" variant="outline">
                                  Edit Price
                                </Button>
                                <Button size="sm" variant="outline">
                                  {service.isActive ? 'Disable' : 'Enable'}
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="commissions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Percent className="h-5 w-5" />
                Commission Rate Management
              </CardTitle>
              <CardDescription>
                Configure commission rates for different services
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Add New Commission Rate */}
                <div className="border rounded-lg p-4">
                  <h4 className="font-medium mb-4">Add New Commission Rate</h4>
                  <div className="grid gap-4 md:grid-cols-4">
                    <div className="space-y-2">
                      <Label htmlFor="commission-service">Service</Label>
                      <Input
                        id="commission-service"
                        placeholder="e.g., Property Sales"
                        value={newCommissionRate.service}
                        onChange={(e) => setNewCommissionRate(prev => ({ ...prev, service: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="commission-type">Type</Label>
                      <Select
                        value={newCommissionRate.type}
                        onValueChange={(value) => setNewCommissionRate(prev => ({ ...prev, type: value as 'percentage' | 'fixed' }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="percentage">Percentage</SelectItem>
                          <SelectItem value="fixed">Fixed Amount</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="commission-rate">
                        Rate ({newCommissionRate.type === 'percentage' ? '%' : 'NGN'})
                      </Label>
                      <Input
                        id="commission-rate"
                        type="number"
                        placeholder="0"
                        value={newCommissionRate.rate || ""}
                        onChange={(e) => setNewCommissionRate(prev => ({ ...prev, rate: parseFloat(e.target.value) || 0 }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>&nbsp;</Label>
                      <Button className="w-full">
                        <Save className="h-4 w-4 mr-2" />
                        Add Rate
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Existing Commission Rates */}
                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Service</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Rate</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {commissionRates.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                            No commission rates configured yet. Add your first rate above.
                          </TableCell>
                        </TableRow>
                      ) : (
                        commissionRates.map((rate) => (
                          <TableRow key={rate.id}>
                            <TableCell className="font-medium">{rate.service}</TableCell>
                            <TableCell className="capitalize">
                              <Badge variant="outline">{rate.type}</Badge>
                            </TableCell>
                            <TableCell className="font-medium">
                              {rate.type === 'percentage' ? `${rate.rate}%` : formatCurrency(rate.rate)}
                            </TableCell>
                            <TableCell>
                              {rate.isActive ? (
                                <Badge className="bg-green-100 text-green-800">Active</Badge>
                              ) : (
                                <Badge variant="secondary">Inactive</Badge>
                              )}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex gap-2 justify-end">
                                <Button size="sm" variant="outline">
                                  Edit Rate
                                </Button>
                                <Button size="sm" variant="outline">
                                  {rate.isActive ? 'Disable' : 'Enable'}
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="dynamic" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Dynamic Pricing Rules
              </CardTitle>
              <CardDescription>
                Configure automatic pricing adjustments based on conditions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Dynamic Rules */}
                <div className="space-y-4">
                  {dynamicRules.length === 0 ? (
                    <div className="border rounded-lg p-8 text-center text-muted-foreground">
                      No dynamic pricing rules configured yet. Add your first rule below.
                    </div>
                  ) : (
                    dynamicRules.map((rule) => (
                      <div key={rule.id} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <Switch
                              checked={rule.isActive}
                              onCheckedChange={() => handleToggleRule(rule.id)}
                            />
                            <div>
                              <h4 className="font-medium">{rule.name}</h4>
                              <p className="text-sm text-muted-foreground">{rule.condition}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={rule.adjustment > 0 ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}>
                              {rule.adjustment > 0 ? '+' : ''}{rule.adjustment}
                              {rule.adjustmentType === 'percentage' ? '%' : ' NGN'}
                            </Badge>
                            <Badge variant="outline">Priority {rule.priority}</Badge>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline">
                            Edit Rule
                          </Button>
                          <Button size="sm" variant="outline">
                            Test Rule
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <Button className="w-full">
                  <Settings className="h-4 w-4 mr-2" />
                  Add New Pricing Rule
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Global Pricing Settings
                </CardTitle>
                <CardDescription>
                  Platform-wide pricing configuration
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="default-currency">Default Currency</Label>
                  <Select defaultValue="NGN">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NGN">Nigerian Naira (NGN)</SelectItem>
                      <SelectItem value="USD">US Dollar (USD)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tax-rate">Platform Tax Rate (%)</Label>
                  <Input id="tax-rate" type="number" defaultValue="7.5" />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="auto-pricing">Enable Auto Pricing Updates</Label>
                  <Switch id="auto-pricing" defaultChecked />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="weekend-premium">Apply Weekend Premium</Label>
                  <Switch id="weekend-premium" defaultChecked />
                </div>

                <Button className="w-full">
                  <Save className="h-4 w-4 mr-2" />
                  Save Global Settings
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Pricing History</CardTitle>
                <CardDescription>
                  Recent pricing changes and updates
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">Property Inspection</div>
                      <div className="text-sm text-muted-foreground">
                        Updated to ₦50,000 • 2 days ago
                      </div>
                    </div>
                    <Badge className="bg-blue-100 text-blue-800">Updated</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">Commission Rate</div>
                      <div className="text-sm text-muted-foreground">
                        Inspection fees: 10% → 12% • 1 week ago
                      </div>
                    </div>
                    <Badge className="bg-green-100 text-green-800">Increased</Badge>
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">Weekend Premium</div>
                      <div className="text-sm text-muted-foreground">
                        Enabled 20% premium • 2 weeks ago
                      </div>
                    </div>
                    <Badge className="bg-purple-100 text-purple-800">Rule Added</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
