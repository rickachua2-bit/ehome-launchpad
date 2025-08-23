import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { 
  AlertTriangle, 
  Clock, 
  CheckCircle, 
  DollarSign,
  Calendar,
  CreditCard,
  AlertCircle
} from 'lucide-react';
import { usePaymentPenalties, ContractWithPenalties } from '@/hooks/usePaymentPenalties';

interface PaymentStatusCardProps {
  contractId: string;
  contractType: 'rent_to_own' | 'pay_to_own';
  baseAmount: number;
  dueDate: string;
  propertyTitle: string;
  onPayNow?: () => void;
}

export const PaymentStatusCard: React.FC<PaymentStatusCardProps> = ({
  contractId,
  contractType,
  baseAmount,
  dueDate,
  propertyTitle,
  onPayNow,
}) => {
  const { 
    contractsWithPenalties, 
    formatCurrency, 
    getStatusBadge, 
    getStatusColor 
  } = usePaymentPenalties();

  const contractData = contractsWithPenalties.find(c => c.contract_id === contractId);
  const status = contractData?.status || 'on_time';
  const totalPenalties = contractData?.total_penalties || 0;
  const totalAmount = contractData?.total_amount || baseAmount;
  const daysOverdue = contractData?.days_overdue || 0;
  
  const statusBadge = getStatusBadge(status);
  const statusColor = getStatusColor(status);

  const dueDateTime = new Date(dueDate);
  const today = new Date();
  const daysUntilDue = Math.ceil((dueDateTime.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  const getStatusIcon = () => {
    switch (status) {
      case 'on_time':
        return daysUntilDue > 0 ? <Clock className="h-5 w-5 text-blue-600" /> : <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'late':
        return <AlertTriangle className="h-5 w-5 text-orange-600" />;
      case 'defaulted':
        return <AlertCircle className="h-5 w-5 text-red-600" />;
      default:
        return <Clock className="h-5 w-5" />;
    }
  };

  const getStatusMessage = () => {
    if (status === 'defaulted') {
      return 'Contract flagged as default. Admin intervention required.';
    }
    if (status === 'late') {
      return `Payment is ${daysOverdue} day${daysOverdue > 1 ? 's' : ''} overdue.`;
    }
    if (daysUntilDue > 0) {
      return `Payment due in ${daysUntilDue} day${daysUntilDue > 1 ? 's' : ''}.`;
    }
    return 'Payment is due today.';
  };

  const getUrgencyLevel = () => {
    if (status === 'defaulted') return 'emergency';
    if (status === 'late') return 'critical';
    if (daysUntilDue <= 1) return 'high';
    if (daysUntilDue <= 3) return 'medium';
    return 'low';
  };

  const urgencyLevel = getUrgencyLevel();

  return (
    <Card className={`${
      urgencyLevel === 'emergency' ? 'border-red-500 bg-red-50' :
      urgencyLevel === 'critical' ? 'border-orange-500 bg-orange-50' :
      urgencyLevel === 'high' ? 'border-yellow-500 bg-yellow-50' :
      ''
    }`}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-lg">
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            Payment Status
          </div>
          <Badge variant={statusBadge.variant}>
            {statusBadge.label}
          </Badge>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Status Message */}
        <Alert className={
          status === 'defaulted' ? 'border-red-200 bg-red-50' :
          status === 'late' ? 'border-orange-200 bg-orange-50' :
          urgencyLevel === 'high' ? 'border-yellow-200 bg-yellow-50' :
          'border-blue-200 bg-blue-50'
        }>
          <AlertDescription className={
            status === 'defaulted' ? 'text-red-800' :
            status === 'late' ? 'text-orange-800' :
            urgencyLevel === 'high' ? 'text-yellow-800' :
            'text-blue-800'
          }>
            {getStatusMessage()}
          </AlertDescription>
        </Alert>

        {/* Payment Breakdown */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Base Payment:</span>
            <span className="font-medium">{formatCurrency(baseAmount)}</span>
          </div>
          
          {totalPenalties > 0 && (
            <>
              <div className="flex justify-between items-center text-red-600">
                <span className="text-sm">Late Fees:</span>
                <span className="font-medium">{formatCurrency(totalPenalties)}</span>
              </div>
              <Separator />
            </>
          )}
          
          <div className="flex justify-between items-center text-lg font-bold">
            <span>Total Due:</span>
            <span className={totalPenalties > 0 ? 'text-red-600' : ''}>{formatCurrency(totalAmount)}</span>
          </div>
        </div>

        {/* Due Date Info */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          <span>Due: {dueDateTime.toLocaleDateString()}</span>
        </div>

        {/* Property Info */}
        <div className="text-sm">
          <span className="text-muted-foreground">Property: </span>
          <span className="font-medium">{propertyTitle}</span>
        </div>

        {/* Penalty Details */}
        {contractData && contractData.penalties.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground">Penalty History:</h4>
            <div className="space-y-1">
              {contractData.penalties.map((penalty) => (
                <div key={penalty.id} className="text-xs bg-muted p-2 rounded">
                  <div className="flex justify-between">
                    <span>{formatCurrency(penalty.amount)} - {penalty.reason}</span>
                    <span>{new Date(penalty.applied_at).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Button */}
        {status !== 'defaulted' && onPayNow && (
          <Button 
            onClick={onPayNow} 
            className="w-full"
            variant={status === 'late' ? 'destructive' : 'default'}
            size="lg"
          >
            <CreditCard className="h-4 w-4 mr-2" />
            {status === 'late' ? 'Pay Now to Stop Penalties' : 'Make Payment'}
          </Button>
        )}

        {status === 'defaulted' && (
          <Alert className="border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-red-800">
              This contract has been flagged for default. Please contact support or wait for admin intervention.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
};