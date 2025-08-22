import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Camera, FileText, Phone } from 'lucide-react';

const Insurance = () => {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-red-600/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Shield className="w-10 h-10 text-red-600" />
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold mb-4">Insurance & Security</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Comprehensive insurance solutions and security systems for your peace of mind
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          <Card className="card-elevated">
            <CardHeader className="text-center">
              <Shield className="w-12 h-12 text-primary mx-auto mb-4" />
              <CardTitle>Property Insurance</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center">
                Protect your property with comprehensive insurance coverage
              </p>
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardHeader className="text-center">
              <FileText className="w-12 h-12 text-accent mx-auto mb-4" />
              <CardTitle>Claims Processing</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center">
                Fast and easy insurance claims with digital documentation
              </p>
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardHeader className="text-center">
              <Camera className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <CardTitle>CCTV Systems</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center">
                Professional security camera installation and monitoring
              </p>
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardHeader className="text-center">
              <Phone className="w-12 h-12 text-green-600 mx-auto mb-4" />
              <CardTitle>24/7 Support</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center">
                Round-the-clock customer support for all your security needs
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="text-center">
          <Button className="btn-primary mr-4">
            Get Insurance Quote
          </Button>
          <Button variant="outline" className="btn-outline-primary">
            View Security Systems
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Insurance;