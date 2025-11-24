import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useCustomAuth } from "@/hooks/useCustomAuth";
import { formatCurrency } from "@/lib/utils";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { TrendingUp, DollarSign, Clock, CheckCircle } from "lucide-react";

export const ClaimsHistory = () => {
  const [stats, setStats] = useState({
    totalClaims: 0,
    totalAmount: 0,
    approvedClaims: 0,
    approvedAmount: 0,
    avgProcessingTime: 0,
  });
  const [claims, setClaims] = useState<any[]>([]);
  const { user } = useCustomAuth();

  useEffect(() => {
    fetchClaimsHistory();
  }, [user]);

  const fetchClaimsHistory = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('insurance_claims')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setClaims(data);
      calculateStats(data);
    }
  };

  const calculateStats = (claimsData: any[]) => {
    const total = claimsData.length;
    const totalAmt = claimsData.reduce((sum, c) => sum + (c.claim_amount || 0), 0);
    const approved = claimsData.filter(c => c.status === 'approved' || c.status === 'paid');
    const approvedAmt = approved.reduce((sum, c) => sum + (c.approved_amount || c.claim_amount || 0), 0);
    
    const processingTimes = claimsData
      .filter(c => c.status === 'paid' || c.status === 'approved')
      .map(c => {
        const start = new Date(c.created_at).getTime();
        const end = new Date(c.updated_at).getTime();
        return (end - start) / (1000 * 60 * 60 * 24); // days
      });
    
    const avgTime = processingTimes.length > 0
      ? processingTimes.reduce((sum, t) => sum + t, 0) / processingTimes.length
      : 0;

    setStats({
      totalClaims: total,
      totalAmount: totalAmt,
      approvedClaims: approved.length,
      approvedAmount: approvedAmt,
      avgProcessingTime: avgTime,
    });
  };

  const statusDistribution = [
    { name: 'Pending', value: claims.filter(c => c.status === 'pending').length, color: '#f59e0b' },
    { name: 'Under Review', value: claims.filter(c => c.status === 'under_review').length, color: '#3b82f6' },
    { name: 'Approved', value: claims.filter(c => c.status === 'approved').length, color: '#10b981' },
    { name: 'Paid', value: claims.filter(c => c.status === 'paid').length, color: '#059669' },
    { name: 'Rejected', value: claims.filter(c => c.status === 'rejected').length, color: '#ef4444' },
  ].filter(item => item.value > 0);

  const monthlyData = claims.reduce((acc: any[], claim) => {
    const month = new Date(claim.created_at).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
    const existing = acc.find(item => item.month === month);
    if (existing) {
      existing.amount += claim.claim_amount;
      existing.count += 1;
    } else {
      acc.push({ month, amount: claim.claim_amount, count: 1 });
    }
    return acc;
  }, []).slice(0, 6).reverse();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Claims</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalClaims}</div>
            <p className="text-xs text-muted-foreground">
              {formatCurrency(stats.totalAmount)} claimed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved Claims</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.approvedClaims}</div>
            <p className="text-xs text-muted-foreground">
              {stats.totalClaims > 0 ? ((stats.approvedClaims / stats.totalClaims) * 100).toFixed(1) : 0}% approval rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved Amount</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.approvedAmount)}</div>
            <p className="text-xs text-muted-foreground">
              Total received
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Processing</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.avgProcessingTime.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground">
              days to process
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Claims by Month</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value: any) => formatCurrency(value)} />
                <Bar dataKey="amount" fill="hsl(var(--primary))" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Claims Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
