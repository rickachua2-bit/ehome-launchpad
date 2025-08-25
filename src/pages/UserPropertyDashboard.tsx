import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { PropertyListingCard } from '@/components/PropertyListingCard';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { 
  Home, 
  TrendingUp, 
  Calendar, 
  DollarSign,
  Trophy,
  Clock,
  AlertTriangle,
  Bell,
  Target,
  CreditCard,
  FileText,
  Heart
} from 'lucide-react';

// Mock data - In real app, this would come from API
const mockUserProperties = {
  rentals: [
    {
      id: '1',
      property: {
        id: 'prop1',
        title: 'Modern 2BR Apartment in Lekki',
        description: 'Beautiful modern apartment with stunning views',
        location: 'Lekki Phase 1, Lagos',
        images: ['/placeholder.svg'],
        price: 450000,
        property_type: 'apartment',
        availability: 'for_rent',
        listing_type: 'for_rent',
        amenities: ['Swimming Pool', 'Gym', 'Parking'],
        is_verified: true,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z',
        rent_details: {
          rent_amount: 450000,
          payment_frequency: 'monthly',
          security_deposit: 900000
        }
      },
      contract: {
        id: 'rent1',
        type: 'rent' as const,
        next_payment_date: '2024-12-01',
        next_payment_amount: 450000,
        status: 'active'
      }
    }
  ],
  purchases: [
    {
      id: '2',
      property: {
        id: 'prop2',
        title: '4BR Duplex in Victoria Island',
        description: 'Spacious duplex in prime location',
        location: 'Victoria Island, Lagos',
        images: ['/placeholder.svg'],
        price: 85000000,
        property_type: 'duplex',
        availability: 'for_sale',
        listing_type: 'for_sale',
        amenities: ['Garden', 'Security', 'Generator'],
        is_verified: true,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z',
        sale_details: {
          sale_price: 85000000
        }
      },
      contract: null
    }
  ],
  rentToOwn: [
    {
      id: '3',
      property: {
        id: 'prop3',
        title: '3BR House in Ikeja',
        description: 'Family-friendly house with modern amenities',
        location: 'Ikeja GRA, Lagos',
        images: ['/placeholder.svg'],
        price: 35000000,
        property_type: 'house',
        availability: 'rent_to_own',
        listing_type: 'rent_to_own',
        amenities: ['Parking', 'Garden', 'Security'],
        is_verified: true,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z',
        rent_to_own_details: {
          monthly_rent: 380000,
          equity_percentage: 40,
          duration_years: 5
        }
      },
      contract: {
        id: 'rto1',
        type: 'rent_to_own' as const,
        progress: 32.5,
        next_payment_date: '2024-12-01',
        next_payment_amount: 380000,
        equity_accumulated: 11375000,
        status: 'active'
      }
    }
  ],
  payToOwn: [
    {
      id: '4',
      property: {
        id: 'prop4',
        title: 'Luxury Condo in Ikoyi',
        description: 'Premium luxury condominium with world-class facilities',
        location: 'Ikoyi, Lagos',
        images: ['/placeholder.svg'],
        price: 25000000,
        property_type: 'apartment',
        availability: 'pay_to_own',
        listing_type: 'pay_to_own',
        amenities: ['Concierge', 'Pool', 'Gym', 'Security'],
        is_verified: true,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z',
        pay_to_own_details: {
          down_payment_percentage: 20,
          installment_duration_months: 12,
          interest_rate_3_months: 0,
          interest_rate_6_months: 5,
          interest_rate_12_months: 10
        }
      },
      contract: {
        id: 'pto1',
        type: 'pay_to_own' as const,
        installments_paid: 7,
        total_installments: 12,
        remaining_balance: 10416667,
        next_payment_date: '2024-12-01',
        next_payment_amount: 2083333,
        status: 'active'
      }
    }
  ]
};

