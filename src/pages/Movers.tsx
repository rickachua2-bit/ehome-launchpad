import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Truck, MapPin, Clock, Package } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';

const Movers = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleBookMovers = () => {
    navigate('/logistics');
  };

  const handleGetQuote = () => {
    navigate('/logistics');
    toast({
      title: "Get Your Quote",
      description: "Fill out the form to get a personalized moving quote from verified providers.",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Truck className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold mb-4">Logistics & Movers</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Professional moving services with real-time tracking and trusted movers
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <Card className="hover:shadow-lg transition-shadow duration-300 cursor-pointer" onClick={handleBookMovers}>
            <CardHeader className="text-center">
              <Truck className="w-12 h-12 text-primary mx-auto mb-4" />
              <CardTitle>Book Movers</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center">
                Connect with verified professional movers in your area
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow duration-300">
            <CardHeader className="text-center">
              <MapPin className="w-12 h-12 text-accent mx-auto mb-4" />
              <CardTitle>Live Tracking</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center">
                Track your belongings in real-time during the moving process
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow duration-300">
            <CardHeader className="text-center">
              <Package className="w-12 h-12 text-secondary mx-auto mb-4" />
              <CardTitle>Packing Services</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center">
                Professional packing and unpacking services available
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="text-center space-x-4">
          <Button 
            onClick={handleBookMovers}
            size="lg"
            className="px-8"
          >
            <Truck className="w-4 h-4 mr-2" />
            Book Movers Now
          </Button>
          <Button 
            variant="outline" 
            size="lg"
            onClick={handleGetQuote}
            className="px-8"
          >
            <Clock className="w-4 h-4 mr-2" />
            Get Quote
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Movers;