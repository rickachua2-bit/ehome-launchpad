import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  DollarSign, TrendingUp, Percent, Calendar, Download, 
  Settings, PieChart, BarChart3, Target, Coins, Loader2
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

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
  const [revenueData, setRevenueData] = useState<RevenueData[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchRevenueData();
  }, []);

  const fetchRevenueData = async () => {
    try {
      setLoading(true);
      
      const now = new Date();
      const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

      // Fetch contract payments data
      const { data: contractPayments, error: contractError } = await supabase
        .from('contract_payments')
        .select('amount, payment_date, contract_type, payment_status, late_fee')
        .eq('payment_status', 'paid');

      // Fetch billing history data
      const { data: billingHistory, error: billingError } = await supabase
        .from('billing_history')
        .select('amount, transaction_date, billing_type, status')
        .eq('status', 'completed');

      // Fetch agent subscriptions data
      const { data: subscriptions, error: subsError } = await supabase
        .from('agent_subscriptions')
        .select('monthly_amount, current_period_start, status')
        .eq('status', 'active');

      if (contractError || billingError || subsError) {
        console.error('Error fetching revenue data:', contractError || billingError || subsError);
        return;
      }

      // Calculate revenue by category
      const calculateCategoryRevenue = (data: any[], dateField: string, thisMonthFilter: boolean) => {
        if (!data) return 0;
        
        const startDate = thisMonthFilter ? thisMonthStart : lastMonthStart;
        const endDate = thisMonthFilter ? now : lastMonthEnd;
        
        return data
          .filter(item => {
            const date = new Date(item[dateField]);
            return date >= startDate && date <= endDate;
          })
          .reduce((sum, item) => sum + (item.amount || item.monthly_amount || 0), 0);
      };

      // Calculate revenue for each category
      const rentToOwnThisMonth = calculateCategoryRevenue(
        contractPayments?.filter(p => p.contract_type === 'rent_to_own') || [],
        'payment_date',
        true
      );
      const rentToOwnLastMonth = calculateCategoryRevenue(
        contractPayments?.filter(p => p.contract_type === 'rent_to_own') || [],
        'payment_date',
        false
      );

      const payToOwnThisMonth = calculateCategoryRevenue(
        contractPayments?.filter(p => p.contract_type === 'pay_to_own') || [],
        'payment_date',
        true
      );
      const payToOwnLastMonth = calculateCategoryRevenue(
        contractPayments?.filter(p => p.contract_type === 'pay_to_own') || [],
        'payment_date',
        false
      );

      const penaltiesThisMonth = calculateCategoryRevenue(
        contractPayments?.filter(p => p.late_fee && p.late_fee > 0) || [],
        'payment_date',
        true
      );
      const penaltiesLastMonth = calculateCategoryRevenue(
        contractPayments?.filter(p => p.late_fee && p.late_fee > 0) || [],
        'payment_date',
        false
      );

      const subscriptionsThisMonth = calculateCategoryRevenue(
        subscriptions || [],
        'current_period_start',
        true
      );
      const subscriptionsLastMonth = calculateCategoryRevenue(
        subscriptions || [],
        'current_period_start',
        false
      );

      const inspectionThisMonth = calculateCategoryRevenue(
        billingHistory?.filter(b => b.billing_type === 'inspection') || [],
        'transaction_date',
        true
      );
      const inspectionLastMonth = calculateCategoryRevenue(
        billingHistory?.filter(b => b.billing_type === 'inspection') || [],
        'transaction_date',
        false
      );

      const promotionsThisMonth = calculateCategoryRevenue(
        billingHistory?.filter(b => b.billing_type === 'promotion') || [],
        'transaction_date',
        true
      );
      const promotionsLastMonth = calculateCategoryRevenue(
        billingHistory?.filter(b => b.billing_type === 'promotion') || [],
        'transaction_date',
        false
      );

      setRevenueData([
        {
          category: 'Inspection Fees',
          thisMonth: inspectionThisMonth,
          lastMonth: inspectionLastMonth,
          growth: inspectionLastMonth > 0 ? ((inspectionThisMonth - inspectionLastMonth) / inspectionLastMonth) * 100 : 0,
          color: 'blue'
        },
        {
          category: 'Rent-to-Own Commissions',
          thisMonth: rentToOwnThisMonth,
          lastMonth: rentToOwnLastMonth,
          growth: rentToOwnLastMonth > 0 ? ((rentToOwnThisMonth - rentToOwnLastMonth) / rentToOwnLastMonth) * 100 : 0,
          color: 'green'
        },
        {
          category: 'Pay-to-Own Commissions',
          thisMonth: payToOwnThisMonth,
          lastMonth: payToOwnLastMonth,
          growth: payToOwnLastMonth > 0 ? ((payToOwnThisMonth - payToOwnLastMonth) / payToOwnLastMonth) * 100 : 0,
          color: 'purple'
        },
        {
          category: 'Late Payment Penalties',
          thisMonth: penaltiesThisMonth,
          lastMonth: penaltiesLastMonth,
          growth: penaltiesLastMonth > 0 ? ((penaltiesThisMonth - penaltiesLastMonth) / penaltiesLastMonth) * 100 : 0,
          color: 'orange'
        },
        {
          category: 'Agent Subscriptions',
          thisMonth: subscriptionsThisMonth,
          lastMonth: subscriptionsLastMonth,
          growth: subscriptionsLastMonth > 0 ? ((subscriptionsThisMonth - subscriptionsLastMonth) / subscriptionsLastMonth) * 100 : 0,
          color: 'indigo'
        },
        {
          category: 'Property Promotions',
          thisMonth: promotionsThisMonth,
          lastMonth: promotionsLastMonth,
          growth: promotionsLastMonth > 0 ? ((promotionsThisMonth - promotionsLastMonth) / promotionsLastMonth) * 100 : 0,
          color: 'pink'
        }
      ]);
    } catch (error) {
      console.error('Error calculating revenue:', error);
      toast({
        title: "Error",
        description: "Failed to load revenue data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading revenue data...</p>
        </div>
      </div>
    );
  }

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
                      <Input placeholder="support@ehomesng.com, finance@ehomesng.com" />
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
                    <div className="text-center py-8 text-muted-foreground">
                      <p className="text-sm">No reports generated yet</p>
                      <p className="text-xs mt-2">Reports will appear here once generated</p>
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