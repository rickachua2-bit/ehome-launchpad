import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Shield, 
  AlertTriangle, 
  CheckCircle,
  Download,
  Calendar,
  PieChart as PieChartIcon,
  BarChart3,
  Target,
  AlertCircle
} from "lucide-react";
import { useInsurance } from "@/hooks/useInsurance";
import { useClaims } from "@/hooks/useClaims";
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { format, startOfMonth, endOfMonth, eachMonthOfInterval, subMonths } from "date-fns";

export const InsuranceAnalyticsDashboard = () => {
  const { userPolicies } = useInsurance();
  const { claims, getClaimStats } = useClaims();
  const [timeRange, setTimeRange] = useState<'6m' | '1y' | 'all'>('1y');

  const activePolicies = userPolicies.filter(p => p.status === 'active');
  const claimStats = getClaimStats();

  // Calculate total coverage and premiums
  const totalCoverage = activePolicies.reduce((sum, policy) => sum + policy.coverage_amount, 0);
  const totalAnnualPremium = activePolicies.reduce((sum, policy) => {
    const annual = policy.payment_frequency === 'monthly' 
      ? policy.premium_amount * 12 
      : policy.premium_amount;
    return sum + annual;
  }, 0);

  // Calculate coverage by category
  const coverageByCategory = useMemo(() => {
    const categories: Record<string, number> = {};
    activePolicies.forEach(policy => {
      const category = policy.plan.category || 'Other';
      categories[category] = (categories[category] || 0) + policy.coverage_amount;
    });
    return Object.entries(categories).map(([name, value]) => ({ name, value }));
  }, [activePolicies]);

  // Premium history (last 6-12 months)
  const premiumHistory = useMemo(() => {
    const months = timeRange === '6m' ? 6 : 12;
    const startDate = subMonths(new Date(), months);
    const monthsArray = eachMonthOfInterval({ start: startDate, end: new Date() });
    
    return monthsArray.map(month => {
      const monthStr = format(month, 'MMM yyyy');
      const monthlyPremium = activePolicies.reduce((sum, policy) => {
        const premium = policy.payment_frequency === 'monthly' 
          ? policy.premium_amount 
          : policy.premium_amount / 12;
        return sum + premium;
      }, 0);
      
      return {
        month: monthStr,
        premium: Math.round(monthlyPremium),
        coverage: totalCoverage / 1000000 // in millions
      };
    });
  }, [activePolicies, totalCoverage, timeRange]);

  // Claims analysis
  const claimsAnalysis = useMemo(() => {
    const totalClaimed = claimStats.totalClaimAmount;
    const totalApproved = claimStats.totalApprovedAmount;
    const approvalRate = claimStats.totalClaims > 0 
      ? ((claimStats.approvedClaims + claimStats.paidClaims) / claimStats.totalClaims * 100).toFixed(1)
      : '0';
    
    return {
      totalClaimed,
      totalApproved,
      approvalRate,
      pendingAmount: claims
        .filter(c => c.status === 'pending' || c.status === 'under_review')
        .reduce((sum, c) => sum + c.claim_amount, 0)
    };
  }, [claims, claimStats]);

  // Risk assessment
  const riskAssessment = useMemo(() => {
    let riskScore = 0;
    const factors: Array<{ factor: string; impact: 'low' | 'medium' | 'high'; description: string }> = [];

    // Check coverage adequacy
    const coverageRatio = totalCoverage / 50000000; // Assuming 50M is ideal
    if (coverageRatio < 0.5) {
      riskScore += 30;
      factors.push({
        factor: 'Low Coverage',
        impact: 'high',
        description: 'Your total coverage may be insufficient for your needs'
      });
    }

    // Check claim history
    const claimRate = claimStats.totalClaims / Math.max(activePolicies.length, 1);
    if (claimRate > 2) {
      riskScore += 20;
      factors.push({
        factor: 'High Claim Frequency',
        impact: 'medium',
        description: 'Frequent claims may affect future premiums'
      });
    }

    // Check pending renewals
    const upcomingRenewals = activePolicies.filter(p => {
      const daysToExpiry = Math.floor(
        (new Date(p.policy_end_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
      );
      return daysToExpiry > 0 && daysToExpiry <= 30;
    });

    if (upcomingRenewals.length > 0) {
      riskScore += 10;
      factors.push({
        factor: 'Upcoming Renewals',
        impact: 'low',
        description: `${upcomingRenewals.length} policy/policies expiring soon`
      });
    }

    // Check coverage gaps
    const hasHomeInsurance = activePolicies.some(p => p.plan.category === 'homeowners');
    
    if (!hasHomeInsurance) {
      riskScore += 15;
      factors.push({
        factor: 'No Home Insurance',
        impact: 'high',
        description: 'Consider protecting your home and belongings'
      });
    }

    const riskLevel = riskScore < 20 ? 'low' : riskScore < 50 ? 'medium' : 'high';
    
    return { riskScore: Math.min(riskScore, 100), riskLevel, factors };
  }, [activePolicies, claimStats, totalCoverage]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const COLORS = ['hsl(var(--primary))', 'hsl(var(--accent))', 'hsl(var(--secondary))', 'hsl(var(--muted))'];

  const exportReport = () => {
    // Generate and download PDF report
    const reportData = {
      date: format(new Date(), 'PPP'),
      totalCoverage,
      totalAnnualPremium,
      activePolicies: activePolicies.length,
      claimStats,
      riskAssessment
    };
    
    console.log('Exporting report:', reportData);
    // In a real implementation, this would generate a PDF
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold">Insurance Analytics</h2>
          <p className="text-muted-foreground">
            Comprehensive insights into your insurance portfolio
          </p>
        </div>
        <Button onClick={exportReport}>
          <Download className="w-4 h-4 mr-2" />
          Export Report
        </Button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Shield className="w-5 h-5 text-primary" />
              </div>
              <Badge variant="secondary">{activePolicies.length} Active</Badge>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Total Coverage</p>
              <p className="text-2xl font-bold">{formatCurrency(totalCoverage)}</p>
              <div className="flex items-center gap-1 text-xs text-green-600">
                <TrendingUp className="w-3 h-3" />
                <span>Well protected</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 bg-blue-100 rounded-lg">
                <DollarSign className="w-5 h-5 text-blue-600" />
              </div>
              <Badge variant="outline">Annual</Badge>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Total Premium</p>
              <p className="text-2xl font-bold">{formatCurrency(totalAnnualPremium)}</p>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar className="w-3 h-3" />
                <span>{formatCurrency(totalAnnualPremium / 12)}/month</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <Badge variant="outline">{claimsAnalysis.approvalRate}%</Badge>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Claims Approved</p>
              <p className="text-2xl font-bold">{formatCurrency(claimsAnalysis.totalApproved)}</p>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <span>of {formatCurrency(claimsAnalysis.totalClaimed)} claimed</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <div className={`p-2 rounded-lg ${
                riskAssessment.riskLevel === 'low' ? 'bg-green-100' :
                riskAssessment.riskLevel === 'medium' ? 'bg-amber-100' : 'bg-red-100'
              }`}>
                <Target className={`w-5 h-5 ${
                  riskAssessment.riskLevel === 'low' ? 'text-green-600' :
                  riskAssessment.riskLevel === 'medium' ? 'text-amber-600' : 'text-red-600'
                }`} />
              </div>
              <Badge variant={
                riskAssessment.riskLevel === 'low' ? 'default' :
                riskAssessment.riskLevel === 'medium' ? 'secondary' : 'destructive'
              }>
                {riskAssessment.riskLevel.toUpperCase()}
              </Badge>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Risk Score</p>
              <p className="text-2xl font-bold">{riskAssessment.riskScore}/100</p>
              <Progress value={riskAssessment.riskScore} className="h-2" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics */}
      <Tabs defaultValue="trends" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="trends">
            <BarChart3 className="w-4 h-4 mr-2" />
            Trends
          </TabsTrigger>
          <TabsTrigger value="coverage">
            <PieChartIcon className="w-4 h-4 mr-2" />
            Coverage
          </TabsTrigger>
          <TabsTrigger value="risk">
            <AlertTriangle className="w-4 h-4 mr-2" />
            Risk Analysis
          </TabsTrigger>
          <TabsTrigger value="recommendations">
            <Target className="w-4 h-4 mr-2" />
            Optimize
          </TabsTrigger>
        </TabsList>

        {/* Trends Tab */}
        <TabsContent value="trends" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Premium & Coverage Trends</CardTitle>
              <CardDescription>
                Track your insurance costs and coverage over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-4 flex gap-2">
                <Button 
                  size="sm" 
                  variant={timeRange === '6m' ? 'default' : 'outline'}
                  onClick={() => setTimeRange('6m')}
                >
                  6 Months
                </Button>
                <Button 
                  size="sm" 
                  variant={timeRange === '1y' ? 'default' : 'outline'}
                  onClick={() => setTimeRange('1y')}
                >
                  1 Year
                </Button>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={premiumHistory}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Line 
                    yAxisId="left"
                    type="monotone" 
                    dataKey="premium" 
                    stroke="hsl(var(--primary))" 
                    name="Monthly Premium (₦)" 
                  />
                  <Line 
                    yAxisId="right"
                    type="monotone" 
                    dataKey="coverage" 
                    stroke="hsl(var(--accent))" 
                    name="Coverage (₦M)" 
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Coverage Tab */}
        <TabsContent value="coverage" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Coverage Distribution</CardTitle>
                <CardDescription>
                  Breakdown of coverage by insurance type
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={coverageByCategory}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="hsl(var(--primary))"
                      dataKey="value"
                    >
                      {coverageByCategory.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Coverage Details</CardTitle>
                <CardDescription>
                  Detailed breakdown by policy type
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {coverageByCategory.map((category, index) => (
                    <div key={category.name} className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                          />
                          <span className="font-medium">{category.name}</span>
                        </div>
                        <span className="text-muted-foreground">
                          {formatCurrency(category.value)}
                        </span>
                      </div>
                      <Progress 
                        value={(category.value / totalCoverage) * 100} 
                        className="h-2"
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Risk Analysis Tab */}
        <TabsContent value="risk" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Risk Assessment</CardTitle>
              <CardDescription>
                Identified risk factors and recommendations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {riskAssessment.factors.length === 0 ? (
                  <div className="text-center py-8">
                    <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-3" />
                    <h3 className="font-semibold text-lg mb-2">Excellent Coverage!</h3>
                    <p className="text-muted-foreground">
                      No significant risk factors identified in your insurance portfolio
                    </p>
                  </div>
                ) : (
                  riskAssessment.factors.map((factor, index) => (
                    <Card key={index} className="border-l-4" style={{
                      borderLeftColor: factor.impact === 'high' ? 'hsl(var(--destructive))' :
                                       factor.impact === 'medium' ? 'hsl(var(--warning))' : 'hsl(var(--success))'
                    }}>
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <AlertCircle className={`w-5 h-5 mt-0.5 ${
                            factor.impact === 'high' ? 'text-destructive' :
                            factor.impact === 'medium' ? 'text-warning' : 'text-success'
                          }`} />
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <h4 className="font-semibold">{factor.factor}</h4>
                              <Badge variant={
                                factor.impact === 'high' ? 'destructive' :
                                factor.impact === 'medium' ? 'secondary' : 'default'
                              }>
                                {factor.impact.toUpperCase()} IMPACT
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">{factor.description}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Recommendations Tab */}
        <TabsContent value="recommendations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Optimization Recommendations</CardTitle>
              <CardDescription>
                AI-powered suggestions to optimize your insurance portfolio
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Card className="bg-primary/5 border-primary/20">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <TrendingUp className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold mb-1">Increase Coverage Efficiency</h4>
                        <p className="text-sm text-muted-foreground mb-3">
                          Bundle your home and auto insurance to save up to 15% on premiums
                        </p>
                        <Button size="sm" variant="outline">
                          View Bundles
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-accent/5 border-accent/20">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-accent/10 rounded-lg">
                        <DollarSign className="w-5 h-5 text-accent" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold mb-1">Premium Optimization</h4>
                        <p className="text-sm text-muted-foreground mb-3">
                          Switch to annual payments to save {formatCurrency(totalAnnualPremium * 0.1)} per year
                        </p>
                        <Button size="sm" variant="outline">
                          Update Payment
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {!activePolicies.some(p => p.plan.category === 'disaster') && (
                  <Card className="bg-secondary/5 border-secondary/20">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-secondary/10 rounded-lg">
                          <Shield className="w-5 h-5 text-secondary" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold mb-1">Coverage Gap Detected</h4>
                          <p className="text-sm text-muted-foreground mb-3">
                            Consider adding disaster insurance for comprehensive property protection
                          </p>
                          <Button size="sm" variant="outline">
                            Explore Plans
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
