import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  CreditCard, 
  Wallet, 
  Calculator, 
  PiggyBank, 
  AlertCircle,
  Calendar,
  TrendingUp,
  Building
} from 'lucide-react';
import { WalletCard } from '@/components/WalletCard';
import { MortgageCalculator } from '@/components/MortgageCalculator';
import { PayToOwnTracker } from '@/components/PayToOwnTracker';
import { useRentPayments } from '@/hooks/useRentPayments';
import { useWallet } from '@/hooks/useWallet';
import { useToast } from '@/hooks/use-toast';
import { NigerianPaymentGateway } from '@/components/NigerianPaymentGateway';
import { LogisticsBookingWidget } from '@/components/LogisticsBookingWidget';

const Payments = () => {
  const [showAddFunds, setShowAddFunds] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [fundAmount, setFundAmount] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<string>('');

  const { payments, getUpcomingPayments, getOverduePayments, formatCurrency } = useRentPayments();
  const { addFunds, requestWithdrawal } = useWallet();
  const { toast } = useToast();

  const upcomingPayments = getUpcomingPayments();
  const overduePayments = getOverduePayments();

  const handleAddFunds = async () => {
    const amount = parseFloat(fundAmount);
    if (amount > 0) {
      await addFunds(amount, paymentMethod);
      setShowAddFunds(false);
      setFundAmount('');
      setPaymentMethod('');
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Payments & Finance</h1>
          <p className="text-muted-foreground">
            Manage your rent payments, wallet, and financial planning tools
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="space-y-6">
            <WalletCard 
              onAddFunds={() => setShowAddFunds(true)}
              onWithdraw={() => setShowWithdraw(true)}
            />

            <Card className="card-elevated">
              <CardHeader>
                <CardTitle className="text-lg">Payment Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-red-600" />
                    <span className="font-medium text-red-600">Overdue</span>
                  </div>
                  <span className="font-bold text-red-600">{overduePayments.length}</span>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-yellow-600" />
                    <span className="font-medium text-yellow-600">Upcoming</span>
                  </div>
                  <span className="font-bold text-yellow-600">{upcomingPayments.length}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2">
            <Tabs defaultValue="rent-payments" className="space-y-6">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="rent-payments">
                  <CreditCard className="h-4 w-4 mr-2" />
                  Rent
                </TabsTrigger>
                <TabsTrigger value="pay-to-own">
                  <PiggyBank className="h-4 w-4 mr-2" />
                  Pay-to-Own
                </TabsTrigger>
                <TabsTrigger value="mortgage">
                  <Calculator className="h-4 w-4 mr-2" />
                  Mortgage
                </TabsTrigger>
                <TabsTrigger value="nigerian-services">
                  <Wallet className="h-4 w-4 mr-2" />
                  Nigerian Services
                </TabsTrigger>
                <TabsTrigger value="history">
                  <Building className="h-4 w-4 mr-2" />
                  History
                </TabsTrigger>
              </TabsList>

              <TabsContent value="rent-payments">
                <Card className="card-elevated">
                  <CardHeader>
                    <CardTitle>Rent Payments</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-8 text-muted-foreground">
                      Rent payment management coming soon
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="pay-to-own">
                <PayToOwnTracker onMakePayment={() => {}} />
              </TabsContent>

              <TabsContent value="mortgage">
                <MortgageCalculator />
              </TabsContent>

              <TabsContent value="nigerian-services" className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-xl font-semibold mb-4">Nigerian Payment Gateway</h3>
                    <NigerianPaymentGateway />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-4">Logistics Booking</h3>
                    <LogisticsBookingWidget />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="history">
                <Card className="card-elevated">
                  <CardHeader>
                    <CardTitle>Payment History</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-8 text-muted-foreground">
                      No payment history available
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {/* Add Funds Dialog */}
        <Dialog open={showAddFunds} onOpenChange={setShowAddFunds}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Funds to Wallet</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="fund-amount">Amount (₦)</Label>
                <Input
                  id="fund-amount"
                  type="number"
                  value={fundAmount}
                  onChange={(e) => setFundAmount(e.target.value)}
                  placeholder="Enter amount"
                />
              </div>
              <div>
                <Label>Payment Method</Label>
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select payment method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="card">Debit/Credit Card</SelectItem>
                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                    <SelectItem value="mobile_money">Mobile Money</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleAddFunds} className="w-full">
                Add Funds
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default Payments;