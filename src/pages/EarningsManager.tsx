import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, TrendingUp, DollarSign, Calendar, Download, Eye, BarChart3, PieChart, Truck, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface EarningsData {
  period: string;
  totalEarnings: number;
  bookings: number;
  avgPerBooking: number;
  status: 'paid' | 'pending' | 'processing';
}

interface BookingEarning {
  id: string;
  bookingRef: string;
  date: string;
  route: string;
  amount: number;
  commission: number;
  netEarnings: number;
  status: 'completed' | 'pending' | 'cancelled';
}

const EarningsManager = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [selectedPeriod, setSelectedPeriod] = useState('this-month');
  const [viewMode, setViewMode] = useState('overview');

  // Mock earnings data
  const monthlyEarnings: EarningsData[] = [
    {
      period: 'January 2024',
      totalEarnings: 285000,
      bookings: 24,
      avgPerBooking: 11875,
      status: 'paid'
    },
    {
      period: 'December 2023',
      totalEarnings: 320000,
      bookings: 28,
      avgPerBooking: 11429,
      status: 'paid'
    },
    {
      period: 'November 2023',
      totalEarnings: 275000,
      bookings: 22,
      avgPerBooking: 12500,
      status: 'paid'
    }
  ];

  // Mock booking earnings
  const bookingEarnings: BookingEarning[] = [
    {
      id: '1',
      bookingRef: 'LB20240115001',
      date: '2024-01-15',
      route: 'Victoria Island → Lekki',
      amount: 18500,
      commission: 1850,
      netEarnings: 16650,
      status: 'completed'
    },
    {
      id: '2',
      bookingRef: 'LB20240114002',
      date: '2024-01-14',
      route: 'Ikeja → Ajah',
      amount: 25000,
      commission: 2500,
      netEarnings: 22500,
      status: 'completed'
    },
    {
      id: '3',
      bookingRef: 'LB20240113003',
      date: '2024-01-13',
      route: 'Surulere → Maryland',
      amount: 15000,
      commission: 1500,
      netEarnings: 13500,
      status: 'pending'
    }
  ];

  // Current month summary
  const currentMonthStats = {
    totalEarnings: 285000,
    totalBookings: 24,
    pendingPayments: 45000,
    averagePerBooking: 11875,
    topRoute: 'Victoria Island → Lekki',
    bestDay: 'Friday'
  };

  const formatCurrency = (amount: number) => {
    return `₦${amount.toLocaleString()}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
      case 'paid':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'pending':
      case 'processing':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const downloadReport = () => {
    toast({
      title: 'Downloading Report',
      description: 'Your earnings report is being prepared for download'
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-6 px-4 max-w-7xl">
        <div className="flex items-center gap-4 mb-6">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => navigate('/dashboard/logistics')}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Button>
        </div>

        <div className="space-y-6">
          {/* Header Section */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold">Earnings Dashboard</h1>
              <p className="text-muted-foreground">Track your logistics earnings and financial performance</p>
            </div>
            <div className="flex gap-3">
              <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="this-week">This Week</SelectItem>
                  <SelectItem value="this-month">This Month</SelectItem>
                  <SelectItem value="last-month">Last Month</SelectItem>
                  <SelectItem value="this-quarter">This Quarter</SelectItem>
                  <SelectItem value="this-year">This Year</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={downloadReport} className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                Download Report
              </Button>
            </div>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Earnings</p>
                    <p className="text-3xl font-bold text-green-600">
                      {formatCurrency(currentMonthStats.totalEarnings)}
                    </p>
                  </div>
                  <div className="bg-green-100 p-3 rounded-full">
                    <DollarSign className="h-6 w-6 text-green-600" />
                  </div>
                </div>
                <div className="mt-2 flex items-center text-sm">
                  <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                  <span className="text-green-600">+12.5% from last month</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Bookings</p>
                    <p className="text-3xl font-bold">{currentMonthStats.totalBookings}</p>
                  </div>
                  <div className="bg-blue-100 p-3 rounded-full">
                    <Truck className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
                <div className="mt-2 flex items-center text-sm">
                  <TrendingUp className="h-4 w-4 text-blue-500 mr-1" />
                  <span className="text-blue-600">+8 from last month</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Avg per Booking</p>
                    <p className="text-3xl font-bold">
                      {formatCurrency(currentMonthStats.averagePerBooking)}
                    </p>
                  </div>
                  <div className="bg-purple-100 p-3 rounded-full">
                    <BarChart3 className="h-6 w-6 text-purple-600" />
                  </div>
                </div>
                <div className="mt-2 flex items-center text-sm">
                  <TrendingUp className="h-4 w-4 text-purple-500 mr-1" />
                  <span className="text-purple-600">+₦500 average</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Pending Payments</p>
                    <p className="text-3xl font-bold text-yellow-600">
                      {formatCurrency(currentMonthStats.pendingPayments)}
                    </p>
                  </div>
                  <div className="bg-yellow-100 p-3 rounded-full">
                    <Clock className="h-6 w-6 text-yellow-600" />
                  </div>
                </div>
                <div className="mt-2 text-sm text-muted-foreground">
                  Processing time: 2-3 days
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content Tabs */}
          <Tabs value={viewMode} onValueChange={setViewMode} className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="bookings">Booking Details</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
              <TabsTrigger value="payouts">Payouts</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <div className="grid lg:grid-cols-3 gap-6">
                {/* Monthly Performance */}
                <div className="lg:col-span-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Monthly Performance</CardTitle>
                      <CardDescription>Your earnings trend over the last 3 months</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {monthlyEarnings.map((month, index) => (
                          <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                            <div>
                              <p className="font-medium">{month.period}</p>
                              <p className="text-sm text-muted-foreground">
                                {month.bookings} bookings • Avg: {formatCurrency(month.avgPerBooking)}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-lg">{formatCurrency(month.totalEarnings)}</p>
                              <Badge className={getStatusColor(month.status)}>{month.status}</Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Quick Stats */}
                <div className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Performance Insights</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Top Performing Route</p>
                        <p className="font-semibold">{currentMonthStats.topRoute}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Best Day</p>
                        <p className="font-semibold">{currentMonthStats.bestDay}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Commission Rate</p>
                        <p className="font-semibold">10%</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Quick Actions</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <Button variant="outline" className="w-full justify-start">
                        <Eye className="h-4 w-4 mr-2" />
                        View Tax Documents
                      </Button>
                      <Button variant="outline" className="w-full justify-start">
                        <Calendar className="h-4 w-4 mr-2" />
                        Payment Schedule
                      </Button>
                      <Button variant="outline" className="w-full justify-start">
                        <PieChart className="h-4 w-4 mr-2" />
                        Earnings Breakdown
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="bookings" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Booking Earnings Details</CardTitle>
                  <CardDescription>Detailed breakdown of earnings from each booking</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {bookingEarnings.map((booking) => (
                      <div key={booking.id} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <p className="font-medium">{booking.bookingRef}</p>
                              <Badge className={getStatusColor(booking.status)}>{booking.status}</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">{booking.route}</p>
                            <p className="text-sm text-muted-foreground">{booking.date}</p>
                          </div>
                          <div className="text-right space-y-1">
                            <p className="font-bold">{formatCurrency(booking.netEarnings)}</p>
                            <p className="text-sm text-muted-foreground">
                              Gross: {formatCurrency(booking.amount)}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Commission: -{formatCurrency(booking.commission)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="analytics" className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Revenue Chart</CardTitle>
                    <CardDescription>Monthly revenue breakdown</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-muted/30 rounded-lg h-64 flex items-center justify-center border-2 border-dashed border-muted-foreground/25">
                      <div className="text-center">
                        <BarChart3 className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                        <p className="text-muted-foreground">Revenue analytics chart</p>
                        <p className="text-sm text-muted-foreground/75">Chart visualization here</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Route Performance</CardTitle>
                    <CardDescription>Earnings by route analysis</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-muted/30 rounded-lg h-64 flex items-center justify-center border-2 border-dashed border-muted-foreground/25">
                      <div className="text-center">
                        <PieChart className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                        <p className="text-muted-foreground">Route performance chart</p>
                        <p className="text-sm text-muted-foreground/75">Chart visualization here</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="payouts" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Payout History</CardTitle>
                  <CardDescription>Track your payment history and upcoming payouts</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">January 2024 Payout</p>
                        <p className="text-sm text-muted-foreground">Paid on Feb 1, 2024</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-green-600">{formatCurrency(285000)}</p>
                        <Badge className="bg-green-100 text-green-800">Paid</Badge>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">February 2024 Payout</p>
                        <p className="text-sm text-muted-foreground">Expected on Mar 1, 2024</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-yellow-600">{formatCurrency(45000)}</p>
                        <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default EarningsManager;