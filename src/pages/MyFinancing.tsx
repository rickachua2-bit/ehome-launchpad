import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Home, TrendingUp, Calendar, DollarSign, Shield, Download, CreditCard, Star, Trophy } from 'lucide-react';
import { useRentToOwn } from '@/hooks/useRentToOwn';
import { usePayToOwn } from '@/hooks/usePayToOwn';
import { PaymentHistoryModal } from '@/components/PaymentHistoryModal';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';

export const MyFinancing = () => {
  const { contracts: rentContracts, loading: rentLoading, makeRentPayment, getEquityProgress, formatCurrency } = useRentToOwn();
  const { contracts: payContracts, loading: payLoading, makeInstallmentPayment, getPaymentProgress } = usePayToOwn();
  const [showConfetti, setShowConfetti] = useState(false);
  const { toast } = useToast();

  // Calculate overview statistics
  const totalContracts = rentContracts.length + payContracts.length;
  const totalInvested = [...rentContracts, ...payContracts].reduce((sum, contract) => {
    return sum + (contract.total_paid || 0);
  }, 0);

  const averageProgress = totalContracts > 0 ? 
    [...rentContracts.map(c => getEquityProgress(c).percentage), 
     ...payContracts.map(c => getPaymentProgress(c).percentage)]
    .reduce((sum, progress) => sum + progress, 0) / totalContracts : 0;

  const nextPaymentAmount = [
    ...rentContracts.filter(c => c.status === 'active').map(c => c.monthly_rent),
    ...payContracts.filter(c => c.status === 'active').map(c => c.installment_amount)
  ].reduce((min, amount) => {
    return min === 0 ? amount : Math.min(min, amount);
  }, 0);

  const getMotivationalMessage = (progress: number) => {
    if (progress >= 100) return "🎉 Congratulations! You own this property!";
    if (progress >= 90) return "🏆 Almost there! You're in the final stretch!";
    if (progress >= 75) return "🚀 Fantastic progress! Keep up the momentum!";
    if (progress >= 50) return "💪 Halfway to homeownership! You're doing great!";
    if (progress >= 25) return "⭐ Great start! You're building real equity!";
    return "🌟 Every payment brings you closer to ownership!";
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 90) return "bg-gradient-to-r from-green-500 to-emerald-500";
    if (progress >= 75) return "bg-gradient-to-r from-blue-500 to-cyan-500";
    if (progress >= 50) return "bg-gradient-to-r from-purple-500 to-pink-500";
    if (progress >= 25) return "bg-gradient-to-r from-orange-500 to-yellow-500";
    return "bg-gradient-to-r from-primary to-primary/70";
  };

  const triggerConfetti = () => {
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 3000);
  };

  const handlePayment = async (contract: any, type: 'rent-to-own' | 'pay-to-own') => {
    try {
      let success = false;
      
      if (type === 'rent-to-own') {
        success = await makeRentPayment(contract.id, (contract as any).monthly_rent);
      } else {
        success = await makeInstallmentPayment(contract.id, (contract as any).installment_amount);
      }

      if (success) {
        const progress = type === 'rent-to-own' 
          ? getEquityProgress(contract).percentage 
          : getPaymentProgress(contract).percentage;

        // Check for milestones and trigger confetti
        if (progress >= 24 && progress <= 26) triggerConfetti();
        if (progress >= 49 && progress <= 51) triggerConfetti();
        if (progress >= 74 && progress <= 76) triggerConfetti();
        if (progress >= 99) triggerConfetti();
      }
    } catch (error) {
      console.error('Payment error:', error);
    }
  };

  const allContracts = [
    ...rentContracts.map(c => ({ ...c, type: 'rent-to-own' as const })),
    ...payContracts.map(c => ({ ...c, type: 'pay-to-own' as const }))
  ];

  if (rentLoading || payLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-64 bg-muted animate-pulse rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 relative">
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center">
          <div className="animate-bounce text-6xl">🎉</div>
        </div>
      )}
      
      <div className="flex flex-col space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            Your Homeownership Journey
          </h1>
          <p className="text-muted-foreground text-lg">
            Building wealth, one payment at a time
          </p>
        </div>

        {/* Overview Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card className="bg-gradient-to-br from-blue-50 to-white border-blue-100 hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-blue-700">
                Active Contracts
              </CardTitle>
              <Home className="h-5 w-5 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-900">{totalContracts}</div>
              <p className="text-xs text-blue-600">
                {totalContracts === 1 ? 'Property' : 'Properties'} in progress
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-white border-green-100 hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-green-700">
                Total Invested
              </CardTitle>
              <DollarSign className="h-5 w-5 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-900">{formatCurrency(totalInvested)}</div>
              <p className="text-xs text-green-600">
                Across all properties
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-white border-purple-100 hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-purple-700">
                Average Progress
              </CardTitle>
              <TrendingUp className="h-5 w-5 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-900">{averageProgress.toFixed(1)}%</div>
              <p className="text-xs text-purple-600">
                Ownership completed
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-50 to-white border-orange-100 hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-orange-700">
                Escrow Protected
              </CardTitle>
              <Shield className="h-5 w-5 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-900">100%</div>
              <p className="text-xs text-orange-600">
                Payments secured
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Contract Cards */}
        {allContracts.length === 0 ? (
          <Card className="py-16">
            <CardContent className="text-center space-y-4">
              <Home className="h-16 w-16 text-muted-foreground mx-auto" />
              <div className="space-y-2">
                <h3 className="text-xl font-semibold">Start Your Homeownership Journey</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Explore our flexible financing options and find the perfect property to call home.
                </p>
              </div>
              <Button size="lg" className="mt-4">
                <Home className="h-4 w-4 mr-2" />
                Browse Properties
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
            {allContracts.map((contract) => {
              const progress = contract.type === 'rent-to-own' 
                ? getEquityProgress(contract).percentage 
                : getPaymentProgress(contract).percentage;
              
              const progressColor = getProgressColor(progress);
              const motivationalMessage = getMotivationalMessage(progress);

              return (
                <Card key={contract.id} className="overflow-hidden hover:shadow-lg transition-all duration-300 animate-fade-in">
                  {/* Property Image */}
                  <div className="relative h-48 bg-gradient-to-r from-primary/20 to-primary/10">
                    {contract.properties?.images?.[0] ? (
                      <img 
                        src={contract.properties.images[0]} 
                        alt={contract.properties.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <Home className="h-16 w-16 text-primary/50" />
                      </div>
                    )}
                    <div className="absolute top-4 right-4">
                      <Badge variant="secondary" className="bg-white/90 text-primary font-semibold">
                        {contract.type === 'rent-to-own' ? 'Rent-to-Own' : 'Pay-to-Own'}
                      </Badge>
                    </div>
                    {progress >= 75 && (
                      <div className="absolute top-4 left-4">
                        <Badge className="bg-yellow-500 text-yellow-900">
                          <Trophy className="h-3 w-3 mr-1" />
                          Almost Done!
                        </Badge>
                      </div>
                    )}
                  </div>

                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">{contract.properties?.title || 'Property'}</CardTitle>
                    <CardDescription className="flex items-center gap-1">
                      <Home className="h-4 w-4" />
                      {contract.properties?.location || 'Location not available'}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-6">
                    {/* Progress Section */}
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">Ownership Progress</span>
                        <span className="text-lg font-bold text-primary">{progress.toFixed(1)}%</span>
                      </div>
                      
                      <div className="w-full bg-secondary rounded-full h-3 overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-500 ${progressColor}`}
                          style={{ width: `${Math.min(progress, 100)}%` }}
                        />
                      </div>
                      
                      <p className="text-sm text-center font-medium text-primary bg-primary/10 rounded-lg py-2 px-3">
                        {motivationalMessage}
                      </p>
                    </div>

                    {/* Financial Details */}
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="space-y-1">
                        <div className="text-muted-foreground">Property Value</div>
                        <div className="font-semibold">{formatCurrency(contract.property_value)}</div>
                      </div>
                      <div className="space-y-1">
                        <div className="text-muted-foreground">Paid So Far</div>
                        <div className="font-semibold text-green-600">{formatCurrency(contract.total_paid || 0)}</div>
                      </div>
                      <div className="space-y-1">
                        <div className="text-muted-foreground">Balance</div>
                        <div className="font-semibold">
                          {contract.type === 'rent-to-own' 
                            ? formatCurrency(contract.property_value - (contract.total_paid || 0))
                            : formatCurrency((contract as any).remaining_balance || 0)
                          }
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="text-muted-foreground">Next Payment</div>
                        <div className="font-semibold">
                          {contract.type === 'rent-to-own' 
                            ? formatCurrency((contract as any).monthly_rent)
                            : formatCurrency((contract as any).installment_amount)
                          }
                        </div>
                      </div>
                    </div>

                    {/* Payment Due Date */}
                    <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <Calendar className="h-4 w-4 text-blue-600" />
                      <div className="flex-1">
                        <div className="text-sm font-medium text-blue-900">Next Payment Due</div>
                        <div className="text-sm text-blue-700">
                          {new Date(contract.next_payment_due).toLocaleDateString('en-NG', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </div>
                      </div>
                      {new Date(contract.next_payment_due) <= new Date() && (
                        <Badge variant="destructive">Due Now</Badge>
                      )}
                    </div>

                    {/* Escrow Badge */}
                    <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg border border-green-200">
                      <Shield className="h-4 w-4 text-green-600" />
                      <span className="text-sm text-green-700 font-medium">
                        Your payments are secured in eHomes Escrow
                      </span>
                    </div>

                    {/* Action Buttons */}
                    {contract.status === 'active' && (
                      <div className="flex gap-3">
                        <Button 
                          className="flex-1 hover-scale"
                          onClick={() => handlePayment(contract, contract.type)}
                        >
                          <CreditCard className="h-4 w-4 mr-2" />
                          Pay Now ({formatCurrency(
                            contract.type === 'rent-to-own' 
                              ? (contract as any).monthly_rent 
                              : (contract as any).installment_amount
                          )})
                        </Button>
                        <Button variant="outline" className="hover-scale">
                          <PaymentHistoryModal 
                            contract={contract}
                            trigger={
                              <div className="flex items-center">
                                <Download className="h-4 w-4 mr-2" />
                                Statement
                              </div>
                            }
                          />
                        </Button>
                      </div>
                    )}

                    {contract.status === 'completed' && (
                      <div className="flex items-center gap-2 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200 animate-fade-in">
                        <Star className="h-5 w-5 text-yellow-500" />
                        <span className="font-medium text-green-700">
                          🎉 Congratulations! You now own this property!
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyFinancing;