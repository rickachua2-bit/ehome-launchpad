import { useState, useEffect } from 'react';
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
  MessageSquare,
  BarChart3
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { ModernStatsCard } from '@/components/shared/ModernStatsCard';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { useProperties } from '@/hooks/useProperties';
import { supabase } from '@/integrations/supabase/client';

export default function AgentAnalytics() {
  const { user } = useCustomAuth();
  const { properties, loading: propertiesLoading } = useProperties();
  const [selectedPeriod, setSelectedPeriod] = useState('this-month');
  const [selectedPropertyType, setSelectedPropertyType] = useState('all');
  const [analytics, setAnalytics] = useState({
    totalProperties: 0,
    totalLeads: 0,
    activeClients: 0,
    inspectionsScheduled: 0,
    dealsClosed: 0,
    monthlyEarnings: 0,
    allTimeEarnings: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAnalytics = async () => {
      if (!user?.id) return;
      
      try {
        // Get agent's properties
        const agentProperties = properties?.filter(p => p.agent_id === user?.id) || [];
        
        // Get leads/conversations count
        const { data: conversations } = await supabase
          .from('conversations')
          .select('id')
          .or(`participant_1_id.eq.${user?.id},participant_2_id.eq.${user?.id}`);

        // Get inspection bookings
        const { data: inspections } = await supabase
          .from('inspection_bookings')
          .select('id, booking_status')
          .eq('agent_id', user?.id);

        setAnalytics({
          totalProperties: agentProperties.length,
          totalLeads: conversations?.length || 0,
          activeClients: conversations?.length || 0,
          inspectionsScheduled: inspections?.filter(i => i.booking_status === 'confirmed').length || 0,
          dealsClosed: inspections?.filter(i => i.booking_status === 'completed').length || 0,
          monthlyEarnings: 0, // Would need commission/earnings table
          allTimeEarnings: 0, // Would need commission/earnings table
        });
      } catch (error) {
        console.error('Error loading analytics:', error);
      } finally {
        setLoading(false);
      }
    };

    loadAnalytics();
  }, [user?.id, properties]);

  // Filter properties by type
  const filteredProperties = properties?.filter(p => {
    if (p.agent_id !== user?.id) return false;
    if (selectedPropertyType === 'all') return true;
    
    switch (selectedPropertyType) {
      case 'sale':
        return p.availability === 'for_sale';
      case 'rent':
        return p.availability === 'for_rent';
      case 'service-apartment':
        return p.property_type === 'service_apartment';
      case 'rent-to-own':
        return p.availability === 'pay_to_own';
      default:
        return true;
    }
  }) || [];

  // Calculate property type distribution from real data
  const propertyTypeDistribution = [
    { 
      name: 'For Sale', 
      value: filteredProperties.filter(p => p.availability === 'for_sale').length,
      fill: 'hsl(var(--primary))' 
    },
    { 
      name: 'For Rent', 
      value: filteredProperties.filter(p => p.availability === 'for_rent').length,
      fill: 'hsl(var(--secondary))' 
    },
    { 
      name: 'Service Apartments', 
      value: filteredProperties.filter(p => p.property_type === 'service_apartment').length,
      fill: 'hsl(var(--accent))' 
    },
    { 
      name: 'Rent-to-Own', 
      value: filteredProperties.filter(p => p.availability === 'pay_to_own').length,
      fill: 'hsl(var(--muted))' 
    },
  ].filter(item => item.value > 0);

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
          value={loading ? '...' : analytics.totalProperties.toString()}
          icon={Home}
          description="Active listings"
        />
        
        <ModernStatsCard
          title="Total Leads"
          value={loading ? '...' : analytics.totalLeads.toString()}
          icon={Users}
          description="Conversations"
        />
        
        <ModernStatsCard
          title="Active Clients"
          value={loading ? '...' : analytics.activeClients.toString()}
          icon={Target}
          description="In conversation"
        />
        
        <ModernStatsCard
          title="Inspections"
          value={loading ? '...' : analytics.inspectionsScheduled.toString()}
          icon={Calendar}
          description="Confirmed"
        />
        
        <ModernStatsCard
          title="Deals Closed"
          value={loading ? '...' : analytics.dealsClosed.toString()}
          icon={TrendingUp}
          description="Completed"
        />
        
        <ModernStatsCard
          title="Monthly Earnings"
          value="₦0"
          icon={DollarSign}
          description="Not available"
        />
        
        <ModernStatsCard
          title="All-Time Earnings"
          value="₦0"
          icon={DollarSign}
          description="Not available"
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
            {/* Earnings Chart - No Data Available */}
            <Card>
              <CardHeader>
                <CardTitle>Monthly Earnings Trend</CardTitle>
                <CardDescription>Revenue tracking not yet implemented</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                  <div className="text-center">
                    <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Earnings data not available</p>
                    <p className="text-sm mt-1">Connect payment system to view earnings</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Property Type Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Property Type Distribution</CardTitle>
                <CardDescription>Breakdown of your property listings</CardDescription>
              </CardHeader>
              <CardContent>
                {propertyTypeDistribution.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={propertyTypeDistribution}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {propertyTypeDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                    <div className="text-center">
                      <Home className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No properties listed</p>
                      <p className="text-sm mt-1">Add properties to see distribution</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Conversion Funnel - No Data Available */}
          <Card>
            <CardHeader>
              <CardTitle>Lead Conversion Funnel</CardTitle>
              <CardDescription>Lead tracking system not implemented</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                <div className="text-center">
                  <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Lead conversion data not available</p>
                  <p className="text-sm mt-1">Implement CRM system to track conversions</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="earnings" className="space-y-6">
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Earnings Breakdown</CardTitle>
                <CardDescription>Commission tracking not implemented</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-center h-[200px] text-muted-foreground">
                  <div className="text-center">
                    <DollarSign className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Earnings tracking not available</p>
                    <p className="text-sm mt-1">Set up commission system to view earnings breakdown</p>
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
              <CardDescription>Analytics for your property listings</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="p-4 bg-muted/30 rounded-lg">
                    <h4 className="font-medium text-sm mb-1">Total Properties</h4>
                    <p className="text-2xl font-bold text-primary">{analytics.totalProperties}</p>
                    <p className="text-xs text-muted-foreground">Active listings</p>
                  </div>
                  
                  <div className="p-4 bg-muted/30 rounded-lg">
                    <h4 className="font-medium text-sm mb-1">Performance Metrics</h4>
                    <p className="text-2xl font-bold text-green-600">N/A</p>
                    <p className="text-xs text-muted-foreground">Analytics not available</p>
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
              <CardDescription>Lead tracking system not implemented</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center h-[200px] text-muted-foreground">
                <div className="text-center">
                  <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Lead source tracking not available</p>
                  <p className="text-sm mt-1">Implement lead tracking to view sources and conversions</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Real Properties List */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Actual Properties */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Home className="w-5 h-5" />
              Your Properties
            </CardTitle>
            <CardDescription>Your current property listings</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {filteredProperties.length > 0 ? (
                filteredProperties.slice(0, 5).map((property) => (
                  <div key={property.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/30 transition-colors">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{property.title}</p>
                      <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                        <span>{property.property_type}</span>
                        <span>{property.availability}</span>
                        <span>₦{property.price?.toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant={property.is_verified ? "default" : "secondary"}>
                        {property.is_verified ? 'Verified' : 'Pending'}
                      </Badge>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Home className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No properties listed</p>
                  <p className="text-sm mt-1">Add your first property to start tracking analytics</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Performance Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Performance Summary
            </CardTitle>
            <CardDescription>Your agent performance metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-primary/5 rounded-lg">
                  <p className="text-2xl font-bold text-primary">{analytics.totalProperties}</p>
                  <p className="text-sm text-muted-foreground">Properties Listed</p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <p className="text-2xl font-bold text-green-600">{analytics.dealsClosed}</p>
                  <p className="text-sm text-muted-foreground">Deals Completed</p>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <p className="text-2xl font-bold text-blue-600">{analytics.totalLeads}</p>
                  <p className="text-sm text-muted-foreground">Total Conversations</p>
                </div>
                <div className="text-center p-4 bg-orange-50 rounded-lg">
                  <p className="text-2xl font-bold text-orange-600">{analytics.inspectionsScheduled}</p>
                  <p className="text-sm text-muted-foreground">Inspections Booked</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}