import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Home, TrendingUp, Calendar, Target, PiggyBank } from 'lucide-react';
import { usePayToOwn } from '@/hooks/usePayToOwn';
import { PayToOwnTracking } from '@/hooks/usePayToOwn';

interface PayToOwnTrackerProps {
  onMakePayment: (trackingId: string) => void;
}

export const PayToOwnTracker = ({ onMakePayment }: PayToOwnTrackerProps) => {
  const { trackings, loading, formatCurrency, getProjectedCompletion, getEquityProgress } = usePayToOwn();

  if (loading) {
    return (
      <Card className="card-elevated">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-3/4"></div>
            <div className="h-4 bg-muted rounded w-full"></div>
            <div className="h-20 bg-muted rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (trackings.length === 0) {
    return (
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PiggyBank className="h-5 w-5 text-primary" />
            Pay-to-Own Tracking
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center py-8">
          <Home className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="font-semibold mb-2">No Pay-to-Own Contracts</h3>
          <p className="text-muted-foreground mb-4">
            Start building equity in your rental property with a pay-to-own agreement
          </p>
          <Button variant="outline">Learn More About Pay-to-Own</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {trackings.map((tracking) => {
        const progress = getEquityProgress(tracking);
        const projection = getProjectedCompletion(tracking);

        return (
          <Card key={tracking.id} className="card-elevated">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Home className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">
                      {tracking.properties?.title || 'Property'}
                    </CardTitle>
                    <p className="text-muted-foreground">
                      {tracking.properties?.location}
                    </p>
                  </div>
                </div>
                <Badge 
                  variant={tracking.status === 'active' ? 'default' : 'secondary'}
                  className="capitalize"
                >
                  {tracking.status}
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Equity Progress */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Ownership Progress</span>
                  <span className="text-2xl font-bold text-primary">
                    {progress.percentage.toFixed(1)}%
                  </span>
                </div>
                
                <Progress value={progress.percentage} className="h-3" />
                
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Paid: {formatCurrency(progress.amountPaid)}</span>
                  <span>Remaining: {formatCurrency(progress.remainingAmount)}</span>
                </div>
              </div>

              {/* Financial Details */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-muted/50 rounded-lg">
                  <div className="text-xs text-muted-foreground mb-1">Property Value</div>
                  <div className="font-semibold">
                    {formatCurrency(tracking.total_property_value)}
                  </div>
                </div>
                
                <div className="text-center p-3 bg-muted/50 rounded-lg">
                  <div className="text-xs text-muted-foreground mb-1">Monthly Rent</div>
                  <div className="font-semibold">
                    {formatCurrency(tracking.monthly_rent_portion)}
                  </div>
                </div>
                
                <div className="text-center p-3 bg-primary/10 rounded-lg">
                  <div className="text-xs text-muted-foreground mb-1">Monthly Equity</div>
                  <div className="font-semibold text-primary">
                    {formatCurrency(tracking.monthly_equity_portion)}
                  </div>
                </div>

                <div className="text-center p-3 bg-muted/50 rounded-lg">
                  <div className="text-xs text-muted-foreground mb-1">Total Monthly</div>
                  <div className="font-semibold">
                    {formatCurrency(tracking.monthly_rent_portion + tracking.monthly_equity_portion)}
                  </div>
                </div>
              </div>

              {/* Projection */}
              {projection && (
                <div className="p-4 bg-gradient-to-r from-primary/5 to-accent/5 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Target className="h-4 w-4 text-primary" />
                    <span className="font-medium">Projected Completion</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <div className="text-muted-foreground">Months Remaining</div>
                      <div className="font-semibold">{projection.monthsRemaining} months</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Completion Date</div>
                      <div className="font-semibold">
                        {new Date(projection.completionDate).toLocaleDateString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Amount Remaining</div>
                      <div className="font-semibold">
                        {formatCurrency(projection.remainingAmount)}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2">
                <Button 
                  onClick={() => onMakePayment(tracking.id)}
                  className="flex-1"
                  disabled={tracking.status !== 'active'}
                >
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Make Equity Payment
                </Button>
                <Button variant="outline" size="sm">
                  <Calendar className="h-4 w-4 mr-2" />
                  View History
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};