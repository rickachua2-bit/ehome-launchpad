import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Percent, DollarSign, TrendingUp, Settings, Users, Building, ShoppingCart, Truck, Save, Clock, Plus, Trash2, Edit3 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

const defaultCommissionRates = [
  { type: "Property Sales", agent: 2.5, platform: 1.0, description: "Commission on property sales transactions" },
  { type: "Property Rentals", agent: 10.0, platform: 5.0, description: "Commission on monthly rent (first month)" },
  { type: "Rent-to-Own", agent: 2.0, platform: 1.5, description: "Commission on monthly payments" },
  { type: "Pay-to-Own", agent: 1.8, platform: 1.2, description: "Commission on installment payments" },
  { type: "Service Apartments", agent: 8.0, platform: 4.0, description: "Commission on service apartment bookings" }
];

const performanceTiers = [
  { name: "Bronze", minVolume: 0, maxVolume: 10, bonusRate: 0, color: "bg-amber-600" },
  { name: "Silver", minVolume: 11, maxVolume: 25, bonusRate: 0.5, color: "bg-gray-400" },
  { name: "Gold", minVolume: 26, maxVolume: 50, bonusRate: 1.0, color: "bg-yellow-500" },
  { name: "Platinum", minVolume: 51, maxVolume: 999, bonusRate: 1.5, color: "bg-purple-500" }
];

const vendorCommissionRates = [
  { service: "Home Services", commission: 15.0, description: "Plumbing, electrical, cleaning, etc." },
  { service: "Logistics & Moving", commission: 12.0, description: "Moving and delivery services" },
  { service: "Insurance Services", commission: 8.0, description: "Property and home insurance" },
  { service: "Marketplace Products", commission: 5.0, description: "Physical products sold on platform" }
];

