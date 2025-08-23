import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, DollarSign, Home, TrendingUp } from 'lucide-react';
import { useRentToOwn, RentToOwnContract } from '@/hooks/useRentToOwn';

export const RentToOwnDashboard = () => {
  const { contracts, loading, makeRentPayment, getEquityProgress, formatCurrency } = useRentToOwn();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-muted animate-pulse rounded"></div>
        <div className="grid gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-64 bg-muted animate-pulse rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  const handlePayRent = async (contractId: string, amount: number) => {
    await makeRentPayment(contractId, amount);
  };

  const getStatusBadge = (status: RentToOwnContract['status']) => {
    const variants = {
      active: 'default',
      completed: 'secondary',
      defaulted: 'destructive',
    } as const;
    
    return (
      <Badge variant={variants[status] || 'outline'}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Rent-to-Own Contracts</h2>
          <p className="text-muted-foreground">
            Track your progress toward property ownership
          </p>
        </div>
      </div>

      {contracts.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Home className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Rent-to-Own Contracts</h3>
            <p className="text-muted-foreground text-center max-w-md">
              You don't have any active rent-to-own contracts yet. 
              Browse properties to start your journey to homeownership.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {contracts.map((contract) => {
            const progress = getEquityProgress(contract);
            const nextPaymentDate = new Date(contract.next_payment_due);
            const isPaymentDue = nextPaymentDate <= new Date();

            return (
              <Card key={contract.id} className="overflow-hidden">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Home className="h-5 w-5" />
                        {contract.properties?.title || 'Property'}
                      </CardTitle>
                      <CardDescription>
                        {contract.properties?.location || 'Location not available'}
                      </CardDescription>
                    </div>
                    {getStatusBadge(contract.status)}
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-6">
                  {/* Ownership Progress */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Ownership Progress</span>
                      <span className="font-medium">
                        {progress.percentage.toFixed(1)}%
                      </span>
                    </div>
                    <Progress value={progress.percentage} className="h-3" />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{formatCurrency(progress.amountPaid)} paid</span>
                      <span>{formatCurrency(progress.remainingAmount)} remaining</span>
                    </div>
                  </div>

                  {/* Contract Details */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="space-y-1">
                      <div className="text-sm text-muted-foreground">Property Value</div>
                      <div className="font-semibold">{formatCurrency(contract.property_value)}</div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm text-muted-foreground">Monthly Rent</div>
                      <div className="font-semibold">{formatCurrency(contract.monthly_rent)}</div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm text-muted-foreground">Equity Portion</div>
                      <div className="font-semibold">{formatCurrency(contract.equity_portion)}</div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm text-muted-foreground">Rental Portion</div>
                      <div className="font-semibold">{formatCurrency(contract.rental_portion)}</div>
                    </div>
                  </div>

                  {/* Next Payment */}
                  <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Calendar className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <div className="font-medium">Next Payment Due</div>
                        <div className="text-sm text-muted-foreground">
                          {nextPaymentDate.toLocaleDateString('en-NG', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">{formatCurrency(contract.monthly_rent)}</div>
                      {isPaymentDue && (
                        <Badge variant="destructive" className="text-xs">
                          Payment Due
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Payment Action */}
                  {contract.status === 'active' && (
                    <div className="flex gap-3">
                      <Button 
                        onClick={() => handlePayRent(contract.id, contract.monthly_rent)}
                        className="flex-1"
                        variant={isPaymentDue ? "default" : "outline"}
                      >
                        <DollarSign className="h-4 w-4 mr-2" />
                        Pay Monthly Rent
                      </Button>
                    </div>
                  )}

                  {/* Completion Status */}
                  {contract.status === 'completed' && (
                    <div className="flex items-center gap-2 p-4 bg-green-50 text-green-700 rounded-lg border border-green-200">
                      <TrendingUp className="h-5 w-5" />
                      <span className="font-medium">Congratulations! You now own this property.</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};