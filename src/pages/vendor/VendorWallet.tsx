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

import { VendorLayout } from '@/components/VendorLayout';

export default function VendorWallet() {
  const [refreshing, setRefreshing] = useState(false);
  const [searchParams] = useSearchParams();
  const [isHovered, setIsHovered] = useState<string | null>(null);
  const navigate = useNavigate();

  // Handle payment status from URL
  useEffect(() => {
    const trxref = searchParams.get('trxref');
    const reference = searchParams.get('reference');
    
    if (trxref && reference) {
      // Payment was successful
      toast.success('🎉 Payment completed successfully! Your wallet will be updated shortly.', {
        duration: 5000,
      });
      
      // Clean up URL parameters
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [searchParams]);

  const handleRefresh = async () => {
    setRefreshing(true);
    toast.promise(
      new Promise(resolve => setTimeout(resolve, 1000)),
      {
        loading: 'Refreshing your wallet data...',
        success: '✨ Wallet refreshed successfully!',
        error: 'Failed to refresh wallet'
      }
    );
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
    <VendorLayout
      title="💰 Wallet & Finances"
      description="Track your earnings, manage withdrawals, and grow your business revenue 🚀"
      actions={
        <div className="flex gap-2">
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleRefresh} 
              disabled={refreshing}
              className="bg-gradient-to-r from-emerald-50 to-emerald-100 hover:from-emerald-100 hover:to-emerald-200 border-emerald-200 text-emerald-700 font-medium shadow-sm hover:shadow-md transition-all duration-300"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin text-emerald-600' : 'text-emerald-600'}`} />
              {refreshing ? 'Syncing...' : 'Refresh'}
            </Button>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button 
              variant="outline" 
              size="sm"
              className="bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 border-blue-200 text-blue-700 font-medium shadow-sm hover:shadow-md transition-all duration-300"
            >
              <Download className="w-4 h-4 mr-2 text-blue-600" />
              Export Data
            </Button>
          </motion.div>
        </div>
      }
    >

      <motion.div 
        className="p-4 sm:p-6 space-y-4"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Quick Stats */}
        <motion.div 
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6"
          variants={itemVariants}
        >
          {quickStats.map((stat, index) => (
            <motion.div
              key={stat.title}
              whileHover={{ scale: 1.05, y: -4 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              onHoverStart={() => setIsHovered(stat.title)}
              onHoverEnd={() => setIsHovered(null)}
            >
              <Card className={`relative overflow-hidden border-0 shadow-lg transition-all duration-500 group cursor-pointer ${
                isHovered === stat.title 
                  ? 'shadow-2xl bg-gradient-to-br from-white via-white to-gray-50/30' 
                  : 'bg-gradient-to-br from-white/90 to-white/70 hover:shadow-xl'
              } backdrop-blur-sm`}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-2">
                      <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">{stat.title}</p>
                      <motion.p 
                        className="text-3xl font-bold text-foreground"
                        animate={isHovered === stat.title ? { scale: 1.1 } : { scale: 1 }}
                        transition={{ duration: 0.2 }}
                      >
                        {stat.value}
                      </motion.p>
                      <div className="flex items-center gap-1">
                        {stat.trend === 'positive' && <ArrowUpRight className="w-3 h-3 text-emerald-600" />}
                        <p className={`text-xs font-medium ${
                          stat.trend === 'positive' ? 'text-emerald-600' : 
                          stat.trend === 'negative' ? 'text-red-600' : 'text-muted-foreground'
                        }`}>
                          {stat.change}
                        </p>
                      </div>
                    </div>
                    <motion.div 
                      className={`p-4 rounded-2xl bg-gradient-to-br ${
                        stat.title === 'Available Balance' ? 'from-emerald-400 to-emerald-600' :
                        stat.title === 'Escrow Funds' ? 'from-amber-400 to-amber-600' :
                        stat.title === 'Monthly Earnings' ? 'from-blue-400 to-blue-600' :
                        'from-purple-400 to-purple-600'
                      } shadow-lg`}
                      animate={isHovered === stat.title ? { rotate: 5, scale: 1.1 } : { rotate: 0, scale: 1 }}
                      transition={{ duration: 0.3 }}
                    >
                      <stat.icon className="w-6 h-6 text-white" />
                    </motion.div>
                  </div>
                  
                  {/* Animated background elements */}
                  <motion.div 
                    className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-primary/10 to-transparent rounded-full -mr-16 -mt-16 opacity-50"
                    animate={isHovered === stat.title ? { scale: 1.2, opacity: 0.8 } : { scale: 1, opacity: 0.5 }}
                    transition={{ duration: 0.3 }}
                  />
                  <motion.div 
                    className="absolute bottom-0 left-0 w-20 h-20 bg-gradient-to-tr from-secondary/10 to-transparent rounded-full -ml-10 -mb-10 opacity-30"
                    animate={isHovered === stat.title ? { scale: 1.3, opacity: 0.6 } : { scale: 1, opacity: 0.3 }}
                    transition={{ duration: 0.3 }}
                  />
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Info Banner */}
        <motion.div variants={itemVariants}>
          <Card className="border-primary/30 bg-gradient-to-r from-gradient-primary via-primary/5 to-transparent relative overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <motion.div 
                  className="p-3 bg-primary/15 rounded-2xl shadow-sm"
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  <Info className="w-6 h-6 text-primary" />
                </motion.div>
                <div className="flex-1">
                  <motion.h3 
                    className="font-bold text-primary mb-3 text-lg"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                  >
                    🔒 Secure Vendor Earnings System
                  </motion.h3>
                  <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                    Your earnings are protected in our secure escrow system until orders are completed and confirmed by customers. 
                    This ensures fair payment for both parties and builds trust in every transaction.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <motion.div 
                      className="flex items-center gap-3 text-sm p-3 bg-emerald-50/80 rounded-xl border border-emerald-200/50"
                      whileHover={{ scale: 1.02 }}
                    >
                      <div className="p-2 bg-emerald-100 rounded-full">
                        <Clock className="w-4 h-4 text-emerald-600" />
                      </div>
                      <div>
                        <p className="font-medium text-emerald-800">Auto-release</p>
                        <p className="text-xs text-emerald-600">7 days after delivery</p>
                      </div>
                    </motion.div>
                    <motion.div 
                      className="flex items-center gap-3 text-sm p-3 bg-blue-50/80 rounded-xl border border-blue-200/50"
                      whileHover={{ scale: 1.02 }}
                    >
                      <div className="p-2 bg-blue-100 rounded-full">
                        <CheckCircle2 className="w-4 h-4 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-blue-800">Instant release</p>
                        <p className="text-xs text-blue-600">On customer confirmation</p>
                      </div>
                    </motion.div>
                  </div>
                </div>
              </div>
              <motion.div 
                className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-primary/15 to-transparent rounded-full -mr-20 -mt-20"
                animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
                transition={{ duration: 4, repeat: Infinity }}
              />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-secondary/10 to-transparent rounded-full -ml-16 -mb-16" />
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
          <Card className="bg-gradient-to-br from-card/80 to-card/60 backdrop-blur-sm border-primary/10 shadow-lg">
            <CardHeader className="border-b border-primary/10">
              <CardTitle className="flex items-center gap-3">
                <motion.div 
                  className="p-3 bg-gradient-to-br from-primary/15 to-primary/10 rounded-xl shadow-sm"
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <BarChart3 className="w-6 h-6 text-primary" />
                </motion.div>
                <div>
                  <h3 className="text-xl font-bold text-foreground">Recent Escrow Transactions</h3>
                  <p className="text-sm text-muted-foreground">Track your pending and completed payments</p>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8">
              <div className="text-center py-12">
                <motion.div 
                  className="relative w-24 h-24 mx-auto mb-6"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-full opacity-60" />
                  <div className="absolute inset-2 bg-gradient-to-br from-emerald-200 to-emerald-300 rounded-full opacity-80" />
                  <div className="absolute inset-4 bg-gradient-to-br from-emerald-300 to-emerald-400 rounded-full flex items-center justify-center">
                    <motion.div
                      animate={{ rotate: [0, 360] }}
                      transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                    >
                      <DollarSign className="w-8 h-8 text-emerald-700" />
                    </motion.div>
                  </div>
                </motion.div>
                
                <motion.h3 
                  className="text-2xl font-bold text-foreground mb-2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  Ready to Start Earning? 💰
                </motion.h3>
                <p className="text-muted-foreground max-w-md mx-auto mb-6 leading-relaxed">
                  Your escrow transactions will appear here when customers place orders. 
                  Every transaction is secured until delivery is confirmed!
                </p>
                
                <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button 
                      className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white shadow-lg hover:shadow-xl transition-all duration-300"
                      onClick={() => {
                        toast.success('🚀 Welcome to your selling journey!', {
                          description: 'Add your first product to start earning money'
                        });
                        navigate('/dashboard/vendor/products');
                      }}
                    >
                      <Zap className="w-4 h-4 mr-2" />
                      Start Selling Now
                    </Button>
                  </motion.div>
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button 
                      variant="outline" 
                      className="bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 border-blue-200 text-blue-700 shadow-sm hover:shadow-md transition-all duration-300"
                    >
                      <TrendingUp className="w-4 h-4 mr-2" />
                      Learn More
                    </Button>
                  </motion.div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </VendorLayout>
  );
}