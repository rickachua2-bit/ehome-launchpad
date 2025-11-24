import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { useEnhancedWallet } from '@/hooks/useEnhancedWallet';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Camera, 
  FileText, 
  TrendingUp, 
  Sparkles,
  Info,
  ArrowRight,
  Check,
  Phone,
  Users,
  Wallet,
  AlertTriangle
} from 'lucide-react';
import { AddonPlanCard } from './AddonPlanCard';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface AddonPlan {
  id: string;
  name: string;
  price: number;
  description: string;
  features: string[];
  usageLimits?: {
    label: string;
    value: string;
  }[];
  recommended?: boolean;
}

interface AddonDefinition {
  id: string;
  type: string;
  name: string;
  description: string;
  longDescription: string;
  icon: any;
  category: string;
  plans: {
    agent: AddonPlan[];
    developer: AddonPlan[];
  };
}

const ADDON_DEFINITIONS: AddonDefinition[] = [
  {
    id: 'ai-360-generator',
    type: 'ai_360_generator',
    name: 'AI Virtual 360° Tour Generator',
    description: 'Create immersive 360° property tours powered by AI from your property photos',
    longDescription: 'Transform your property listings with stunning AI-generated 360° virtual tours. Upload your property photos and our advanced AI will automatically generate an interactive, immersive virtual tour that allows potential buyers to explore every corner of the property from the comfort of their home.',
    icon: Camera,
    category: 'Visual Content',
    plans: {
      agent: [
        {
          id: 'ai-360-basic',
          name: 'Basic',
          price: 2500,
          description: 'Perfect for getting started with virtual tours',
          features: [
            'Up to 5 virtual tours per month',
            'Basic AI processing',
            'Standard quality output',
            'Email support',
            'Watermark on tours'
          ],
          usageLimits: [
            { label: 'Tours per month', value: '5' },
            { label: 'Photos per tour', value: '10' }
          ]
        },
        {
          id: 'ai-360-standard',
          name: 'Standard',
          price: 5000,
          description: 'Most popular for active agents',
          features: [
            'Up to 15 virtual tours per month',
            'Advanced AI processing',
            'HD quality output',
            'Priority email support',
            'No watermark',
            'Custom branding options'
          ],
          usageLimits: [
            { label: 'Tours per month', value: '15' },
            { label: 'Photos per tour', value: '20' }
          ],
          recommended: true
        },
        {
          id: 'ai-360-premium',
          name: 'Premium',
          price: 10000,
          description: 'Unlimited tours for high-volume agents',
          features: [
            'Unlimited virtual tours',
            'Premium AI processing',
            '4K quality output',
            '24/7 priority support',
            'No watermark',
            'Full custom branding',
            'Advanced analytics',
            'API access'
          ],
          usageLimits: [
            { label: 'Tours per month', value: 'Unlimited' },
            { label: 'Photos per tour', value: '50' }
          ]
        }
      ],
      developer: [
        {
          id: 'ai-360-dev-basic',
          name: 'Developer Basic',
          price: 8000,
          description: 'For small development projects',
          features: [
            'Up to 10 virtual tours per month',
            'Advanced AI processing',
            'HD quality output',
            'Email support',
            'No watermark',
            'Custom branding'
          ],
          usageLimits: [
            { label: 'Tours per month', value: '10' },
            { label: 'Photos per tour', value: '30' }
          ]
        },
        {
          id: 'ai-360-dev-pro',
          name: 'Developer Pro',
          price: 15000,
          description: 'Perfect for multiple projects',
          features: [
            'Up to 30 virtual tours per month',
            'Premium AI processing',
            '4K quality output',
            'Priority support',
            'No watermark',
            'Full custom branding',
            'Advanced analytics'
          ],
          usageLimits: [
            { label: 'Tours per month', value: '30' },
            { label: 'Photos per tour', value: '50' }
          ],
          recommended: true
        },
        {
          id: 'ai-360-dev-enterprise',
          name: 'Developer Enterprise',
          price: 30000,
          description: 'Unlimited tours for large-scale developments',
          features: [
            'Unlimited virtual tours',
            'Premium AI processing',
            '4K quality output',
            '24/7 dedicated support',
            'No watermark',
            'Full custom branding',
            'Advanced analytics',
            'API access',
            'White-label options'
          ],
          usageLimits: [
            { label: 'Tours per month', value: 'Unlimited' },
            { label: 'Photos per tour', value: 'Unlimited' }
          ]
        }
      ]
    }
  },
  {
    id: 'ai-listing-writer',
    type: 'ai_listing_writer',
    name: 'AI Listing Content Writer',
    description: 'Generate compelling property descriptions and marketing content with AI - COMPLETELY FREE',
    longDescription: 'Save hours of writing time with our AI-powered listing content generator. Create professional, engaging property descriptions, marketing emails, social media posts, and more in seconds. Our AI understands real estate terminology and creates content that converts. This addon is completely FREE for all users!',
    icon: FileText,
    category: 'Content Creation',
    plans: {
      agent: [
        {
          id: 'ai-writer-free',
          name: 'Free Forever',
          price: 0,
          description: 'Completely free AI content generation',
          features: [
            'Unlimited property descriptions',
            'All templates included',
            'Social media content generation',
            'Email marketing templates',
            'Blog post generation',
            'Multi-language support',
            'SEO-optimized content',
            'Tone and style customization',
            'Instant generation'
          ],
          usageLimits: [
            { label: 'Descriptions per month', value: 'Unlimited' },
            { label: 'Words per description', value: 'Unlimited' },
            { label: 'Cost', value: 'FREE Forever' }
          ],
          recommended: true
        }
      ],
      developer: [
        {
          id: 'ai-writer-free',
          name: 'Free Forever',
          price: 0,
          description: 'Completely free AI content generation',
          features: [
            'Unlimited property descriptions',
            'All templates included',
            'Marketing content generation',
            'Blog post generation',
            'Multi-language support',
            'SEO-optimized content',
            'Tone and style customization',
            'Bulk content generation',
            'API access',
            'Instant generation'
          ],
          usageLimits: [
            { label: 'Descriptions per month', value: 'Unlimited' },
            { label: 'Words per description', value: 'Unlimited' },
            { label: 'Cost', value: 'FREE Forever' }
          ],
          recommended: true
        }
      ]
    }
  },
  {
    id: 'advanced-analytics',
    type: 'advanced_analytics',
    name: 'Advanced Analytics & Insights',
    description: 'Get deep insights into your property performance with advanced analytics',
    longDescription: 'Make data-driven decisions with comprehensive analytics and insights. Track property views, engagement rates, lead sources, conversion funnels, and more. Understand what works and optimize your listings for maximum impact.',
    icon: TrendingUp,
    category: 'Analytics',
    plans: {
      agent: [
        {
          id: 'analytics-basic',
          name: 'Basic',
          price: 2000,
          description: 'Essential analytics tools',
          features: [
            'Property view tracking',
            'Basic engagement metrics',
            'Weekly reports',
            'Email support'
          ],
          usageLimits: [
            { label: 'Tracked properties', value: '10' },
            { label: 'Report frequency', value: 'Weekly' }
          ]
        },
        {
          id: 'analytics-standard',
          name: 'Standard',
          price: 4000,
          description: 'Comprehensive analytics suite',
          features: [
            'Advanced property tracking',
            'Lead source analysis',
            'Conversion funnel insights',
            'Daily reports',
            'Custom dashboards',
            'Priority support'
          ],
          usageLimits: [
            { label: 'Tracked properties', value: '50' },
            { label: 'Report frequency', value: 'Daily' }
          ],
          recommended: true
        },
        {
          id: 'analytics-premium',
          name: 'Premium',
          price: 8000,
          description: 'Enterprise-grade analytics',
          features: [
            'Unlimited property tracking',
            'AI-powered insights',
            'Predictive analytics',
            'Real-time dashboards',
            'Custom reports',
            'API access',
            '24/7 support',
            'Competitor analysis'
          ],
          usageLimits: [
            { label: 'Tracked properties', value: 'Unlimited' },
            { label: 'Report frequency', value: 'Real-time' }
          ]
        }
      ],
      developer: [
        {
          id: 'analytics-dev-basic',
          name: 'Developer Basic',
          price: 6000,
          description: 'Project-level analytics',
          features: [
            'Property view tracking',
            'Lead source analysis',
            'Weekly reports',
            'Email support'
          ],
          usageLimits: [
            { label: 'Tracked properties', value: '30' },
            { label: 'Report frequency', value: 'Weekly' }
          ]
        },
        {
          id: 'analytics-dev-pro',
          name: 'Developer Pro',
          price: 12000,
          description: 'Advanced project analytics',
          features: [
            'Unlimited property tracking',
            'Lead source analysis',
            'Conversion funnel insights',
            'Daily reports',
            'Custom dashboards',
            'Priority support',
            'Multi-project tracking'
          ],
          usageLimits: [
            { label: 'Tracked properties', value: 'Unlimited' },
            { label: 'Report frequency', value: 'Daily' }
          ],
          recommended: true
        },
        {
          id: 'analytics-dev-enterprise',
          name: 'Developer Enterprise',
          price: 25000,
          description: 'Enterprise analytics platform',
          features: [
            'Unlimited property tracking',
            'AI-powered insights',
            'Predictive analytics',
            'Real-time dashboards',
            'Custom reports',
            'API access',
            '24/7 dedicated support',
            'Competitor analysis',
            'Market trend analysis'
          ],
          usageLimits: [
            { label: 'Tracked properties', value: 'Unlimited' },
            { label: 'Report frequency', value: 'Real-time' }
          ]
        }
      ]
    }
  },
  {
    id: 'ai-calling-agent',
    type: 'ai_calling_agent',
    name: 'AI Calling Agent',
    description: 'Automated AI-powered calling system to reach out to prospective leads',
    longDescription: 'Transform your outreach with intelligent AI calling agents that can conduct natural conversations with your leads. Our AI agents can qualify leads, schedule viewings, answer property questions, and follow up automatically - all while maintaining a professional and personalized touch. Save hours of manual calling and never miss a lead opportunity.',
    icon: Phone,
    category: 'Lead Generation',
    plans: {
      agent: [
        {
          id: 'ai-calling-basic',
          name: 'Basic',
          price: 3500,
          description: 'Essential AI calling features',
          features: [
            'Up to 50 AI calls per month',
            'Basic call scripts',
            'Lead qualification',
            'Call recordings',
            'Email notifications',
            'Standard voice quality'
          ],
          usageLimits: [
            { label: 'AI calls per month', value: '50' },
            { label: 'Call duration', value: '5 min max' }
          ]
        },
        {
          id: 'ai-calling-standard',
          name: 'Standard',
          price: 7000,
          description: 'Complete AI calling solution',
          features: [
            'Up to 150 AI calls per month',
            'Custom call scripts',
            'Advanced lead qualification',
            'Automatic scheduling',
            'Call recordings & transcripts',
            'CRM integration',
            'Premium voice quality',
            'Multi-language support'
          ],
          usageLimits: [
            { label: 'AI calls per month', value: '150' },
            { label: 'Call duration', value: '10 min max' }
          ],
          recommended: true
        },
        {
          id: 'ai-calling-premium',
          name: 'Premium',
          price: 15000,
          description: 'Unlimited AI calling power',
          features: [
            'Unlimited AI calls',
            'Custom call scripts & personalities',
            'Advanced lead scoring',
            'Automatic scheduling & follow-ups',
            'Call recordings & transcripts',
            'Full CRM integration',
            'Premium voice quality',
            'Multi-language support',
            'Priority routing',
            'Dedicated support'
          ],
          usageLimits: [
            { label: 'AI calls per month', value: 'Unlimited' },
            { label: 'Call duration', value: 'Unlimited' }
          ]
        }
      ],
      developer: [
        {
          id: 'ai-calling-dev-basic',
          name: 'Developer Basic',
          price: 10000,
          description: 'AI calling for development projects',
          features: [
            'Up to 100 AI calls per month',
            'Custom call scripts',
            'Lead qualification',
            'Call recordings & transcripts',
            'CRM integration',
            'Premium voice quality'
          ],
          usageLimits: [
            { label: 'AI calls per month', value: '100' },
            { label: 'Call duration', value: '10 min max' }
          ]
        },
        {
          id: 'ai-calling-dev-pro',
          name: 'Developer Pro',
          price: 20000,
          description: 'Advanced AI calling for developers',
          features: [
            'Up to 300 AI calls per month',
            'Custom call scripts & personalities',
            'Advanced lead scoring',
            'Automatic scheduling & follow-ups',
            'Call recordings & transcripts',
            'Full CRM integration',
            'Premium voice quality',
            'Multi-language support',
            'Priority support'
          ],
          usageLimits: [
            { label: 'AI calls per month', value: '300' },
            { label: 'Call duration', value: 'Unlimited' }
          ],
          recommended: true
        },
        {
          id: 'ai-calling-dev-enterprise',
          name: 'Developer Enterprise',
          price: 40000,
          description: 'Enterprise AI calling platform',
          features: [
            'Unlimited AI calls',
            'Custom call scripts & personalities',
            'Advanced lead scoring & routing',
            'Automatic scheduling & follow-ups',
            'Call recordings & transcripts',
            'Full CRM integration',
            'Premium voice quality',
            'Multi-language support',
            'Priority routing',
            'API access',
            'Dedicated support',
            'White-label options'
          ],
          usageLimits: [
            { label: 'AI calls per month', value: 'Unlimited' },
            { label: 'Call duration', value: 'Unlimited' }
          ]
        }
      ]
    }
  },
  {
    id: 'lead-generator',
    type: 'lead_generator',
    name: 'Smart Lead Generator',
    description: 'API-powered lead generation system to fetch qualified property leads',
    longDescription: 'Supercharge your sales pipeline with our intelligent lead generation system. Connected to premium data sources and APIs, our system continuously fetches high-quality, verified leads that match your target criteria. Get access to property seekers, investors, and qualified buyers actively looking for properties in your area. Filter by location, budget, property type, and more for highly targeted marketing campaigns.',
    icon: Users,
    category: 'Lead Generation',
    plans: {
      agent: [
        {
          id: 'lead-gen-basic',
          name: 'Basic',
          price: 4000,
          description: 'Essential lead generation',
          features: [
            'Up to 100 leads per month',
            'Basic lead filtering',
            'Contact information included',
            'Email support',
            'Weekly lead updates',
            'Single location targeting'
          ],
          usageLimits: [
            { label: 'Leads per month', value: '100' },
            { label: 'Locations', value: '1' }
          ]
        },
        {
          id: 'lead-gen-standard',
          name: 'Standard',
          price: 8000,
          description: 'Advanced lead generation',
          features: [
            'Up to 300 leads per month',
            'Advanced lead filtering',
            'Contact & social media info',
            'Lead verification',
            'Daily lead updates',
            'Multiple location targeting',
            'Lead scoring',
            'CRM integration'
          ],
          usageLimits: [
            { label: 'Leads per month', value: '300' },
            { label: 'Locations', value: '5' }
          ],
          recommended: true
        },
        {
          id: 'lead-gen-premium',
          name: 'Premium',
          price: 16000,
          description: 'Unlimited lead generation',
          features: [
            'Unlimited leads',
            'Advanced AI-powered filtering',
            'Complete contact profiles',
            'Lead verification & enrichment',
            'Real-time lead updates',
            'Unlimited locations',
            'Advanced lead scoring',
            'Full CRM integration',
            'Custom API access',
            'Priority support'
          ],
          usageLimits: [
            { label: 'Leads per month', value: 'Unlimited' },
            { label: 'Locations', value: 'Unlimited' }
          ]
        }
      ],
      developer: [
        {
          id: 'lead-gen-dev-basic',
          name: 'Developer Basic',
          price: 12000,
          description: 'Lead generation for developers',
          features: [
            'Up to 200 leads per month',
            'Advanced lead filtering',
            'Contact & social media info',
            'Lead verification',
            'Daily lead updates',
            'Multiple location targeting',
            'Lead scoring'
          ],
          usageLimits: [
            { label: 'Leads per month', value: '200' },
            { label: 'Locations', value: '10' }
          ]
        },
        {
          id: 'lead-gen-dev-pro',
          name: 'Developer Pro',
          price: 24000,
          description: 'Advanced lead generation',
          features: [
            'Up to 600 leads per month',
            'Advanced AI-powered filtering',
            'Complete contact profiles',
            'Lead verification & enrichment',
            'Real-time lead updates',
            'Unlimited locations',
            'Advanced lead scoring',
            'Full CRM integration',
            'API access',
            'Priority support'
          ],
          usageLimits: [
            { label: 'Leads per month', value: '600' },
            { label: 'Locations', value: 'Unlimited' }
          ],
          recommended: true
        },
        {
          id: 'lead-gen-dev-enterprise',
          name: 'Developer Enterprise',
          price: 50000,
          description: 'Enterprise lead generation platform',
          features: [
            'Unlimited leads',
            'Advanced AI-powered filtering',
            'Complete contact profiles',
            'Lead verification & enrichment',
            'Real-time lead updates',
            'Unlimited locations',
            'Advanced lead scoring & routing',
            'Full CRM integration',
            'Custom API access',
            'Bulk export capabilities',
            'Dedicated support',
            'White-label options'
          ],
          usageLimits: [
            { label: 'Leads per month', value: 'Unlimited' },
            { label: 'Locations', value: 'Unlimited' }
          ]
        }
      ]
    }
  }
];

