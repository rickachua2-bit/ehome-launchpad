import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Trophy, 
  Star, 
  TrendingUp,
  TrendingDown,
  Award,
  Target,
  Users,
  ShieldCheck,
  Crown,
  ArrowUp,
  ArrowDown,
  Minus,
  Bell,
  CheckCircle
} from 'lucide-react';
import { useCrossProviderLeaderboard, CrossProviderLeaderboardEntry } from '@/hooks/useCrossProviderLeaderboard';
import { useAuth } from '@/hooks/useAuth';

interface Props {
  providerType: 'agent' | 'vendor' | 'logistics' | 'service' | 'developer';
  providerId?: string;
}

export function CrossProviderRankingDashboard({ providerType, providerId }: Props) {
  const { profile } = useAuth();
  const {
    notifications,
    loading,
    fetchMyRanking,
    fetchNotifications,
    markNotificationAsRead,
    getTrustBadge,
    getRankingBadge,
    getProviderTypeLabel
  } = useCrossProviderLeaderboard();

  const [myRanking, setMyRanking] = useState<CrossProviderLeaderboardEntry | null>(null);
  const [loadingRanking, setLoadingRanking] = useState(true);

  const loadMyRanking = async () => {
    if (!providerId && providerType === 'agent') {
      // For agents, use auth.uid as provider_id
      const ranking = await fetchMyRanking(profile?.user_id || '', providerType);
      setMyRanking(ranking as CrossProviderLeaderboardEntry);
    } else if (providerId) {
      const ranking = await fetchMyRanking(providerId, providerType);
      setMyRanking(ranking as CrossProviderLeaderboardEntry);
    }
    setLoadingRanking(false);
  };

  useEffect(() => {
    loadMyRanking();
    fetchNotifications();
  }, [providerId, providerType, profile?.user_id]);

  const myNotifications = notifications.filter(n => 
    n.provider_type === providerType && 
    (providerId ? n.provider_id === providerId : n.provider_id === profile?.user_id)
  );

  const getImprovementTips = () => {
    if (!myRanking) return [];
    
    const tips = [];
    
    if (myRanking.trust_score < 80) {
      tips.push({
        icon: ShieldCheck,
        title: "Improve Trust Score",
        description: "Complete verification, resolve disputes quickly, and maintain fraud-free transactions",
        color: "text-red-500"
      });
    }
    
    if (myRanking.avg_rating < 4.0) {
      tips.push({
        icon: Star,
        title: "Boost Customer Ratings", 
        description: "Focus on excellent service delivery and customer satisfaction",
        color: "text-yellow-500"
      });
    }
    
    if (myRanking.completed_transactions < 50) {
      tips.push({
        icon: Users,
        title: "Increase Transaction Volume",
        description: "Complete more transactions to improve your performance metrics",
        color: "text-blue-500"
      });
    }
    
    if (myRanking.subscription_tier === 'basic') {
      tips.push({
        icon: Crown,
        title: "Upgrade Subscription",
        description: "Premium subscriptions get ranking boost and additional features",
        color: "text-purple-500"
      });
    }

    return tips;
  };

  if (loadingRanking) {
    return (
      <div className="space-y-6">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-20 bg-muted rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!myRanking) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <Trophy className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Ranking Data Available</h3>
          <p className="text-muted-foreground">
            Complete your profile verification and start serving customers to appear in the leaderboard.
          </p>
        </CardContent>
      </Card>
    );
  }

  const rankBadge = getRankingBadge(myRanking.global_ranking || 0);
  const trustBadge = getTrustBadge(myRanking.trust_score);
  const improvementTips = getImprovementTips();

  return (
    <div className="space-y-6">
      {/* Current Ranking Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="card-elevated">
          <CardContent className="p-6 text-center">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4 ${rankBadge.class}`}>
              {rankBadge.emoji}
            </div>
            <h3 className="font-bold text-xl mb-2">Global Ranking</h3>
            <p className="text-3xl font-bold text-primary">#{myRanking.global_ranking}</p>
            <p className="text-sm text-muted-foreground mt-2">
              Out of all providers on eHomes
            </p>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardContent className="p-6 text-center">
            <Award className="w-16 h-16 text-primary mx-auto mb-4" />
            <h3 className="font-bold text-xl mb-2">Category Ranking</h3>
            <p className="text-3xl font-bold text-primary">#{myRanking.category_ranking}</p>
            <p className="text-sm text-muted-foreground mt-2">
              Among {getProviderTypeLabel(myRanking.provider_type)}s
            </p>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardContent className="p-6 text-center">
            <Target className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h3 className="font-bold text-xl mb-2">Weighted Score</h3>
            <p className="text-3xl font-bold text-green-500">{myRanking.weighted_score}</p>
            <p className="text-sm text-muted-foreground mt-2">
              Out of 100 points
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Performance Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Breakdown</CardTitle>
          <CardDescription>
            See how your scores contribute to your overall ranking
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Trust Score</span>
                <Badge variant={trustBadge.variant}>
                  {myRanking.trust_score}/100
                </Badge>
              </div>
              <Progress value={myRanking.trust_score} className="h-2" />
              <p className="text-xs text-muted-foreground">40% of total score</p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Average Rating</span>
                <div className="flex items-center gap-1">
                  <Star className="w-3 h-3 text-yellow-500 fill-current" />
                  <span className="text-sm">{myRanking.avg_rating.toFixed(1)}</span>
                </div>
              </div>
              <Progress value={(myRanking.avg_rating / 5) * 100} className="h-2" />
              <p className="text-xs text-muted-foreground">30% of total score</p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Performance</span>
                <span className="text-sm">{myRanking.performance_score}/100</span>
              </div>
              <Progress value={myRanking.performance_score} className="h-2" />
              <p className="text-xs text-muted-foreground">20% of total score</p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Subscription</span>
                <Badge variant="outline">
                  {myRanking.subscription_tier}
                </Badge>
              </div>
              <Progress value={myRanking.subscription_tier === 'premium' ? 100 : myRanking.subscription_tier === 'standard' ? 70 : 40} className="h-2" />
              <p className="text-xs text-muted-foreground">10% of total score</p>
            </div>
          </div>

          <div className="pt-4 border-t">
            <div className="flex items-center justify-between">
              <span className="font-medium">Total Transactions:</span>
              <span className="font-bold">{myRanking.completed_transactions}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Improvement Tips */}
      {improvementTips.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Tips to Improve Your Ranking
            </CardTitle>
            <CardDescription>
              Focus on these areas to climb higher in the leaderboard
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {improvementTips.map((tip, index) => (
                <div key={index} className="flex items-start gap-3 p-4 rounded-lg border bg-card/50">
                  <tip.icon className={`w-5 h-5 mt-0.5 ${tip.color}`} />
                  <div>
                    <h4 className="font-medium">{tip.title}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{tip.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Notifications */}
      {myNotifications.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-primary" />
              Ranking Notifications
            </CardTitle>
            <CardDescription>
              Updates about your ranking performance
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {myNotifications.slice(0, 5).map((notification) => (
                <div key={notification.id} className={`flex items-start gap-3 p-3 rounded-lg border ${
                  notification.is_read ? 'bg-muted/30' : 'bg-primary/5 border-primary/20'
                }`}>
                  <div className="p-1.5 rounded-full bg-primary/10">
                    {notification.notification_type === 'rank_up' && <ArrowUp className="w-4 h-4 text-green-500" />}
                    {notification.notification_type === 'rank_down' && <ArrowDown className="w-4 h-4 text-red-500" />}
                    {notification.notification_type === 'top_10' && <Crown className="w-4 h-4 text-yellow-500" />}
                    {notification.notification_type === 'featured' && <Award className="w-4 h-4 text-purple-500" />}
                    {!['rank_up', 'rank_down', 'top_10', 'featured'].includes(notification.notification_type) && 
                     <Minus className="w-4 h-4 text-muted-foreground" />}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm">{notification.title}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {new Date(notification.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  
                  {!notification.is_read && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => markNotificationAsRead(notification.id)}
                    >
                      <CheckCircle className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}