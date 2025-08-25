import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Truck, MapPin, Calendar, Clock, User, Phone, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";

const UserLogistics = () => {
  const navigate = useNavigate();
  // Mock bookings data
  const movingBookings = [
    {
      id: 1,
      type: "Home Moving",
      from: "Victoria Island, Lagos",
      to: "Lekki, Lagos",
      date: "2024-02-20",
      time: "09:00 AM",
      status: "confirmed",
      provider: "Swift Movers",
      rating: 4.8,
      price: 85000,
      vehicle: "Large Truck"
    }
  ];

  const serviceBookings = [
    {
      id: 1,
      service: "Plumbing",
      provider: "Expert Plumbers",
      date: "2024-02-18",
      time: "02:00 PM",
      status: "completed",
      rating: 4.5,
      price: 15000,
      description: "Fix kitchen sink leak"
    },
    {
      id: 2,
      service: "Electrical",
      provider: "PowerFix Electricians",
      date: "2024-02-25",
      time: "10:00 AM",
      status: "pending",
      rating: 4.7,
      price: 20000,
      description: "Install ceiling fan"
    }
  ];

  const availableServices = [
    { name: "Plumbing", icon: "🔧", price: "From ₦10,000" },
    { name: "Electrical", icon: "⚡", price: "From ₦15,000" },
    { name: "Carpentry", icon: "🔨", price: "From ₦20,000" },
    { name: "Cleaning", icon: "🧽", price: "From ₦8,000" },
    { name: "Painting", icon: "🎨", price: "From ₦25,000" },
    { name: "HVAC", icon: "❄️", price: "From ₦30,000" }
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500';
      case 'confirmed':
        return 'bg-blue-500';
      case 'pending':
        return 'bg-yellow-500';
      case 'in-progress':
        return 'bg-purple-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Logistics & Services</h1>
        <p className="text-muted-foreground">Manage your moving services and home service bookings</p>
      </div>

      <Tabs defaultValue="movers" className="space-y-4">
        <TabsList>
          <TabsTrigger value="movers">Moving Services</TabsTrigger>
          <TabsTrigger value="home-services">Home Services</TabsTrigger>
          <TabsTrigger value="book-service">Book New Service</TabsTrigger>
        </TabsList>

        <TabsContent value="movers" className="space-y-4">
          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button className="h-20 flex flex-col items-center justify-center gap-2" onClick={() => navigate('/dashboard/user/logistics/book-movers')}>
              <Truck className="h-6 w-6" />
              <span>Book Movers</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col items-center justify-center gap-2" onClick={() => navigate('/dashboard/user/logistics/track')}>
              <MapPin className="h-6 w-6" />
              <span>Track Moving</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col items-center justify-center gap-2" onClick={() => navigate('/dashboard/user/logistics/schedule')}>
              <Calendar className="h-6 w-6" />
              <span>Schedule Moving</span>
            </Button>
          </div>

          {/* Active Bookings */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Active Moving Bookings</h3>
            {movingBookings.map((booking) => (
              <Card key={booking.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h4 className="font-semibold text-lg">{booking.type}</h4>
                      <p className="text-muted-foreground">{booking.provider}</p>
                      <div className="flex items-center mt-1">
                        <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
                        <span className="text-sm">{booking.rating}</span>
                      </div>
                    </div>
                    <Badge className={`${getStatusColor(booking.status)} text-white`}>
                      {booking.status}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-muted-foreground">From</p>
                      <p className="font-medium">{booking.from}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">To</p>
                      <p className="font-medium">{booking.to}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Date & Time</p>
                      <p className="font-medium">{new Date(booking.date).toLocaleDateString()} at {booking.time}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Vehicle</p>
                      <p className="font-medium">{booking.vehicle}</p>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-primary">{formatCurrency(booking.price)}</span>
                    <div className="flex gap-2">
                      <Button variant="outline" onClick={() => navigate(`/dashboard/user/logistics/track/${booking.id}`)}>Track Progress</Button>
                      <Button variant="outline" onClick={() => navigate(`/dashboard/user/logistics/contact/${booking.id}`)}>Contact Provider</Button>
                      <Button onClick={() => navigate(`/dashboard/user/logistics/${booking.id}`)}>View Details</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {movingBookings.length === 0 && (
              <Card>
                <CardContent className="text-center py-12">
                  <Truck className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No active moving bookings</h3>
                  <p className="text-muted-foreground mb-4">
                    Book professional movers for your next relocation
                  </p>
                  <Button onClick={() => navigate('/dashboard/user/logistics/book-movers')}>Book Movers Now</Button>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="home-services" className="space-y-4">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Service Bookings</h3>
            {serviceBookings.map((booking) => (
              <Card key={booking.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h4 className="font-semibold text-lg">{booking.service}</h4>
                      <p className="text-muted-foreground">{booking.provider}</p>
                      <p className="text-sm text-muted-foreground mt-1">{booking.description}</p>
                      <div className="flex items-center mt-2">
                        <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
                        <span className="text-sm">{booking.rating}</span>
                      </div>
                    </div>
                    <Badge className={`${getStatusColor(booking.status)} text-white`}>
                      {booking.status}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                      <span>{new Date(booking.date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
                      <span>{booking.time}</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-primary">{formatCurrency(booking.price)}</span>
                    <div className="flex gap-2">
                      {booking.status === 'completed' && (
                        <Button variant="outline" onClick={() => navigate(`/dashboard/user/logistics/rate/${booking.id}`)}>Rate Service</Button>
                      )}
                      <Button variant="outline" onClick={() => navigate(`/dashboard/user/logistics/contact/${booking.id}`)}>Contact Provider</Button>
                      <Button onClick={() => navigate(`/dashboard/user/logistics/service/${booking.id}`)}>View Details</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="book-service" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Available Home Services</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {availableServices.map((service) => (
                  <Card key={service.name} className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="p-6 text-center">
                      <div className="text-4xl mb-4">{service.icon}</div>
                      <h3 className="font-semibold text-lg mb-2">{service.name}</h3>
                      <p className="text-muted-foreground mb-4">{service.price}</p>
                      <Button className="w-full" onClick={() => navigate(`/dashboard/user/logistics/book-service/${service.name.toLowerCase()}`)}>Book Now</Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Moving Services</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <Truck className="h-12 w-12 text-primary mx-auto mb-4" />
                    <h3 className="font-semibold text-lg mb-2">Local Moving</h3>
                    <p className="text-muted-foreground mb-4">Within the same city</p>
                    <p className="text-lg font-bold text-primary mb-4">From ₦50,000</p>
                    <Button className="w-full" onClick={() => navigate('/dashboard/user/logistics/book-movers?type=local')}>Book Moving Service</Button>
                  </CardContent>
                </Card>

                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <MapPin className="h-12 w-12 text-primary mx-auto mb-4" />
                    <h3 className="font-semibold text-lg mb-2">Interstate Moving</h3>
                    <p className="text-muted-foreground mb-4">Between different states</p>
                    <p className="text-lg font-bold text-primary mb-4">From ₦150,000</p>
                    <Button className="w-full" onClick={() => navigate('/dashboard/user/logistics/book-movers?type=interstate')}>Book Moving Service</Button>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default UserLogistics;