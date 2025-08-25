import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useRentToOwn } from '@/hooks/useRentToOwn';
import { usePayToOwn } from '@/hooks/usePayToOwn';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { Home, Calendar, DollarSign } from 'lucide-react';

interface CreateContractModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  propertyId: string;
  propertyTitle: string;
  propertyValue: number;
  developerId: string;
}

export const CreateContractModal = ({ 
  open, 
  onOpenChange, 
  propertyId, 
  propertyTitle, 
  propertyValue, 
  developerId 
}: CreateContractModalProps) => {
  const { user } = useCustomAuth();
  const { createRentToOwnContract } = useRentToOwn();
  const { createPayToOwnContract } = usePayToOwn();
  
  const [loading, setLoading] = useState(false);
  
  // Rent-to-Own form state
  const [rentToOwnData, setRentToOwnData] = useState({
    monthlyRent: Math.floor(propertyValue * 0.05), // 5% of property value as default
    rentalPortion: Math.floor(propertyValue * 0.03), // 3% as rental
    equityPortion: Math.floor(propertyValue * 0.02), // 2% toward equity
    durationMonths: 60, // 5 years default
  });
  
  // Pay-to-Own form state
  const [payToOwnData, setPayToOwnData] = useState({
    downpayment: Math.floor(propertyValue * 0.1), // 10% downpayment
    installmentAmount: Math.floor(propertyValue * 0.15), // 15% per installment
    totalInstallments: 6, // 6 months default
    interestRate: 0, // 0% for first period
  });

  const handleCreateRentToOwn = async () => {
    if (!user?.id) return;
    
    setLoading(true);
    try {
      const success = await createRentToOwnContract(
        propertyId,
        propertyValue,
        rentToOwnData.monthlyRent,
        rentToOwnData.rentalPortion,
        rentToOwnData.equityPortion,
        rentToOwnData.durationMonths,
        developerId
      );
      
      if (success) {
        onOpenChange(false);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePayToOwn = async () => {
    if (!user?.id) return;
    
    setLoading(true);
    try {
      const success = await createPayToOwnContract(
        propertyId,
        propertyValue,
        payToOwnData.downpayment,
        payToOwnData.installmentAmount,
        payToOwnData.totalInstallments,
        payToOwnData.interestRate,
        developerId
      );
      
      if (success) {
        onOpenChange(false);
      }
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Home className="h-5 w-5" />
            Create Financing Contract
          </DialogTitle>
          <DialogDescription>
            Choose a financing option for {propertyTitle} - {formatCurrency(propertyValue)}
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="rent-to-own" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="rent-to-own">Rent-to-Own</TabsTrigger>
            <TabsTrigger value="pay-to-own">Pay-to-Own</TabsTrigger>
          </TabsList>
          
          <TabsContent value="rent-to-own" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Rent-to-Own Contract</CardTitle>
                <CardDescription>
                  Move in immediately and build equity with each monthly payment
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="monthlyRent">Monthly Rent Amount</Label>
                    <Input
                      id="monthlyRent"
                      type="number"
                      value={rentToOwnData.monthlyRent}
                      onChange={(e) => setRentToOwnData({
                        ...rentToOwnData,
                        monthlyRent: parseInt(e.target.value) || 0
                      })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="durationMonths">Duration (Months)</Label>
                    <Input
                      id="durationMonths"
                      type="number"
                      value={rentToOwnData.durationMonths}
                      onChange={(e) => setRentToOwnData({
                        ...rentToOwnData,
                        durationMonths: parseInt(e.target.value) || 0
                      })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="rentalPortion">Rental Portion</Label>
                    <Input
                      id="rentalPortion"
                      type="number"
                      value={rentToOwnData.rentalPortion}
                      onChange={(e) => setRentToOwnData({
                        ...rentToOwnData,
                        rentalPortion: parseInt(e.target.value) || 0
                      })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="equityPortion">Equity Portion</Label>
                    <Input
                      id="equityPortion"
                      type="number"
                      value={rentToOwnData.equityPortion}
                      onChange={(e) => setRentToOwnData({
                        ...rentToOwnData,
                        equityPortion: parseInt(e.target.value) || 0
                      })}
                    />
                  </div>
                </div>

                <div className="bg-secondary/50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar className="h-4 w-4" />
                    <span className="font-medium">Contract Summary</span>
                  </div>
                  <div className="text-sm space-y-1">
                    <div>Total Contract Value: {formatCurrency(propertyValue)}</div>
                    <div>Monthly Payment: {formatCurrency(rentToOwnData.monthlyRent)}</div>
                    <div>Equity Per Month: {formatCurrency(rentToOwnData.equityPortion)}</div>
                    <div>Time to Ownership: {rentToOwnData.durationMonths} months</div>
                  </div>
                </div>

                <Button 
                  onClick={handleCreateRentToOwn} 
                  className="w-full" 
                  disabled={loading}
                >
                  <DollarSign className="h-4 w-4 mr-2" />
                  Create Rent-to-Own Contract
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="pay-to-own" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Pay-to-Own Contract</CardTitle>
                <CardDescription>
                  Pay in installments without moving in until fully paid
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="downpayment">Downpayment Required</Label>
                    <Input
                      id="downpayment"
                      type="number"
                      value={payToOwnData.downpayment}
                      onChange={(e) => setPayToOwnData({
                        ...payToOwnData,
                        downpayment: parseInt(e.target.value) || 0
                      })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="installmentAmount">Installment Amount</Label>
                    <Input
                      id="installmentAmount"
                      type="number"
                      value={payToOwnData.installmentAmount}
                      onChange={(e) => setPayToOwnData({
                        ...payToOwnData,
                        installmentAmount: parseInt(e.target.value) || 0
                      })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="totalInstallments">Number of Installments</Label>
                    <Input
                      id="totalInstallments"
                      type="number"
                      value={payToOwnData.totalInstallments}
                      onChange={(e) => setPayToOwnData({
                        ...payToOwnData,
                        totalInstallments: parseInt(e.target.value) || 0
                      })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="interestRate">Interest Rate (%)</Label>
                    <Input
                      id="interestRate"
                      type="number"
                      step="0.1"
                      value={payToOwnData.interestRate}
                      onChange={(e) => setPayToOwnData({
                        ...payToOwnData,
                        interestRate: parseFloat(e.target.value) || 0
                      })}
                    />
                  </div>
                </div>

                <div className="bg-secondary/50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar className="h-4 w-4" />
                    <span className="font-medium">Contract Summary</span>
                  </div>
                  <div className="text-sm space-y-1">
                    <div>Total Property Value: {formatCurrency(propertyValue)}</div>
                    <div>Downpayment: {formatCurrency(payToOwnData.downpayment)}</div>
                    <div>Per Installment: {formatCurrency(payToOwnData.installmentAmount)}</div>
                    <div>Total Installments: {payToOwnData.totalInstallments}</div>
                    <div>Interest Rate: {payToOwnData.interestRate}% per annum</div>
                  </div>
                </div>

                <Button 
                  onClick={handleCreatePayToOwn} 
                  className="w-full" 
                  disabled={loading}
                >
                  <DollarSign className="h-4 w-4 mr-2" />
                  Create Pay-to-Own Contract
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};