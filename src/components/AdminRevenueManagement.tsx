import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  DollarSign, TrendingUp, Percent, Calendar, Download, 
  Settings, PieChart, BarChart3, Target, Coins
} from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';

interface CommissionSettings {
  inspectionFees: number;
  rentToOwnCommission: number;
  payToOwnCommission: number;
  penaltyFees: number;
  subscriptionFees: number;
  promotionFees: number;
}

interface RevenueData {
  category: string;
  thisMonth: number;
  lastMonth: number;
  growth: number;
  color: string;
}

export const AdminRevenueManagement = () => {
  const [commissionSettings, setCommissionSettings] = useState<CommissionSettings>({
    inspectionFees: 10,
    rentToOwnCommission: 5,
    payToOwnCommission: 5,
    penaltyFees: 2.5,
    subscriptionFees: 15,
    promotionFees: 8
  });

  const [selectedPeriod, setSelectedPeriod] = useState('thisMonth');
  const { toast } = useToast();

  // Mock revenue data
  const revenueData: RevenueData[] = [
    {
      category: 'Inspection Fees',
      thisMonth: 2500000,
      lastMonth: 2100000,
      growth: 19,
      color: 'blue'
    },
    {
      category: 'Rent-to-Own Commissions',
      thisMonth: 4200000,
      lastMonth: 3800000,
      growth: 11,
      color: 'green'
    },
    {
      category: 'Pay-to-Own Commissions', 
      thisMonth: 3100000,
      lastMonth: 2900000,
      growth: 7,
      color: 'purple'
    },
    {
      category: 'Late Payment Penalties',
      thisMonth: 850000,
      lastMonth: 720000,
      growth: 18,
      color: 'orange'
    },
    {
      category: 'Agent Subscriptions',
      thisMonth: 1200000,
      lastMonth: 1150000,
      growth: 4,
      color: 'indigo'
    },
    {
      category: 'Property Promotions',
      thisMonth: 680000,
      lastMonth: 590000,
      growth: 15,
      color: 'pink'
    }
  ];

  const totalThisMonth = revenueData.reduce((sum, item) => sum + item.thisMonth, 0);
  const totalLastMonth = revenueData.reduce((sum, item) => sum + item.lastMonth, 0);
  const totalGrowth = ((totalThisMonth - totalLastMonth) / totalLastMonth) * 100;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handleUpdateCommissions = async () => {
    try {
      // This would call an admin edge function to update commission settings
      console.log('Updating commission settings:', commissionSettings);
      
      toast({
        title: "Commission Settings Updated",
        description: "New commission rates have been applied successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update commission settings. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleExportReport = (period: string) => {
    // This would generate and download a revenue report
    console.log(`Exporting ${period} revenue report`);
    toast({
      title: "Report Generated",
      description: `${period} revenue report has been downloaded.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Revenue & Commission Management</h2>
        <p className="text-muted-foreground">
          Monitor platform earnings and manage commission structures
        </p>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Revenue Overview</TabsTrigger>
          <TabsTrigger value="commissions">Commission Settings</TabsTrigger>
          <TabsTrigger value="reports">Reports & Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Summary Cards */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card className="bg-gradient-to-br from-green-50 to-white border-green-100">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-green-700">Total Revenue</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-900">
                  {formatCurrency(totalThisMonth)}
                </div>
                <div className="flex items-center gap-1 text-xs text-green-600">
                  <TrendingUp className="h-3 w-3" />
                  +{totalGrowth.toFixed(1)}% from last month
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-50 to-white border-blue-100">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-blue-700">Avg Commission Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-900">
                  {((commissionSettings.rentToOwnCommission + commissionSettings.payToOwnCommission) / 2).toFixed(1)}%
                </div>
                <p className="text-xs text-blue-600">Across all contracts</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-white border-purple-100">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-purple-700">Monthly Growth</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-purple-900">
                  +{totalGrowth.toFixed(1)}%
                </div>
                <p className="text-xs text-purple-600">Revenue increase</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-orange-50 to-white border-orange-100">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-orange-700">Top Category</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-lg font-bold text-orange-900">
                  Rent-to-Own
                </div>
                <p className="text-xs text-orange-600">
                  {formatCurrency(revenueData.find(r => r.category === 'Rent-to-Own Commissions')?.thisMonth || 0)}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Revenue Breakdown */}
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Revenue by Category
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {revenueData.map((item, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">{item.category}</span>
                      <span className="text-sm font-bold">{formatCurrency(item.thisMonth)}</span>
                    </div>
                    
                    <div className="w-full bg-secondary rounded-full h-2">
                      <div 
                        className={`bg-${item.color}-500 h-2 rounded-full transition-all duration-500`}
                        style={{ 
                          width: `${(item.thisMonth / totalThisMonth) * 100}%` 
                        }}
                      />
                    </div>
                    
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{((item.thisMonth / totalThisMonth) * 100).toFixed(1)}% of total</span>
                      <span className={`flex items-center gap-1 ${
                        item.growth > 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        <TrendingUp className="h-3 w-3" />
                        {item.growth > 0 ? '+' : ''}{item.growth.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Monthly Comparison
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-sm text-blue-700">This Month</div>
                    <div className="text-2xl font-bold text-blue-900">
                      {formatCurrency(totalThisMonth)}
                    </div>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <div className="text-sm text-gray-700">Last Month</div>
                    <div className="text-2xl font-bold text-gray-900">
                      {formatCurrency(totalLastMonth)}
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-sm font-medium">Growth Breakdown</div>
                  {revenueData.slice(0, 3).map((item, index) => (
                    <div key={index} className="flex justify-between items-center text-sm">
                      <span>{item.category}</span>
                      <Badge variant={item.growth > 0 ? 'default' : 'destructive'}>
                        {item.growth > 0 ? '+' : ''}{item.growth.toFixed(1)}%
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="commissions" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Commission Rates
                </CardTitle>
                <CardDescription>
                  Adjust platform commission rates for different services
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="inspection-fees">Inspection Fees (%)</Label>
                    <Input
                      id="inspection-fees"
                      type="number"
                      value={commissionSettings.inspectionFees}
                      onChange={(e) => setCommissionSettings(prev => ({
                        ...prev,
                        inspectionFees: parseFloat(e.target.value) || 0
                      }))}
                      min="0"
                      max="100"
                      step="0.1"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="rent-to-own">Rent-to-Own Commission (%)</Label>
                    <Input
                      id="rent-to-own"
                      type="number"
                      value={commissionSettings.rentToOwnCommission}
                      onChange={(e) => setCommissionSettings(prev => ({
                        ...prev,
                        rentToOwnCommission: parseFloat(e.target.value) || 0
                      }))}
                      min="0"
                      max="100"
                      step="0.1"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="pay-to-own">Pay-to-Own Commission (%)</Label>
                    <Input
                      id="pay-to-own"
                      type="number"
                      value={commissionSettings.payToOwnCommission}
                      onChange={(e) => setCommissionSettings(prev => ({
                        ...prev,
                        payToOwnCommission: parseFloat(e.target.value) || 0
                      }))}
                      min="0"
                      max="100"
                      step="0.1"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="penalty-fees">Late Payment Penalties (%)</Label>
                    <Input
                      id="penalty-fees"
                      type="number"
                      value={commissionSettings.penaltyFees}
                      onChange={(e) => setCommissionSettings(prev => ({
                        ...prev,
                        penaltyFees: parseFloat(e.target.value) || 0
                      }))}
                      min="0"
                      max="100"
                      step="0.1"
                    />
                  </div>
                </div>

                <Button onClick={handleUpdateCommissions} className="w-full">
                  <Settings className="h-4 w-4 mr-2" />
                  Update Commission Settings
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Revenue Impact Calculator</CardTitle>
                <CardDescription>
                  Preview revenue changes with new commission rates
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-4">
                  <div className="p-4 bg-muted rounded-lg">
                    <div className="text-sm text-muted-foreground">Current Monthly Revenue</div>
                    <div className="text-2xl font-bold">{formatCurrency(totalThisMonth)}</div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-sm font-medium">Revenue Breakdown</div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Inspection Fees ({commissionSettings.inspectionFees}%)</span>
                        <span className="font-medium">
                          {formatCurrency(revenueData[0].thisMonth)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Contract Commissions ({commissionSettings.rentToOwnCommission}%)</span>
                        <span className="font-medium">
                          {formatCurrency(revenueData[1].thisMonth + revenueData[2].thisMonth)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Penalties ({commissionSettings.penaltyFees}%)</span>
                        <span className="font-medium">
                          {formatCurrency(revenueData[3].thisMonth)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t">
                    <div className="text-xs text-muted-foreground mb-2">
                      Note: Changes take effect immediately for new transactions
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="h-5 w-5" />
                Revenue Reports
              </CardTitle>
              <CardDescription>
                Generate and export detailed revenue reports
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                <Button 
                  variant="outline" 
                  onClick={() => handleExportReport('monthly')}
                  className="h-20 flex-col"
                >
                  <Calendar className="h-6 w-6 mb-2" />
                  Monthly Report
                </Button>
                
                <Button 
                  variant="outline" 
                  onClick={() => handleExportReport('quarterly')}
                  className="h-20 flex-col"
                >
                  <BarChart3 className="h-6 w-6 mb-2" />
                  Quarterly Report
                </Button>
                
                <Button 
                  variant="outline" 
                  onClick={() => handleExportReport('annual')}
                  className="h-20 flex-col"
                >
                  <TrendingUp className="h-6 w-6 mb-2" />
                  Annual Report
                </Button>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Report Schedule</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Auto-generate reports</Label>
                      <Select defaultValue="monthly">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="weekly">Weekly</SelectItem>
                          <SelectItem value="monthly">Monthly</SelectItem>
                          <SelectItem value="quarterly">Quarterly</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Email recipients</Label>
                      <Input placeholder="admin@ehomes.ng, finance@ehomes.ng" />
                    </div>
                    
                    <Button variant="outline" className="w-full">
                      Save Schedule Settings
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Recent Reports</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {[
                        { name: 'January 2024 Revenue Report', date: '2024-01-31', size: '2.4 MB' },
                        { name: 'Q4 2023 Summary', date: '2024-01-01', size: '1.8 MB' },
                        { name: 'December 2023 Commission Report', date: '2023-12-31', size: '1.2 MB' }
                      ].map((report, index) => (
                        <div key={index} className="flex items-center justify-between p-2 border rounded">
                          <div>
                            <div className="font-medium text-sm">{report.name}</div>
                            <div className="text-xs text-muted-foreground">
                              {new Date(report.date).toLocaleDateString()} • {report.size}
                            </div>
                          </div>
                          <Button variant="ghost" size="sm">
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};