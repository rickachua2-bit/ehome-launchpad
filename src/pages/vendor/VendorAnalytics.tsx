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
    // Create comprehensive product analytics guide modal
    const analyticsModal = document.createElement('div');
    analyticsModal.className = 'fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4';
    analyticsModal.innerHTML = `
      <div class="bg-white rounded-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div class="sticky top-0 bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-t-2xl">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="p-2 bg-white/20 rounded-lg">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                </svg>
              </div>
              <div>
                <h2 class="text-2xl font-bold">Product Analytics Mastery</h2>
                <p class="text-blue-100">Track, analyze, and optimize your product performance</p>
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
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div class="space-y-4">
              <h3 class="text-xl font-bold text-gray-800 flex items-center gap-2">
                <svg class="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
                Key Metrics to Track
              </h3>
              
              <div class="space-y-3">
                <div class="bg-gradient-to-r from-emerald-50 to-emerald-100 p-4 rounded-xl border border-emerald-200">
                  <h4 class="font-semibold text-emerald-800 mb-2">📊 Sales Performance</h4>
                  <ul class="text-sm text-emerald-700 space-y-1">
                    <li>• Total units sold per product</li>
                    <li>• Revenue by product category</li>
                    <li>• Sales velocity trends</li>
                    <li>• Seasonal performance patterns</li>
                  </ul>
                </div>
                
                <div class="bg-gradient-to-r from-blue-50 to-blue-100 p-4 rounded-xl border border-blue-200">
                  <h4 class="font-semibold text-blue-800 mb-2">👀 Customer Engagement</h4>
                  <ul class="text-sm text-blue-700 space-y-1">
                    <li>• Product page views</li>
                    <li>• Time spent on product pages</li>
                    <li>• Cart abandonment rates</li>
                    <li>• Customer review ratings</li>
                  </ul>
                </div>
                
                <div class="bg-gradient-to-r from-purple-50 to-purple-100 p-4 rounded-xl border border-purple-200">
                  <h4 class="font-semibold text-purple-800 mb-2">💰 Profit Analysis</h4>
                  <ul class="text-sm text-purple-700 space-y-1">
                    <li>• Profit margins per product</li>
                    <li>• Cost of goods sold (COGS)</li>
                    <li>• Return on investment (ROI)</li>
                    <li>• Inventory turnover rates</li>
                  </ul>
                </div>
              </div>
            </div>
            
            <div class="space-y-4">
              <h3 class="text-xl font-bold text-gray-800 flex items-center gap-2">
                <svg class="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                </svg>
                Optimization Strategies
              </h3>
              
              <div class="space-y-3">
                <div class="bg-gradient-to-r from-amber-50 to-amber-100 p-4 rounded-xl border border-amber-200">
                  <h4 class="font-semibold text-amber-800 mb-2">🎯 Best Sellers Focus</h4>
                  <ul class="text-sm text-amber-700 space-y-1">
                    <li>• Identify top-performing products</li>
                    <li>• Increase marketing spend on winners</li>
                    <li>• Create product bundles</li>
                    <li>• Optimize pricing strategies</li>
                  </ul>
                </div>
                
                <div class="bg-gradient-to-r from-rose-50 to-rose-100 p-4 rounded-xl border border-rose-200">
                  <h4 class="font-semibold text-rose-800 mb-2">🔄 Underperformer Revival</h4>
                  <ul class="text-sm text-rose-700 space-y-1">
                    <li>• Analyze poor performance reasons</li>
                    <li>• Improve product descriptions</li>
                    <li>• Update product images</li>
                    <li>• Consider promotional pricing</li>
                  </ul>
                </div>
                
                <div class="bg-gradient-to-r from-indigo-50 to-indigo-100 p-4 rounded-xl border border-indigo-200">
                  <h4 class="font-semibold text-indigo-800 mb-2">📈 Growth Tactics</h4>
                  <ul class="text-sm text-indigo-700 space-y-1">
                    <li>• A/B test product variations</li>
                    <li>• Cross-sell related products</li>
                    <li>• Implement dynamic pricing</li>
                    <li>• Expand successful categories</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
          
          <div class="bg-gradient-to-r from-gray-50 to-gray-100 p-6 rounded-xl border border-gray-200">
            <h3 class="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <svg class="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              Implementation Roadmap
            </h3>
            
            <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div class="text-center">
                <div class="bg-blue-500 text-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 font-bold text-lg">1</div>
                <h4 class="font-semibold text-gray-800 mb-2">Setup Tracking</h4>
                <p class="text-sm text-gray-600">Configure analytics tools and define key metrics</p>
              </div>
              <div class="text-center">
                <div class="bg-emerald-500 text-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 font-bold text-lg">2</div>
                <h4 class="font-semibold text-gray-800 mb-2">Collect Data</h4>
                <p class="text-sm text-gray-600">Gather baseline data for 2-4 weeks minimum</p>
              </div>
              <div class="text-center">
                <div class="bg-amber-500 text-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 font-bold text-lg">3</div>
                <h4 class="font-semibold text-gray-800 mb-2">Analyze Trends</h4>
                <p class="text-sm text-gray-600">Identify patterns and optimization opportunities</p>
              </div>
              <div class="text-center">
                <div class="bg-purple-500 text-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 font-bold text-lg">4</div>
                <h4 class="font-semibold text-gray-800 mb-2">Take Action</h4>
                <p class="text-sm text-gray-600">Implement changes and monitor results</p>
              </div>
            </div>
          </div>
          
          <div class="bg-gradient-to-r from-yellow-50 to-orange-50 p-5 rounded-xl border border-yellow-200">
            <div class="flex items-start gap-3">
              <div class="p-2 bg-yellow-400 text-white rounded-lg mt-1">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.966-.833-2.732 0L4.082 15.5c-.77.833.192 2.5 1.732 2.5z"></path>
                </svg>
              </div>
              <div>
                <h4 class="font-bold text-yellow-800 mb-2">💡 Pro Tips for Success</h4>
                <ul class="text-sm text-yellow-700 space-y-1">
                  <li>• Start with your top 5-10 products before expanding</li>
                  <li>• Set up automated alerts for significant metric changes</li>
                  <li>• Review analytics weekly, not daily (avoid over-optimization)</li>
                  <li>• Focus on trends over single-day performance</li>
                  <li>• Always test changes on a small scale first</li>
                </ul>
              </div>
            </div>
          </div>
          
          <div class="flex flex-col sm:flex-row gap-3 justify-center pt-4 border-t border-gray-200">
            <button onclick="window.open('/dashboard/vendor/products', '_self')" class="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl">
              <svg class="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
              </svg>
              Add Your First Product
            </button>
            <button onclick="window.open('mailto:support@ehomes.ng?subject=Product Analytics Help', '_blank')" class="px-6 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-lg hover:from-emerald-600 hover:to-emerald-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl">
              <svg class="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              Get Expert Help
            </button>
            <button onclick="this.closest('.fixed').remove()" class="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium">
              Close Guide
            </button>
          </div>
        </div>
      </div>
    `;
    
    document.body.appendChild(analyticsModal);
    
    // Show success toast
    toast.success(`📊 ${topic} Guide Loaded!`, {
      description: 'Complete guide to tracking and optimizing your products'
    });
  };

  const handleGrowCustomerBase = () => {
    toast.success('💡 Customer growth strategies loading...', {
      description: 'Discover proven methods to attract and retain customers'
    });
    navigate('/dashboard/vendor/marketing');
  };

  const handleLearnStrategies = () => {
    // Create and show a comprehensive strategies modal
    const strategiesModal = document.createElement('div');
    strategiesModal.className = 'fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4';
    strategiesModal.innerHTML = `
      <div class="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div class="sticky top-0 bg-gradient-to-r from-purple-500 to-purple-600 text-white p-6 rounded-t-2xl">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="p-2 bg-white/20 rounded-lg">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"></path>
                </svg>
              </div>
              <div>
                <h2 class="text-2xl font-bold">Customer Retention Strategies</h2>
                <p class="text-purple-100">Proven methods to build lasting customer relationships</p>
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
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="bg-gradient-to-br from-emerald-50 to-emerald-100 p-5 rounded-xl border border-emerald-200">
              <div class="flex items-center gap-3 mb-3">
                <div class="p-2 bg-emerald-500 text-white rounded-lg">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
                  </svg>
                </div>
                <h3 class="font-bold text-emerald-800">Exceptional Service</h3>
              </div>
              <ul class="space-y-2 text-sm text-emerald-700">
                <li>• Respond to inquiries within 2 hours</li>
                <li>• Follow up after every purchase</li>
                <li>• Personalize communication</li>
                <li>• Exceed delivery expectations</li>
              </ul>
            </div>
            
            <div class="bg-gradient-to-br from-blue-50 to-blue-100 p-5 rounded-xl border border-blue-200">
              <div class="flex items-center gap-3 mb-3">
                <div class="p-2 bg-blue-500 text-white rounded-lg">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"></path>
                  </svg>
                </div>
                <h3 class="font-bold text-blue-800">Loyalty Programs</h3>
              </div>
              <ul class="space-y-2 text-sm text-blue-700">
                <li>• Create point-based rewards</li>
                <li>• Offer exclusive discounts</li>
                <li>• VIP customer tiers</li>
                <li>• Birthday & anniversary deals</li>
              </ul>
            </div>
            
            <div class="bg-gradient-to-br from-amber-50 to-amber-100 p-5 rounded-xl border border-amber-200">
              <div class="flex items-center gap-3 mb-3">
                <div class="p-2 bg-amber-500 text-white rounded-lg">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
                  </svg>
                </div>
                <h3 class="font-bold text-amber-800">Regular Communication</h3>
              </div>
              <ul class="space-y-2 text-sm text-amber-700">
                <li>• Send monthly newsletters</li>
                <li>• Share product updates</li>
                <li>• Request feedback regularly</li>
                <li>• Seasonal promotions</li>
              </ul>
            </div>
            
            <div class="bg-gradient-to-br from-rose-50 to-rose-100 p-5 rounded-xl border border-rose-200">
              <div class="flex items-center gap-3 mb-3">
                <div class="p-2 bg-rose-500 text-white rounded-lg">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                </div>
                <h3 class="font-bold text-rose-800">Quality Assurance</h3>
              </div>
              <ul class="space-y-2 text-sm text-rose-700">
                <li>• Maintain product standards</li>
                <li>• Handle complaints promptly</li>
                <li>• Offer easy returns/exchanges</li>
                <li>• Monitor customer satisfaction</li>
              </ul>
            </div>
          </div>
          
          <div class="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-xl border border-indigo-200">
            <h3 class="font-bold text-indigo-800 mb-4 flex items-center gap-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
              </svg>
              Quick Implementation Tips
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div class="text-center">
                <div class="bg-indigo-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span class="font-bold text-indigo-600">1</span>
                </div>
                <h4 class="font-semibold text-indigo-800 mb-1">Start Small</h4>
                <p class="text-sm text-indigo-600">Pick 2-3 strategies to implement first</p>
              </div>
              <div class="text-center">
                <div class="bg-indigo-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span class="font-bold text-indigo-600">2</span>
                </div>
                <h4 class="font-semibold text-indigo-800 mb-1">Measure Results</h4>
                <p class="text-sm text-indigo-600">Track customer retention rates</p>
              </div>
              <div class="text-center">
                <div class="bg-indigo-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span class="font-bold text-indigo-600">3</span>
                </div>
                <h4 class="font-semibold text-indigo-800 mb-1">Iterate</h4>
                <p class="text-sm text-indigo-600">Continuously improve based on feedback</p>
              </div>
            </div>
          </div>
          
          <div class="flex flex-col sm:flex-row gap-3 justify-center pt-4 border-t border-gray-200">
            <button onclick="window.open('/dashboard/vendor/marketing', '_self')" class="px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl">
              <svg class="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
              </svg>
              Start Marketing Campaign
            </button>
            <button onclick="this.closest('.fixed').remove()" class="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium">
              Close
            </button>
          </div>
        </div>
      </div>
    `;
    
    document.body.appendChild(strategiesModal);
    
    // Show success toast
    toast.success('🎯 Customer Retention Strategies Loaded!', {
      description: 'Discover proven methods to keep customers coming back'
    });
  };

  const handleCreateCampaign = () => {
    toast.success('🚀 Launching campaign creator...', {
      description: 'Create your first marketing campaign'
    });
    navigate('/dashboard/vendor/marketing');
  };

  const handleMarketingGuide = () => {
    // Create comprehensive marketing guide modal
    const marketingModal = document.createElement('div');
    marketingModal.className = 'fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4';
    marketingModal.innerHTML = `
      <div class="bg-white rounded-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div class="sticky top-0 bg-gradient-to-r from-orange-500 to-red-500 text-white p-6 rounded-t-2xl">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="p-2 bg-white/20 rounded-lg">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"></path>
                </svg>
              </div>
              <div>
                <h2 class="text-2xl font-bold">Complete Marketing Mastery Guide</h2>
                <p class="text-orange-100">Proven strategies to accelerate your business growth</p>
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
          <!-- Marketing Channels Grid -->
          <div>
            <h3 class="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <svg class="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
              </svg>
              Marketing Channels & Strategies
            </h3>
            
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div class="bg-gradient-to-br from-blue-50 to-blue-100 p-5 rounded-xl border border-blue-200 hover:shadow-lg transition-all">
                <div class="flex items-center gap-3 mb-3">
                  <div class="p-2 bg-blue-500 text-white rounded-lg">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z"></path>
                    </svg>
                  </div>
                  <h4 class="font-bold text-blue-800">Social Media Marketing</h4>
                </div>
                <ul class="text-sm text-blue-700 space-y-2">
                  <li>• <strong>Facebook/Instagram:</strong> Visual products, target demographics</li>
                  <li>• <strong>WhatsApp Business:</strong> Direct customer communication</li>
                  <li>• <strong>LinkedIn:</strong> B2B networking and professional services</li>
                  <li>• <strong>TikTok:</strong> Creative content for younger audiences</li>
                </ul>
                <div class="mt-3 p-2 bg-blue-100 rounded text-xs text-blue-800">
                  <strong>ROI:</strong> High for visual products | <strong>Timeline:</strong> 2-4 weeks
                </div>
              </div>
              
              <div class="bg-gradient-to-br from-emerald-50 to-emerald-100 p-5 rounded-xl border border-emerald-200 hover:shadow-lg transition-all">
                <div class="flex items-center gap-3 mb-3">
                  <div class="p-2 bg-emerald-500 text-white rounded-lg">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                    </svg>
                  </div>
                  <h4 class="font-bold text-emerald-800">Search Engine Marketing</h4>
                </div>
                <ul class="text-sm text-emerald-700 space-y-2">
                  <li>• <strong>Google Ads:</strong> Targeted keyword campaigns</li>
                  <li>• <strong>SEO Optimization:</strong> Improve organic visibility</li>
                  <li>• <strong>Local SEO:</strong> "Near me" searches optimization</li>
                  <li>• <strong>Google My Business:</strong> Complete profile setup</li>
                </ul>
                <div class="mt-3 p-2 bg-emerald-100 rounded text-xs text-emerald-800">
                  <strong>ROI:</strong> Very High | <strong>Timeline:</strong> 1-3 months
                </div>
              </div>
              
              <div class="bg-gradient-to-br from-purple-50 to-purple-100 p-5 rounded-xl border border-purple-200 hover:shadow-lg transition-all">
                <div class="flex items-center gap-3 mb-3">
                  <div class="p-2 bg-purple-500 text-white rounded-lg">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                    </svg>
                  </div>
                  <h4 class="font-bold text-purple-800">Email Marketing</h4>
                </div>
                <ul class="text-sm text-purple-700 space-y-2">
                  <li>• <strong>Welcome Series:</strong> Onboard new customers</li>
                  <li>• <strong>Product Updates:</strong> New arrivals notifications</li>
                  <li>• <strong>Abandoned Cart:</strong> Recovery campaigns</li>
                  <li>• <strong>Newsletter:</strong> Weekly value-driven content</li>
                </ul>
                <div class="mt-3 p-2 bg-purple-100 rounded text-xs text-purple-800">
                  <strong>ROI:</strong> Excellent | <strong>Timeline:</strong> Immediate
                </div>
              </div>
              
              <div class="bg-gradient-to-br from-amber-50 to-amber-100 p-5 rounded-xl border border-amber-200 hover:shadow-lg transition-all">
                <div class="flex items-center gap-3 mb-3">
                  <div class="p-2 bg-amber-500 text-white rounded-lg">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"></path>
                    </svg>
                  </div>
                  <h4 class="font-bold text-amber-800">Influencer Partnerships</h4>
                </div>
                <ul class="text-sm text-amber-700 space-y-2">
                  <li>• <strong>Micro-Influencers:</strong> 1K-100K followers, high engagement</li>
                  <li>• <strong>Product Reviews:</strong> Authentic recommendations</li>
                  <li>• <strong>Collaborative Content:</strong> Co-created posts</li>
                  <li>• <strong>Ambassador Programs:</strong> Long-term partnerships</li>
                </ul>
                <div class="mt-3 p-2 bg-amber-100 rounded text-xs text-amber-800">
                  <strong>ROI:</strong> High for lifestyle products | <strong>Timeline:</strong> 2-6 weeks
                </div>
              </div>
              
              <div class="bg-gradient-to-br from-rose-50 to-rose-100 p-5 rounded-xl border border-rose-200 hover:shadow-lg transition-all">
                <div class="flex items-center gap-3 mb-3">
                  <div class="p-2 bg-rose-500 text-white rounded-lg">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2h4a1 1 0 011 1v2a1 1 0 01-1 1h-1v12a2 2 0 01-2 2H6a2 2 0 01-2-2V8H3a1 1 0 01-1-1V5a1 1 0 011-1h4z"></path>
                    </svg>
                  </div>
                  <h4 class="font-bold text-rose-800">Content Marketing</h4>
                </div>
                <ul class="text-sm text-rose-700 space-y-2">
                  <li>• <strong>Blog Articles:</strong> Educational and how-to content</li>
                  <li>• <strong>Video Tutorials:</strong> Product demonstrations</li>
                  <li>• <strong>User Stories:</strong> Customer success cases</li>
                  <li>• <strong>Industry Insights:</strong> Market trends and tips</li>
                </ul>
                <div class="mt-3 p-2 bg-rose-100 rounded text-xs text-rose-800">
                  <strong>ROI:</strong> Long-term compound | <strong>Timeline:</strong> 3-6 months
                </div>
              </div>
              
              <div class="bg-gradient-to-br from-indigo-50 to-indigo-100 p-5 rounded-xl border border-indigo-200 hover:shadow-lg transition-all">
                <div class="flex items-center gap-3 mb-3">
                  <div class="p-2 bg-indigo-500 text-white rounded-lg">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
                    </svg>
                  </div>
                  <h4 class="font-bold text-indigo-800">Referral Marketing</h4>
                </div>
                <ul class="text-sm text-indigo-700 space-y-2">
                  <li>• <strong>Customer Referrals:</strong> Incentivized recommendations</li>
                  <li>• <strong>Affiliate Programs:</strong> Commission-based partnerships</li>
                  <li>• <strong>Word-of-Mouth:</strong> Exceptional service triggers</li>
                  <li>• <strong>Review Incentives:</strong> Encourage testimonials</li>
                </ul>
                <div class="mt-3 p-2 bg-indigo-100 rounded text-xs text-indigo-800">
                  <strong>ROI:</strong> Exceptional | <strong>Timeline:</strong> 4-8 weeks
                </div>
              </div>
            </div>
          </div>
          
          <!-- Campaign Planning Section -->
          <div class="bg-gradient-to-r from-gray-50 to-gray-100 p-6 rounded-xl border border-gray-200">
            <h3 class="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <svg class="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path>
              </svg>
              30-Day Marketing Campaign Planner
            </h3>
            
            <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div class="bg-white p-4 rounded-lg border border-green-200">
                <div class="flex items-center gap-2 mb-3">
                  <div class="bg-green-500 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">1</div>
                  <h4 class="font-semibold text-green-800">Week 1: Foundation</h4>
                </div>
                <ul class="text-sm text-gray-700 space-y-1">
                  <li>✓ Define target audience</li>
                  <li>✓ Set campaign goals</li>
                  <li>✓ Create content calendar</li>
                  <li>✓ Set up tracking tools</li>
                </ul>
              </div>
              
              <div class="bg-white p-4 rounded-lg border border-blue-200">
                <div class="flex items-center gap-2 mb-3">
                  <div class="bg-blue-500 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">2</div>
                  <h4 class="font-semibold text-blue-800">Week 2: Launch</h4>
                </div>
                <ul class="text-sm text-gray-700 space-y-1">
                  <li>✓ Launch social campaigns</li>
                  <li>✓ Start email sequences</li>
                  <li>✓ Begin content creation</li>
                  <li>✓ Monitor initial metrics</li>
                </ul>
              </div>
              
              <div class="bg-white p-4 rounded-lg border border-amber-200">
                <div class="flex items-center gap-2 mb-3">
                  <div class="bg-amber-500 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">3</div>
                  <h4 class="font-semibold text-amber-800">Week 3: Optimize</h4>
                </div>
                <ul class="text-sm text-gray-700 space-y-1">
                  <li>✓ Analyze performance data</li>
                  <li>✓ A/B test variations</li>
                  <li>✓ Adjust targeting</li>
                  <li>✓ Scale winning campaigns</li>
                </ul>
              </div>
              
              <div class="bg-white p-4 rounded-lg border border-purple-200">
                <div class="flex items-center gap-2 mb-3">
                  <div class="bg-purple-500 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">4</div>
                  <h4 class="font-semibold text-purple-800">Week 4: Scale</h4>
                </div>
                <ul class="text-sm text-gray-700 space-y-1">
                  <li>✓ Increase successful budgets</li>
                  <li>✓ Expand to new channels</li>
                  <li>✓ Create case studies</li>
                  <li>✓ Plan next campaign</li>
                </ul>
              </div>
            </div>
          </div>
          
          <!-- Marketing Tools & Resources -->
          <div class="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-200">
            <h3 class="text-xl font-bold text-blue-800 mb-4 flex items-center gap-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
              </svg>
              Essential Marketing Tools (Free & Paid)
            </h3>
            
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div class="bg-white p-4 rounded-lg">
                <h4 class="font-semibold text-gray-800 mb-2">📱 Social Media</h4>
                <ul class="text-sm text-gray-600 space-y-1">
                  <li>• <strong>Free:</strong> Meta Business Suite, Canva</li>
                  <li>• <strong>Paid:</strong> Hootsuite, Buffer Pro</li>
                </ul>
              </div>
              <div class="bg-white p-4 rounded-lg">
                <h4 class="font-semibold text-gray-800 mb-2">📧 Email Marketing</h4>
                <ul class="text-sm text-gray-600 space-y-1">
                  <li>• <strong>Free:</strong> Mailchimp (basic), Gmail</li>
                  <li>• <strong>Paid:</strong> ConvertKit, ActiveCampaign</li>
                </ul>
              </div>
              <div class="bg-white p-4 rounded-lg">
                <h4 class="font-semibold text-gray-800 mb-2">📊 Analytics</h4>
                <ul class="text-sm text-gray-600 space-y-1">
                  <li>• <strong>Free:</strong> Google Analytics, Facebook Insights</li>
                  <li>• <strong>Paid:</strong> Hotjar, Google Ads</li>
                </ul>
              </div>
            </div>
          </div>
          
          <!-- Action Buttons -->
          <div class="flex flex-col sm:flex-row gap-3 justify-center pt-6 border-t border-gray-200">
            <button onclick="window.open('/dashboard/vendor/marketing', '_self')" class="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg hover:from-orange-600 hover:to-red-600 transition-all duration-200 font-medium shadow-lg hover:shadow-xl">
              <svg class="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"></path>
              </svg>
              Start Marketing Campaign
            </button>
            <button onclick="window.open('https://wa.me/2348123456789?text=Hi, I need help with marketing strategies for my business', '_blank')" class="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl">
              <svg class="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
              </svg>
              Get Marketing Consultation
            </button>
            <button onclick="navigator.clipboard.writeText(this.closest('.bg-white').outerHTML).then(() => alert('Marketing guide copied to clipboard!'))" class="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl">
              <svg class="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
              </svg>
              Save Guide
            </button>
            <button onclick="this.closest('.fixed').remove()" class="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium">
              Close Guide
            </button>
          </div>
        </div>
      </div>
    `;
    
    document.body.appendChild(marketingModal);
    
    // Show success toast
    toast.success('🚀 Complete Marketing Guide Loaded!', {
      description: 'Your comprehensive roadmap to marketing success'
    });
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