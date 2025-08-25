import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, MapPin, DollarSign, FileText, Clock, CheckCircle, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { usePayToOwn } from "@/hooks/usePayToOwn";

const UserRentals = () => {
  const navigate = useNavigate();
  const { contracts: payToOwnContracts, loading: payToOwnLoading, formatCurrency: formatPayToOwnCurrency } = usePayToOwn();
  
  // Mock rental data
  const activeRentals = [
    {
      id: 1,
      property: "3 Bedroom Apartment in Victoria Island",
      location: "Victoria Island, Lagos",
      monthlyRent: 250000,
      nextDue: "2024-02-15",
      status: "active",
      leaseStart: "2023-02-15",
      leaseEnd: "2024-02-15"
    }
  ];

  const purchases = [
    {
      id: 1,
      property: "4 Bedroom Duplex in Lekki",
      location: "Lekki, Lagos",
      totalPrice: 150000000,
      amountPaid: 75000000,
      status: "in_progress",
      purchaseType: "installment"
    }
  ];

  const rentToOwnProperties = [
    {
      id: 1,
      property: "2 Bedroom Flat in Ikeja",
      location: "Ikeja, Lagos",
      monthlyPayment: 180000,
      totalPrice: 25000000,
      amountPaid: 1800000,
      remainingMonths: 48,
      status: "active"
    }
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Rentals & Purchases</h1>
        <p className="text-muted-foreground">Track your ongoing rent payments and property purchases</p>
      </div>

      <Tabs defaultValue="rentals" className="space-y-4">
        <TabsList>
          <TabsTrigger value="rentals">Active Rentals</TabsTrigger>
          <TabsTrigger value="purchases">Purchases</TabsTrigger>
          <TabsTrigger value="rent-to-own">Rent-to-Own</TabsTrigger>
          <TabsTrigger value="pay-to-own">Pay-to-Own</TabsTrigger>
          <TabsTrigger value="service-apartments">Service Apartments</TabsTrigger>
        </TabsList>

        <TabsContent value="rentals" className="space-y-4">
          {activeRentals.length > 0 ? (
            activeRentals.map((rental) => (
              <Card key={rental.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{rental.property}</CardTitle>
                      <div className="flex items-center text-muted-foreground mt-1">
                        <MapPin className="h-4 w-4 mr-1" />
                        {rental.location}
                      </div>
                    </div>
                    <Badge variant="default">Active</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="flex items-center">
                      <DollarSign className="h-4 w-4 mr-2 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">Monthly Rent</p>
                        <p className="font-semibold">{formatCurrency(rental.monthlyRent)}</p>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">Next Due</p>
                        <p className="font-semibold">{new Date(rental.nextDue).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <FileText className="h-4 w-4 mr-2 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">Lease Period</p>
                        <p className="font-semibold">
                          {new Date(rental.leaseStart).toLocaleDateString()} - {new Date(rental.leaseEnd).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={() => navigate('/dashboard/user/wallet')}>Pay Rent</Button>
                    <Button variant="outline" onClick={() => navigate(`/dashboard/user/rentals/${rental.id}`)}>View Details</Button>
                    <Button variant="outline">Download Receipt</Button>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No active rentals</h3>
                <p className="text-muted-foreground mb-4">
                  You don't have any active rental properties at the moment
                </p>
                <Button onClick={() => navigate('/dashboard/user/properties')}>Browse Properties</Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="purchases" className="space-y-4">
          {purchases.length > 0 ? (
            purchases.map((purchase) => (
              <Card key={purchase.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{purchase.property}</CardTitle>
                      <div className="flex items-center text-muted-foreground mt-1">
                        <MapPin className="h-4 w-4 mr-1" />
                        {purchase.location}
                      </div>
                    </div>
                    <Badge variant="secondary">In Progress</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Purchase Progress</span>
                      <span className="text-sm font-medium">
                        {Math.round((purchase.amountPaid / purchase.totalPrice) * 100)}%
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full" 
                        style={{ width: `${(purchase.amountPaid / purchase.totalPrice) * 100}%` }}
                      ></div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Total Price</p>
                        <p className="font-semibold">{formatCurrency(purchase.totalPrice)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Amount Paid</p>
                        <p className="font-semibold">{formatCurrency(purchase.amountPaid)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Remaining</p>
                        <p className="font-semibold">{formatCurrency(purchase.totalPrice - purchase.amountPaid)}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button onClick={() => navigate('/dashboard/user/wallet')}>Make Payment</Button>
                    <Button variant="outline" onClick={() => navigate(`/dashboard/user/rentals/purchase/${purchase.id}`)}>View Contract</Button>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <CheckCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No purchases in progress</h3>
                <p className="text-muted-foreground mb-4">
                  You don't have any ongoing property purchases
                </p>
                <Button onClick={() => navigate('/dashboard/user/properties?type=sale')}>Browse Properties for Sale</Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="rent-to-own" className="space-y-4">
          {rentToOwnProperties.length > 0 ? (
            rentToOwnProperties.map((property) => (
              <Card key={property.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{property.property}</CardTitle>
                      <div className="flex items-center text-muted-foreground mt-1">
                        <MapPin className="h-4 w-4 mr-1" />
                        {property.location}
                      </div>
                    </div>
                    <Badge variant="default">Active</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Ownership Progress</span>
                      <span className="text-sm font-medium">
                        {Math.round((property.amountPaid / property.totalPrice) * 100)}%
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full" 
                        style={{ width: `${(property.amountPaid / property.totalPrice) * 100}%` }}
                      ></div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Monthly Payment</p>
                        <p className="font-semibold">{formatCurrency(property.monthlyPayment)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Total Paid</p>
                        <p className="font-semibold">{formatCurrency(property.amountPaid)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Remaining Months</p>
                        <p className="font-semibold">{property.remainingMonths}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Property Value</p>
                        <p className="font-semibold">{formatCurrency(property.totalPrice)}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button onClick={() => navigate('/dashboard/user/wallet')}>Make Payment</Button>
                    <Button variant="outline" onClick={() => navigate(`/dashboard/user/rentals/rent-to-own/${property.id}`)}>View Agreement</Button>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No rent-to-own properties</h3>
                <p className="text-muted-foreground mb-4">
                  Start your path to homeownership with our rent-to-own program
                </p>
                <Button onClick={() => navigate('/dashboard/user/properties?type=rent-to-own')}>Explore Rent-to-Own</Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="pay-to-own" className="space-y-4">
          {payToOwnLoading ? (
            <Card>
              <CardContent className="text-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading your pay-to-own contracts...</p>
              </CardContent>
            </Card>
          ) : payToOwnContracts.length > 0 ? (
            payToOwnContracts.map((contract) => {
              const paymentProgress = (contract.total_paid / contract.property_value) * 100;
              const remainingAmount = contract.property_value - contract.total_paid;
              const statusBadge = contract.status === 'active' ? 'default' : 
                                contract.status === 'completed' ? 'secondary' : 'destructive';
              
              return (
                <Card key={contract.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">Property #{contract.property_id?.toString().slice(-8) || 'Unknown'}</CardTitle>
                        <div className="flex items-center text-muted-foreground mt-1">
                          <MapPin className="h-4 w-4 mr-1" />
                          Location not specified
                        </div>
                      </div>
                      <Badge variant={statusBadge as any}>
                        {contract.status === 'active' ? 'Active' : 
                         contract.status === 'completed' ? 'Completed' : 'Inactive'}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Payment Progress</span>
                        <span className="text-sm font-medium">
                          {Math.round(paymentProgress)}%
                        </span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full" 
                          style={{ width: `${paymentProgress}%` }}
                        ></div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="flex items-center">
                          <TrendingUp className="h-4 w-4 mr-2 text-muted-foreground" />
                          <div>
                            <p className="text-sm text-muted-foreground">Property Value</p>
                            <p className="font-semibold">{formatPayToOwnCurrency(contract.property_value)}</p>
                          </div>
                        </div>
                        <div className="flex items-center">
                          <DollarSign className="h-4 w-4 mr-2 text-muted-foreground" />
                          <div>
                            <p className="text-sm text-muted-foreground">Total Paid</p>
                            <p className="font-semibold">{formatPayToOwnCurrency(contract.total_paid)}</p>
                          </div>
                        </div>
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                          <div>
                            <p className="text-sm text-muted-foreground">Monthly Installment</p>
                            <p className="font-semibold">{formatPayToOwnCurrency(contract.installment_amount)}</p>
                          </div>
                        </div>
                        <div className="flex items-center">
                          <FileText className="h-4 w-4 mr-2 text-muted-foreground" />
                          <div>
                            <p className="text-sm text-muted-foreground">Remaining</p>
                            <p className="font-semibold">{formatPayToOwnCurrency(remainingAmount)}</p>
                          </div>
                        </div>
                      </div>
                      {contract.next_payment_due && (
                        <div className="bg-muted/50 p-3 rounded-lg">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">Next Payment Due</span>
                            <span className="text-sm font-medium">
                              {new Date(contract.next_payment_due).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 mt-4">
                      {contract.status === 'active' && (
                        <Button onClick={() => navigate('/dashboard/user/wallet')}>
                          Pay Installment
                        </Button>
                      )}
                      <Button variant="outline" onClick={() => navigate(`/dashboard/user/rentals/pay-to-own/${contract.id}`)}>
                        View Contract
                      </Button>
                      {contract.status === 'completed' && (
                        <Badge variant="secondary" className="ml-auto">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Property Owned
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No pay-to-own contracts</h3>
                <p className="text-muted-foreground mb-4">
                  Start building ownership through our pay-to-own program with flexible installment plans
                </p>
                <Button onClick={() => navigate('/dashboard/user/properties?type=pay-to-own')}>
                  Explore Pay-to-Own Options
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="service-apartments">
          <Card>
            <CardContent className="text-center py-12">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No service apartment bookings</h3>
              <p className="text-muted-foreground mb-4">
                Book furnished apartments for short-term stays
              </p>
              <Button onClick={() => navigate('/dashboard/user/properties?type=service-apartment')}>Browse Service Apartments</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default UserRentals;