import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  TrendingUp, 
  Eye, 
  Heart, 
  MessageSquare, 
  Users, 
  BarChart3,
  Activity,
  RefreshCw,
  ArrowUp,
  ArrowDown,
  Mail
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface RecommendationMetrics {
  totalRecommendations: number;
  activeUsers: number;
  clickThroughRate: number;
  conversionRate: number;
  emailOpenRate: number;
  emailClickRate: number;
  weeklyEmailsSent: number;
  topPerformingProperties: any[];
  userEngagement: any[];
  recommendationTypes: any[];
  emailEngagement: any[];
}

export function RecommendationAnalyticsWidget() {
  const [metrics, setMetrics] = useState<RecommendationMetrics>({
    totalRecommendations: 0,
    activeUsers: 0,
    clickThroughRate: 0,
    conversionRate: 0,
    emailOpenRate: 0,
    emailClickRate: 0,
    weeklyEmailsSent: 0,
    topPerformingProperties: [],
    userEngagement: [],
    recommendationTypes: [],
    emailEngagement: []
  });
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('7d');
  const { toast } = useToast();

  useEffect(() => {
    loadMetrics();
  }, [period]);

  const loadMetrics = async () => {
    try {
      setLoading(true);
      
      // Simulate loading analytics data
      // In production, this would call the AI recommendation analytics edge function
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock data for demonstration
      setMetrics({
        totalRecommendations: 12547,
        activeUsers: 8234,
        clickThroughRate: 24.5,
        conversionRate: 8.7,
        emailOpenRate: 31.2,
        emailClickRate: 12.8,
        weeklyEmailsSent: 2845,
        topPerformingProperties: [
          {
            id: '1',
            title: '3-Bedroom Apartment in Lekki',
            location: 'Lekki Phase 1, Lagos',
            price: 2500000,
            interactions: 156
          },
          {
            id: '2', 
            title: 'Modern Duplex in Victoria Island',
            location: 'Victoria Island, Lagos',
            price: 4800000,
            interactions: 134
          },
          {
            id: '3',
            title: '2-Bedroom Flat in Ikeja',
            location: 'Ikeja GRA, Lagos',
            price: 1800000,
            interactions: 98
          }
        ],
        userEngagement: [],
        recommendationTypes: [
          { type: 'personalized', count: 4520, percentage: 36 },
          { type: 'budget', count: 3761, percentage: 30 },
          { type: 'trending', count: 2512, percentage: 20 },
          { type: 'location', count: 1754, percentage: 14 }
        ],
        emailEngagement: [
          { date: '2025-01-20', sent: 520, opened: 165, clicked: 67 },
          { date: '2025-01-13', sent: 485, opened: 148, clicked: 61 },
          { date: '2025-01-06', sent: 412, opened: 132, clicked: 54 },
          { date: '2024-12-30', sent: 398, opened: 119, clicked: 48 }
        ]
      });

    } catch (error) {
      console.error('Error loading recommendation metrics:', error);
      toast({
        title: "Error",
        description: "Failed to load recommendation analytics",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const periodOptions = [
    { value: '24h', label: '24 Hours' },
    { value: '7d', label: '7 Days' },
    { value: '30d', label: '30 Days' },
    { value: '90d', label: '90 Days' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">AI Recommendation Analytics</h2>
          <p className="text-muted-foreground">
            Monitor the performance of your AI recommendation engine
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Tabs value={period} onValueChange={setPeriod} className="w-auto">
            <TabsList>
              {periodOptions.map((option) => (
                <TabsTrigger key={option.value} value={option.value} className="text-xs">
                  {option.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={loadMetrics}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Recommendations</p>
                <p className="text-2xl font-bold">{metrics.totalRecommendations.toLocaleString()}</p>
                <div className="flex items-center mt-1">
                  <ArrowUp className="h-3 w-3 text-green-600 mr-1" />
                  <span className="text-xs text-green-600">+12% vs last period</span>
                </div>
              </div>
              <Activity className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Users</p>
                <p className="text-2xl font-bold">{metrics.activeUsers.toLocaleString()}</p>
                <div className="flex items-center mt-1">
                  <ArrowUp className="h-3 w-3 text-green-600 mr-1" />
                  <span className="text-xs text-green-600">+8% vs last period</span>
                </div>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Click-through Rate</p>
                <p className="text-2xl font-bold">{metrics.clickThroughRate.toFixed(1)}%</p>
                <div className="flex items-center mt-1">
                  <ArrowDown className="h-3 w-3 text-red-600 mr-1" />
                  <span className="text-xs text-red-600">-2% vs last period</span>
                </div>
              </div>
              <Eye className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Conversion Rate</p>
                <p className="text-2xl font-bold">{metrics.conversionRate.toFixed(1)}%</p>
                <div className="flex items-center mt-1">
                  <ArrowUp className="h-3 w-3 text-green-600 mr-1" />
                  <span className="text-xs text-green-600">+5% vs last period</span>
                </div>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Email Open Rate</p>
                <p className="text-2xl font-bold">{metrics.emailOpenRate.toFixed(1)}%</p>
                <div className="flex items-center mt-1">
                  <ArrowUp className="h-3 w-3 text-green-600 mr-1" />
                  <span className="text-xs text-green-600">+3% vs last period</span>
                </div>
              </div>
              <Mail className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Weekly Emails</p>
                <p className="text-2xl font-bold">{metrics.weeklyEmailsSent.toLocaleString()}</p>
                <div className="flex items-center mt-1">
                  <ArrowUp className="h-3 w-3 text-green-600 mr-1" />
                  <span className="text-xs text-green-600">+15% vs last week</span>
                </div>
              </div>
              <MessageSquare className="h-8 w-8 text-indigo-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Performing Properties */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Top Performing Properties
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {loading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-16 bg-muted rounded-lg"></div>
                  </div>
                ))}
              </div>
            ) : metrics.topPerformingProperties.length > 0 ? (
              metrics.topPerformingProperties.map((property, index) => (
                <div key={property.id} className="flex items-center gap-3 p-3 border rounded-lg">
                  <div className="flex-shrink-0 w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
                    <span className="font-bold text-sm">#{index + 1}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium truncate">{property.title}</h4>
                    <p className="text-sm text-muted-foreground">{property.location}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-sm font-medium">{formatCurrency(property.price)}</span>
                      <Badge variant="secondary" className="text-xs">
                        {property.interactions} interactions
                      </Badge>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <BarChart3 className="h-8 w-8 mx-auto mb-2" />
                <p>No interaction data available</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recommendation Types */}
        <Card>
          <CardHeader>
            <CardTitle>Recommendation Types Distribution</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {loading ? (
              <div className="space-y-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-8 bg-muted rounded-lg"></div>
                  </div>
                ))}
              </div>
            ) : metrics.recommendationTypes.length > 0 ? (
              metrics.recommendationTypes.map((type, index) => (
                <div key={type.type} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium capitalize">
                      {type.type.replace('_', ' ')}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">
                        {type.count} ({type.percentage.toFixed(1)}%)
                      </span>
                    </div>
                  </div>
                  <Progress value={type.percentage} className="h-2" />
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <TrendingUp className="h-8 w-8 mx-auto mb-2" />
                <p>No recommendation data available</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Email Engagement */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Email Campaign Performance
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {loading ? (
              <div className="space-y-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-12 bg-muted rounded-lg"></div>
                  </div>
                ))}
              </div>
            ) : metrics.emailEngagement.length > 0 ? (
              metrics.emailEngagement.map((engagement, index) => (
                <div key={engagement.date} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{new Date(engagement.date).toLocaleDateString()}</span>
                    <Badge variant="outline">
                      {engagement.sent} sent
                    </Badge>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Opens</span>
                      <span className="font-medium">
                        {engagement.opened} ({((engagement.opened / engagement.sent) * 100).toFixed(1)}%)
                      </span>
                    </div>
                    <Progress 
                      value={(engagement.opened / engagement.sent) * 100} 
                      className="h-2" 
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Clicks</span>
                      <span className="font-medium">
                        {engagement.clicked} ({((engagement.clicked / engagement.sent) * 100).toFixed(1)}%)
                      </span>
                    </div>
                    <Progress 
                      value={(engagement.clicked / engagement.sent) * 100} 
                      className="h-2" 
                    />
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Mail className="h-8 w-8 mx-auto mb-2" />
                <p>No email campaign data available</p>
              </div>
            )}
            
            <div className="pt-4 border-t">
              <Button 
                onClick={() => {
                  // Trigger manual email send
                  console.log('Manual email send triggered');
                }}
                className="w-full"
                disabled={loading}
              >
                Send Weekly Digest Now
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}