export default function AdminSettingsCommission() {
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveSettings = async () => {
    setIsSaving(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    toast({
      title: "Commission Settings Updated",
      description: "All commission configurations have been saved successfully.",
    });
    setIsSaving(false);
  };

  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Commission Settings</h1>
        <p className="text-muted-foreground">Configure commission rates, performance tiers, and fee structures</p>
      </div>

      <Tabs defaultValue="property" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="property">Property</TabsTrigger>
          <TabsTrigger value="services">Services</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="fees">Fees & Charges</TabsTrigger>
        </TabsList>

        <TabsContent value="property" className="space-y-6">
          {/* Property Commission Rates */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="h-5 w-5" />
                Property Commission Rates
              </CardTitle>
              <CardDescription>
                Configure commission rates for different property transaction types
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Transaction Type</TableHead>
                      <TableHead>Agent Commission (%)</TableHead>
                      <TableHead>Platform Commission (%)</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead className="w-[100px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {defaultCommissionRates.map((rate, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{rate.type}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Input
                              type="number"
                              step="0.1"
                              defaultValue={rate.agent}
                              className="w-20"
                            />
                            <Percent className="h-4 w-4 text-muted-foreground" />
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Input
                              type="number"
                              step="0.1"
                              defaultValue={rate.platform}
                              className="w-20"
                            />
                            <Percent className="h-4 w-4 text-muted-foreground" />
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{rate.description}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm">
                            <Edit3 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Agent Commission Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Agent Commission Configuration
              </CardTitle>
              <CardDescription>
                Advanced settings for agent commission calculations
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="min-commission">Minimum Commission (₦)</Label>
                  <Input
                    id="min-commission"
                    type="number"
                    placeholder="50000"
                    defaultValue="50000"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="max-commission">Maximum Commission (₦)</Label>
                  <Input
                    id="max-commission"
                    type="number"
                    placeholder="5000000"
                    defaultValue="5000000"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Regional Rate Variations</Label>
                  <p className="text-sm text-muted-foreground">Allow different rates based on property location</p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Performance-Based Bonuses</Label>
                  <p className="text-sm text-muted-foreground">Add bonus commissions for high performers</p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Exclusive Listing Bonuses</Label>
                  <p className="text-sm text-muted-foreground">Higher rates for exclusive property listings</p>
                </div>
                <Switch />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="exclusive-bonus">Exclusive Listing Bonus (%)</Label>
                  <Input
                    id="exclusive-bonus"
                    type="number"
                    step="0.1"
                    placeholder="0.5"
                    defaultValue="0.5"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="referral-bonus">Referral Bonus (%)</Label>
                  <Input
                    id="referral-bonus"
                    type="number"
                    step="0.1"
                    placeholder="1.0"
                    defaultValue="1.0"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="services" className="space-y-6">
          {/* Vendor Commission Rates */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5" />
                Vendor & Service Provider Rates
              </CardTitle>
              <CardDescription>
                Commission rates for marketplace vendors and service providers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Service Category</TableHead>
                      <TableHead>Commission Rate (%)</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead className="w-[100px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {vendorCommissionRates.map((rate, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{rate.service}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Input
                              type="number"
                              step="0.1"
                              defaultValue={rate.commission}
                              className="w-20"
                            />
                            <Percent className="h-4 w-4 text-muted-foreground" />
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{rate.description}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm">
                            <Edit3 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                <div className="pt-4">
                  <Button variant="outline" className="w-full">
                    <Plus className="h-4 w-4 mr-2" />
                    Add New Service Category
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Logistics Commission */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="h-5 w-5" />
                Logistics & Moving Services
              </CardTitle>
              <CardDescription>
                Commission structure for logistics providers and moving services
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="logistics-commission">Base Commission Rate (%)</Label>
                  <Input
                    id="logistics-commission"
                    type="number"
                    step="0.1"
                    defaultValue="12.0"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="logistics-min">Minimum Commission (₦)</Label>
                  <Input
                    id="logistics-min"
                    type="number"
                    defaultValue="5000"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Distance-Based Pricing</Label>
                  <p className="text-sm text-muted-foreground">Adjust commission based on delivery distance</p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="local-rate">Local (0-10km) %</Label>
                  <Input
                    id="local-rate"
                    type="number"
                    step="0.1"
                    defaultValue="15.0"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="inter-city-rate">Inter-city (10-50km) %</Label>
                  <Input
                    id="inter-city-rate"
                    type="number"
                    step="0.1"
                    defaultValue="12.0"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="long-distance-rate">Long Distance (50km+) %</Label>
                  <Input
                    id="long-distance-rate"
                    type="number"
                    step="0.1"
                    defaultValue="10.0"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          {/* Performance Tiers */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Performance-Based Commission Tiers
              </CardTitle>
              <CardDescription>
                Bonus commission rates based on monthly transaction volume
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                {performanceTiers.map((tier, index) => (
                  <div key={index} className="flex items-center justify-between p-4 rounded-lg border">
                    <div className="flex items-center gap-4">
                      <div className={`w-4 h-4 rounded-full ${tier.color}`} />
                      <div>
                        <h4 className="font-semibold">{tier.name} Tier</h4>
                        <p className="text-sm text-muted-foreground">
                          {tier.minVolume}-{tier.maxVolume === 999 ? "∞" : tier.maxVolume} transactions/month
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="font-semibold">+{tier.bonusRate}%</div>
                        <div className="text-sm text-muted-foreground">Bonus Rate</div>
                      </div>
                      <Button variant="ghost" size="sm">
                        <Edit3 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="font-semibold">Tier Configuration</h4>
                
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Auto-Promotion</Label>
                    <p className="text-sm text-muted-foreground">Automatically promote agents based on performance</p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="evaluation-period">Evaluation Period</Label>
                    <Select defaultValue="monthly">
                      <SelectTrigger>
                        <SelectValue placeholder="Select period" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                        <SelectItem value="quarterly">Quarterly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bonus-cap">Maximum Bonus (%)</Label>
                    <Input
                      id="bonus-cap"
                      type="number"
                      step="0.1"
                      defaultValue="5.0"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Team Performance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Team Performance Bonuses
              </CardTitle>
              <CardDescription>
                Additional bonuses for team leads and collaborative achievements
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Team Lead Bonuses</Label>
                  <p className="text-sm text-muted-foreground">Additional commission for team leads</p>
                </div>
                <Switch />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="team-lead-bonus">Team Lead Bonus (%)</Label>
                  <Input
                    id="team-lead-bonus"
                    type="number"
                    step="0.1"
                    defaultValue="1.0"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="referral-override">Referral Override (%)</Label>
                  <Input
                    id="referral-override"
                    type="number"
                    step="0.1"
                    defaultValue="0.5"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="fees" className="space-y-6">
          {/* Platform Fees */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Platform Fees & Charges
              </CardTitle>
              <CardDescription>
                Configure additional fees and charges for various services
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="escrow-fee">Escrow Management Fee (%)</Label>
                  <Input
                    id="escrow-fee"
                    type="number"
                    step="0.1"
                    defaultValue="1.5"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="inspection-fee">Inspection Booking Fee (₦)</Label>
                  <Input
                    id="inspection-fee"
                    type="number"
                    defaultValue="10000"
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="listing-fee">Premium Listing Fee (₦)</Label>
                  <Input
                    id="listing-fee"
                    type="number"
                    defaultValue="25000"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="verification-fee">Property Verification Fee (₦)</Label>
                  <Input
                    id="verification-fee"
                    type="number"
                    defaultValue="15000"
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="font-semibold">Payment Processing</h4>
                
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="card-fee">Card Processing (%)</Label>
                    <Input
                      id="card-fee"
                      type="number"
                      step="0.01"
                      defaultValue="1.50"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bank-transfer-fee">Bank Transfer Fee (₦)</Label>
                    <Input
                      id="bank-transfer-fee"
                      type="number"
                      defaultValue="50"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="wallet-fee">Wallet Transaction (%)</Label>
                    <Input
                      id="wallet-fee"
                      type="number"
                      step="0.01"
                      defaultValue="0.50"
                    />
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="font-semibold">Late Payment & Penalties</h4>
                
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="late-payment-rate">Late Payment Penalty (%)</Label>
                    <Input
                      id="late-payment-rate"
                      type="number"
                      step="0.1"
                      defaultValue="2.5"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="grace-period">Grace Period (days)</Label>
                    <Input
                      id="grace-period"
                      type="number"
                      defaultValue="3"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Compound Interest</Label>
                    <p className="text-sm text-muted-foreground">Apply compound interest on overdue amounts</p>
                  </div>
                  <Switch />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Fee Waivers */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Fee Waivers & Discounts
              </CardTitle>
              <CardDescription>
                Configure automatic fee waivers and discount conditions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>New User Discounts</Label>
                  <p className="text-sm text-muted-foreground">Waive fees for first-time users</p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Premium Member Discounts</Label>
                  <p className="text-sm text-muted-foreground">Reduced fees for premium subscribers</p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="new-user-discount">New User Discount (%)</Label>
                  <Input
                    id="new-user-discount"
                    type="number"
                    step="0.1"
                    defaultValue="50.0"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="premium-discount">Premium Discount (%)</Label>
                  <Input
                    id="premium-discount"
                    type="number"
                    step="0.1"
                    defaultValue="25.0"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Global Settings Alert */}
      <Alert>
        <Settings className="h-4 w-4" />
        <AlertDescription>
          Commission changes will apply to new transactions only. Existing contracts and pending transactions will use their original rates.
        </AlertDescription>
      </Alert>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSaveSettings} disabled={isSaving} className="min-w-[120px]">
          {isSaving ? (
            <>
              <Clock className="w-4 h-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              Save Commission Settings
            </>
          )}
        </Button>
      </div>
    </div>
  );
}