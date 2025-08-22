import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Zap, Droplets, Wifi, Receipt } from 'lucide-react';

const Utilities = () => {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-orange-600/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Zap className="w-10 h-10 text-orange-600" />
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold mb-4">Utilities & Bills</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Manage and pay all your utility bills in one convenient platform
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          <Card className="card-elevated">
            <CardHeader className="text-center">
              <Zap className="w-12 h-12 text-primary mx-auto mb-4" />
              <CardTitle>Electricity</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center">
                Pay electricity bills and monitor energy consumption
              </p>
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardHeader className="text-center">
              <Droplets className="w-12 h-12 text-accent mx-auto mb-4" />
              <CardTitle>Water</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center">
                Water bill payments with usage tracking and alerts
              </p>
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardHeader className="text-center">
              <Wifi className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <CardTitle>Internet</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center">
                Compare and pay internet service provider bills
              </p>
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardHeader className="text-center">
              <Receipt className="w-12 h-12 text-green-600 mx-auto mb-4" />
              <CardTitle>All Bills</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center">
                Centralized billing dashboard for all utility payments
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="text-center">
          <Button className="btn-primary mr-4">
            Pay Bills Now
          </Button>
          <Button variant="outline" className="btn-outline-primary">
            View Usage Reports
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Utilities;