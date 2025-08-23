import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Calendar, Check, Clock, AlertCircle, Download, DollarSign, Percent } from 'lucide-react';
import { useRentToOwn, RentToOwnContract } from '@/hooks/useRentToOwn';
import { usePayToOwn, PayToOwnContract } from '@/hooks/usePayToOwn';
import { useState, useEffect } from 'react';

interface PaymentHistoryModalProps {
  contract: (RentToOwnContract | PayToOwnContract) & { type: 'rent-to-own' | 'pay-to-own' };
  trigger: React.ReactNode;
}

interface PaymentRecord {
  id: string;
  date: string;
  amount: number;
  status: 'paid' | 'pending' | 'overdue' | 'upcoming';
  type: 'installment' | 'rent' | 'interest' | 'penalty';
  dueDate?: string;
  lateFee?: number;
  interestAmount?: number;
}

export const PaymentHistoryModal = ({ contract, trigger }: PaymentHistoryModalProps) => {
  const { formatCurrency, getEquityProgress } = useRentToOwn();
  const { getPaymentProgress } = usePayToOwn();
  const [paymentHistory, setPaymentHistory] = useState<PaymentRecord[]>([]);

  const progress = contract.type === 'rent-to-own' 
    ? getEquityProgress(contract as any).percentage 
    : getPaymentProgress(contract as any).percentage;

  // Generate mock payment history based on contract data
  useEffect(() => {
    const generatePaymentHistory = () => {
      const history: PaymentRecord[] = [];
      const startDate = new Date(contract.created_at);
      const currentDate = new Date();
      
      if (contract.type === 'rent-to-own') {
        const monthlyAmount = (contract as any).monthly_rent;
        const equityPortion = (contract as any).equity_portion;
        const rentalPortion = (contract as any).rental_portion;
        
        // Add past payments
        let paymentDate = new Date(startDate);
        let paymentsMade = 0;
        
        while (paymentDate < currentDate && paymentsMade < 12) { // Limit to 12 months for demo
          history.push({
            id: `payment-${paymentsMade}`,
            date: paymentDate.toISOString().split('T')[0],
            amount: monthlyAmount,
            status: 'paid',
            type: 'rent',
            dueDate: paymentDate.toISOString().split('T')[0]
          });
          
          paymentDate.setMonth(paymentDate.getMonth() + 1);
          paymentsMade++;
        }
        
        // Add upcoming payments
        for (let i = 0; i < 3; i++) {
          const status = i === 0 ? 'pending' : 'upcoming';
          history.push({
            id: `upcoming-${i}`,
            date: '',
            amount: monthlyAmount,
            status,
            type: 'rent',
            dueDate: paymentDate.toISOString().split('T')[0]
          });
          
          paymentDate.setMonth(paymentDate.getMonth() + 1);
        }
      } else {
        // Pay-to-own payments
        const installmentAmount = (contract as any).installment_amount;
        const totalInstallments = (contract as any).total_installments || 12;
        const installmentsPaid = (contract as any).installments_paid || 0;
        
        // Add past payments
        let paymentDate = new Date(startDate);
        for (let i = 0; i < installmentsPaid; i++) {
          history.push({
            id: `installment-${i}`,
            date: paymentDate.toISOString().split('T')[0],
            amount: installmentAmount,
            status: 'paid',
            type: 'installment',
            dueDate: paymentDate.toISOString().split('T')[0]
          });
          
          paymentDate.setMonth(paymentDate.getMonth() + 1);
        }
        
        // Add upcoming payments
        const remainingInstallments = totalInstallments - installmentsPaid;
        for (let i = 0; i < Math.min(remainingInstallments, 6); i++) {
          const status = i === 0 ? 'pending' : 'upcoming';
          history.push({
            id: `future-installment-${i}`,
            date: '',
            amount: installmentAmount,
            status,
            type: 'installment',
            dueDate: paymentDate.toISOString().split('T')[0]
          });
          
          paymentDate.setMonth(paymentDate.getMonth() + 1);
        }
      }
      
      return history.sort((a, b) => {
        const dateA = new Date(a.dueDate || a.date || '2024-01-01');
        const dateB = new Date(b.dueDate || b.date || '2024-01-01');
        return dateA.getTime() - dateB.getTime();
      });
    };

    setPaymentHistory(generatePaymentHistory());
  }, [contract]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <Check className="h-4 w-4 text-green-600" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'overdue':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Calendar className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      paid: 'default',
      pending: 'secondary',
      overdue: 'destructive',
      upcoming: 'outline',
    } as const;

    return (
      <Badge variant={variants[status as keyof typeof variants] || 'outline'}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const totalPaid = paymentHistory
    .filter(p => p.status === 'paid')
    .reduce((sum, p) => sum + p.amount, 0);

  const upcomingPayments = paymentHistory.filter(p => 
    p.status === 'pending' || p.status === 'upcoming'
  );

  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Payment History - {contract.properties?.title || 'Property'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="bg-gradient-to-br from-green-50 to-white border-green-100">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-green-700">Total Paid</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-900">
                  {formatCurrency(contract.total_paid || 0)}
                </div>
                <p className="text-xs text-green-600">
                  {paymentHistory.filter(p => p.status === 'paid').length} payments made
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-50 to-white border-blue-100">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-blue-700">Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-900">
                  {progress.toFixed(1)}%
                </div>
                <Progress value={progress} className="mt-2 h-2" />
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-white border-purple-100">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-purple-700">Next Payment</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-900">
                  {upcomingPayments.length > 0 
                    ? formatCurrency(upcomingPayments[0].amount)
                    : 'Complete'
                  }
                </div>
                <p className="text-xs text-purple-600">
                  {upcomingPayments.length > 0 
                    ? `Due ${new Date(upcomingPayments[0].dueDate!).toLocaleDateString()}`
                    : 'All payments made'
                  }
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Contract Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Contract Details</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 text-sm">
              <div className="space-y-1">
                <div className="text-muted-foreground">Contract Type</div>
                <div className="font-semibold capitalize">{contract.type.replace('-', ' ')}</div>
              </div>
              <div className="space-y-1">
                <div className="text-muted-foreground">Property Value</div>
                <div className="font-semibold">{formatCurrency(contract.property_value)}</div>
              </div>
              <div className="space-y-1">
                <div className="text-muted-foreground">Start Date</div>
                <div className="font-semibold">
                  {new Date(contract.created_at).toLocaleDateString()}
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-muted-foreground">Status</div>
                <Badge variant={contract.status === 'active' ? 'default' : 'secondary'}>
                  {contract.status}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Payment Timeline */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Payment Timeline</CardTitle>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export Statement
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {paymentHistory.map((payment) => (
                  <div 
                    key={payment.id} 
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      {getStatusIcon(payment.status)}
                      <div>
                        <div className="font-medium">
                          {payment.type === 'rent' ? 'Monthly Rent Payment' : 
                           payment.type === 'installment' ? 'Installment Payment' :
                           payment.type === 'interest' ? 'Interest Payment' : 'Late Fee'}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {payment.status === 'paid' && payment.date ? (
                            `Paid on ${new Date(payment.date).toLocaleDateString()}`
                          ) : (
                            `Due ${new Date(payment.dueDate!).toLocaleDateString()}`
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="font-semibold">
                          {formatCurrency(payment.amount)}
                        </div>
                        {payment.lateFee && (
                          <div className="text-sm text-red-600">
                            + {formatCurrency(payment.lateFee)} late fee
                          </div>
                        )}
                        {payment.interestAmount && (
                          <div className="text-sm text-blue-600">
                            + {formatCurrency(payment.interestAmount)} interest
                          </div>
                        )}
                      </div>
                      {getStatusBadge(payment.status)}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Interest & Penalty Breakdown */}
          {contract.type === 'pay-to-own' && (contract as any).interest_rate > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Percent className="h-5 w-5" />
                  Interest & Penalty Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <div className="text-sm text-blue-700 font-medium">Interest Rate</div>
                    <div className="text-2xl font-bold text-blue-900">
                      {(contract as any).interest_rate}% per annum
                    </div>
                    <div className="text-sm text-blue-600 mt-1">
                      Applied after {(contract as any).interest_free_period_months || 0} months
                    </div>
                  </div>
                  
                  <div className="p-4 bg-yellow-50 rounded-lg">
                    <div className="text-sm text-yellow-700 font-medium">Late Payment Penalty</div>
                    <div className="text-2xl font-bold text-yellow-900">
                      {(contract as any).late_payment_penalty_rate || 5}%
                    </div>
                    <div className="text-sm text-yellow-600 mt-1">
                      Per month on overdue amount
                    </div>
                  </div>
                </div>

                <div className="text-sm text-muted-foreground p-3 bg-muted/50 rounded-lg">
                  <strong>Note:</strong> Interest is calculated on the remaining balance and applied monthly. 
                  Late payment penalties are charged on overdue amounts. All calculations are prorated based 
                  on the actual days late.
                </div>
              </CardContent>
            </Card>
          )}

          {/* Escrow Information */}
          <Card className="border-green-200 bg-green-50/50">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2 text-green-700">
                <DollarSign className="h-5 w-5" />
                Escrow Protection
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-green-800">
                <p className="font-medium mb-2">Your payments are fully secured</p>
                <p className="text-sm">
                  All payments are held in a secure escrow account and released according to your contract terms. 
                  This ensures your money is protected throughout the payment process.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
};