export const UserPropertyDashboard = () => {
  const { user } = useCustomAuth();
  const [showCelebration, setShowCelebration] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  const userInfo = {
    name: user?.name || "User",
    firstName: user?.name?.split(' ')[0] || "User"
  };

  // Calculate stats
  const totalProperties = Object.values(mockUserProperties).flat().length;
  const activeContracts = Object.values(mockUserProperties).flat().filter(p => p.contract?.status === 'active').length;
  const totalEquityBuilt = mockUserProperties.rentToOwn.reduce((sum, p) => sum + (p.contract?.equity_accumulated || 0), 0);
  
  const upcomingPayments = Object.values(mockUserProperties).flat()
    .filter(p => p.contract?.next_payment_date)
    .map(p => ({
      property: p.property.title,
      amount: p.contract?.next_payment_amount || 0,
      date: p.contract?.next_payment_date,
      type: p.contract?.type
    }))
    .sort((a, b) => new Date(a.date!).getTime() - new Date(b.date!).getTime())
    .slice(0, 3);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const handlePropertyAction = (propertyId: string, actionType: string) => {
    console.log(`Action ${actionType} for property ${propertyId}`);
    // Handle different actions here
    if (actionType === 'pay_rent' || actionType === 'pay_installment') {
      // Redirect to payment flow
    }
  };

  const renderMilestoneAlert = (progress: number, title: string) => {
    const milestones = [25, 50, 75, 100];
    const achievedMilestone = milestones.find(m => progress >= m && progress < m + 5);
    
    if (achievedMilestone) {
      return (
        <Alert className="border-green-200 bg-green-50">
          <Trophy className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            🎉 Congratulations! You've reached {achievedMilestone}% ownership of {title}
            {achievedMilestone === 100 && " - You now own this property!"}
          </AlertDescription>
        </Alert>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">My Properties 🏠</h1>
        <p className="text-muted-foreground">
          Track your rentals, purchases, and ownership progress
        </p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Properties</p>
                <p className="text-2xl font-bold">{totalProperties}</p>
              </div>
              <Home className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Contracts</p>
                <p className="text-2xl font-bold">{activeContracts}</p>
              </div>
              <FileText className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Equity Built</p>
                <p className="text-2xl font-bold">{formatPrice(totalEquityBuilt)}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Next Payment</p>
                <p className="text-2xl font-bold">
                  {upcomingPayments[0] ? formatPrice(upcomingPayments[0].amount) : '₦0'}
                </p>
              </div>
              <Calendar className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="rentals">
            My Rentals ({mockUserProperties.rentals.length})
          </TabsTrigger>
          <TabsTrigger value="purchases">
            Purchases ({mockUserProperties.purchases.length})
          </TabsTrigger>
          <TabsTrigger value="rent-to-own">
            Rent-to-Own ({mockUserProperties.rentToOwn.length})
          </TabsTrigger>
          <TabsTrigger value="pay-to-own">
            Pay-to-Own ({mockUserProperties.payToOwn.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Upcoming Payments */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Upcoming Payments
              </CardTitle>
            </CardHeader>
            <CardContent>
              {upcomingPayments.length > 0 ? (
                <div className="space-y-3">
                  {upcomingPayments.map((payment, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div>
                        <p className="font-medium">{payment.property}</p>
                        <p className="text-sm text-muted-foreground">Due: {payment.date}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">{formatPrice(payment.amount)}</p>
                        <Badge variant="outline" className="text-xs">
                          {payment.type?.replace('_', '-')}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  No upcoming payments
                </p>
              )}
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
                  <div className="p-2 bg-green-100 rounded-full">
                    <CreditCard className="w-4 h-4 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">Rent payment processed</p>
                    <p className="text-xs text-muted-foreground">Modern 2BR Apartment - 2 days ago</p>
                  </div>
                  <span className="text-sm font-medium">₦450,000</span>
                </div>
                
                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
                  <div className="p-2 bg-purple-100 rounded-full">
                    <TrendingUp className="w-4 h-4 text-purple-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">Equity milestone reached</p>
                    <p className="text-xs text-muted-foreground">25% ownership achieved - 1 week ago</p>
                  </div>
                  <Trophy className="w-4 h-4 text-orange-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rentals" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">🏠 My Rentals</h2>
            <Badge variant="secondary">{mockUserProperties.rentals.length} Active</Badge>
          </div>
          
          {mockUserProperties.rentals.map((rental) => (
            <PropertyListingCard
              key={rental.id}
              property={rental.property}
              userContract={rental.contract}
              onAction={() => handlePropertyAction(rental.property.id, 'pay_rent')}
            />
          ))}
        </TabsContent>

        <TabsContent value="purchases" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">🏢 My Purchases</h2>
            <Badge variant="secondary">{mockUserProperties.purchases.length} Owned</Badge>
          </div>
          
          {mockUserProperties.purchases.map((purchase) => (
            <PropertyListingCard
              key={purchase.id}
              property={purchase.property}
              userContract={purchase.contract}
            />
          ))}
        </TabsContent>

        <TabsContent value="rent-to-own" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">🔄 Rent-to-Own Properties</h2>
            <Badge variant="secondary">{mockUserProperties.rentToOwn.length} Building Equity</Badge>
          </div>
          
          {mockUserProperties.rentToOwn.map((rto) => (
            <div key={rto.id} className="space-y-4">
              {renderMilestoneAlert(rto.contract?.progress || 0, rto.property.title)}
              <PropertyListingCard
                property={rto.property}
                userContract={rto.contract}
                onAction={() => handlePropertyAction(rto.property.id, 'make_payment')}
              />
            </div>
          ))}
        </TabsContent>

        <TabsContent value="pay-to-own" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">💳 Pay-to-Own Properties</h2>
            <Badge variant="secondary">{mockUserProperties.payToOwn.length} In Progress</Badge>
          </div>
          
          {mockUserProperties.payToOwn.map((pto) => (
            <PropertyListingCard
              key={pto.id}
              property={pto.property}
              userContract={pto.contract}
              onAction={() => handlePropertyAction(pto.property.id, 'pay_installment')}
            />
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
};