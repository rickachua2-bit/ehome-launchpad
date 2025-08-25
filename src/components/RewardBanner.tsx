import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Gift, Sparkles, Info } from 'lucide-react';
import { useReviewRewards } from '@/hooks/useReviewRewards';

interface RewardBannerProps {
  className?: string;
}

export const RewardBanner = ({ className }: RewardBannerProps) => {
  const { currentSettings, canEarnMoreRewards, getMonthlyRewardCount } = useReviewRewards();

  if (!currentSettings?.is_active) return null;

  return (
    <Card className={`bg-gradient-to-r from-emerald-50 via-green-50 to-teal-50 border-emerald-200 ${className}`}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 bg-emerald-100 rounded-full">
              <Gift className="h-5 w-5 text-emerald-600" />
            </div>
            
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <h3 className="font-semibold text-emerald-800">Earn Rewards for Reviews!</h3>
                <Sparkles className="h-4 w-4 text-yellow-500" />
              </div>
              <p className="text-sm text-emerald-700">
                Get ₦{currentSettings.reward_amount} wallet credit for each verified review
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {canEarnMoreRewards() ? (
              <Badge className="bg-emerald-500 hover:bg-emerald-600 text-white">
                {currentSettings.max_rewards_per_user_per_month - getMonthlyRewardCount()} left this month
              </Badge>
            ) : (
              <Badge variant="secondary" className="flex items-center gap-1">
                <Info className="h-3 w-3" />
                Monthly limit reached
              </Badge>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};