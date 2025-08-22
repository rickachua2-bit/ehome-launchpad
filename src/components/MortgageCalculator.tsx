import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Calculator, Home, Percent, Calendar, DollarSign } from 'lucide-react';

export const MortgageCalculator = () => {
  const [propertyPrice, setPropertyPrice] = useState<number>(25000000);
  const [downPayment, setDownPayment] = useState<number>(5000000);
  const [interestRate, setInterestRate] = useState<number>(15);
  const [loanTenure, setLoanTenure] = useState<number>(20);
  const [results, setResults] = useState<{
    monthlyPayment: number;
    totalPayment: number;
    totalInterest: number;
    loanAmount: number;
  } | null>(null);

  const calculateMortgage = () => {
    const loanAmount = propertyPrice - downPayment;
    const monthlyRate = interestRate / 100 / 12;
    const numberOfPayments = loanTenure * 12;

    if (monthlyRate === 0) {
      // No interest case
      const monthlyAmount = loanAmount / numberOfPayments;
      setResults({
        monthlyPayment: monthlyAmount,
        totalPayment: loanAmount + downPayment,
        totalInterest: 0,
        loanAmount,
      });
      return;
    }

    // Standard mortgage calculation
    const monthlyPayment = loanAmount * 
      (monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) /
      (Math.pow(1 + monthlyRate, numberOfPayments) - 1);

    const totalPayment = monthlyPayment * numberOfPayments + downPayment;
    const totalInterest = totalPayment - propertyPrice;

    setResults({
      monthlyPayment,
      totalPayment,
      totalInterest,
      loanAmount,
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const downPaymentPercentage = ((downPayment / propertyPrice) * 100).toFixed(1);

  return (
    <Card className="card-elevated">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="h-5 w-5 text-primary" />
          Mortgage Calculator
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Input Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="property-price" className="flex items-center gap-2">
              <Home className="h-4 w-4" />
              Property Price
            </Label>
            <Input
              id="property-price"
              type="number"
              value={propertyPrice}
              onChange={(e) => setPropertyPrice(Number(e.target.value))}
              placeholder="25,000,000"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="down-payment" className="flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Down Payment ({downPaymentPercentage}%)
            </Label>
            <Input
              id="down-payment"
              type="number"
              value={downPayment}
              onChange={(e) => setDownPayment(Number(e.target.value))}
              placeholder="5,000,000"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="interest-rate" className="flex items-center gap-2">
              <Percent className="h-4 w-4" />
              Annual Interest Rate (%)
            </Label>
            <Input
              id="interest-rate"
              type="number"
              step="0.1"
              value={interestRate}
              onChange={(e) => setInterestRate(Number(e.target.value))}
              placeholder="15"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="loan-tenure" className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Loan Tenure (Years)
            </Label>
            <Input
              id="loan-tenure"
              type="number"
              value={loanTenure}
              onChange={(e) => setLoanTenure(Number(e.target.value))}
              placeholder="20"
            />
          </div>
        </div>

        <Button onClick={calculateMortgage} className="w-full">
          <Calculator className="h-4 w-4 mr-2" />
          Calculate Mortgage
        </Button>

        {/* Results */}
        {results && (
          <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
            <h4 className="font-semibold text-lg">Calculation Results</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-background rounded-lg">
                <div className="text-sm text-muted-foreground">Monthly Payment</div>
                <div className="text-2xl font-bold text-primary">
                  {formatCurrency(results.monthlyPayment)}
                </div>
              </div>

              <div className="p-4 bg-background rounded-lg">
                <div className="text-sm text-muted-foreground">Loan Amount</div>
                <div className="text-xl font-semibold">
                  {formatCurrency(results.loanAmount)}
                </div>
              </div>

              <div className="p-4 bg-background rounded-lg">
                <div className="text-sm text-muted-foreground">Total Payment</div>
                <div className="text-xl font-semibold">
                  {formatCurrency(results.totalPayment)}
                </div>
              </div>

              <div className="p-4 bg-background rounded-lg">
                <div className="text-sm text-muted-foreground">Total Interest</div>
                <div className="text-xl font-semibold text-accent">
                  {formatCurrency(results.totalInterest)}
                </div>
              </div>
            </div>

            {/* Payment Breakdown */}
            <div className="space-y-2">
              <h5 className="font-medium">Payment Breakdown</h5>
              <div className="text-sm text-muted-foreground space-y-1">
                <div>• Down Payment: {formatCurrency(downPayment)} ({downPaymentPercentage}%)</div>
                <div>• Monthly Payment: {formatCurrency(results.monthlyPayment)} for {loanTenure} years</div>
                <div>• Total of {loanTenure * 12} monthly payments</div>
              </div>
            </div>

            {/* Placeholder for Bank Integration */}
            <div className="p-4 border border-dashed border-muted-foreground rounded-lg text-center">
              <div className="text-sm text-muted-foreground mb-2">
                Ready to apply for a mortgage?
              </div>
              <Button variant="outline" disabled>
                Connect with Banks (Coming Soon)
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};