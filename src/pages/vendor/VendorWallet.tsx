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
                      className="mt-4 hover:scale-105 transition-transform"
                      onClick={() => {
                        // Create comprehensive sales boost guide modal
                        const salesModal = document.createElement('div');
                        salesModal.className = 'fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4';
                        salesModal.innerHTML = `
                          <div class="bg-white rounded-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
                            <div class="sticky top-0 bg-gradient-to-r from-purple-500 to-pink-500 text-white p-6 rounded-t-2xl">
                              <div class="flex items-center justify-between">
                                <div class="flex items-center gap-3">
                                  <div class="p-2 bg-white/20 rounded-lg">
                                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                                    </svg>
                                  </div>
                                  <div>
                                    <h2 class="text-2xl font-bold">Sales Acceleration Masterclass</h2>
                                    <p class="text-purple-100">Proven strategies to boost your revenue and grow your business</p>
                                  </div>
                                </div>
                                <button onclick="this.closest('.fixed').remove()" class="p-2 hover:bg-white/20 rounded-lg transition-colors">
                                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                                  </svg>
                                </button>
                              </div>
                            </div>
                            
                            <div class="p-6 space-y-8">
                              <!-- Immediate Action Steps -->
                              <div class="bg-gradient-to-r from-emerald-50 to-emerald-100 p-6 rounded-xl border border-emerald-200">
                                <h3 class="text-xl font-bold text-emerald-800 mb-4 flex items-center gap-2">
                                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                  </svg>
                                  Start Making Sales Today (24-48 Hours)
                                </h3>
                                
                                <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                                  <div class="bg-white p-4 rounded-lg border border-emerald-200">
                                    <div class="bg-emerald-500 text-white w-8 h-8 rounded-full flex items-center justify-center mb-3 font-bold">1</div>
                                    <h4 class="font-semibold text-emerald-800 mb-2">Optimize Your Listings</h4>
                                    <ul class="text-sm text-emerald-700 space-y-1">
                                      <li>• Add high-quality product photos</li>
                                      <li>• Write compelling descriptions</li>
                                      <li>• Set competitive prices</li>
                                      <li>• Use relevant keywords</li>
                                    </ul>
                                  </div>
                                  
                                  <div class="bg-white p-4 rounded-lg border border-emerald-200">
                                    <div class="bg-emerald-500 text-white w-8 h-8 rounded-full flex items-center justify-center mb-3 font-bold">2</div>
                                    <h4 class="font-semibold text-emerald-800 mb-2">Launch on Social Media</h4>
                                    <ul class="text-sm text-emerald-700 space-y-1">
                                      <li>• Share on WhatsApp Status</li>
                                      <li>• Post on Facebook/Instagram</li>
                                      <li>• Send to friends & family</li>
                                      <li>• Join relevant groups</li>
                                    </ul>
                                  </div>
                                  
                                  <div class="bg-white p-4 rounded-lg border border-emerald-200">
                                    <div class="bg-emerald-500 text-white w-8 h-8 rounded-full flex items-center justify-center mb-3 font-bold">3</div>
                                    <h4 class="font-semibold text-emerald-800 mb-2">Offer Launch Deals</h4>
                                    <ul class="text-sm text-emerald-700 space-y-1">
                                      <li>• 20% off first 10 customers</li>
                                      <li>• Buy 2 get 1 free</li>
                                      <li>• Free delivery for early birds</li>
                                      <li>• Limited time bonuses</li>
                                    </ul>
                                  </div>
                                </div>
                              </div>
                              
                              <!-- Growth Strategies -->
                              <div>
                                <h3 class="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                                  <svg class="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>
                                  </svg>
                                  Proven Sales Growth Tactics
                                </h3>
                                
                                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                                  <div class="space-y-4">
                                    <div class="bg-gradient-to-r from-blue-50 to-blue-100 p-5 rounded-xl border border-blue-200">
                                      <h4 class="font-bold text-blue-800 mb-3 flex items-center gap-2">
                                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                                        </svg>
                                        Visual Appeal Strategies
                                      </h4>
                                      <ul class="text-sm text-blue-700 space-y-2">
                                        <li>• Use natural lighting for product photos</li>
                                        <li>• Show products in use/lifestyle context</li>
                                        <li>• Include size comparison objects</li>
                                        <li>• Create simple, clean backgrounds</li>
                                        <li>• Add customer photos/testimonials</li>
                                      </ul>
                                    </div>
                                    
                                    <div class="bg-gradient-to-r from-purple-50 to-purple-100 p-5 rounded-xl border border-purple-200">
                                      <h4 class="font-bold text-purple-800 mb-3 flex items-center gap-2">
                                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-1l-4 4z"></path>
                                        </svg>
                                        Customer Communication
                                      </h4>
                                      <ul class="text-sm text-purple-700 space-y-2">
                                        <li>• Respond to messages within 2 hours</li>
                                        <li>• Use friendly, professional language</li>
                                        <li>• Offer product recommendations</li>
                                        <li>• Follow up after purchase</li>
                                        <li>• Ask for reviews and referrals</li>
                                      </ul>
                                    </div>
                                  </div>
                                  
                                  <div class="space-y-4">
                                    <div class="bg-gradient-to-r from-amber-50 to-amber-100 p-5 rounded-xl border border-amber-200">
                                      <h4 class="font-bold text-amber-800 mb-3 flex items-center gap-2">
                                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"></path>
                                        </svg>
                                        Pricing Psychology
                                      </h4>
                                      <ul class="text-sm text-amber-700 space-y-2">
                                        <li>• End prices with 9 (₦99 vs ₦100)</li>
                                        <li>• Show original vs sale price</li>
                                        <li>• Bundle related products together</li>
                                        <li>• Offer payment plans for expensive items</li>
                                        <li>• Create urgency with limited offers</li>
                                      </ul>
                                    </div>
                                    
                                    <div class="bg-gradient-to-r from-rose-50 to-rose-100 p-5 rounded-xl border border-rose-200">
                                      <h4 class="font-bold text-rose-800 mb-3 flex items-center gap-2">
                                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
                                        </svg>
                                        Customer Trust Building
                                      </h4>
                                      <ul class="text-sm text-rose-700 space-y-2">
                                        <li>• Display customer reviews prominently</li>
                                        <li>• Show your business credentials</li>
                                        <li>• Offer money-back guarantee</li>
                                        <li>• Provide detailed contact information</li>
                                        <li>• Share your business story/journey</li>
                                      </ul>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              
                              <!-- Success Metrics -->
                              <div class="bg-gradient-to-r from-indigo-50 to-indigo-100 p-6 rounded-xl border border-indigo-200">
                                <h3 class="text-xl font-bold text-indigo-800 mb-4 flex items-center gap-2">
                                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                                  </svg>
                                  Track Your Success
                                </h3>
                                
                                <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                                  <div class="text-center bg-white p-4 rounded-lg">
                                    <div class="text-2xl font-bold text-indigo-600 mb-1">Daily</div>
                                    <p class="text-sm text-gray-600">Track views & inquiries</p>
                                  </div>
                                  <div class="text-center bg-white p-4 rounded-lg">
                                    <div class="text-2xl font-bold text-emerald-600 mb-1">Weekly</div>
                                    <p class="text-sm text-gray-600">Monitor sales & revenue</p>
                                  </div>
                                  <div class="text-center bg-white p-4 rounded-lg">
                                    <div class="text-2xl font-bold text-amber-600 mb-1">Monthly</div>
                                    <p class="text-sm text-gray-600">Review growth & trends</p>
                                  </div>
                                  <div class="text-center bg-white p-4 rounded-lg">
                                    <div class="text-2xl font-bold text-purple-600 mb-1">Quarterly</div>
                                    <p class="text-sm text-gray-600">Plan expansion strategies</p>
                                  </div>
                                </div>
                              </div>
                              
                              <!-- Action Buttons -->
                              <div class="flex flex-col sm:flex-row gap-3 justify-center pt-6 border-t border-gray-200">
                                <button onclick="window.open('/dashboard/vendor/products', '_self')" class="px-6 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-lg hover:from-emerald-600 hover:to-emerald-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl">
                                  <svg class="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                                  </svg>
                                  Add/Optimize Products
                                </button>
                                <button onclick="window.open('/dashboard/vendor/marketing', '_self')" class="px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl">
                                  <svg class="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"></path>
                                  </svg>
                                  Start Marketing Campaign
                                </button>
                                <button onclick="window.open('https://wa.me/2348123456789?text=Hi, I need help boosting my sales on the platform', '_blank')" class="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl">
                                  <svg class="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
                                  </svg>
                                  Get Sales Coaching
                                </button>
                                <button onclick="this.closest('.fixed').remove()" class="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium">
                                  Let's Go!
                                </button>
                              </div>
                            </div>
                          </div>
                        `;
                        
                        document.body.appendChild(salesModal);
                        
                        // Show success toast
                        toast.success('🚀 Sales Acceleration Guide Loaded!', {
                          description: 'Ready to boost your revenue with proven strategies'
                        });
                      }}
                    >
                      <Zap className="w-4 h-4 mr-2" />
                      Boost Your Sales
                     </Button>
                   </motion.div>
                   <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="bg-gradient-to-r from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 border-purple-200 text-purple-700 font-medium shadow-sm hover:shadow-md transition-all duration-300"
                      onClick={() => {
                        // Create comprehensive escrow education modal
                        const escrowModal = document.createElement('div');
                        escrowModal.className = 'fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4';
                        escrowModal.innerHTML = `
                          <div class="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
                            <div class="sticky top-0 bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-t-2xl">
                              <div class="flex items-center justify-between">
                                <div class="flex items-center gap-3">
                                  <div class="p-2 bg-white/20 rounded-lg">
                                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                    </svg>
                                  </div>
                                  <div>
                                    <h2 class="text-2xl font-bold">How Escrow Protects Your Business</h2>
                                    <p class="text-blue-100">Understanding secure payment processing for vendors</p>
                                  </div>
                                </div>
                                <button onclick="this.closest('.fixed').remove()" class="p-2 hover:bg-white/20 rounded-lg transition-colors">
                                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                                  </svg>
                                </button>
                              </div>
                            </div>
                            
                            <div class="p-6 space-y-6">
                              <div class="bg-gradient-to-r from-emerald-50 to-emerald-100 p-6 rounded-xl border border-emerald-200">
                                <h3 class="text-xl font-bold text-emerald-800 mb-4 flex items-center gap-2">
                                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
                                  </svg>
                                  What is Escrow?
                                </h3>
                                <p class="text-emerald-700 mb-4 leading-relaxed">
                                  Escrow is a secure payment system where customer payments are held safely by a trusted third party (us) until you successfully deliver your products or services. This protects both you and your customers, building trust and reducing disputes.
                                </p>
                                <div class="bg-emerald-100 p-4 rounded-lg">
                                  <p class="text-sm text-emerald-800">
                                    <strong>Think of it like this:</strong> Instead of customers paying you directly, they pay into a secure "vault" that only releases money when both parties are satisfied with the transaction.
                                  </p>
                                </div>
                              </div>
                              
                              <div>
                                <h3 class="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                                  <svg class="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                                  </svg>
                                  How the Process Works
                                </h3>
                                
                                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                  <div class="text-center">
                                    <div class="bg-blue-500 text-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 font-bold text-lg">1</div>
                                    <h4 class="font-semibold text-gray-800 mb-2">Customer Orders</h4>
                                    <p class="text-sm text-gray-600">Customer places an order and pays through our secure system</p>
                                  </div>
                                  <div class="text-center">
                                    <div class="bg-amber-500 text-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 font-bold text-lg">2</div>
                                    <h4 class="font-semibold text-gray-800 mb-2">Payment Secured</h4>
                                    <p class="text-sm text-gray-600">Money is held safely in escrow while you prepare the order</p>
                                  </div>
                                  <div class="text-center">
                                    <div class="bg-emerald-500 text-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 font-bold text-lg">3</div>
                                    <h4 class="font-semibold text-gray-800 mb-2">You Deliver</h4>
                                    <p class="text-sm text-gray-600">You ship the product and provide delivery confirmation</p>
                                  </div>
                                  <div class="text-center">
                                    <div class="bg-purple-500 text-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 font-bold text-lg">4</div>
                                    <h4 class="font-semibold text-gray-800 mb-2">Payment Released</h4>
                                    <p class="text-sm text-gray-600">Once confirmed, money is released to your wallet</p>
                                  </div>
                                </div>
                              </div>
                              
                              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div class="space-y-4">
                                  <h3 class="text-xl font-bold text-gray-800 flex items-center gap-2">
                                    <svg class="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                    </svg>
                                    Benefits for You
                                  </h3>
                                  
                                  <div class="space-y-3">
                                    <div class="bg-green-50 p-4 rounded-lg border border-green-200">
                                      <h4 class="font-semibold text-green-800 mb-2">🛡️ Protection from Fraud</h4>
                                      <p class="text-sm text-green-700">Verified payments mean no chargebacks or fraudulent transactions</p>
                                    </div>
                                    
                                    <div class="bg-blue-50 p-4 rounded-lg border border-blue-200">
                                      <h4 class="font-semibold text-blue-800 mb-2">💰 Guaranteed Payment</h4>
                                      <p class="text-sm text-blue-700">Once a customer orders, payment is secured - no more unpaid invoices</p>
                                    </div>
                                    
                                    <div class="bg-purple-50 p-4 rounded-lg border border-purple-200">
                                      <h4 class="font-semibold text-purple-800 mb-2">⭐ Higher Trust</h4>
                                      <p class="text-sm text-purple-700">Customers feel safer buying from you, leading to more sales</p>
                                    </div>
                                  </div>
                                </div>
                                
                                <div class="space-y-4">
                                  <h3 class="text-xl font-bold text-gray-800 flex items-center gap-2">
                                    <svg class="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"></path>
                                    </svg>
                                    Payment Timeline
                                  </h3>
                                  
                                  <div class="space-y-3">
                                    <div class="bg-amber-50 p-4 rounded-lg border border-amber-200">
                                      <h4 class="font-semibold text-amber-800 mb-2">⚡ Instant Release</h4>
                                      <p class="text-sm text-amber-700">When customer confirms delivery, money releases immediately</p>
                                    </div>  
                                    
                                    <div class="bg-orange-50 p-4 rounded-lg border border-orange-200">
                                      <h4 class="font-semibold text-orange-800 mb-2">⏰ Auto-Release</h4>
                                      <p class="text-sm text-orange-700">If no issues reported, money auto-releases after 7 days</p>
                                    </div>
                                    
                                    <div class="bg-red-50 p-4 rounded-lg border border-red-200">
                                      <h4 class="font-semibold text-red-800 mb-2">🔄 Dispute Protection</h4>
                                      <p class="text-sm text-red-700">Our team mediates any disputes fairly to protect both parties</p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              
                              <div class="bg-gradient-to-r from-gray-50 to-gray-100 p-6 rounded-xl border border-gray-200">
                                <h3 class="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                                  <svg class="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                  </svg>
                                  Frequently Asked Questions
                                </h3>
                                
                                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div class="bg-white p-4 rounded-lg">
                                    <h4 class="font-semibold text-gray-800 mb-2">💡 What if a customer disputes?</h4>
                                    <p class="text-sm text-gray-600">Our support team reviews evidence from both sides and makes a fair decision. Most disputes are resolved in your favor when you provide proper delivery proof.</p>
                                  </div>
                                  <div class="bg-white p-4 rounded-lg">
                                    <h4 class="font-semibold text-gray-800 mb-2">💡 Are there any fees?</h4>
                                    <p class="text-sm text-gray-600">A small transaction fee covers payment processing and escrow security. This fee is typically 3-5% and is clearly shown before each transaction.</p>
                                  </div>
                                  <div class="bg-white p-4 rounded-lg">
                                    <h4 class="font-semibold text-gray-800 mb-2">💡 Can I opt out of escrow?</h4>
                                    <p class="text-sm text-gray-600">For your protection and customer trust, all payments go through escrow. This significantly reduces fraud and increases sales conversion rates.</p>
                                  </div>
                                  <div class="bg-white p-4 rounded-lg">
                                    <h4 class="font-semibold text-gray-800 mb-2">💡 What counts as "delivery proof"?</h4>
                                    <p class="text-sm text-gray-600">Tracking numbers, delivery receipts, customer photos, or any documentation showing the product was successfully delivered to the customer.</p>
                                  </div>
                                </div>
                              </div>
                              
                              <div class="flex flex-col sm:flex-row gap-3 justify-center pt-4 border-t border-gray-200">
                                <button onclick="window.open('/dashboard/vendor/products', '_self')" class="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl">
                                  <svg class="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                                  </svg>
                                  Start Selling Safely
                                </button>
                                <button onclick="window.open('mailto:support@ehomes.ng?subject=Escrow System Questions', '_blank')" class="px-6 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-lg hover:from-emerald-600 hover:to-emerald-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl">
                                  <svg class="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
                                  </svg>
                                  Ask Questions
                                </button>
                                <button onclick="this.closest('.fixed').remove()" class="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium">
                                  Got It!
                                </button>
                              </div>
                            </div>
                          </div>
                        `;
                        
                        document.body.appendChild(escrowModal);
                        
                        // Show success toast
                        toast.success('🛡️ Escrow System Guide Loaded!', {
                          description: 'Learn how secure payments protect your business'
                        });
                      }}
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