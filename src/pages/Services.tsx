import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Wrench, Sofa, Star, Hammer } from 'lucide-react';

const Services = () => {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-purple-600/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Wrench className="w-10 h-10 text-purple-600" />
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold mb-4">Home Services & Furnishing</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Complete home solutions from furniture to handyman services with verified reviews
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          <Card className="card-elevated">
            <CardHeader className="text-center">
              <Sofa className="w-12 h-12 text-primary mx-auto mb-4" />
              <CardTitle>Furniture</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center">
                Quality furniture from trusted brands and local craftsmen
              </p>
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardHeader className="text-center">
              <Wrench className="w-12 h-12 text-accent mx-auto mb-4" />
              <CardTitle>Appliances</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center">
                Home appliances with installation and warranty services
              </p>
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardHeader className="text-center">
              <Hammer className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <CardTitle>Handyman</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center">
                Professional handyman services for repairs and maintenance
              </p>
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardHeader className="text-center">
              <Star className="w-12 h-12 text-green-600 mx-auto mb-4" />
              <CardTitle>Reviews</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center">
                Verified customer reviews and ratings for all services
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="text-center">
          <Button className="btn-primary mr-4">
            Browse Services
          </Button>
          <Button variant="outline" className="btn-outline-primary">
            Book Handyman
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Services;