interface EnhancedAddonMarketplaceProps {
  userType?: 'agent' | 'developer';
}

export const EnhancedAddonMarketplace = ({ userType = 'agent' }: EnhancedAddonMarketplaceProps) => {
  const { user } = useCustomAuth();
  const navigate = useNavigate();
  const { wallet, useWalletForPayment, formatCurrency, refreshWallet } = useEnhancedWallet('consumer');
  const [selectedAddon, setSelectedAddon] = useState<AddonDefinition | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<AddonPlan | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [subscribing, setSubscribing] = useState(false);
  const [activeSubscriptions, setActiveSubscriptions] = useState<Record<string, boolean>>({});

  // Fetch active subscriptions
  const fetchSubscriptions = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('user_addon_subscriptions')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'active');
      
      if (error) throw error;
      
      const subsMap: Record<string, boolean> = {};
      data?.forEach(sub => {
        subsMap[sub.addon_id] = true;
      });
      setActiveSubscriptions(subsMap);
    } catch (error) {
      console.error('Error fetching subscriptions:', error);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, [user]);

  const hasActiveSubscription = (planId: string) => {
    return activeSubscriptions[planId] || false;
  };

  const handleSubscribeClick = (planId: string, plan: AddonPlan) => {
    setSelectedPlan(plan);
    setShowConfirmDialog(true);
  };

  const handleConfirmSubscription = async () => {
    if (!selectedPlan || !user) return;

    setSubscribing(true);
    setShowConfirmDialog(false);

    try {
      const amount = selectedPlan.price;

      // For free addons, skip wallet payment
      if (amount === 0) {
        toast.loading('Activating your free addon...', { id: 'addon-subscribe' });

        // Create subscription record for free addon
        const { error: subError } = await supabase
          .from('user_addon_subscriptions')
          .insert({
            user_id: user.id,
            addon_id: selectedPlan.id,
            user_type: userType,
            status: 'active',
            monthly_amount: 0,
            payment_reference: 'FREE_ADDON',
            started_at: new Date().toISOString(),
            expires_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(), // 1 year for free addons
            auto_renewal: false
          });

        if (subError) throw subError;

        toast.dismiss('addon-subscribe');
        toast.success('Addon activated!', {
          description: `${selectedPlan.name} is now active and ready to use. Enjoy unlimited access!`
        });

        await fetchSubscriptions();
        setShowDetailDialog(false);
        setSelectedPlan(null);
        setSubscribing(false);
        return;
      }

      // For paid addons, continue with wallet payment
      if (!wallet) {
        toast.error('Wallet not available');
        setSubscribing(false);
        return;
      }

      // Check if wallet has sufficient balance
      if (wallet.available_balance < amount) {
        toast.error('Insufficient wallet balance', {
          description: `You need ${formatCurrency(amount)} but only have ${formatCurrency(wallet.available_balance)}. Please top up your wallet.`,
          action: {
            label: 'Top Up Wallet',
            onClick: () => {
              const walletPath = userType === 'agent' 
                ? '/dashboard/agent/wallet' 
                : '/dashboard/developer/wallet';
              navigate(walletPath);
            }
          }
        });
        setSubscribing(false);
        return;
      }

      toast.loading('Processing your subscription...', { id: 'addon-subscribe' });

      // Deduct from wallet
      const paymentResult = await useWalletForPayment(
        amount,
        `Addon Subscription: ${selectedPlan.name}`,
        {
          addon_plan_id: selectedPlan.id,
          addon_type: selectedAddon?.type,
          subscription_type: 'addon'
        }
      );

      if (!paymentResult.success) {
        throw new Error(paymentResult.error || 'Payment failed');
      }

      // Create subscription record
      const { error: subError } = await supabase
        .from('user_addon_subscriptions')
        .insert({
          user_id: user.id,
          addon_id: selectedPlan.id,
          user_type: userType,
          status: 'active',
          monthly_amount: amount,
          payment_reference: paymentResult.reference,
          started_at: new Date().toISOString(),
          expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          auto_renewal: true
        });

      if (subError) throw subError;

      toast.dismiss('addon-subscribe');
      toast.success('Successfully subscribed!', {
        description: `You are now subscribed to ${selectedPlan.name}. ${formatCurrency(amount)} has been deducted from your wallet.`
      });

      // Refresh data
      await refreshWallet();
      await fetchSubscriptions();
      setShowDetailDialog(false);
      setSelectedPlan(null);
    } catch (error) {
      toast.dismiss('addon-subscribe');
      toast.error('Subscription failed', {
        description: error instanceof Error ? error.message : 'Please try again.'
      });
    } finally {
      setSubscribing(false);
    }
  };

  const handleLearnMore = (addon: AddonDefinition) => {
    setSelectedAddon(addon);
    setShowDetailDialog(true);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <h1 className="text-4xl font-bold text-foreground">Addon Marketplace</h1>
            <p className="text-muted-foreground text-lg">
              Supercharge your {userType === 'agent' ? 'agency' : 'development business'} with AI-powered tools
            </p>
          </div>
          {wallet && (
            <Card className="w-64">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Wallet className="h-4 w-4" />
                  Wallet Balance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-foreground">
                  {formatCurrency(wallet.available_balance)}
                </p>
                <Button 
                  variant="link" 
                  size="sm" 
                  className="p-0 h-auto"
                  onClick={() => {
                    const walletPath = userType === 'agent' 
                      ? '/dashboard/agent/wallet' 
                      : '/dashboard/developer/wallet';
                    navigate(walletPath);
                  }}
                >
                  Top up wallet →
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {wallet && wallet.available_balance < 2000 && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Your wallet balance is low. Top up to subscribe to premium addons.
            </AlertDescription>
          </Alert>
        )}
      </div>

      {/* Addons Grid */}
      <div className="grid gap-8">
        {ADDON_DEFINITIONS.map((addon) => {
          const Icon = addon.icon;
          const plans = addon.plans[userType];

          return (
            <div key={addon.id} className="space-y-4">
              {/* Addon Header */}
              <Card className="bg-gradient-to-br from-primary/5 via-background to-primary/3">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="p-3 rounded-lg bg-primary/10">
                        <Icon className="h-8 w-8 text-primary" />
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <CardTitle className="text-2xl">{addon.name}</CardTitle>
                          <Badge variant="secondary">{addon.category}</Badge>
                        </div>
                        <CardDescription className="text-base">
                          {addon.description}
                        </CardDescription>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleLearnMore(addon)}
                      className="gap-2"
                    >
                      <Info className="h-4 w-4" />
                      Learn More
                    </Button>
                  </div>
                </CardHeader>
              </Card>

              {/* Plans */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {plans.map((plan) => (
                  <AddonPlanCard
                    key={plan.id}
                    plan={plan}
                    isSubscribed={hasActiveSubscription(plan.id)}
                    onSubscribe={(planId) => handleSubscribeClick(planId, plan)}
                    loading={subscribing}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Addon Detail Dialog */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedAddon && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3 mb-2">
                  {(() => {
                    const Icon = selectedAddon.icon;
                    return (
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Icon className="h-6 w-6 text-primary" />
                      </div>
                    );
                  })()}
                  <DialogTitle className="text-2xl">{selectedAddon.name}</DialogTitle>
                </div>
                <DialogDescription className="text-base">
                  {selectedAddon.longDescription}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6 mt-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Available Plans</h3>
                  <Tabs defaultValue="overview" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="overview">Overview</TabsTrigger>
                      <TabsTrigger value="compare">Compare Plans</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="overview" className="space-y-4 mt-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {selectedAddon.plans[userType].map((plan) => (
                          <AddonPlanCard
                            key={plan.id}
                            plan={plan}
                            isSubscribed={hasActiveSubscription(plan.id)}
                            onSubscribe={(planId) => handleSubscribeClick(planId, plan)}
                            loading={subscribing}
                          />
                        ))}
                      </div>
                    </TabsContent>

                    <TabsContent value="compare" className="mt-4">
                      <Card>
                        <CardContent className="p-6">
                          <div className="overflow-x-auto">
                            <table className="w-full">
                              <thead>
                                <tr className="border-b">
                                  <th className="text-left py-3 px-4 font-semibold">Feature</th>
                                  {selectedAddon.plans[userType].map((plan) => (
                                    <th key={plan.id} className="text-center py-3 px-4 font-semibold">
                                      {plan.name}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {/* Extract all unique features */}
                                {Array.from(
                                  new Set(
                                    selectedAddon.plans[userType].flatMap((plan) => plan.features)
                                  )
                                ).map((feature, idx) => (
                                  <tr key={idx} className="border-b">
                                    <td className="py-3 px-4 text-sm">{feature}</td>
                                    {selectedAddon.plans[userType].map((plan) => (
                                      <td key={plan.id} className="text-center py-3 px-4">
                                        {plan.features.includes(feature) ? (
                                          <Check className="h-5 w-5 text-success mx-auto" />
                                        ) : (
                                          <span className="text-muted-foreground">—</span>
                                        )}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>
                  </Tabs>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {selectedPlan?.price === 0 ? 'Activate Free Addon' : 'Confirm Subscription'}
            </DialogTitle>
            <DialogDescription>
              {selectedPlan?.price === 0 
                ? 'This addon is completely free - activate it now to start using it!'
                : 'Review your subscription details before confirming'
              }
            </DialogDescription>
          </DialogHeader>

          {selectedPlan && (
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">{selectedPlan.name}</CardTitle>
                  <CardDescription>{selectedPlan.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {selectedPlan.price === 0 ? (
                    <>
                      <div className="flex justify-between items-center py-2">
                        <span className="text-muted-foreground">Cost</span>
                        <Badge variant="secondary" className="bg-green-500 text-white font-bold">
                          FREE FOREVER
                        </Badge>
                      </div>
                      <Alert className="bg-green-50 border-green-200">
                        <Check className="h-4 w-4 text-green-600" />
                        <AlertDescription className="text-green-900">
                          This addon is completely free with unlimited usage. No payment required!
                        </AlertDescription>
                      </Alert>
                    </>
                  ) : wallet && (
                    <>
                      <div className="flex justify-between items-center py-2 border-b">
                        <span className="text-muted-foreground">Subscription Cost</span>
                        <span className="font-bold text-lg">{formatCurrency(selectedPlan.price)}</span>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b">
                        <span className="text-muted-foreground">Current Balance</span>
                        <span className="font-medium">{formatCurrency(wallet.available_balance)}</span>
                      </div>
                      <div className="flex justify-between items-center py-2">
                        <span className="text-muted-foreground">Balance After</span>
                        <span className={`font-bold ${wallet.available_balance - selectedPlan.price < 0 ? 'text-destructive' : 'text-success'}`}>
                          {formatCurrency(wallet.available_balance - selectedPlan.price)}
                        </span>
                      </div>

                      {wallet.available_balance < selectedPlan.price && (
                        <Alert variant="destructive">
                          <AlertTriangle className="h-4 w-4" />
                          <AlertDescription>
                            Insufficient balance. You need {formatCurrency(selectedPlan.price - wallet.available_balance)} more to complete this subscription.
                          </AlertDescription>
                        </Alert>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setShowConfirmDialog(false)}
                  disabled={subscribing}
                >
                  Cancel
                </Button>
                {selectedPlan.price === 0 ? (
                  <Button
                    className="flex-1 bg-green-600 hover:bg-green-700"
                    onClick={handleConfirmSubscription}
                    disabled={subscribing}
                  >
                    {subscribing ? 'Activating...' : 'Activate Free Addon'}
                  </Button>
                ) : wallet && wallet.available_balance >= selectedPlan.price ? (
                  <Button
                    className="flex-1"
                    onClick={handleConfirmSubscription}
                    disabled={subscribing}
                  >
                    {subscribing ? 'Processing...' : 'Confirm Subscription'}
                  </Button>
                ) : (
                  <Button
                    className="flex-1"
                    onClick={() => {
                      const walletPath = userType === 'agent' 
                        ? '/dashboard/agent/wallet' 
                        : '/dashboard/developer/wallet';
                      navigate(walletPath);
                    }}
                  >
                    <Wallet className="h-4 w-4 mr-2" />
                    Top Up Wallet
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
