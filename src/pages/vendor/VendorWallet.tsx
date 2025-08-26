import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
  Info,
  Shield,
  Zap,
  BarChart3
} from 'lucide-react';
import { toast } from 'sonner';
import { useSearchParams, useNavigate } from 'react-router-dom';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.5 }
  }
};

export default function VendorWallet() {
  const [refreshing, setRefreshing] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Handle payment status from URL
  useEffect(() => {
    const trxref = searchParams.get('trxref');
    const reference = searchParams.get('reference');
    
    if (trxref && reference) {
      // Payment was successful
      toast.success('Payment completed successfully! Your wallet will be updated shortly.', {
        duration: 5000,
      });
      
      // Clean up URL parameters
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [searchParams]);

  const handleRefresh = async () => {
    setRefreshing(true);
    // Add refresh logic here
    setTimeout(() => setRefreshing(false), 1000);
  };

  const quickStats = [
    {
      title: "Available Balance",
      value: "₦0",
      change: "+0%",
      icon: Wallet,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50",
      trend: "positive"
    },
    {
      title: "Escrow Funds",
      value: "₦0",
      change: "0 pending",
      icon: Shield,
      color: "text-amber-600",
      bgColor: "bg-amber-50",
      trend: "neutral"
    },
    {
      title: "Monthly Earnings",
      value: "₦0",
      change: "+0% vs last month",
      icon: TrendingUp,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      trend: "positive"
    },
    {
      title: "Total Orders",
      value: "0",
      change: "0 completed",
      icon: BarChart3,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
      trend: "neutral"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Sticky Header */}
      <motion.div 
        className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl border-b border-border/50"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="px-4 sm:px-6 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl shadow-lg">
                <Wallet className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
                  Wallet & Earnings
                </h1>
                <p className="text-muted-foreground text-sm">
                  Track your earnings, escrow balance, and manage withdrawals
                </p>
              </div>
            </div>
            
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={handleRefresh} 
                disabled={refreshing}
                className="hover:scale-105 transition-transform"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                className="hover:scale-105 transition-transform"
              >
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div 
        className="p-4 sm:p-6 space-y-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Quick Stats */}
        <motion.div 
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
          variants={itemVariants}
        >
          {quickStats.map((stat, index) => (
            <motion.div
              key={stat.title}
              whileHover={{ scale: 1.02, y: -2 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              <Card className="relative overflow-hidden border-0 shadow-md bg-card/50 backdrop-blur-sm hover:shadow-lg transition-all duration-300">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                      <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                      <p className={`text-xs ${
                        stat.trend === 'positive' ? 'text-emerald-600' : 
                        stat.trend === 'negative' ? 'text-red-600' : 'text-muted-foreground'
                      }`}>
                        {stat.change}
                      </p>
                    </div>
                    <div className={`p-3 rounded-full ${stat.bgColor}`}>
                      <stat.icon className={`w-5 h-5 ${stat.color}`} />
                    </div>
                  </div>
                  <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-primary/5 to-transparent rounded-full -mr-10 -mt-10" />
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Info Banner */}
        <motion.div variants={itemVariants}>
          <Card className="border-primary/20 bg-gradient-to-r from-primary/5 via-primary/3 to-transparent relative overflow-hidden">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-start gap-4">
                <div className="p-2 bg-primary/10 rounded-full">
                  <Info className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-primary mb-2">Vendor Earnings Information</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Your earnings are held in escrow until orders are completed and confirmed by customers. 
                    Funds are automatically released after successful delivery confirmation or after the escrow period expires.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex items-center gap-2 text-sm">
                      <div className="p-1 bg-emerald-100 rounded-full">
                        <Clock className="w-3 h-3 text-emerald-600" />
                      </div>
                      <span className="text-muted-foreground">Auto-release: 7 days after delivery</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <div className="p-1 bg-emerald-100 rounded-full">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      </div>
                      <span className="text-muted-foreground">Instant release on customer confirmation</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-primary/10 to-transparent rounded-full -mr-16 -mt-16" />
            </CardContent>
          </Card>
        </motion.div>

        {/* Wallet Module */}
        <motion.div variants={itemVariants}>
          <ComprehensiveWalletModule className="bg-card/50 backdrop-blur-sm rounded-xl shadow-md" />
        </motion.div>

        {/* Analytics Section */}
        <motion.div 
          className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          variants={itemVariants}
        >
          {/* Earnings Analytics */}
          <Card className="relative overflow-hidden bg-gradient-to-br from-emerald-50/50 to-emerald-100/30 border-emerald-200/50">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-emerald-800">
                <div className="p-2 bg-emerald-100 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-emerald-600" />
                </div>
                Earnings Analytics
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <motion.div 
                  className="text-center p-4 bg-white/60 backdrop-blur-sm rounded-xl shadow-sm border border-emerald-100"
                  whileHover={{ scale: 1.02 }}
                >
                  <p className="text-sm font-medium text-emerald-700">This Month</p>
                  <p className="text-2xl font-bold text-emerald-800">₦0</p>
                  <div className="flex items-center justify-center gap-1 mt-1">
                    <ArrowUpRight className="w-3 h-3 text-emerald-600" />
                    <span className="text-xs text-emerald-600">+0%</span>
                  </div>
                </motion.div>
                <motion.div 
                  className="text-center p-4 bg-white/60 backdrop-blur-sm rounded-xl shadow-sm border border-emerald-100"
                  whileHover={{ scale: 1.02 }}
                >
                  <p className="text-sm font-medium text-emerald-700">Last Month</p>
                  <p className="text-2xl font-bold text-emerald-800">₦0</p>
                  <span className="text-xs text-emerald-600">Total earned</span>
                </motion.div>
              </div>
              
              <div className="space-y-3">
                {[
                  { label: "Total Orders", value: "0" },
                  { label: "Completed Orders", value: "0" },
                  { label: "Average Order Value", value: "₦0" }
                ].map((item, index) => (
                  <div key={item.label} className="flex justify-between items-center p-3 bg-white/40 rounded-lg">
                    <span className="text-sm font-medium text-emerald-700">{item.label}</span>
                    <span className="font-semibold text-emerald-800">{item.value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-emerald-200/30 to-transparent rounded-full -mr-12 -mt-12" />
          </Card>

          {/* Escrow Status */}
          <Card className="relative overflow-hidden bg-gradient-to-br from-amber-50/50 to-amber-100/30 border-amber-200/50">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-amber-800">
                <div className="p-2 bg-amber-100 rounded-lg">
                  <Shield className="w-5 h-5 text-amber-600" />
                </div>
                Escrow Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <motion.div 
                className="text-center p-6 bg-gradient-to-r from-amber-100/60 to-amber-50/60 backdrop-blur-sm rounded-xl border border-amber-200/50"
                whileHover={{ scale: 1.02 }}
              >
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Shield className="w-5 h-5 text-amber-600" />
                  <p className="text-sm font-medium text-amber-700">Funds in Escrow</p>
                </div>
                <p className="text-3xl font-bold text-amber-800 mb-1">₦0</p>
                <Badge variant="secondary" className="bg-amber-100 text-amber-700 border-amber-200">
                  Awaiting release
                </Badge>
              </motion.div>
              
              <div className="text-center py-8">
                <motion.div 
                  className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Clock className="w-8 h-8 text-amber-600" />
                </motion.div>
                <p className="text-sm font-medium text-amber-700 mb-1">No pending transactions</p>
                <p className="text-xs text-amber-600">Your escrow funds will appear here</p>
              </div>
            </CardContent>
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-amber-200/30 to-transparent rounded-full -mr-12 -mt-12" />
          </Card>
        </motion.div>

        {/* Recent Transactions */}
        <motion.div variants={itemVariants}>
          <Card className="bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <BarChart3 className="w-5 h-5 text-primary" />
                </div>
                Recent Escrow Transactions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <motion.div 
                  className="w-20 h-20 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4"
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                >
                  <DollarSign className="w-10 h-10 text-muted-foreground" />
                </motion.div>
                <h3 className="text-lg font-semibold text-foreground mb-2">No transactions yet</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Your escrow transactions will appear here when customers place orders. 
                  Start selling to see your earnings grow!
                </p>
                <Button 
                  variant="outline" 
                  className="mt-4 hover:scale-105 transition-transform"
                  onClick={() => navigate('/dashboard/vendor/upgrade')}
                >
                  <Zap className="w-4 h-4 mr-2" />
                  Boost Your Sales
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </div>
  );
}