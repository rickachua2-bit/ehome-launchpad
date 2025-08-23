import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  User, Calendar, DollarSign, Clock, AlertTriangle, CheckCircle2, 
  Home, FileText, Download, Phone, Mail, MapPin, Percent
} from 'lucide-react';
import { useRentToOwn } from '@/hooks/useRentToOwn';
import { usePayToOwn } from '@/hooks/usePayToOwn';

interface ContractDetailsModalProps {
  contract: any;
  trigger: React.ReactNode;
}

export const ContractDetailsModal = ({ contract, trigger }: ContractDetailsModalProps) => {
  const { formatCurrency } = useRentToOwn();

  const getProgress = () => {
    if (contract.contract_type === 'rent-to-own') {
      return (contract.total_paid || 0) / contract.property_value * 100;
    } else {
      return (contract.installments_paid || 0) / (contract.total_installments || 1) * 100;
    }
  };

  const isOverdue = () => {
    if (contract.status !== 'active') return false;
    const dueDate = new Date(contract.next_payment_due);
    return dueDate < new Date();
  };

  const getRemainingPayments = () => {
    if (contract.contract_type === 'rent-to-own') {
      const remaining = contract.property_value - (contract.total_paid || 0);
      const monthlyEquity = contract.equity_portion || 0;
      return monthlyEquity > 0 ? Math.ceil(remaining / monthlyEquity) : 0;
    } else {
      return (contract.total_installments || 0) - (contract.installments_paid || 0);
    }
  };

  const getNextPaymentAmount = () => {
    return contract.contract_type === 'rent-to-own' 
      ? contract.monthly_rent 
      : contract.installment_amount;
  };

  const generatePaymentSchedule = () => {
    const schedule = [];
    const startDate = new Date(contract.created_at);
    const monthsAhead = 6;
    
    for (let i = 0; i < monthsAhead; i++) {
      const paymentDate = new Date(startDate);
      paymentDate.setMonth(paymentDate.getMonth() + i);
      
      const isPaid = contract.contract_type === 'rent-to-own' 
        ? i < Math.floor((contract.total_paid || 0) / (contract.equity_portion || 1))
        : i < (contract.installments_paid || 0);
        
      const isDue = paymentDate <= new Date() && !isPaid;
      
      schedule.push({
        date: paymentDate,
        amount: getNextPaymentAmount(),
        status: isPaid ? 'paid' : isDue ? 'overdue' : 'upcoming',
        isPaid,
        isDue
      });
    }
    
    return schedule;
  };

  const paymentSchedule = generatePaymentSchedule();

  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Contract Details - {contract.properties?.title || 'Property'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Property & Contract Overview */}
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Home className="h-5 w-5" />
                  Property Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="aspect-video bg-muted rounded-lg overflow-hidden">
                  {contract.properties?.images?.[0] ? (
                    <img 
                      src={contract.properties.images[0]} 
                      alt={contract.properties.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <Home className="h-12 w-12 text-muted-foreground" />
                    </div>
                  )}
                </div>
                
                <div className="space-y-2">
                  <div className="font-semibold text-lg">{contract.properties?.title || 'Property'}</div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>{contract.properties?.location}</span>
                  </div>
                  <div className="text-2xl font-bold text-primary">
                    {formatCurrency(contract.property_value)}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Contract Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="text-muted-foreground">Contract Type</div>
                    <Badge variant="outline" className="mt-1 capitalize">
                      {contract.contract_type.replace('-', ' ')}
                    </Badge>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Status</div>
                    <div className="flex items-center gap-2 mt-1">
                      {contract.status === 'active' && <Clock className="h-4 w-4 text-blue-500" />}
                      {contract.status === 'completed' && <CheckCircle2 className="h-4 w-4 text-green-500" />}
                      {isOverdue() && <AlertTriangle className="h-4 w-4 text-red-500" />}
                      <Badge variant={isOverdue() ? 'destructive' : contract.status === 'completed' ? 'secondary' : 'default'}>
                        {isOverdue() ? 'Overdue' : contract.status}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Start Date</div>
                    <div className="font-medium">
                      {new Date(contract.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Progress</div>
                    <div className="font-medium text-primary">
                      {getProgress().toFixed(1)}%
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Amount Paid</div>
                    <div className="font-medium text-green-600">
                      {formatCurrency(contract.total_paid || 0)}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Remaining Payments</div>
                    <div className="font-medium">
                      {getRemainingPayments()} payments
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Payment Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Payment Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {contract.contract_type === 'rent-to-own' ? (
                  <>
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <div className="text-sm text-blue-700">Monthly Rent</div>
                      <div className="text-2xl font-bold text-blue-900">
                        {formatCurrency(contract.monthly_rent)}
                      </div>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg">
                      <div className="text-sm text-green-700">Equity Portion</div>
                      <div className="text-2xl font-bold text-green-900">
                        {formatCurrency(contract.equity_portion)}
                      </div>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-lg">
                      <div className="text-sm text-purple-700">Rental Portion</div>
                      <div className="text-2xl font-bold text-purple-900">
                        {formatCurrency(contract.rental_portion)}
                      </div>
                    </div>
                    <div className="p-4 bg-orange-50 rounded-lg">
                      <div className="text-sm text-orange-700">Equity Built</div>
                      <div className="text-2xl font-bold text-orange-900">
                        {contract.equity_percentage?.toFixed(1)}%
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <div className="text-sm text-blue-700">Installment Amount</div>
                      <div className="text-2xl font-bold text-blue-900">
                        {formatCurrency(contract.installment_amount)}
                      </div>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg">
                      <div className="text-sm text-green-700">Paid Installments</div>
                      <div className="text-2xl font-bold text-green-900">
                        {contract.installments_paid} / {contract.total_installments}
                      </div>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-lg">
                      <div className="text-sm text-purple-700">Remaining Balance</div>
                      <div className="text-2xl font-bold text-purple-900">
                        {formatCurrency(contract.remaining_balance || 0)}
                      </div>
                    </div>
                    <div className="p-4 bg-orange-50 rounded-lg">
                      <div className="text-sm text-orange-700">Interest Rate</div>
                      <div className="text-2xl font-bold text-orange-900">
                        {contract.interest_rate || 0}% p.a.
                      </div>
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Payment Schedule */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Payment Schedule
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {paymentSchedule.map((payment, index) => (
                  <div 
                    key={index}
                    className={`flex items-center justify-between p-4 border rounded-lg transition-colors ${
                      payment.status === 'overdue' ? 'border-red-200 bg-red-50' :
                      payment.status === 'paid' ? 'border-green-200 bg-green-50' :
                      'border-gray-200 hover:bg-muted/50'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-3 h-3 rounded-full ${
                        payment.status === 'paid' ? 'bg-green-500' :
                        payment.status === 'overdue' ? 'bg-red-500' :
                        'bg-gray-300'
                      }`} />
                      <div>
                        <div className="font-medium">
                          {payment.date.toLocaleDateString('en-NG', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {contract.contract_type === 'rent-to-own' ? 'Monthly Payment' : `Installment ${index + 1}`}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="font-semibold">
                          {formatCurrency(payment.amount)}
                        </div>
                      </div>
                      <Badge 
                        variant={
                          payment.status === 'paid' ? 'secondary' :
                          payment.status === 'overdue' ? 'destructive' :
                          'outline'
                        }
                      >
                        {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button className="flex-1">
              <Phone className="h-4 w-4 mr-2" />
              Contact Buyer
            </Button>
            <Button variant="outline" className="flex-1">
              <Download className="h-4 w-4 mr-2" />
              Download Statement
            </Button>
            {isOverdue() && (
              <Button variant="destructive" className="flex-1">
                <AlertTriangle className="h-4 w-4 mr-2" />
                Flag for Review
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};