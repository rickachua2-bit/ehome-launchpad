import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ComprehensiveWalletModule } from '@/components/wallet/ComprehensiveWalletModule';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Wallet, 
  TrendingUp, 
  Download, 
  RefreshCw,
  ArrowUpRight,
  ArrowDownLeft,
  DollarSign,
  Clock,
  CheckCircle2,
  AlertCircle,
  Info
} from 'lucide-react';

export default function VendorWallet() {
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    // Add refresh logic here
    setTimeout(() => setRefreshing(false), 1000);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Wallet & Earnings</h1>
          <p className="text-muted-foreground">
            Track your earnings, escrow balance, and manage withdrawals
          </p>
        </div>
        
        <div className="flex gap-3">
          <Button variant="outline" onClick={handleRefresh} disabled={refreshing}>
            <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export Statements
          </Button>
        </div>
      </div>

      {/* Info Card */}
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-primary mt-0.5" />
            <div>
              <h3 className="font-medium text-primary">Vendor Earnings Information</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Your earnings are held in escrow until orders are completed and confirmed by customers. 
                Funds are automatically released after successful delivery confirmation or after the escrow period expires.
              </p>
              <div className="flex flex-wrap gap-4 mt-3 text-sm">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Auto-release: 7 days after delivery
                </span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-success" />
                  Instant release on customer confirmation
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Wallet Module */}
      <ComprehensiveWalletModule />

      {/* Additional Vendor-Specific Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Earnings Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Earnings Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-secondary/50 rounded-lg">
                <p className="text-sm text-muted-foreground">This Month</p>
                <p className="text-2xl font-bold text-success">₦0</p>
                <p className="text-xs text-muted-foreground">+0% from last month</p>
              </div>
              <div className="text-center p-4 bg-secondary/50 rounded-lg">
                <p className="text-sm text-muted-foreground">Last Month</p>
                <p className="text-2xl font-bold">₦0</p>
                <p className="text-xs text-muted-foreground">Total earned</p>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Total Orders</span>
                <span className="font-medium">0</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Completed Orders</span>
                <span className="font-medium">0</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Average Order Value</span>
                <span className="font-medium">₦0</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Escrow Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="w-5 h-5" />
              Escrow Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center p-4 bg-warning/10 border border-warning/20 rounded-lg">
              <p className="text-sm text-muted-foreground">Funds in Escrow</p>
              <p className="text-2xl font-bold text-warning">₦0</p>
              <p className="text-xs text-muted-foreground">Awaiting release</p>
            </div>
            
            <div className="space-y-3">
              <div className="text-center py-8">
                <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No pending escrow transactions</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Escrow Transactions */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Escrow Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <DollarSign className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground">No escrow transactions yet</p>
            <p className="text-sm text-muted-foreground mt-2">
              Your escrow transactions will appear here when customers place orders
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}