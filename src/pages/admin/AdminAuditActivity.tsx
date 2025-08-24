import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from "recharts";
import { 
  Activity, 
  Users, 
  Search, 
  Filter, 
  TrendingUp, 
  Clock, 
  Eye, 
  MousePointer, 
  Smartphone, 
  Monitor, 
  Globe,
  MapPin,
  Calendar,
  Download
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

const realtimeActivity = [
  {
    id: 1,
    user: "John Doe",
    avatar: "/avatars/john.jpg",
    action: "Viewed property listing",
    target: "3-bedroom apartment in Victoria Island",
    timestamp: "2 minutes ago",
    location: "Lagos, Nigeria",
    device: "Desktop",
    status: "online"
  },
  {
    id: 2,
    user: "Sarah Agent",
    avatar: "/avatars/sarah.jpg",
    action: "Updated property status",
    target: "Property #12345",
    timestamp: "5 minutes ago",
    location: "Abuja, Nigeria",
    device: "Mobile",
    status: "online"
  },
  {
    id: 3,
    user: "Mike Admin",
    avatar: "/avatars/mike.jpg",
    action: "Approved inspection booking",
    target: "Booking #IB-2024-001",
    timestamp: "8 minutes ago",
    location: "Port Harcourt, Nigeria",
    device: "Desktop",
    status: "online"
  },
  {
    id: 4,
    user: "Lisa Vendor",
    avatar: "/avatars/lisa.jpg",
    action: "Added new service listing",
    target: "Home Cleaning Service",
    timestamp: "12 minutes ago",
    location: "Kano, Nigeria",
    device: "Tablet",
    status: "away"
  },
  {
    id: 5,
    user: "David User",
    avatar: "/avatars/david.jpg",
    action: "Completed payment",
    target: "Rent payment for Feb 2024",
    timestamp: "15 minutes ago",
    location: "Ibadan, Nigeria",
    device: "Mobile",
    status: "offline"
  }
];

const activityData = [
  { time: "00:00", users: 45, actions: 120, pageViews: 340 },
  { time: "04:00", users: 32, actions: 89, pageViews: 234 },
  { time: "08:00", users: 158, actions: 456, pageViews: 1240 },
  { time: "12:00", users: 245, actions: 678, pageViews: 1890 },
  { time: "16:00", users: 198, actions: 589, pageViews: 1650 },
  { time: "20:00", users: 167, actions: 445, pageViews: 1320 }
];

const userTypeActivity = [
  { type: "End Users", count: 1250, color: "#3b82f6", percentage: 68 },
  { type: "Agents", count: 285, color: "#10b981", percentage: 15 },
  { type: "Vendors", count: 180, color: "#f59e0b", percentage: 10 },
  { type: "Admins", count: 65, color: "#8b5cf6", percentage: 4 },
  { type: "Logistics", count: 55, color: "#ef4444", percentage: 3 }
];

const topPages = [
  { page: "Property Listings", views: 12500, uniqueViews: 8900, avgTime: "3:45" },
  { page: "Property Details", views: 9800, uniqueViews: 7200, avgTime: "5:20" },
  { page: "Agent Profiles", views: 6500, uniqueViews: 4800, avgTime: "2:30" },
  { page: "Search Results", views: 5900, uniqueViews: 4200, avgTime: "4:15" },
  { page: "Dashboard", views: 4200, uniqueViews: 2800, avgTime: "8:30" }
];

const deviceStats = [
  { device: "Mobile", percentage: 65, count: 1195 },
  { device: "Desktop", percentage: 28, count: 515 },
  { device: "Tablet", percentage: 7, count: 129 }
];

const locationData = [
  { city: "Lagos", users: 540, percentage: 35 },
  { city: "Abuja", users: 380, percentage: 25 },
  { city: "Port Harcourt", users: 245, percentage: 16 },
  { city: "Kano", users: 189, percentage: 12 },
  { city: "Ibadan", users: 156, percentage: 10 },
  { city: "Others", users: 98, percentage: 6 }
];

export default function AdminAuditActivity() {
  const { toast } = useToast();
  const [selectedTimeframe, setSelectedTimeframe] = useState("24h");

  const handleExportActivity = () => {
    toast({
      title: "Export Started",
      description: "Activity report is being generated. Download will begin shortly.",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "online": return "bg-green-500";
      case "away": return "bg-yellow-500";
      case "offline": return "bg-gray-400";
      default: return "bg-gray-400";
    }
  };

  const getDeviceIcon = (device: string) => {
    switch (device.toLowerCase()) {
      case "mobile": return <Smartphone className="h-4 w-4" />;
      case "tablet": return <Smartphone className="h-4 w-4" />;
      default: return <Monitor className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Activity Monitoring</h1>
        <p className="text-muted-foreground">Real-time user activity tracking and behavioral analytics</p>
      </div>

      {/* Activity Overview Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="h-5 w-5 text-blue-600" />
              <span className="text-sm font-medium">Active Users</span>
            </div>
            <div className="text-2xl font-bold">1,847</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+12%</span> from yesterday
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <MousePointer className="h-5 w-5 text-green-600" />
              <span className="text-sm font-medium">Page Views</span>
            </div>
            <div className="text-2xl font-bold">24,567</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+8%</span> from yesterday
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="h-5 w-5 text-orange-600" />
              <span className="text-sm font-medium">Avg. Session</span>
            </div>
            <div className="text-2xl font-bold">4:23</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-red-600">-5%</span> from yesterday
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="h-5 w-5 text-purple-600" />
              <span className="text-sm font-medium">Actions/Hour</span>
            </div>
            <div className="text-2xl font-bold">1,249</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+15%</span> from yesterday
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="realtime" className="space-y-6">
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="realtime">Real-time Activity</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="users">User Behavior</TabsTrigger>
            <TabsTrigger value="locations">Geographic</TabsTrigger>
          </TabsList>
          
          <div className="flex items-center gap-2">
            <Select value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Timeframe" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1h">Last Hour</SelectItem>
                <SelectItem value="24h">Last 24h</SelectItem>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={handleExportActivity}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>

        <TabsContent value="realtime" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Real-time Activity Feed */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Live Activity Feed
                  <Badge variant="outline" className="ml-auto">Live</Badge>
                </CardTitle>
                <CardDescription>
                  Real-time user actions and platform interactions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[400px] pr-4">
                  <div className="space-y-4">
                    {realtimeActivity.map((activity) => (
                      <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50">
                        <div className="relative">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={activity.avatar} />
                            <AvatarFallback>{activity.user.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                          </Avatar>
                          <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${getStatusColor(activity.status)}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium truncate">{activity.user}</p>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              {getDeviceIcon(activity.device)}
                              <span>{activity.device}</span>
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground">{activity.action}</p>
                          <p className="text-xs text-blue-600 truncate">{activity.target}</p>
                          <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                            <MapPin className="h-3 w-3" />
                            <span>{activity.location}</span>
                            <span>•</span>
                            <span>{activity.timestamp}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Activity Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Activity Summary</CardTitle>
                <CardDescription>Current activity metrics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Online Users</span>
                    <span className="font-medium">847</span>
                  </div>
                  <Progress value={68} className="h-2" />
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Active Sessions</span>
                    <span className="font-medium">1,245</span>
                  </div>
                  <Progress value={82} className="h-2" />
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Page Views/Min</span>
                    <span className="font-medium">156</span>
                  </div>
                  <Progress value={45} className="h-2" />
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>API Requests/Min</span>
                    <span className="font-medium">1,890</span>
                  </div>
                  <Progress value={92} className="h-2" />
                </div>

                <div className="pt-4 space-y-3 border-t">
                  <h4 className="font-semibold text-sm">Top Actions (Last Hour)</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Property Views</span>
                      <span>2,456</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Search Queries</span>
                      <span>1,289</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Profile Updates</span>
                      <span>345</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Bookings</span>
                      <span>89</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          {/* Activity Timeline Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Activity Timeline</CardTitle>
              <CardDescription>User activity patterns over the last 24 hours</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={activityData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="users" 
                      stroke="#3b82f6" 
                      strokeWidth={2}
                      name="Active Users"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="actions" 
                      stroke="#10b981" 
                      strokeWidth={2}
                      name="Actions"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="pageViews" 
                      stroke="#f59e0b" 
                      strokeWidth={2}
                      name="Page Views"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Top Pages */}
          <Card>
            <CardHeader>
              <CardTitle>Most Visited Pages</CardTitle>
              <CardDescription>Page performance and engagement metrics</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Page</TableHead>
                    <TableHead>Views</TableHead>
                    <TableHead>Unique Views</TableHead>
                    <TableHead>Avg. Time</TableHead>
                    <TableHead>Engagement</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topPages.map((page, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{page.page}</TableCell>
                      <TableCell>{page.views.toLocaleString()}</TableCell>
                      <TableCell>{page.uniqueViews.toLocaleString()}</TableCell>
                      <TableCell>{page.avgTime}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={(page.uniqueViews / page.views) * 100} className="h-2 w-16" />
                          <span className="text-xs">
                            {Math.round((page.uniqueViews / page.views) * 100)}%
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* User Types */}
            <Card>
              <CardHeader>
                <CardTitle>User Type Activity</CardTitle>
                <CardDescription>Activity breakdown by user role</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {userTypeActivity.map((type, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{type.type}</span>
                        <span className="text-sm text-muted-foreground">
                          {type.count.toLocaleString()} ({type.percentage}%)
                        </span>
                      </div>
                      <Progress value={type.percentage} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Device Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Device Usage</CardTitle>
                <CardDescription>Activity by device type</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {deviceStats.map((device, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="flex items-center gap-3">
                      {getDeviceIcon(device.device)}
                      <span className="font-medium">{device.device}</span>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">{device.percentage}%</div>
                      <div className="text-sm text-muted-foreground">{device.count} users</div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="locations" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Geographic Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Geographic Activity
                </CardTitle>
                <CardDescription>User activity by location</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {locationData.map((location, index) => (
                    <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                      <div className="flex items-center gap-3">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{location.city}</span>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold">{location.users}</div>
                        <div className="text-sm text-muted-foreground">{location.percentage}%</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Location Insights */}
            <Card>
              <CardHeader>
                <CardTitle>Location Insights</CardTitle>
                <CardDescription>Geographic trends and patterns</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <h4 className="font-semibold text-blue-900 mb-2">Top Growth Region</h4>
                  <p className="text-sm text-blue-700">Lagos shows 23% growth in activity this week</p>
                </div>
                
                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <h4 className="font-semibold text-green-900 mb-2">Highest Engagement</h4>
                  <p className="text-sm text-green-700">Abuja users have the longest average session time (6:45)</p>
                </div>
                
                <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <h4 className="font-semibold text-orange-900 mb-2">Expansion Opportunity</h4>
                  <p className="text-sm text-orange-700">Low activity in Kaduna and Benin suggests growth potential</p>
                </div>
                
                <div className="pt-4 border-t">
                  <h4 className="font-semibold mb-3">Peak Activity Times by Region</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Lagos:</span>
                      <span className="text-muted-foreground">2:00 PM - 6:00 PM</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Abuja:</span>
                      <span className="text-muted-foreground">10:00 AM - 2:00 PM</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Port Harcourt:</span>
                      <span className="text-muted-foreground">12:00 PM - 4:00 PM</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}