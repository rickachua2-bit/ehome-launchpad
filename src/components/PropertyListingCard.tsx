import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Property } from '@/hooks/useProperties';
import { 
  Calendar, 
  CreditCard, 
  TrendingUp, 
  Clock, 
  DollarSign,
  Home,
  Calculator,
  Wallet,
  Target,
  Award
} from 'lucide-react';

interface PropertyListingCardProps {
  property: Property;
  userContract?: {
    id: string;
    type: 'rent' | 'rent_to_own' | 'pay_to_own';
    progress?: number;
    next_payment_date?: string;
    next_payment_amount?: number;
    equity_accumulated?: number;
    installments_paid?: number;
    total_installments?: number;
    remaining_balance?: number;
    status?: string;
  };
  onAction?: () => void;
}

export const PropertyListingCard = ({ property, userContract, onAction }: PropertyListingCardProps) => {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const getListingTypeDetails = () => {
    const listingType = property.listing_type || property.availability;
    
    switch (listingType) {
      case 'for_rent':
        return {
          emoji: '🏠',
          title: 'For Rent',
          primaryAmount: property.rent_details?.rent_amount || property.price,
          secondaryText: property.rent_details?.payment_frequency ? `/${property.rent_details.payment_frequency}` : '/month',
          color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
        };
      case 'for_sale':
        return {
          emoji: '🏢',
          title: 'For Sale',
          primaryAmount: property.sale_details?.sale_price || property.price,
          secondaryText: 'one-time',
          color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
        };
      case 'rent_to_own':
        return {
          emoji: '🔄',
          title: 'Rent-to-Own',
          primaryAmount: property.rent_to_own_details?.monthly_rent || property.price,
          secondaryText: `/month • ${property.rent_to_own_details?.equity_percentage || 0}% equity`,
          color: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300'
        };
      case 'pay_to_own':
        return {
          emoji: '💳',
          title: 'Pay-to-Own',
          primaryAmount: property.price,
          secondaryText: `${property.pay_to_own_details?.installment_duration_months || 0} months plan`,
          color: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300'
        };
      default:
        return {
          emoji: '🏠',
          title: 'Property',
          primaryAmount: property.price,
          secondaryText: '',
          color: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300'
        };
    }
  };

  const renderContractProgress = () => {
    if (!userContract) return null;

    switch (userContract.type) {
      case 'rent':
        return (
          <div className="space-y-3 bg-blue-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-blue-900">Next Rent Payment</span>
              <Badge variant="outline" className="text-blue-700 border-blue-300">
                {userContract.status}
              </Badge>
            </div>
            {userContract.next_payment_date && (
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-blue-600" />
                <span className="text-sm text-blue-800">Due: {userContract.next_payment_date}</span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-lg font-bold text-blue-900">
                {formatPrice(userContract.next_payment_amount || 0)}
              </span>
              <Button size="sm" onClick={onAction}>
                <CreditCard className="h-4 w-4 mr-2" />
                Pay Rent
              </Button>
            </div>
          </div>
        );

      case 'rent_to_own':
        const progress = userContract.progress || 0;
        const milestones = [25, 50, 75, 100];
        const currentMilestone = milestones.find(m => progress < m) || 100;
        
        return (
          <div className="space-y-4 bg-purple-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-purple-900">Ownership Progress</span>
              <Badge variant="outline" className="text-purple-700 border-purple-300">
                {progress.toFixed(1)}% Owned
              </Badge>
            </div>
            
            <div className="space-y-2">
              <Progress value={progress} className="h-3" />
              <div className="flex justify-between text-xs text-purple-700">
                <span>0%</span>
                <span className="font-medium">Next: {currentMilestone}%</span>
                <span>100%</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="text-center p-2 bg-white rounded border">
                <TrendingUp className="h-4 w-4 mx-auto mb-1 text-purple-600" />
                <div className="font-medium text-purple-900">
                  {formatPrice(userContract.equity_accumulated || 0)}
                </div>
                <div className="text-purple-600">Equity Built</div>
              </div>
              <div className="text-center p-2 bg-white rounded border">
                <Target className="h-4 w-4 mx-auto mb-1 text-purple-600" />
                <div className="font-medium text-purple-900">
                  {property.rent_to_own_details?.duration_years || 0} years
                </div>
                <div className="text-purple-600">Contract Term</div>
              </div>
            </div>

            <Button className="w-full" onClick={onAction}>
              <Home className="h-4 w-4 mr-2" />
              Make Payment
            </Button>
          </div>
        );

      case 'pay_to_own':
        const installmentProgress = userContract.installments_paid && userContract.total_installments 
          ? (userContract.installments_paid / userContract.total_installments) * 100 
          : 0;
        
        return (
          <div className="space-y-4 bg-orange-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-orange-900">Payment Progress</span>
              <Badge variant="outline" className="text-orange-700 border-orange-300">
                {userContract.installments_paid}/{userContract.total_installments} paid
              </Badge>
            </div>
            
            <div className="space-y-2">
              <Progress value={installmentProgress} className="h-3" />
              <div className="flex justify-between text-xs text-orange-700">
                <span>Start</span>
                <span className="font-medium">{installmentProgress.toFixed(1)}% Complete</span>
                <span>Owned</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="text-center p-2 bg-white rounded border">
                <DollarSign className="h-4 w-4 mx-auto mb-1 text-orange-600" />
                <div className="font-medium text-orange-900">
                  {formatPrice(userContract.remaining_balance || 0)}
                </div>
                <div className="text-orange-600">Remaining</div>
              </div>
              <div className="text-center p-2 bg-white rounded border">
                <Clock className="h-4 w-4 mx-auto mb-1 text-orange-600" />
                <div className="font-medium text-orange-900">
                  {(userContract.total_installments || 0) - (userContract.installments_paid || 0)}
                </div>
                <div className="text-orange-600">Payments Left</div>
              </div>
            </div>

            <Button className="w-full" onClick={onAction}>
              <Wallet className="h-4 w-4 mr-2" />
              Pay Next Installment
            </Button>
          </div>
        );

      default:
        return null;
    }
  };

  const details = getListingTypeDetails();

  return (
    <Card className="hover:shadow-md transition-all">
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <img
            src={property.images[0] || '/placeholder.svg'}
            alt={property.title}
            className="w-24 h-24 object-cover rounded-lg"
          />
          
          <div className="flex-1 space-y-2">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-lg line-clamp-1">{property.title}</h3>
                <p className="text-sm text-muted-foreground">{property.location}</p>
              </div>
              <Badge className={details.color}>
                {details.emoji} {details.title}
              </Badge>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold text-primary">
                {formatPrice(details.primaryAmount)}
              </span>
              <span className="text-sm text-muted-foreground">
                {details.secondaryText}
              </span>
            </div>

            {userContract && renderContractProgress()}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};