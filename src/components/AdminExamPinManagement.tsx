import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { 
  GraduationCap, 
  Search, 
  RefreshCw,
  Send,
  Copy,
  Download,
  Eye,
  AlertCircle,
  CheckCircle,
  XCircle,
  Filter,
  TrendingUp
} from 'lucide-react';

interface ExamPinPurchase {
  id: string;
  user_id: string;
  product_id: string;
  provider_code: string;
  variation_code?: string;
  pin_code: string;
  pin_serial?: string;
  amount: number;
  quantity: number;
  reference: string;
  transaction_id?: string;
  purchase_date: string;
  expires_at?: string;
  metadata?: any;
  users?: {
    email: string;
    full_name?: string;
  } | null;
}

interface ApiStats {
  total_purchases: number;
  total_amount: number;
  success_rate: number;
  recent_failures: number;
}

export const AdminExamPinManagement = () => {
  const [purchases, setPurchases] = useState<ExamPinPurchase[]>([]);
  const [stats, setStats] = useState<ApiStats>({
    total_purchases: 0,
    total_amount: 0,
    success_rate: 100,
    recent_failures: 0
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPurchase, setSelectedPurchase] = useState<ExamPinPurchase | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [resendingPin, setResendingPin] = useState<string | null>(null);
  const [dateFilter, setDateFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  
  const { toast } = useToast();

  useEffect(() => {
    fetchPurchases();
    fetchStats();
  }, []);

  const fetchPurchases = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('exam_pin_purchases')
        .select('*')
        .order('purchase_date', { ascending: false })
        .limit(100);

      if (error) throw error;
      
      if (data && data.length > 0) {
        const purchasesWithUsers = data.map(purchase => ({
          ...purchase,
          users: { email: `user-${purchase.user_id.slice(0, 8)}@example.com` }
        }));
        
        setPurchases(purchasesWithUsers as ExamPinPurchase[]);
      } else {
        setPurchases([]);
      }
    } catch (error: any) {
      console.error('Error fetching exam PIN purchases:', error);
      toast({
        title: "Error",
        description: "Failed to load exam PIN purchases",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      // Calculate stats from purchases
      const { data: allPurchases, error } = await supabase
        .from('exam_pin_purchases')
        .select('amount, purchase_date');

      if (error) throw error;

      const total = allPurchases?.length || 0;
      const totalAmount = allPurchases?.reduce((sum, p) => sum + p.amount, 0) || 0;
      
      // Get recent failures from wallet transactions
      const { data: recentTransactions } = await supabase
        .from('wallet_transactions')
        .select('status')
        .eq('service_category', 'education')
        .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()); // Last 7 days

      const recentFailures = recentTransactions?.filter(t => t.status === 'failed').length || 0;
      const successRate = recentTransactions?.length 
        ? ((recentTransactions.length - recentFailures) / recentTransactions.length) * 100 
        : 100;

      setStats({
        total_purchases: total,
        total_amount: totalAmount,
        success_rate: Math.round(successRate),
        recent_failures: recentFailures
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const resendPinToUser = async (purchase: ExamPinPurchase) => {
    try {
      setResendingPin(purchase.id);
      
      // Create a notification for the user
      const { error } = await supabase
        .from('contract_notifications')
        .insert({
          user_id: purchase.user_id,
          notification_type: 'exam_pin_resend',
          title: 'Exam PIN Re-sent',
          message: `Your ${purchase.product_id} PIN has been re-sent. PIN: ${purchase.pin_code}`,
          contract_type: 'education',
          contract_id: purchase.reference,
          metadata: { 
            product_id: purchase.product_id,
            pin_code: purchase.pin_code,
            resent_by_admin: true
          }
        });

      if (error) throw error;

      toast({
        title: "PIN Re-sent",
        description: `PIN has been re-sent to user via notification`,
      });
    } catch (error: any) {
      console.error('Error resending PIN:', error);
      toast({
        title: "Error",
        description: "Failed to resend PIN to user",
        variant: "destructive"
      });
    } finally {
      setResendingPin(null);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied!",
        description: "PIN copied to clipboard",
      });
    } catch (err) {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      
      toast({
        title: "Copied!",
        description: "PIN copied to clipboard",
      });
    }
  };

  const exportPurchases = () => {
    const csvContent = [
      ['Date', 'User Email', 'Product', 'PIN', 'Amount', 'Reference', 'Status'].join(','),
      ...filteredPurchases.map(p => [
        new Date(p.purchase_date).toLocaleDateString(),
        p.users?.email || 'N/A',
        p.product_id,
        p.pin_code,
        p.amount,
        p.reference,
        'Completed'
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `exam-pin-purchases-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Export Complete",
      description: "Purchase data exported to CSV",
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  };

  const filteredPurchases = purchases.filter(purchase => {
    const matchesSearch = 
      purchase.product_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      purchase.pin_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      purchase.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
      purchase.users?.email?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesDate = dateFilter === 'all' || (() => {
      const purchaseDate = new Date(purchase.purchase_date);
      const now = new Date();
      
      switch (dateFilter) {
        case 'today':
          return purchaseDate.toDateString() === now.toDateString();
        case 'week':
          return purchaseDate >= new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        case 'month':
          return purchaseDate >= new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        default:
          return true;
      }
    })();

    return matchesSearch && matchesDate;
  });

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <GraduationCap className="w-8 h-8 animate-pulse mx-auto mb-4" />
            <p className="text-muted-foreground">Loading exam PIN purchases...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Purchases</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total_purchases}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.total_amount)}</div>
            <p className="text-xs text-muted-foreground">From exam PINs</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.success_rate}%</div>
            <p className="text-xs text-muted-foreground">Last 7 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recent Failures</CardTitle>
            <XCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.recent_failures}</div>
            <p className="text-xs text-muted-foreground">Last 7 days</p>
          </CardContent>
        </Card>
      </div>

      {/* Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5" />
            Exam PIN Purchase Management
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search by product, PIN, reference, or user email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="flex gap-2">
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="px-3 py-2 border rounded-md bg-background"
              >
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="week">Last Week</option>
                <option value="month">Last Month</option>
              </select>
              
              <Button variant="outline" onClick={fetchPurchases}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
              
              <Button variant="outline" onClick={exportPurchases}>
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </div>

          {stats.recent_failures > 0 && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {stats.recent_failures} recent failures detected. Check Payscribe API status and settings.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Purchases Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Purchases ({filteredPurchases.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredPurchases.length === 0 ? (
            <div className="text-center py-8">
              <GraduationCap className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No exam PIN purchases found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredPurchases.map((purchase) => (
                <div 
                  key={purchase.id} 
                  className="border rounded-lg p-4 space-y-3 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold">{purchase.product_id}</h4>
                        <Badge variant="secondary">
                          Qty: {purchase.quantity}
                        </Badge>
                        <Badge variant="outline">
                          {purchase.provider_code}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        User: {purchase.users?.email || 'Unknown'}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Reference: {purchase.reference}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{formatCurrency(purchase.amount)}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(purchase.purchase_date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between bg-muted rounded p-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">PIN:</span>
                      <code className="text-sm font-mono">{purchase.pin_code}</code>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => copyToClipboard(purchase.pin_code)}
                      >
                        <Copy className="w-3 h-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setSelectedPurchase(purchase);
                          setShowDetailsModal(true);
                        }}
                      >
                        <Eye className="w-3 h-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => resendPinToUser(purchase)}
                        disabled={resendingPin === purchase.id}
                      >
                        {resendingPin === purchase.id ? (
                          <RefreshCw className="w-3 h-3 animate-spin" />
                        ) : (
                          <Send className="w-3 h-3" />
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Details Modal */}
      <Dialog open={showDetailsModal} onOpenChange={setShowDetailsModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Purchase Details</DialogTitle>
          </DialogHeader>
          
          {selectedPurchase && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Product:</label>
                  <p className="text-sm text-muted-foreground">{selectedPurchase.product_id}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Provider:</label>
                  <p className="text-sm text-muted-foreground">{selectedPurchase.provider_code}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">User Email:</label>
                  <p className="text-sm text-muted-foreground">{selectedPurchase.users?.email}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Amount:</label>
                  <p className="text-sm text-muted-foreground">{formatCurrency(selectedPurchase.amount)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Quantity:</label>
                  <p className="text-sm text-muted-foreground">{selectedPurchase.quantity}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Purchase Date:</label>
                  <p className="text-sm text-muted-foreground">
                    {new Date(selectedPurchase.purchase_date).toLocaleString()}
                  </p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">PIN Code:</label>
                <div className="flex items-center gap-2 mt-1">
                  <code className="flex-1 p-2 bg-muted rounded text-sm font-mono">
                    {selectedPurchase.pin_code}
                  </code>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyToClipboard(selectedPurchase.pin_code)}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Reference:</label>
                <p className="text-sm font-mono text-muted-foreground">{selectedPurchase.reference}</p>
              </div>

              {selectedPurchase.transaction_id && (
                <div>
                  <label className="text-sm font-medium">Transaction ID:</label>
                  <p className="text-sm font-mono text-muted-foreground">{selectedPurchase.transaction_id}</p>
                </div>
              )}

              {selectedPurchase.expires_at && (
                <div>
                  <label className="text-sm font-medium">Expires:</label>
                  <p className="text-sm text-muted-foreground">
                    {new Date(selectedPurchase.expires_at).toLocaleString()}
                  </p>
                </div>
              )}

              <div className="flex gap-2 pt-4">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => resendPinToUser(selectedPurchase)}
                  disabled={resendingPin === selectedPurchase.id}
                >
                  {resendingPin === selectedPurchase.id ? (
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4 mr-2" />
                  )}
                  Re-send to User
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => copyToClipboard(selectedPurchase.pin_code)}
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Copy PIN
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};