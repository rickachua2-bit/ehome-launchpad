import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Trophy, 
  TrendingUp, 
  TrendingDown, 
  Target, 
  Star, 
  Shield, 
  Clock, 
  CheckCircle,
  AlertTriangle,
  ArrowUp,
  ArrowDown,
  Award,
  Info
} from 'lucide-react';
import { useLogisticsLeaderboard } from '@/hooks/useLogisticsLeaderboard';

interface ProviderRankingDashboardProps {
  providerId: string;
}

export function ProviderRankingDashboard({ providerId }: ProviderRankingDashboardProps) {
  const { 
    fetchMyRanking, 
    notifications, 
    fetchRankingNotifications, 
    markNotificationAsRead,
    getTrustBadge,
    getRankingBadge
  } = useLogisticsLeaderboard();
  
  const [myRanking, setMyRanking] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const ranking = await fetchMyRanking(providerId);
      setMyRanking(ranking);
      await fetchRankingNotifications();
      setLoading(false);
    };

    loadData();
  }, [providerId]);

  if (loading) {
    return (
      <div className="grid gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-24 bg-muted rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!myRanking) {
    return (
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          Unable to load your ranking data. Please ensure your provider profile is complete and approved.
        </AlertDescription>
      </Alert>
    );
  }

  const trustBadge = getTrustBadge(myRanking.trust_score);
  const rankBadge = getRankingBadge(myRanking.ranking_position);
  const nextTierScore = getNextTierTarget(myRanking.weighted_score);

  // Calculate improvement suggestions
  const improvements = getImprovementSuggestions(myRanking);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-foreground">My Ranking Dashboard</h2>
        <p className="text-muted-foreground">Track your performance and improve your ranking</p>
      </div>

      {/* Ranking Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-primary/20">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold ${rankBadge.class}`}>
                {rankBadge.emoji}
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Global Rank</div>
                <div className="text-2xl font-bold">#{myRanking.ranking_position}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-secondary/20 rounded-full flex items-center justify-center">
                <Trophy className="w-6 h-6 text-secondary" />
              </div>
              <div>
                <div className="text-sm text-muted-foreground">{myRanking.main_region} Rank</div>
                <div className="text-2xl font-bold">#{myRanking.regional_ranking}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <Shield className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Trust Score</div>
                <div className="flex items-center gap-2">
                  <div className="text-2xl font-bold">{myRanking.trust_score}</div>
                  <Badge variant={trustBadge.variant}>{trustBadge.label}</Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                <Star className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Overall Score</div>
                <div className="text-2xl font-bold">{myRanking.weighted_score}/100</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Score Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Ranking Score Breakdown</CardTitle>
          <CardDescription>
            Your ranking is calculated using: Trust Score (50%) + Ratings (30%) + Performance (20%)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Trust Score (50%)</span>
                <span className="text-sm text-muted-foreground">{myRanking.trust_score}/100</span>
              </div>
              <Progress value={myRanking.trust_score} className="h-2" />
              <div className="text-xs text-muted-foreground">Fraud-free, verified, dispute history</div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Average Rating (30%)</span>
                <span className="text-sm text-muted-foreground">{myRanking.avg_rating}/5.0</span>
              </div>
              <Progress value={(myRanking.avg_rating / 5) * 100} className="h-2" />
              <div className="text-xs text-muted-foreground">Customer reviews and feedback</div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Performance (20%)</span>
                <span className="text-sm text-muted-foreground">{myRanking.performance_score}/100</span>
              </div>
              <Progress value={myRanking.performance_score} className="h-2" />
              <div className="text-xs text-muted-foreground">On-time deliveries, completion rate</div>
            </div>
          </div>

          {nextTierScore && (
            <Alert>
              <Target className="h-4 w-4" />
              <AlertDescription>
                <strong>Next Goal:</strong> Increase your score by {nextTierScore.needed} points to reach {nextTierScore.tier} tier and move up in rankings.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Improvement Tips */}
      <Card>
        <CardHeader>
          <CardTitle>How to Improve Your Ranking</CardTitle>
          <CardDescription>Actionable tips to boost your performance</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {improvements.map((improvement, index) => (
              <div key={index} className="flex items-start gap-3 p-4 border rounded-lg">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${improvement.urgency === 'high' ? 'bg-red-100' : improvement.urgency === 'medium' ? 'bg-yellow-100' : 'bg-green-100'}`}>
                  <improvement.icon className={`w-4 h-4 ${improvement.urgency === 'high' ? 'text-red-600' : improvement.urgency === 'medium' ? 'text-yellow-600' : 'text-green-600'}`} />
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-foreground">{improvement.title}</h4>
                  <p className="text-sm text-muted-foreground mt-1">{improvement.description}</p>
                  {improvement.action && (
                    <Button variant="outline" size="sm" className="mt-2">
                      {improvement.action}
                    </Button>
                  )}
                </div>
                <Badge variant={improvement.urgency === 'high' ? 'destructive' : improvement.urgency === 'medium' ? 'secondary' : 'default'}>
                  {improvement.urgency}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Notifications */}
      {notifications.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Ranking Notifications</CardTitle>
            <CardDescription>Recent changes to your ranking position</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {notifications.slice(0, 5).map((notification) => (
                <div 
                  key={notification.id} 
                  className={`flex items-start gap-3 p-3 rounded-lg border ${notification.is_read ? 'bg-muted/20' : 'bg-primary/5'}`}
                >
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                    {notification.notification_type === 'rank_up' ? (
                      <ArrowUp className="w-4 h-4 text-green-600" />
                    ) : notification.notification_type === 'rank_down' ? (
                      <ArrowDown className="w-4 h-4 text-red-600" />
                    ) : (
                      <Award className="w-4 h-4 text-primary" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-foreground">{notification.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(notification.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  {!notification.is_read && (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => markNotificationAsRead(notification.id)}
                    >
                      Mark Read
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

function getNextTierTarget(currentScore: number) {
  if (currentScore < 70) return { tier: 'Bronze', needed: 70 - currentScore };
  if (currentScore < 80) return { tier: 'Silver', needed: 80 - currentScore };
  if (currentScore < 85) return { tier: 'Gold', needed: 85 - currentScore };
  if (currentScore < 90) return { tier: 'Platinum', needed: 90 - currentScore };
  if (currentScore < 95) return { tier: 'Trusted', needed: 95 - currentScore };
  return null;
}

function getImprovementSuggestions(ranking: any) {
  const suggestions = [];

  if (ranking.trust_score < 80) {
    suggestions.push({
      icon: Shield,
      title: 'Improve Trust Score',
      description: 'Complete identity verification, resolve any disputes, and maintain fraud-free operations.',
      action: 'View Verification',
      urgency: 'high' as const
    });
  }

  if (ranking.avg_rating < 4.0) {
    suggestions.push({
      icon: Star,
      title: 'Boost Customer Ratings',
      description: 'Focus on customer service excellence, timely communication, and professional handling.',
      action: 'View Reviews',
      urgency: 'high' as const
    });
  }

  if (ranking.performance_score < 80) {
    suggestions.push({
      icon: Clock,
      title: 'Improve Delivery Performance',
      description: 'Focus on on-time deliveries and completion rates. Set realistic delivery times.',
      action: 'View Performance',
      urgency: 'medium' as const
    });
  }

  suggestions.push({
    icon: CheckCircle,
    title: 'Complete More Deliveries',
    description: 'Increase your delivery volume to improve your overall ranking position.',
    action: 'View Available Jobs',
    urgency: 'low' as const
  });

  return suggestions;
}