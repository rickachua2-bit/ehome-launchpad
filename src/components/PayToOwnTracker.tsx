import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Home, TrendingUp, Calendar, Target, PiggyBank } from 'lucide-react';
import { usePayToOwn, PayToOwnContract } from '@/hooks/usePayToOwn';

interface PayToOwnTrackerProps {
  onMakePayment: (contractId: string) => void;
}

export const PayToOwnTracker = ({ onMakePayment }: PayToOwnTrackerProps) => {
  const { contracts, loading, formatCurrency, getProjectedCompletion, getPaymentProgress } = usePayToOwn();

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

  if (contracts.length === 0) {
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
      {contracts.map((contract) => {
        const progress = getPaymentProgress(contract);
        const projection = getProjectedCompletion(contract);

        return (
          <Card key={contract.id} className="card-elevated">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Home className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">
                      {contract.properties?.title || 'Property'}
                    </CardTitle>
                    <p className="text-muted-foreground">
                      {contract.properties?.location}
                    </p>
                  </div>
                </div>
                <Badge 
                  variant={contract.status === 'active' ? 'default' : 'secondary'}
                  className="capitalize"
                >
                  {contract.status}
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Payment Progress */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Payment Progress</span>
                  <span className="text-2xl font-bold text-primary">
                    {progress.installmentsPaid} / {progress.totalInstallments}
                  </span>
                </div>
                
                <Progress value={progress.percentage} className="h-3" />
                
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Paid: {formatCurrency(progress.amountPaid)}</span>
                  <span>Remaining: {formatCurrency(progress.remainingBalance)}</span>
                </div>
              </div>

              {/* Financial Details */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-muted/50 rounded-lg">
                  <div className="text-xs text-muted-foreground mb-1">Property Value</div>
                  <div className="font-semibold">
                    {formatCurrency(contract.property_value)}
                  </div>
                </div>
                
                <div className="text-center p-3 bg-muted/50 rounded-lg">
                  <div className="text-xs text-muted-foreground mb-1">Downpayment</div>
                  <div className="font-semibold">
                    {formatCurrency(contract.downpayment_required)}
                  </div>
                </div>
                
                <div className="text-center p-3 bg-primary/10 rounded-lg">
                  <div className="text-xs text-muted-foreground mb-1">Installment Amount</div>
                  <div className="font-semibold text-primary">
                    {formatCurrency(contract.installment_amount)}
                  </div>
                </div>

                <div className="text-center p-3 bg-muted/50 rounded-lg">
                  <div className="text-xs text-muted-foreground mb-1">Interest Rate</div>
                  <div className="font-semibold">
                    {contract.interest_rate}% p.a.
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
                      <div className="text-muted-foreground">Payments Remaining</div>
                      <div className="font-semibold">{projection.installmentsRemaining} payments</div>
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
                  onClick={() => onMakePayment(contract.id)}
                  className="flex-1"
                  disabled={contract.status !== 'active'}
                >
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Make Installment Payment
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