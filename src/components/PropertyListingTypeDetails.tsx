import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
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
  Info,
  RefreshCw,
  Zap,
  ShoppingCart,
  FileText,
  AlertTriangle
} from 'lucide-react';

interface PropertyListingTypeDetailsProps {
  property: Property;
  onAction?: (actionType: string) => void;
}

export const PropertyListingTypeDetails = ({ property, onAction }: PropertyListingTypeDetailsProps) => {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const listingType = property.listing_type || property.availability;

  const renderForRent = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          🏠 Rental Details
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">Monthly Rent</div>
            <div className="text-2xl font-bold text-primary">
              {formatPrice(property.rent_details?.rent_amount || property.price)}
            </div>
            <div className="text-sm text-muted-foreground">
              Payment: {property.rent_details?.payment_frequency || 'Monthly'}
            </div>
          </div>
          
          {property.rent_details?.security_deposit && (
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">Security Deposit</div>
              <div className="text-lg font-semibold">
                {formatPrice(property.rent_details.security_deposit)}
              </div>
            </div>
          )}
        </div>

        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            Rent payments can be automated via wallet or card payments. Set up auto-debit for convenience.
          </AlertDescription>
        </Alert>

        <div className="space-y-2">
          <Button 
            className="w-full bg-blue-600 hover:bg-blue-700" 
            onClick={() => onAction?.('pay_rent')}
          >
            <CreditCard className="h-4 w-4 mr-2" />
            Pay Rent Now
          </Button>
          <Button 
            variant="outline" 
            className="w-full"
            onClick={() => onAction?.('setup_auto_pay')}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Setup Auto-Pay
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  const renderForSale = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          🏢 Purchase Details
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center space-y-2">
          <div className="text-sm text-muted-foreground">Total Sale Price</div>
          <div className="text-3xl font-bold text-primary">
            {formatPrice(property.sale_details?.sale_price || property.price)}
          </div>
          <div className="text-sm text-muted-foreground">One-time payment for full ownership</div>
        </div>

        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            Secure your purchase through escrow. Funds are protected until property transfer is complete.
          </AlertDescription>
        </Alert>

        <div className="space-y-2">
          <Button 
            className="w-full bg-green-600 hover:bg-green-700"
            onClick={() => onAction?.('buy_now')}
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            Buy Now (Escrow)
          </Button>
          <Button 
            variant="outline" 
            className="w-full"
            onClick={() => onAction?.('mortgage_calculator')}
          >
            <Calculator className="h-4 w-4 mr-2" />
            Mortgage Calculator
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  const renderServiceApartment = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          🏨 Service Apartment Details
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <DollarSign className="h-6 w-6 mx-auto mb-2 text-blue-600" />
            <div className="font-semibold">
              {formatPrice(property.service_apartment_details?.daily_rate || 0)}
            </div>
            <div className="text-sm text-muted-foreground">Daily Rate</div>
          </div>
          
          {property.service_apartment_details?.weekly_rate && (
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <Calendar className="h-6 w-6 mx-auto mb-2 text-blue-600" />
              <div className="font-semibold">
                {formatPrice(property.service_apartment_details.weekly_rate)}
              </div>
              <div className="text-sm text-muted-foreground">Weekly Rate</div>
            </div>
          )}
          
          {property.service_apartment_details?.monthly_rate && (
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <Home className="h-6 w-6 mx-auto mb-2 text-blue-600" />
              <div className="font-semibold">
                {formatPrice(property.service_apartment_details.monthly_rate)}
              </div>
              <div className="text-sm text-muted-foreground">Monthly Rate</div>
            </div>
          )}
        </div>

        <div className="bg-yellow-50 p-4 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Wallet className="h-5 w-5 text-yellow-600" />
            <span className="font-medium text-yellow-800">Caution Fee (Refundable)</span>
          </div>
          <div className="text-2xl font-bold text-yellow-700">
            {formatPrice(property.service_apartment_details?.caution_fee || 0)}
          </div>
          <div className="text-sm text-yellow-600 mt-1">
            Held in escrow and refunded after checkout (if no damages)
          </div>
        </div>

        {property.service_apartment_details?.min_stay_duration && (
          <div className="bg-gray-50 p-3 rounded-lg">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-gray-600" />
              <span className="text-sm text-gray-700">
                Minimum stay: {property.service_apartment_details.min_stay_duration} 
                {property.service_apartment_details.min_stay_duration === 1 ? ' night' : ' nights'}
              </span>
            </div>
          </div>
        )}

        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            Book your stay with flexible daily, weekly, or monthly rates. All payments are secured through escrow protection.
          </AlertDescription>
        </Alert>

        <Button 
          className="w-full bg-blue-600 hover:bg-blue-700"
          onClick={() => onAction?.('book_service_apartment')}
        >
          <Calendar className="h-4 w-4 mr-2" />
          Book Your Stay
        </Button>
      </CardContent>
    </Card>
  );

  const renderRentToOwn = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          🔄 Rent-to-Own Plan
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <DollarSign className="h-6 w-6 mx-auto mb-2 text-purple-600" />
            <div className="font-semibold">
              {formatPrice(property.rent_to_own_details?.monthly_rent || property.price)}
            </div>
            <div className="text-sm text-muted-foreground">Monthly Payment</div>
          </div>
          
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <TrendingUp className="h-6 w-6 mx-auto mb-2 text-purple-600" />
            <div className="font-semibold">
              {property.rent_to_own_details?.equity_percentage || 0}%
            </div>
            <div className="text-sm text-muted-foreground">Equity per Payment</div>
          </div>
          
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <Target className="h-6 w-6 mx-auto mb-2 text-purple-600" />
            <div className="font-semibold">
              {property.rent_to_own_details?.duration_years || 0} years
            </div>
            <div className="text-sm text-muted-foreground">Contract Duration</div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Ownership Progress</span>
            <span>0%</span>
          </div>
          <Progress value={0} className="h-3" />
          <div className="text-xs text-muted-foreground text-center">
            Start building equity towards 100% ownership
          </div>
        </div>

        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            Each payment builds equity. Track your progress toward full ownership in your dashboard.
            {property.rent_to_own_details?.default_penalty && (
              <span className="block mt-1 font-medium">
                Late payment penalty: {property.rent_to_own_details.default_penalty}%
              </span>
            )}
          </AlertDescription>
        </Alert>

        <Button 
          className="w-full bg-purple-600 hover:bg-purple-700"
          onClick={() => onAction?.('start_rent_to_own')}
        >
          <Home className="h-4 w-4 mr-2" />
          Start Rent-to-Own Contract
        </Button>
      </CardContent>
    </Card>
  );

  const renderPayToOwn = () => {
    const downPaymentAmount = property.pay_to_own_details?.down_payment_percentage 
      ? (property.price * property.pay_to_own_details.down_payment_percentage) / 100
      : 0;
    
    const remainingAmount = property.price - downPaymentAmount;
    const installmentAmount = remainingAmount / (property.pay_to_own_details?.installment_duration_months || 1);

    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            💳 Pay-to-Own Plan
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-4">
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <Wallet className="h-6 w-6 mx-auto mb-2 text-orange-600" />
                <div className="font-semibold">
                  {formatPrice(downPaymentAmount)}
                </div>
                <div className="text-sm text-muted-foreground">
                  Down Payment ({property.pay_to_own_details?.down_payment_percentage || 0}%)
                </div>
              </div>
              
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <Clock className="h-6 w-6 mx-auto mb-2 text-orange-600" />
                <div className="font-semibold">
                  {formatPrice(installmentAmount)}
                </div>
                <div className="text-sm text-muted-foreground">
                  Monthly Installment
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <Calendar className="h-6 w-6 mx-auto mb-2 text-orange-600" />
                <div className="font-semibold">
                  {property.pay_to_own_details?.installment_duration_months || 0} months
                </div>
                <div className="text-sm text-muted-foreground">Payment Plan</div>
              </div>

              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <FileText className="h-6 w-6 mx-auto mb-2 text-orange-600" />
                <div className="font-semibold">Total Price</div>
                <div className="text-lg font-bold text-orange-700">
                  {formatPrice(property.price)}
                </div>
              </div>
            </div>
          </div>

          {/* Interest Rate Information */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-medium mb-2 flex items-center gap-2">
              <Zap className="h-4 w-4" />
              Interest Rate Schedule
            </h4>
            <div className="grid grid-cols-3 gap-2 text-sm">
              <div className="text-center">
                <div className="font-semibold text-green-600">
                  {property.pay_to_own_details?.interest_rate_3_months || 0}%
                </div>
                <div className="text-muted-foreground">0-3 months</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-yellow-600">
                  {property.pay_to_own_details?.interest_rate_6_months || 0}%
                </div>
                <div className="text-muted-foreground">3-6 months</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-red-600">
                  {property.pay_to_own_details?.interest_rate_12_months || 0}%
                </div>
                <div className="text-muted-foreground">6-12 months</div>
              </div>
            </div>
          </div>

          {property.pay_to_own_details?.default_policy && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>Default Policy:</strong> {property.pay_to_own_details.default_policy}
              </AlertDescription>
            </Alert>
          )}

          <Button 
            className="w-full bg-orange-600 hover:bg-orange-700"
            onClick={() => onAction?.('start_pay_to_own')}
          >
            <Target className="h-4 w-4 mr-2" />
            Start Pay-to-Own Plan
          </Button>
        </CardContent>
      </Card>
    );
  }

  switch (listingType) {
    case 'for_rent':
      return renderForRent();
    case 'for_sale':
      return renderForSale();
    case 'rent_to_own':
      return renderRentToOwn();
    case 'pay_to_own':
      return renderPayToOwn();
    case 'service_apartment':
      return renderServiceApartment();
    default:
      return null;
  }
};
