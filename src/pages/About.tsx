import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Target, Award, Heart } from 'lucide-react';
import Footer from '@/components/Footer';
import Header from '@/components/Header';

const About = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl lg:text-5xl font-bold mb-4">About eHomes</h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            We are redefining real estate in Nigeria with disruptive technology. Our comprehensive super app brings together properties, 
            utilities, legal services, insurance, logistics, and more — making transactions safer, smarter, and more efficient.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          <Card className="card-elevated text-center">
            <CardHeader>
              <Users className="w-12 h-12 text-primary mx-auto mb-4" />
              <CardTitle>Our Team</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Experienced professionals from real estate, technology, and finance sectors
              </p>
            </CardContent>
          </Card>

          <Card className="card-elevated text-center">
            <CardHeader>
              <Target className="w-12 h-12 text-accent mx-auto mb-4" />
              <CardTitle>Our Mission</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Simplifying real estate transactions through innovative technology and trusted partnerships
              </p>
            </CardContent>
          </Card>

          <Card className="card-elevated text-center">
            <CardHeader>
              <Award className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <CardTitle>Our Achievement</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Recognized as a leading proptech platform with multiple industry awards
              </p>
            </CardContent>
          </Card>

          <Card className="card-elevated text-center">
            <CardHeader>
              <Heart className="w-12 h-12 text-red-600 mx-auto mb-4" />
              <CardTitle>Our Values</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Transparency, innovation, and customer-first approach in everything we do
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="bg-muted/30 rounded-3xl p-8 lg:p-12 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">Join the eHomes Family</h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Become part of our mission to transform real estate for everyone
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button className="btn-primary">
              Join Our Team
            </Button>
            <Button variant="outline" className="btn-outline-primary">
              Partner with Us
            </Button>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default About;