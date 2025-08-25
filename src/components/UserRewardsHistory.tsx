import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Gift, Wallet, Calendar, Star, CheckCircle, Clock, XCircle } from 'lucide-react';
import { useReviewRewards } from '@/hooks/useReviewRewards';
import { formatDistanceToNow } from 'date-fns';

export const UserRewardsHistory = () => {
  const { 
    userRewards, 
    loading, 
    calculateTotalRewards, 
    getMonthlyRewardCount,
    currentSettings 
  } = useReviewRewards();

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'processed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'processed': return 'Completed';
      case 'pending': return 'Processing';
      case 'failed': return 'Failed';
      default: return 'Unknown';
    }
  };

  const getTransactionTypeLabel = (type: string) => {
    switch (type) {
      case 'inspection': return 'Inspection Review';
      case 'rent': return 'Rental Review';
      case 'sale': return 'Purchase Review';
      case 'service_apartment': return 'Service Apartment Review';
      default: return 'Review';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gift className="h-5 w-5" />
            Rewards History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-16 bg-muted rounded"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Gift className="h-5 w-5 text-emerald-600" />
          Rewards History
        </CardTitle>
      </CardHeader>
      
      <CardContent>
        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-emerald-50 rounded-lg p-4 text-center">
            <Wallet className="h-6 w-6 text-emerald-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-emerald-700">
              ₦{calculateTotalRewards().toLocaleString()}
            </div>
            <p className="text-sm text-emerald-600">Total Earned</p>
          </div>
          
          <div className="bg-blue-50 rounded-lg p-4 text-center">
            <Star className="h-6 w-6 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-blue-700">
              {userRewards.filter(r => r.status === 'processed').length}
            </div>
            <p className="text-sm text-blue-600">Reviews Rewarded</p>
          </div>
          
          <div className="bg-orange-50 rounded-lg p-4 text-center">
            <Calendar className="h-6 w-6 text-orange-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-orange-700">
              {getMonthlyRewardCount()}
            </div>
            <p className="text-sm text-orange-600">This Month</p>
          </div>
        </div>

        <Separator className="mb-6" />

        {/* Rewards List */}
        {userRewards.length === 0 ? (
          <div className="text-center py-8">
            <Gift className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-muted-foreground mb-2">
              No rewards yet
            </h3>
            <p className="text-muted-foreground">
              Leave reviews on properties you've inspected or rented to earn rewards!
            </p>
            {currentSettings && (
              <p className="text-sm text-emerald-600 mt-2">
                Earn ₦{currentSettings.reward_amount} for each verified review
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {userRewards.map((reward) => (
              <div key={reward.id} className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center justify-center w-10 h-10 bg-emerald-100 rounded-full">
                    {getStatusIcon(reward.status)}
                  </div>
                  
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <h4 className="font-medium text-foreground">
                        {getTransactionTypeLabel(reward.transaction_type)}
                      </h4>
                      <Badge 
                        variant={reward.status === 'processed' ? 'default' : 'secondary'}
                        className={
                          reward.status === 'processed' 
                            ? 'bg-green-100 text-green-800' 
                            : ''
                        }
                      >
                        {getStatusLabel(reward.status)}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {formatDistanceToNow(new Date(reward.created_at), { addSuffix: true })}
                    </p>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="text-lg font-bold text-emerald-600">
                    +₦{reward.reward_amount.toLocaleString()}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {reward.reward_type.replace('_', ' ')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};