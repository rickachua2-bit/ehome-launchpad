import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Settings, 
  Gift, 
  TrendingUp, 
  Users, 
  DollarSign, 
  Calendar,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface RewardSettings {
  id: string;
  reward_type: string;
  reward_amount: number;
  is_active: boolean;
  min_review_rating: number;
  max_rewards_per_user_per_month: number;
}

interface RewardAnalytics {
  date: string;
  total_rewards_given: number;
  total_amount_spent: number;
  total_reviews_incentivized: number;
  average_reward_amount: number;
  top_reward_transaction_type?: string;
}

export const ReviewRewardSettings = () => {
  const [settings, setSettings] = useState<RewardSettings | null>(null);
  const [analytics, setAnalytics] = useState<RewardAnalytics[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form state
  const [rewardAmount, setRewardAmount] = useState(500);
  const [isActive, setIsActive] = useState(true);
  const [minRating, setMinRating] = useState(1);
  const [maxRewardsPerMonth, setMaxRewardsPerMonth] = useState(10);

  // Fetch current settings
  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('review_reward_settings')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      
      if (data) {
        setSettings(data);
        setRewardAmount(data.reward_amount);
        setIsActive(data.is_active);
        setMinRating(data.min_review_rating);
        setMaxRewardsPerMonth(data.max_rewards_per_user_per_month);
      }
    } catch (err) {
      console.error('Error fetching settings:', err);
    }
  };

  // Fetch analytics
  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('review_reward_analytics')
        .select('*')
        .order('date', { ascending: false })
        .limit(30);

      if (error) throw error;
      setAnalytics(data || []);
    } catch (err) {
      console.error('Error fetching analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  // Save settings
  const saveSettings = async () => {
    setSaving(true);
    try {
      const { data, error } = await supabase
        .from('review_reward_settings')
        .insert({
          reward_amount: rewardAmount,
          is_active: isActive,
          min_review_rating: minRating,
          max_rewards_per_user_per_month: maxRewardsPerMonth
        })
        .select()
        .single();

      if (error) throw error;

      // Deactivate old settings
      if (settings) {
        await supabase
          .from('review_reward_settings')
          .update({ is_active: false })
          .eq('id', settings.id);
      }

      setSettings(data);
      toast({
        title: "Settings Updated",
        description: "Review reward settings have been updated successfully.",
      });
    } catch (err) {
      console.error('Error saving settings:', err);
      toast({
        title: "Error",
        description: "Failed to update settings. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  // Calculate total statistics
  const totalStats = analytics.reduce(
    (acc, day) => ({
      totalRewards: acc.totalRewards + day.total_rewards_given,
      totalSpent: acc.totalSpent + day.total_amount_spent,
      totalReviews: acc.totalReviews + day.total_reviews_incentivized,
    }),
    { totalRewards: 0, totalSpent: 0, totalReviews: 0 }
  );

  useEffect(() => {
    fetchSettings();
    fetchAnalytics();
  }, []);

  if (loading && !analytics.length) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded w-64 mb-4"></div>
          <div className="grid grid-cols-3 gap-4 mb-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-24 bg-muted rounded"></div>
            ))}
          </div>
          <div className="h-48 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Review Rewards</h1>
          <p className="text-muted-foreground">
            Manage incentives for verified user reviews
          </p>
        </div>
        <Badge variant={isActive ? "default" : "secondary"} className="flex items-center gap-1">
          {isActive ? <CheckCircle className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
          {isActive ? 'Active' : 'Inactive'}
        </Badge>
      </div>

      {/* Analytics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Gift className="h-5 w-5 text-emerald-500" />
              <div>
                <p className="text-sm text-muted-foreground">Total Rewards</p>
                <p className="text-2xl font-bold">{totalStats.totalRewards.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-sm text-muted-foreground">Amount Spent</p>
                <p className="text-2xl font-bold">₦{totalStats.totalSpent.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-sm text-muted-foreground">Reviews Incentivized</p>
                <p className="text-2xl font-bold">{totalStats.totalReviews.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-purple-500" />
              <div>
                <p className="text-sm text-muted-foreground">Avg per Review</p>
                <p className="text-2xl font-bold">
                  ₦{totalStats.totalReviews > 0 ? Math.round(totalStats.totalSpent / totalStats.totalReviews) : 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Settings Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Reward Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Changes to reward settings will apply to new reviews only. Existing rewards are not affected.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="active-switch" className="text-base font-medium">
                    Enable Rewards System
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Turn rewards on or off globally
                  </p>
                </div>
                <Switch
                  id="active-switch"
                  checked={isActive}
                  onCheckedChange={setIsActive}
                />
              </div>

              <Separator />

              <div className="space-y-2">
                <Label htmlFor="reward-amount">Reward Amount (₦)</Label>
                <Input
                  id="reward-amount"
                  type="number"
                  min="0"
                  step="50"
                  value={rewardAmount}
                  onChange={(e) => setRewardAmount(Number(e.target.value))}
                  placeholder="500"
                />
                <p className="text-xs text-muted-foreground">
                  Amount in Naira to credit to user's wallet
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="min-rating">Minimum Rating Required</Label>
                <Input
                  id="min-rating"
                  type="number"
                  min="1"
                  max="5"
                  value={minRating}
                  onChange={(e) => setMinRating(Number(e.target.value))}
                />
                <p className="text-xs text-muted-foreground">
                  Minimum star rating needed to earn reward
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="max-rewards">Max Rewards per User/Month</Label>
                <Input
                  id="max-rewards"
                  type="number"
                  min="1"
                  max="50"
                  value={maxRewardsPerMonth}
                  onChange={(e) => setMaxRewardsPerMonth(Number(e.target.value))}
                />
                <p className="text-xs text-muted-foreground">
                  Prevents reward abuse by limiting monthly rewards
                </p>
              </div>

              <div className="bg-muted/30 rounded-lg p-4">
                <h4 className="font-medium mb-2">Preview Impact</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span>Reward per review:</span>
                    <span className="font-medium">₦{rewardAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Max per user/month:</span>
                    <span className="font-medium">₦{(rewardAmount * maxRewardsPerMonth).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Cost per 100 reviews:</span>
                    <span className="font-medium text-orange-600">₦{(rewardAmount * 100).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <Button 
              onClick={saveSettings} 
              disabled={saving}
              className="min-w-32"
            >
              {saving ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Saving...
                </div>
              ) : (
                'Save Settings'
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Daily Activity (Last 30 Days)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analytics.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No activity data available yet
              </div>
            ) : (
              <div className="space-y-2">
                {analytics.slice(0, 10).map((day) => (
                  <div key={day.date} className="flex items-center justify-between py-2 border-b">
                    <div>
                      <p className="font-medium">{new Date(day.date).toLocaleDateString()}</p>
                      <p className="text-sm text-muted-foreground">
                        {day.total_reviews_incentivized} reviews • 
                        {day.top_reward_transaction_type && ` ${day.top_reward_transaction_type} trending`}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">₦{day.total_amount_spent.toLocaleString()}</p>
                      <p className="text-sm text-muted-foreground">
                        {day.total_rewards_given} rewards
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};