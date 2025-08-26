import { useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  Users, 
  Eye, 
  ShoppingCart,
  DollarSign,
  Calendar,
  Download,
  RefreshCw,
  Target,
  Award,
  Clock,
  Package,
  Zap,
  Sparkles,
  ArrowUpRight,
  Activity,
  Star,
  Crown,
  TrendingDownIcon
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { VendorLayout } from '@/components/VendorLayout';
import { AnimatedCountUp } from '@/components/modern/AnimatedProgress';
import { AnimatedButton } from '@/components/modern/AnimatedButton';
import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

export default function VendorAnalytics() {
  const [dateRange, setDateRange] = useState('30d');
  const [isHovered, setIsHovered] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const navigate = useNavigate();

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

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      toast.success('✨ Analytics data refreshed successfully!', {
        description: `Data updated for ${dateRange.toUpperCase()} period`
      });
    } catch (error) {
      toast.error('Failed to refresh analytics data', {
        description: 'Please try again in a moment'
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleExportData = async () => {
    try {
      toast.loading('Preparing your analytics export...', { id: 'export' });
      // Simulate export processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      toast.success('📊 Analytics data exported successfully!', {
        id: 'export',
        description: 'Your data has been downloaded as a CSV file'
      });
      // In a real app, this would trigger a file download
    } catch (error) {
      toast.error('Export failed', {
        id: 'export',
        description: 'Please try again later'
      });
    }
  };

  const handleDateRangeChange = (period: string) => {
    setDateRange(period);
    toast.info(`📅 Switched to ${period.toUpperCase()} view`, {
      description: 'Analytics updated for new time period'
    });
  };

  const handleAddProduct = () => {
    toast.success('🚀 Redirecting to product creation...', {
      description: 'Set up your first product to start tracking analytics'
    });
    navigate('/dashboard/vendor/products');
  };

  const handleLearnMore = (topic: string) => {
    toast.info(`📚 Opening ${topic} guide...`, {
      description: 'Learn best practices to grow your business'
    });
    // In a real app, this could open a help modal or navigate to documentation
  };

  const handleGrowCustomerBase = () => {
    toast.success('💡 Customer growth strategies loading...', {
      description: 'Discover proven methods to attract and retain customers'
    });
    navigate('/dashboard/vendor/marketing');
  };

  const handleLearnStrategies = () => {
    toast.info('🎯 Customer retention strategies...', {
      description: 'Learn how to build lasting customer relationships'
    });
    // Could open a modal with customer strategies or navigate to resources
  };

  const handleCreateCampaign = () => {
    toast.success('🚀 Launching campaign creator...', {
      description: 'Create your first marketing campaign'
    });
    navigate('/dashboard/vendor/marketing');
  };

  const handleMarketingGuide = () => {
    toast.info('📖 Marketing guide opening...', {
      description: 'Learn effective marketing strategies for your business'
    });
    // Could open marketing documentation or tutorial
  };

  return (
    <VendorLayout
      title="📊 Analytics & Business Intelligence"
      description="Track performance, discover insights, and accelerate your business growth 🚀"
      actions={
        <div className="flex gap-3">
          <div className="flex gap-2">
            {[
              { label: '7D', value: '7d' },
              { label: '30D', value: '30d' },
              { label: '3M', value: '3m' },
              { label: '1Y', value: '1y' }
            ].map((period) => (
              <motion.div key={period.value} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button
                  variant={dateRange === period.value ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleDateRangeChange(period.value)}
                  className={`transition-all duration-300 ${
                    dateRange === period.value 
                      ? 'bg-gradient-to-r from-primary to-primary-dark shadow-lg' 
                      : 'hover:bg-gradient-to-r hover:from-primary/10 hover:to-primary/20'
                  }`}
                >
                  {period.label}
                </Button>
              </motion.div>
            ))}
          </div>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <AnimatedButton 
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="bg-gradient-to-r from-emerald-50 to-emerald-100 hover:from-emerald-100 hover:to-emerald-200 border-emerald-200 text-emerald-700 shadow-sm hover:shadow-md"
            >
              <RefreshCw className={`w-4 h-4 mr-2 text-emerald-600 ${isRefreshing ? 'animate-spin' : ''}`} />
              {isRefreshing ? 'Syncing...' : 'Refresh'}
            </AnimatedButton>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <AnimatedButton 
              variant="outline"
              size="sm"
              onClick={handleExportData}
              className="bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 border-blue-200 text-blue-700 shadow-sm hover:shadow-md"
            >
              <Download className="w-4 h-4 mr-2 text-blue-600" />
              Export Data
            </AnimatedButton>
          </motion.div>
        </div>
      }
    >
      <motion.div
        ref={ref}
        variants={containerVariants}
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
        className="space-y-8"
      >

        {/* Key Metrics */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
          variants={itemVariants}
        >
          {[
            {
              title: "Total Revenue",
              value: formatCurrency(0),
              change: "+0%",
              icon: DollarSign,
              color: "from-emerald-400 to-emerald-600",
              bgColor: "from-emerald-50 to-emerald-100",
              textColor: "text-emerald-700"
            },
            {
              title: "Orders",
              value: "0",
              change: "+0%",
              icon: ShoppingCart,
              color: "from-blue-400 to-blue-600",
              bgColor: "from-blue-50 to-blue-100",
              textColor: "text-blue-700"
            },
            {
              title: "Conversion Rate",
              value: "0%",
              change: "+0%",
              icon: Target,
              color: "from-purple-400 to-purple-600",
              bgColor: "from-purple-50 to-purple-100",
              textColor: "text-purple-700"
            },
            {
              title: "Avg Order Value",
              value: formatCurrency(0),
              change: "+0%",
              icon: Award,
              color: "from-amber-400 to-amber-600",
              bgColor: "from-amber-50 to-amber-100",
              textColor: "text-amber-700"
            }
          ].map((metric, index) => (
            <motion.div
              key={metric.title}
              whileHover={{ scale: 1.05, y: -4 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              onHoverStart={() => setIsHovered(metric.title)}
              onHoverEnd={() => setIsHovered(null)}
            >
              <Card className={`relative overflow-hidden border-0 shadow-lg transition-all duration-500 group cursor-pointer ${
                isHovered === metric.title 
                  ? 'shadow-2xl bg-gradient-to-br from-white via-white to-gray-50/30' 
                  : 'bg-gradient-to-br from-white/90 to-white/70 hover:shadow-xl'
              } backdrop-blur-sm`}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide flex items-center justify-between">
                    {metric.title}
                    <motion.div 
                      className={`p-3 rounded-2xl bg-gradient-to-br ${metric.color} shadow-lg`}
                      animate={isHovered === metric.title ? { rotate: 5, scale: 1.1 } : { rotate: 0, scale: 1 }}
                      transition={{ duration: 0.3 }}
                    >
                      <metric.icon className="w-5 h-5 text-white" />
                    </motion.div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <motion.span 
                      className="text-3xl font-bold text-foreground block"
                      animate={isHovered === metric.title ? { scale: 1.1 } : { scale: 1 }}
                      transition={{ duration: 0.2 }}
                    >
                      <AnimatedCountUp 
                        value={parseFloat(metric.value.replace(/[^\d.-]/g, '')) || 0} 
                        prefix={metric.value.includes('₦') ? '₦' : ''}
                        suffix={metric.value.includes('%') ? '%' : ''}
                        duration={1.5}
                        delay={index * 0.2}
                      />
                    </motion.span>
                    <div className="flex items-center gap-2">
                      <div className={`p-1 rounded-full bg-gradient-to-r ${metric.bgColor}`}>
                        <TrendingUp className={`w-3 h-3 ${metric.textColor}`} />
                      </div>
                      <span className={`text-sm font-medium ${metric.textColor}`}>{metric.change}</span>
                      <span className="text-xs text-muted-foreground">vs last period</span>
                    </div>
                  </div>
                  
                  {/* Animated background elements */}
                  <motion.div 
                    className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-primary/10 to-transparent rounded-full -mr-16 -mt-16 opacity-50"
                    animate={isHovered === metric.title ? { scale: 1.2, opacity: 0.8 } : { scale: 1, opacity: 0.5 }}
                    transition={{ duration: 0.3 }}
                  />
                  <motion.div 
                    className="absolute bottom-0 left-0 w-20 h-20 bg-gradient-to-tr from-secondary/10 to-transparent rounded-full -ml-10 -mb-10 opacity-30"
                    animate={isHovered === metric.title ? { scale: 1.3, opacity: 0.6 } : { scale: 1, opacity: 0.3 }}
                    transition={{ duration: 0.3 }}
                  />
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        <motion.div variants={itemVariants}>
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="bg-gradient-to-r from-primary/5 to-secondary/5 p-1 rounded-xl">
              <TabsTrigger value="overview" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-primary-dark data-[state=active]:text-white">
                Overview
              </TabsTrigger>
              <TabsTrigger value="products" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-primary-dark data-[state=active]:text-white">
                Product Performance
              </TabsTrigger>
              <TabsTrigger value="customers" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-primary-dark data-[state=active]:text-white">
                Customer Analytics
              </TabsTrigger>
              <TabsTrigger value="marketing" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-primary-dark data-[state=active]:text-white">
                Marketing Performance
              </TabsTrigger>
            </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Revenue Chart */}
          <Card className="relative overflow-hidden bg-gradient-to-br from-blue-50/30 to-blue-100/20 border-blue-200/50 shadow-lg">
            <CardHeader className="border-b border-blue-200/50">
              <CardTitle className="flex items-center gap-3">
                <motion.div 
                  className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg"
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  <BarChart3 className="w-6 h-6 text-white" />
                </motion.div>
                <div>
                  <h3 className="text-xl font-bold text-blue-800">Revenue Trends</h3>
                  <Badge variant="secondary" className="bg-blue-100 text-blue-700 border-blue-200 mt-1">
                    Coming Soon
                  </Badge>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8">
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <motion.div 
                    className="relative w-20 h-20 mx-auto mb-6"
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full opacity-60" />
                    <div className="absolute inset-2 bg-gradient-to-br from-blue-200 to-blue-300 rounded-full opacity-80" />
                    <div className="absolute inset-4 bg-gradient-to-br from-blue-300 to-blue-400 rounded-full flex items-center justify-center">
                      <motion.div
                        animate={{ rotate: [0, 360] }}
                        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                      >
                        <BarChart3 className="w-8 h-8 text-blue-700" />
                      </motion.div>
                    </div>
                  </motion.div>
                  <h3 className="text-xl font-bold text-foreground mb-2">📈 Revenue Insights Coming Soon!</h3>
                  <p className="text-muted-foreground mb-4 leading-relaxed">Start making sales to unlock beautiful revenue charts and trend analysis</p>
                  <div className="flex gap-2 justify-center">
                    <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                      Real-time Data
                    </Badge>
                    <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                      Advanced Analytics
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-blue-200/30 to-transparent rounded-full -mr-16 -mt-16" />
          </Card>

          {/* Performance Insights */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="relative overflow-hidden bg-gradient-to-br from-emerald-50/30 to-emerald-100/20 border-emerald-200/50 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <motion.div 
                    className="p-3 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl shadow-lg"
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 2.5, repeat: Infinity }}
                  >
                    <Activity className="w-6 h-6 text-white" />
                  </motion.div>
                  <div>
                    <h3 className="text-lg font-bold text-emerald-800">Recent Activity</h3>
                    <p className="text-sm text-emerald-600">Live updates</p>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <motion.div 
                    className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4"
                    animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    <Clock className="w-8 h-8 text-emerald-600" />
                  </motion.div>
                  <h4 className="font-semibold text-foreground mb-1">⚡ Ready for Action!</h4>
                  <p className="text-sm text-muted-foreground">Your activity feed will come alive here</p>
                </div>
              </CardContent>
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-emerald-200/30 to-transparent rounded-full -mr-12 -mt-12" />
            </Card>

            <Card className="relative overflow-hidden bg-gradient-to-br from-purple-50/30 to-purple-100/20 border-purple-200/50 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <motion.div 
                    className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg"
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 2.8, repeat: Infinity }}
                  >
                    <Crown className="w-6 h-6 text-white" />
                  </motion.div>
                  <div>
                    <h3 className="text-lg font-bold text-purple-800">Top Products</h3>
                    <p className="text-sm text-purple-600">Best performers</p>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <motion.div 
                    className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4"
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <Package className="w-8 h-8 text-purple-600" />
                  </motion.div>
                  <h4 className="font-semibold text-foreground mb-1">🏆 Champion Products</h4>
                  <p className="text-sm text-muted-foreground">Your best sellers will shine here</p>
                </div>
              </CardContent>
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-purple-200/30 to-transparent rounded-full -mr-12 -mt-12" />
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="products" className="space-y-6">
          <Card className="relative overflow-hidden bg-gradient-to-br from-amber-50/30 to-amber-100/20 border-amber-200/50 shadow-lg">
            <CardHeader className="border-b border-amber-200/50">
              <CardTitle className="flex items-center gap-3">
                <motion.div 
                  className="p-3 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl shadow-lg"
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 2.5, repeat: Infinity }}
                >
                  <Package className="w-6 h-6 text-white" />
                </motion.div>
                <div>
                  <h3 className="text-xl font-bold text-amber-800">Product Performance Dashboard</h3>
                  <p className="text-sm text-amber-600">Track your bestsellers and optimize inventory</p>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8">
              <div className="text-center py-12">
                <motion.div 
                  className="relative w-24 h-24 mx-auto mb-6"
                  animate={{ scale: [1, 1.1, 1], rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 4, repeat: Infinity }}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-amber-100 to-amber-200 rounded-2xl opacity-60" />
                  <div className="absolute inset-3 bg-gradient-to-br from-amber-200 to-amber-300 rounded-xl opacity-80" />
                  <div className="absolute inset-6 bg-gradient-to-br from-amber-300 to-amber-400 rounded-lg flex items-center justify-center">
                    <Package className="w-8 h-8 text-amber-700" />
                  </div>
                </motion.div>
                <h3 className="text-2xl font-bold text-foreground mb-3">🚀 Ready to Launch Your Products?</h3>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto leading-relaxed">
                  Add your first product to unlock detailed performance analytics, sales insights, and inventory tracking.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button 
                      className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-lg hover:shadow-xl"
                      onClick={handleAddProduct}
                    >
                      <Zap className="w-4 h-4 mr-2" />
                      Add Your First Product
                    </Button>
                  </motion.div>
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button 
                      variant="outline" 
                      className="bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 border-blue-200 text-blue-700"
                      onClick={() => handleLearnMore('Product Analytics')}
                    >
                      <Sparkles className="w-4 h-4 mr-2" />
                      Learn More
                    </Button>
                  </motion.div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
                  {[
                    { icon: BarChart3, label: "Sales Analytics", color: "emerald" },
                    { icon: Target, label: "Performance Metrics", color: "blue" },
                    { icon: TrendingUp, label: "Growth Insights", color: "purple" }
                  ].map((feature, index) => (
                    <motion.div 
                      key={feature.label}
                      className={`p-4 bg-${feature.color}-50/50 border border-${feature.color}-200/50 rounded-xl`}
                      whileHover={{ scale: 1.02 }}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.2 }}
                    >
                      <feature.icon className={`w-5 h-5 text-${feature.color}-600 mx-auto mb-2`} />
                      <p className="text-xs font-medium text-muted-foreground">{feature.label}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </CardContent>
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-amber-200/30 to-transparent rounded-full -mr-16 -mt-16" />
          </Card>
        </TabsContent>

        <TabsContent value="customers" className="space-y-6">
          {/* Customer Metrics */}
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6"
            variants={itemVariants}
          >
            {[
              {
                title: "Total Customers",
                value: "0",
                subtitle: "Unique customers",
                icon: Users,
                color: "from-blue-400 to-blue-600",
                bgColor: "from-blue-50 to-blue-100",
                textColor: "text-blue-700"
              },
              {
                title: "Returning Customers",
                value: "0%",
                subtitle: "Customer retention rate",
                icon: Award,
                color: "from-emerald-400 to-emerald-600",
                bgColor: "from-emerald-50 to-emerald-100",
                textColor: "text-emerald-700"
              },
              {
                title: "Customer Lifetime Value",
                value: formatCurrency(0),
                subtitle: "Average CLV",
                icon: DollarSign,
                color: "from-amber-400 to-amber-600",
                bgColor: "from-amber-50 to-amber-100",
                textColor: "text-amber-700"
              }
            ].map((metric, index) => (
              <motion.div
                key={metric.title}
                whileHover={{ scale: 1.03, y: -2 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ 
                  type: "spring", 
                  stiffness: 300, 
                  damping: 20,
                  delay: index * 0.1 
                }}
              >
                <Card className="relative overflow-hidden border-0 shadow-md bg-gradient-to-br from-white/90 to-white/70 hover:shadow-lg transition-all duration-300">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide flex items-center justify-between">
                      {metric.title}
                      <motion.div 
                        className={`p-2 rounded-xl bg-gradient-to-br ${metric.color} shadow-sm`}
                        animate={{ scale: [1, 1.05, 1] }}
                        transition={{ duration: 2 + index * 0.5, repeat: Infinity }}
                      >
                        <metric.icon className="w-4 h-4 text-white" />
                      </motion.div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <span className="text-3xl font-bold text-foreground">
                        <AnimatedCountUp 
                          value={parseFloat(metric.value.replace(/[^\d.-]/g, '')) || 0} 
                          prefix={metric.value.includes('₦') ? '₦' : ''}
                          suffix={metric.value.includes('%') ? '%' : ''}
                          duration={1.5}
                          delay={index * 0.2}
                        />
                      </span>
                      <p className="text-xs text-muted-foreground">{metric.subtitle}</p>
                    </div>
                    <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-primary/5 to-transparent rounded-full -mr-12 -mt-12" />
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>

          <Card className="relative overflow-hidden bg-gradient-to-br from-indigo-50/30 to-indigo-100/20 border-indigo-200/50 shadow-lg">
            <CardHeader className="border-b border-indigo-200/50">
              <CardTitle className="flex items-center gap-3">
                <motion.div 
                  className="p-3 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl shadow-lg"
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 2.5, repeat: Infinity }}
                >
                  <Users className="w-6 h-6 text-white" />
                </motion.div>
                <div>
                  <h3 className="text-xl font-bold text-indigo-800">Customer Intelligence Hub</h3>
                  <p className="text-sm text-indigo-600">Understand your audience and build lasting relationships</p>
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
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-100 to-indigo-200 rounded-full opacity-60" />
                  <div className="absolute inset-3 bg-gradient-to-br from-indigo-200 to-indigo-300 rounded-full opacity-80" />
                  <div className="absolute inset-6 bg-gradient-to-br from-indigo-300 to-indigo-400 rounded-full flex items-center justify-center">
                    <Users className="w-8 h-8 text-indigo-700" />
                  </div>
                </motion.div>
                <h3 className="text-2xl font-bold text-foreground mb-3">👥 Build Your Customer Community</h3>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto leading-relaxed">
                  Start selling to unlock powerful customer analytics, behavior insights, and retention strategies that drive growth.
                </p>
                
                <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button 
                      className="bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl"
                      onClick={handleGrowCustomerBase}
                    >
                      <Star className="w-4 h-4 mr-2" />
                      Grow Customer Base
                    </Button>
                  </motion.div>
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button 
                      variant="outline" 
                      className="bg-gradient-to-r from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 border-purple-200 text-purple-700"
                      onClick={handleLearnStrategies}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      Learn Strategies
                    </Button>
                  </motion.div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
                  {[
                    { icon: Users, label: "Customer Segmentation", desc: "Group by behavior" },
                    { icon: TrendingUp, label: "Retention Analytics", desc: "Keep customers coming back" },
                    { icon: Star, label: "Lifetime Value", desc: "Maximize customer worth" }
                  ].map((feature, index) => (
                    <motion.div 
                      key={feature.label}
                      className="p-4 bg-white/60 border border-indigo-200/50 rounded-xl"
                      whileHover={{ scale: 1.02 }}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.2 }}
                    >
                      <feature.icon className="w-5 h-5 text-indigo-600 mx-auto mb-2" />
                      <p className="text-xs font-medium text-foreground mb-1">{feature.label}</p>
                      <p className="text-xs text-muted-foreground">{feature.desc}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </CardContent>
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-indigo-200/30 to-transparent rounded-full -mr-16 -mt-16" />
          </Card>
        </TabsContent>

        <TabsContent value="marketing" className="space-y-6">
          <Card className="relative overflow-hidden bg-gradient-to-br from-rose-50/30 to-rose-100/20 border-rose-200/50 shadow-lg">
            <CardHeader className="border-b border-rose-200/50">
              <CardTitle className="flex items-center gap-3">
                <motion.div 
                  className="p-3 bg-gradient-to-br from-rose-500 to-rose-600 rounded-xl shadow-lg"
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 2.5, repeat: Infinity }}
                >
                  <Target className="w-6 h-6 text-white" />
                </motion.div>
                <div>
                  <h3 className="text-xl font-bold text-rose-800">Marketing Performance Center</h3>
                  <p className="text-sm text-rose-600">Track campaigns, measure ROI, and optimize conversions</p>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8">
              <div className="text-center py-12">
                <motion.div 
                  className="relative w-24 h-24 mx-auto mb-6"
                  animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-rose-100 to-rose-200 rounded-2xl opacity-60" />
                  <div className="absolute inset-3 bg-gradient-to-br from-rose-200 to-rose-300 rounded-xl opacity-80" />
                  <div className="absolute inset-6 bg-gradient-to-br from-rose-300 to-rose-400 rounded-lg flex items-center justify-center">
                    <motion.div
                      animate={{ rotate: [0, 360] }}
                      transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                    >
                      <Target className="w-8 h-8 text-rose-700" />
                    </motion.div>
                  </div>
                </motion.div>
                <h3 className="text-2xl font-bold text-foreground mb-3">🚀 Launch Your Marketing Campaigns</h3>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto leading-relaxed">
                  Create targeted campaigns to boost visibility, track ROI in real-time, and optimize for maximum conversions.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button 
                      className="bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 text-white shadow-lg hover:shadow-xl"
                      onClick={handleCreateCampaign}
                    >
                      <Sparkles className="w-4 h-4 mr-2" />
                      Create First Campaign
                    </Button>
                  </motion.div>
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button 
                      variant="outline" 
                      className="bg-gradient-to-r from-orange-50 to-orange-100 hover:from-orange-100 hover:to-orange-200 border-orange-200 text-orange-700"
                      onClick={handleMarketingGuide}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      Marketing Guide
                    </Button>
                  </motion.div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
                  {[
                    { 
                      icon: Target, 
                      label: "Campaign Tracking", 
                      desc: "Monitor performance", 
                      color: "rose" 
                    },
                    { 
                      icon: TrendingUp, 
                      label: "ROI Analytics", 
                      desc: "Measure returns", 
                      color: "emerald" 
                    },
                    { 
                      icon: DollarSign, 
                      label: "Conversion Optimization", 
                      desc: "Maximize results", 
                      color: "blue" 
                    }
                  ].map((feature, index) => (
                    <motion.div 
                      key={feature.label}
                      className={`p-4 bg-${feature.color}-50/50 border border-${feature.color}-200/50 rounded-xl`}
                      whileHover={{ scale: 1.02 }}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.2 }}
                    >
                      <feature.icon className={`w-5 h-5 text-${feature.color}-600 mx-auto mb-2`} />
                      <p className="text-xs font-medium text-foreground mb-1">{feature.label}</p>
                      <p className="text-xs text-muted-foreground">{feature.desc}</p>
                    </motion.div>
                  ))}
                </div>

                <motion.div 
                  className="mt-8 p-4 bg-gradient-to-r from-amber-50/50 to-amber-100/30 border border-amber-200/50 rounded-xl"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.8 }}
                >
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <motion.div
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <Zap className="w-4 h-4 text-amber-600" />
                    </motion.div>
                    <p className="text-sm font-semibold text-amber-800">Pro Tip</p>
                  </div>
                  <p className="text-xs text-amber-700 leading-relaxed">
                    Start with social media campaigns and track which channels bring the highest converting customers to your store.
                  </p>
                </motion.div>
              </div>
            </CardContent>
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-rose-200/30 to-transparent rounded-full -mr-16 -mt-16" />
          </Card>
        </TabsContent>
          </Tabs>
        </motion.div>
      </motion.div>
    </VendorLayout>
  );
}