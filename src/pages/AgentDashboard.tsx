import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Building, 
  Plus, 
  Eye, 
  MessageSquare, 
  DollarSign, 
  TrendingUp, 
  Calendar,
  Users,
  Star,
  Crown,
  BarChart3,
  Clock,
  CheckCircle,
  AlertCircle,
  Flag,
  Shield
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { AgentPropertyStatusManager } from '@/components/AgentPropertyStatusManager';
import { AgentTrustBadge } from '@/components/AgentTrustBadge';
import { useAgentTrust } from '@/hooks/useAgentTrust';

const AgentDashboard = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const { getPendingRemindersCount, getOverdueRemindersCount } = useAgentTrust();

  // Mock data - in real app, this would come from API calls
  const myListings = [
    {
      id: 'b3c2d7ca-5f2b-44b5-882a-791972019332',
      title: 'Modern 3BR Apartment in Victoria Island',
      price: 15000000,
      status: 'active',
      views: 234,
      inquiries: 12,
      featured: true,
      daysListed: 15
    },
    {
      id: 'd3ba6e32-b8fc-4931-b6cf-09da66da2adf',
      title: '4BR Duplex for Sale in Lekki',
      price: 35000000,
      status: 'pending',
      views: 89,
      inquiries: 5,
      featured: false,
      daysListed: 8
    },
    {
      id: 'fe7ccc0e-7f09-4bf4-bb24-8aae2a185ba4',
      title: '2BR Apartment - Pay-to-Own',
      price: 8500000,
      status: 'sold',
      views: 567,
      inquiries: 28,
      featured: true,
      daysListed: 45
    }
  ];

  const recentInquiries = [
    {
      id: 1,
      propertyTitle: '4BR Duplex in Victoria Island',
      buyerName: 'John Smith',
      message: 'Interested in scheduling a viewing this weekend',
      time: '2 hours ago',
      status: 'unread'
    },
    {
      id: 2,
      propertyTitle: '2BR Apartment in Lekki Phase 1',
      buyerName: 'Sarah Johnson',
      message: 'What is the final price for cash payment?',
      time: '5 hours ago',
      status: 'replied'
    }
  ];

  const stats = [
    {
      title: 'Active Listings',
      value: '12',
      change: '+3 this month',
      icon: Building,
      color: 'text-blue-600'
    },
    {
      title: 'Total Views',
      value: '1,234',
      change: '+15% this week',
      icon: Eye,
      color: 'text-green-600'
    },
    {
      title: 'Inquiries',
      value: '45',
      change: '+8 new',
      icon: MessageSquare,
      color: 'text-purple-600'
    },
    {
      title: 'Revenue (30 days)',
      value: '₦2.4M',
      change: '+22%',
      icon: DollarSign,
      color: 'text-emerald-600'
    }
  ];

  const subscriptionStatus = {
    plan: 'Pro',
    listingsUsed: 8,
    listingsLimit: 20,
    renewalDate: '2024-02-15',
    features: ['Unlimited photos', 'Featured listings', 'Analytics dashboard', 'Priority support']
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'sold': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Welcome Section */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Agent Dashboard</h1>
            <p className="text-muted-foreground">
              Welcome back, {profile?.full_name}! Manage your property listings and grow your business.
            </p>
          </div>
          <div className="flex items-center gap-4">
            {/* Trust Badge */}
            <AgentTrustBadge />
            {/* Status Reminders Alert */}
            {(getPendingRemindersCount() > 0 || getOverdueRemindersCount() > 0) && (
              <Card className="border-orange-200 bg-orange-50">
                <CardContent className="p-3">
                  <div className="flex items-center gap-2">
                    <Flag className="h-4 w-4 text-orange-600" />
                    <div className="text-sm">
                      <span className="font-medium text-orange-800">
                        {getOverdueRemindersCount() > 0 
                          ? `${getOverdueRemindersCount()} overdue property updates`
                          : `${getPendingRemindersCount()} pending property updates`
                        }
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground">{stat.change}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Subscription Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Crown className="h-5 w-5 text-yellow-500" />
            Subscription Status - {subscriptionStatus.plan} Plan
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center">
            <span>Listings Used</span>
            <span className="font-medium">
              {subscriptionStatus.listingsUsed} / {subscriptionStatus.listingsLimit}
            </span>
          </div>
          <Progress 
            value={(subscriptionStatus.listingsUsed / subscriptionStatus.listingsLimit) * 100} 
            className="w-full"
          />
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Renews on {subscriptionStatus.renewalDate}</span>
            <Button variant="outline" size="sm">
              Upgrade Plan
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2">
            {subscriptionStatus.features.map((feature, index) => (
              <div key={index} className="flex items-center gap-2 text-sm">
                <CheckCircle className="h-4 w-4 text-green-500" />
                {feature}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Button asChild className="h-20 flex-col">
          <Link to="/dashboard/properties/new">
            <Plus className="h-6 w-6 mb-2" />
            Add New Listing
          </Link>
        </Button>
        <Button variant="outline" asChild className="h-20 flex-col">
          <Link to="/dashboard/messages">
            <MessageSquare className="h-6 w-6 mb-2" />
            View Messages
          </Link>
        </Button>
        <Button variant="outline" asChild className="h-20 flex-col">
          <Link to="/analytics">
            <BarChart3 className="h-6 w-6 mb-2" />
            Analytics
          </Link>
        </Button>
      </div>

      <Tabs defaultValue="listings" className="space-y-4">
        <TabsList>
          <TabsTrigger value="listings">My Listings</TabsTrigger>
          <TabsTrigger value="inquiries">Recent Inquiries</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="property-status">
            Property Status
            {(getPendingRemindersCount() > 0 || getOverdueRemindersCount() > 0) && (
              <Badge variant="destructive" className="ml-2 text-xs px-1.5 py-0.5">
                {getOverdueRemindersCount() + getPendingRemindersCount()}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="listings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Property Listings</CardTitle>
              <CardDescription>
                Manage your active property listings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {myListings.map((listing) => (
                  <Card key={listing.id}>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <h3 className="font-medium">{listing.title}</h3>
                            {listing.featured && (
                              <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                                <Star className="h-3 w-3 mr-1" />
                                Featured
                              </Badge>
                            )}
                            <Badge className={getStatusColor(listing.status)}>
                              {listing.status}
                            </Badge>
                          </div>
                          <p className="text-lg font-bold text-primary">
                            ₦{listing.price.toLocaleString()}
                          </p>
                          <div className="flex gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Eye className="h-4 w-4" />
                              {listing.views} views
                            </span>
                            <span className="flex items-center gap-1">
                              <MessageSquare className="h-4 w-4" />
                              {listing.inquiries} inquiries
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              {listing.daysListed} days listed
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => navigate(`/dashboard/properties/edit/${listing.id}`)}
                          >
                            Edit
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => navigate(`/dashboard/properties/${listing.id}`)}
                          >
                            View
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="inquiries" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Inquiries</CardTitle>
              <CardDescription>
                Messages from potential buyers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentInquiries.map((inquiry) => (
                  <Card key={inquiry.id}>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium">{inquiry.buyerName}</h4>
                            <Badge variant={inquiry.status === 'unread' ? 'default' : 'secondary'}>
                              {inquiry.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Re: {inquiry.propertyTitle}
                          </p>
                          <p className="text-sm">{inquiry.message}</p>
                          <p className="text-xs text-muted-foreground">{inquiry.time}</p>
                        </div>
                        <Button variant="outline" size="sm">
                          Reply
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Monthly Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Properties Listed</span>
                    <span className="font-medium">5</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Properties Sold</span>
                    <span className="font-medium">2</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Commission</span>
                    <span className="font-medium">₦850,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Average Days to Sell</span>
                    <span className="font-medium">32 days</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Market Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-green-500" />
                    <span className="text-sm">Property views up 15% this month</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-yellow-500" />
                    <span className="text-sm">Average time to sell increased by 5 days</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm">Your response rate is 98% (Excellent!)</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Trust Score Details */}
            <div className="md:col-span-2">
              <AgentTrustBadge showDetails={true} />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="property-status" className="space-y-4">
          <AgentPropertyStatusManager />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AgentDashboard;