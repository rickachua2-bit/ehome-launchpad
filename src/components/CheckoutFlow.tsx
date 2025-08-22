import { useState } from 'react';
import { ArrowLeft, CreditCard, Truck, MapPin, Phone, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useHomeServices } from '@/hooks/useHomeServices';
import { useOrders } from '@/hooks/useOrders';
import { useWallet } from '@/hooks/useWallet';

interface CheckoutFlowProps {
  onClose: () => void;
  onSuccess?: () => void;
}

export const CheckoutFlow = ({ onClose, onSuccess }: CheckoutFlowProps) => {
  const [step, setStep] = useState<'delivery' | 'payment' | 'review'>('delivery');
  const [loading, setLoading] = useState(false);
  
  // Form data
  const [deliveryData, setDeliveryData] = useState({
    recipient_name: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    postal_code: '',
    delivery_date: '',
    delivery_time_slot: '',
    special_instructions: ''
  });
  
  const [paymentMethod, setPaymentMethod] = useState<'wallet' | 'card' | 'bank_transfer' | 'mobile_money'>('wallet');

  const { cartItems, formatCurrency, getCartTotal, clearCart } = useHomeServices();
  const { createOrder } = useOrders();
  const { wallet } = useWallet();

  const cartTotal = getCartTotal();
  const deliveryFee = 2000;
  const taxAmount = cartTotal * 0.075; // 7.5% VAT
  const finalTotal = cartTotal + deliveryFee + taxAmount;

  const canProceed = () => {
    if (step === 'delivery') {
      return deliveryData.recipient_name && deliveryData.phone && 
             deliveryData.street && deliveryData.city && deliveryData.state;
    }
    if (step === 'payment') {
      return paymentMethod;
    }
    return true;
  };

  const handleNext = () => {
    if (step === 'delivery') setStep('payment');
    else if (step === 'payment') setStep('review');
  };

  const handleBack = () => {
    if (step === 'payment') setStep('delivery');
    else if (step === 'review') setStep('payment');
    else onClose();
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    
    try {
      const orderItems = cartItems.map(item => ({
        product_id: item.product_id,
        vendor_id: item.product?.vendor_id || '',
        quantity: item.quantity,
        unit_price: item.product?.discount_price || item.product?.price || 0,
        selected_color: item.selected_color
      }));

      const order = await createOrder({
        items: orderItems,
        delivery_address: deliveryData,
        delivery_date: deliveryData.delivery_date,
        delivery_time_slot: deliveryData.delivery_time_slot,
        special_instructions: deliveryData.special_instructions,
        payment_method: paymentMethod
      });

      if (order) {
        await clearCart();
        onSuccess?.();
        onClose();
      }
    } catch (error) {
      console.error('Error placing order:', error);
    } finally {
      setLoading(false);
    }
  };

  const timeSlots = [
    '9:00 AM - 12:00 PM',
    '12:00 PM - 3:00 PM',
    '3:00 PM - 6:00 PM',
    '6:00 PM - 9:00 PM'
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={handleBack}>
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div>
                <h2 className="text-2xl font-bold">Checkout</h2>
                <p className="text-muted-foreground">
                  Step {step === 'delivery' ? 1 : step === 'payment' ? 2 : 3} of 3
                </p>
              </div>
            </div>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </div>

          {/* Progress Bar */}
          <div className="flex items-center gap-2 mt-4">
            <div className="flex-1 space-y-2">
              <div className="flex justify-between text-sm">
                <span className={step === 'delivery' ? 'text-primary font-medium' : 'text-muted-foreground'}>
                  Delivery
                </span>
                <span className={step === 'payment' ? 'text-primary font-medium' : 'text-muted-foreground'}>
                  Payment
                </span>
                <span className={step === 'review' ? 'text-primary font-medium' : 'text-muted-foreground'}>
                  Review
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-primary h-2 rounded-full transition-all duration-300"
                  style={{ 
                    width: step === 'delivery' ? '33%' : 
                           step === 'payment' ? '66%' : '100%' 
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Delivery Information */}
              {step === 'delivery' && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Truck className="w-5 h-5" />
                      Delivery Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="recipient_name">Recipient Name *</Label>
                        <Input
                          id="recipient_name"
                          value={deliveryData.recipient_name}
                          onChange={(e) => setDeliveryData(prev => ({
                            ...prev, recipient_name: e.target.value
                          }))}
                          placeholder="Full name"
                        />
                      </div>
                      <div>
                        <Label htmlFor="phone">Phone Number *</Label>
                        <Input
                          id="phone"
                          value={deliveryData.phone}
                          onChange={(e) => setDeliveryData(prev => ({
                            ...prev, phone: e.target.value
                          }))}
                          placeholder="+234 800 000 0000"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="street">Street Address *</Label>
                      <Input
                        id="street"
                        value={deliveryData.street}
                        onChange={(e) => setDeliveryData(prev => ({
                          ...prev, street: e.target.value
                        }))}
                        placeholder="House number and street name"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="city">City *</Label>
                        <Input
                          id="city"
                          value={deliveryData.city}
                          onChange={(e) => setDeliveryData(prev => ({
                            ...prev, city: e.target.value
                          }))}
                          placeholder="City"
                        />
                      </div>
                      <div>
                        <Label htmlFor="state">State *</Label>
                        <Select
                          value={deliveryData.state}
                          onValueChange={(value) => setDeliveryData(prev => ({
                            ...prev, state: value
                          }))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select state" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="lagos">Lagos</SelectItem>
                            <SelectItem value="abuja">Abuja</SelectItem>
                            <SelectItem value="ogun">Ogun</SelectItem>
                            <SelectItem value="oyo">Oyo</SelectItem>
                            <SelectItem value="kaduna">Kaduna</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="postal_code">Postal Code</Label>
                        <Input
                          id="postal_code"
                          value={deliveryData.postal_code}
                          onChange={(e) => setDeliveryData(prev => ({
                            ...prev, postal_code: e.target.value
                          }))}
                          placeholder="100001"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="delivery_date">Preferred Delivery Date</Label>
                        <Input
                          id="delivery_date"
                          type="date"
                          value={deliveryData.delivery_date}
                          onChange={(e) => setDeliveryData(prev => ({
                            ...prev, delivery_date: e.target.value
                          }))}
                          min={new Date().toISOString().split('T')[0]}
                        />
                      </div>
                      <div>
                        <Label htmlFor="delivery_time_slot">Time Slot</Label>
                        <Select
                          value={deliveryData.delivery_time_slot}
                          onValueChange={(value) => setDeliveryData(prev => ({
                            ...prev, delivery_time_slot: value
                          }))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select time slot" />
                          </SelectTrigger>
                          <SelectContent>
                            {timeSlots.map((slot) => (
                              <SelectItem key={slot} value={slot}>
                                {slot}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="special_instructions">Special Instructions</Label>
                      <Textarea
                        id="special_instructions"
                        value={deliveryData.special_instructions}
                        onChange={(e) => setDeliveryData(prev => ({
                          ...prev, special_instructions: e.target.value
                        }))}
                        placeholder="Any special delivery instructions..."
                      />
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Payment Method */}
              {step === 'payment' && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CreditCard className="w-5 h-5" />
                      Payment Method
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <RadioGroup value={paymentMethod} onValueChange={(value) => setPaymentMethod(value as typeof paymentMethod)}>
                      <div className="space-y-4">
                        <div className="flex items-center space-x-3 p-4 border rounded-lg">
                          <RadioGroupItem value="wallet" id="wallet" />
                          <Label htmlFor="wallet" className="flex-1 cursor-pointer">
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="font-medium">Wallet Balance</div>
                                <div className="text-sm text-muted-foreground">
                                  Pay from your eHomes wallet
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="font-medium">
                                  {formatCurrency(wallet?.balance || 0)}
                                </div>
                                {(wallet?.balance || 0) < finalTotal && (
                                  <div className="text-xs text-red-600">
                                    Insufficient funds
                                  </div>
                                )}
                              </div>
                            </div>
                          </Label>
                        </div>

                        <div className="flex items-center space-x-3 p-4 border rounded-lg">
                          <RadioGroupItem value="card" id="card" />
                          <Label htmlFor="card" className="flex-1 cursor-pointer">
                            <div className="font-medium">Credit/Debit Card</div>
                            <div className="text-sm text-muted-foreground">
                              Pay with Visa, Mastercard, or Verve
                            </div>
                          </Label>
                        </div>

                        <div className="flex items-center space-x-3 p-4 border rounded-lg">
                          <RadioGroupItem value="bank_transfer" id="bank_transfer" />
                          <Label htmlFor="bank_transfer" className="flex-1 cursor-pointer">
                            <div className="font-medium">Bank Transfer</div>
                            <div className="text-sm text-muted-foreground">
                              Direct bank transfer
                            </div>
                          </Label>
                        </div>

                        <div className="flex items-center space-x-3 p-4 border rounded-lg">
                          <RadioGroupItem value="mobile_money" id="mobile_money" />
                          <Label htmlFor="mobile_money" className="flex-1 cursor-pointer">
                            <div className="font-medium">Mobile Money</div>
                            <div className="text-sm text-muted-foreground">
                              Pay with mobile money (MTN, Airtel, etc.)
                            </div>
                          </Label>
                        </div>
                      </div>
                    </RadioGroup>
                  </CardContent>
                </Card>
              )}

              {/* Order Review */}
              {step === 'review' && (
                <div className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Delivery Details</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div><strong>Name:</strong> {deliveryData.recipient_name}</div>
                        <div><strong>Phone:</strong> {deliveryData.phone}</div>
                        <div><strong>Address:</strong> {deliveryData.street}, {deliveryData.city}, {deliveryData.state}</div>
                        {deliveryData.delivery_date && (
                          <div><strong>Delivery Date:</strong> {deliveryData.delivery_date}</div>
                        )}
                        {deliveryData.delivery_time_slot && (
                          <div><strong>Time Slot:</strong> {deliveryData.delivery_time_slot}</div>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Payment Method</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="capitalize">{paymentMethod.replace('_', ' ')}</div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>

            {/* Order Summary */}
            <div>
              <Card>
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Items */}
                  <div className="space-y-3">
                    {cartItems.map((item) => (
                      <div key={item.id} className="flex gap-3">
                        <div className="w-12 h-12 bg-gray-100 rounded overflow-hidden flex-shrink-0">
                          {item.product?.images?.[0] ? (
                            <img
                              src={item.product.images[0]}
                              alt={item.product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-lg">
                              🏠
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium line-clamp-1">
                            {item.product?.name}
                          </h4>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">
                              Qty: {item.quantity}
                            </span>
                            <span className="font-medium">
                              {formatCurrency(
                                (item.product?.discount_price || item.product?.price || 0) * item.quantity
                              )}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <Separator />

                  {/* Totals */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Subtotal</span>
                      <span>{formatCurrency(cartTotal)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Delivery Fee</span>
                      <span>{formatCurrency(deliveryFee)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Tax (7.5%)</span>
                      <span>{formatCurrency(taxAmount)}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-semibold text-lg">
                      <span>Total</span>
                      <span>{formatCurrency(finalTotal)}</span>
                    </div>
                  </div>

                  {/* Action Button */}
                  <div className="pt-4">
                    {step === 'review' ? (
                      <Button
                        onClick={handlePlaceOrder}
                        disabled={loading}
                        className="w-full"
                        size="lg"
                      >
                        {loading ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                            Placing Order...
                          </>
                        ) : (
                          'Place Order'
                        )}
                      </Button>
                    ) : (
                      <Button
                        onClick={handleNext}
                        disabled={!canProceed()}
                        className="w-full"
                        size="lg"
                      >
                        Continue
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};