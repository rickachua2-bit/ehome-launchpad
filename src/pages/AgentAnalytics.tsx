import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  TrendingUp, 
  Users, 
  Calendar,
  DollarSign,
  Home,
  Target,
  FileText,
  Download,
  Eye,
  Phone,
  MessageSquare
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { ModernStatsCard } from '@/components/shared/ModernStatsCard';

// Mock data - replace with actual data from hooks
const monthlyEarnings = [
  { month: 'Jan', earnings: 45000, inspections: 12 },
  { month: 'Feb', earnings: 52000, inspections: 15 },
  { month: 'Mar', earnings: 48000, inspections: 13 },
  { month: 'Apr', earnings: 61000, inspections: 18 },
  { month: 'May', earnings: 55000, inspections: 16 },
  { month: 'Jun', earnings: 67000, inspections: 20 },
];

const conversionFunnel = [
  { name: 'New Leads', count: 150, fill: 'hsl(var(--primary))' },
  { name: 'Contacted', count: 112, fill: 'hsl(var(--primary))' },
  { name: 'Inspection', count: 90, fill: 'hsl(var(--primary))' },
  { name: 'Negotiation', count: 60, fill: 'hsl(var(--primary))' },
  { name: 'Closed', count: 38, fill: 'hsl(var(--primary))' },
];

const propertyTypes = [
  { name: 'For Sale', value: 45, fill: 'hsl(var(--primary))' },
  { name: 'For Rent', value: 30, fill: 'hsl(var(--secondary))' },
  { name: 'Service Apartments', value: 15, fill: 'hsl(var(--accent))' },
  { name: 'Rent-to-Own', value: 10, fill: 'hsl(var(--muted))' },
];

const topProperties = [
  { id: 1, name: '3BR Apartment - Victoria Island', views: 245, leads: 18, inquiries: 12, conversions: 3 },
  { id: 2, name: '2BR Flat - Lekki Phase 1', views: 189, leads: 14, inquiries: 9, conversions: 2 },
  { id: 3, name: '4BR Duplex - Ikoyi', views: 156, leads: 11, inquiries: 7, conversions: 1 },
  { id: 4, name: '1BR Studio - Yaba', views: 134, leads: 9, inquiries: 6, conversions: 2 },
  { id: 5, name: '5BR Mansion - Banana Island', views: 98, leads: 6, inquiries: 4, conversions: 1 },
];

const recentActivities = [
  { id: 1, type: 'lead_created', client: 'John Doe', action: 'New lead created', time: '2 hours ago', property: '3BR Apartment - VI' },
  { id: 2, type: 'inspection_scheduled', client: 'Jane Smith', action: 'Inspection scheduled', time: '4 hours ago', property: '2BR Flat - Lekki' },
  { id: 3, type: 'negotiation_started', client: 'Mike Johnson', action: 'Started negotiation', time: '1 day ago', property: '4BR Duplex - Ikoyi' },
  { id: 4, type: 'deal_closed', client: 'Sarah Wilson', action: 'Deal closed successfully', time: '2 days ago', property: '1BR Studio - Yaba' },
];

const currentStats = {
  totalProperties: 47,
  totalLeads: 150,
  activeClients: 23,
  inspectionsScheduled: 8,
  dealsClosed: 12,
  monthlyEarnings: 67000,
  allTimeEarnings: 850000,
};

