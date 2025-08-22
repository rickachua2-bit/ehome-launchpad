import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CreditCard, Calculator, Bell, DollarSign } from 'lucide-react';

const Payments = () => {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-accent/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <CreditCard className="w-10 h-10 text-accent" />
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold mb-4">Rent & Mortgage Payments</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Seamless payment solutions with automated reminders and mortgage calculators
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          <Card className="card-elevated">
            <CardHeader className="text-center">
              <CreditCard className="w-12 h-12 text-primary mx-auto mb-4" />
              <CardTitle>Payment Gateway</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center">
                Secure online payments for rent and mortgage with multiple payment options
              </p>
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardHeader className="text-center">
              <Bell className="w-12 h-12 text-accent mx-auto mb-4" />
              <CardTitle>Auto Reminders</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center">
                Never miss a payment with automated SMS and email reminders
              </p>
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardHeader className="text-center">
              <Calculator className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <CardTitle>Mortgage Calculator</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center">
                Calculate monthly payments, interest rates, and loan terms instantly
              </p>
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardHeader className="text-center">
              <DollarSign className="w-12 h-12 text-green-600 mx-auto mb-4" />
              <CardTitle>Pay-to-Own Option</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center">
                Flexible rent-to-own programs to help you build equity
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="text-center">
          <Button className="btn-primary mr-4">
            Make a Payment
          </Button>
          <Button variant="outline" className="btn-outline-primary">
            Calculate Mortgage
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Payments;