export default function AgentAnalytics() {
  const [selectedPeriod, setSelectedPeriod] = useState('this-month');
  const [selectedPropertyType, setSelectedPropertyType] = useState('all');

  const handleExportData = (format: 'pdf' | 'excel') => {
    // Implement export functionality
    console.log(`Exporting data as ${format}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analytics Dashboard</h1>
          <p className="text-muted-foreground">Track your performance and business metrics</p>
        </div>
        
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="this-week">This Week</SelectItem>
              <SelectItem value="this-month">This Month</SelectItem>
              <SelectItem value="last-month">Last Month</SelectItem>
              <SelectItem value="custom">Custom Range</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={selectedPropertyType} onValueChange={setSelectedPropertyType}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue placeholder="Property type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="sale">For Sale</SelectItem>
              <SelectItem value="rent">For Rent</SelectItem>
              <SelectItem value="service-apartment">Service Apartments</SelectItem>
              <SelectItem value="rent-to-own">Rent-to-Own</SelectItem>
            </SelectContent>
          </Select>
          
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => handleExportData('excel')}>
              <Download className="w-4 h-4 mr-2" />
              Export Excel
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleExportData('pdf')}>
              <FileText className="w-4 h-4 mr-2" />
              Export PDF
            </Button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 xl:grid-cols-7">
        <ModernStatsCard
          title="Properties Listed"
          value={currentStats.totalProperties.toString()}
          icon={Home}
          trend={{ value: 5, isPositive: true }}
          description="Active listings"
        />
        
        <ModernStatsCard
          title="Total Leads"
          value={currentStats.totalLeads.toString()}
          icon={Users}
          trend={{ value: 12, isPositive: true }}
          description="This month"
        />
        
        <ModernStatsCard
          title="Active Clients"
          value={currentStats.activeClients.toString()}
          icon={Target}
          trend={{ value: 8, isPositive: true }}
          description="In negotiation"
        />
        
        <ModernStatsCard
          title="Inspections"
          value={currentStats.inspectionsScheduled.toString()}
          icon={Calendar}
          trend={{ value: 3, isPositive: true }}
          description="Scheduled"
        />
        
        <ModernStatsCard
          title="Deals Closed"
          value={currentStats.dealsClosed.toString()}
          icon={TrendingUp}
          trend={{ value: 2, isPositive: true }}
          description="This month"
        />
        
        <ModernStatsCard
          title="Monthly Earnings"
          value={`₦${(currentStats.monthlyEarnings / 1000).toFixed(0)}K`}
          icon={DollarSign}
          trend={{ value: 15, isPositive: true }}
          description="This month"
        />
        
        <ModernStatsCard
          title="All-Time Earnings"
          value={`₦${(currentStats.allTimeEarnings / 1000).toFixed(0)}K`}
          icon={DollarSign}
          description="Total commissions"
        />
      </div>

      {/* Charts and Analytics */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="earnings">Earnings</TabsTrigger>
          <TabsTrigger value="properties">Properties</TabsTrigger>
          <TabsTrigger value="leads">Leads</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Earnings Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Monthly Earnings Trend</CardTitle>
                <CardDescription>Revenue performance over the past 6 months</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={monthlyEarnings}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`₦${value}`, 'Earnings']} />
                    <Area 
                      type="monotone" 
                      dataKey="earnings" 
                      stroke="hsl(var(--primary))" 
                      fill="hsl(var(--primary))" 
                      fillOpacity={0.3}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Property Type Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Property Type Distribution</CardTitle>
                <CardDescription>Breakdown of your property listings</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={propertyTypes}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {propertyTypes.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Conversion Funnel */}
          <Card>
            <CardHeader>
              <CardTitle>Lead Conversion Funnel</CardTitle>
              <CardDescription>Track how leads move through your sales pipeline</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={conversionFunnel} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={120} />
                  <Tooltip formatter={(value, name) => [`${value} leads`, 'Count']} />
                  <Bar dataKey="count" fill="hsl(var(--primary))" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="earnings" className="space-y-6">
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Earnings Breakdown</CardTitle>
                <CardDescription>Detailed breakdown of your commission sources</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                    <div>
                      <p className="font-medium">Property Sales Commissions</p>
                      <p className="text-sm text-muted-foreground">12 completed sales</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-600">₦45,000</p>
                      <Badge variant="outline" className="mt-1">+15%</Badge>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                    <div>
                      <p className="font-medium">Rental Commissions</p>
                      <p className="text-sm text-muted-foreground">8 rental agreements</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-blue-600">₦18,000</p>
                      <Badge variant="outline" className="mt-1">+8%</Badge>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                    <div>
                      <p className="font-medium">Consultation Fees</p>
                      <p className="text-sm text-muted-foreground">15 consultations</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-purple-600">₦4,000</p>
                      <Badge variant="outline" className="mt-1">+5%</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="properties" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Property Performance</CardTitle>
              <CardDescription>Performance metrics for your listed properties</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="p-4 bg-muted/30 rounded-lg">
                    <h4 className="font-medium text-sm mb-1">Avg. Days on Market</h4>
                    <p className="text-2xl font-bold text-primary">24 days</p>
                    <p className="text-xs text-muted-foreground">3 days faster than avg</p>
                  </div>
                  
                  <div className="p-4 bg-muted/30 rounded-lg">
                    <h4 className="font-medium text-sm mb-1">Client Satisfaction</h4>
                    <p className="text-2xl font-bold text-green-600">4.8/5</p>
                    <p className="text-xs text-muted-foreground">Based on 23 reviews</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="leads" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Lead Sources</CardTitle>
              <CardDescription>Where your leads are coming from</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { source: 'Website', leads: 45, conversion: '28%' },
                  { source: 'Referrals', leads: 32, conversion: '35%' },
                  { source: 'Social Media', leads: 28, conversion: '22%' },
                  { source: 'Direct Inquiries', leads: 25, conversion: '40%' },
                  { source: 'Partner Network', leads: 20, conversion: '30%' },
                ].map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{item.source}</p>
                      <p className="text-sm text-muted-foreground">{item.leads} leads</p>
                    </div>
                    <div className="text-right">
                      <Badge variant="outline">{item.conversion}</Badge>
                      <p className="text-xs text-muted-foreground mt-1">conversion rate</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Detailed Tables */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Top Performing Properties */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Home className="w-5 h-5" />
              Top Performing Properties
            </CardTitle>
            <CardDescription>Properties with highest engagement and conversions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topProperties.slice(0, 5).map((property) => (
                <div key={property.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/30 transition-colors">
                  <div className="flex-1">
                    <p className="font-medium text-sm">{property.name}</p>
                    <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {property.views} views
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {property.leads} leads
                      </span>
                      <span className="flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" />
                        {property.conversions} deals
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant={property.conversions > 2 ? "default" : "secondary"}>
                      {property.conversions} conversions
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Client Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Recent Client Activity
            </CardTitle>
            <CardDescription>Latest interactions and lead activities</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 p-3 border rounded-lg hover:bg-muted/30 transition-colors">
                  <div className="mt-1">
                    {activity.type === 'lead_created' && <Users className="w-4 h-4 text-blue-500" />}
                    {activity.type === 'inspection_scheduled' && <Calendar className="w-4 h-4 text-green-500" />}
                    {activity.type === 'negotiation_started' && <MessageSquare className="w-4 h-4 text-orange-500" />}
                    {activity.type === 'deal_closed' && <TrendingUp className="w-4 h-4 text-green-600" />}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm">{activity.client}</p>
                    <p className="text-xs text-muted-foreground">{activity.action}</p>
                    <p className="text-xs text-muted-foreground mt-1">{activity.property}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}