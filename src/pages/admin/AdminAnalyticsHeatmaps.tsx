import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, Activity, Clock, Users, Eye, Mouse, Smartphone, Monitor } from "lucide-react";

const geographicHeatmapData = [
  { location: "Lagos", users: 1240, properties: 456, intensity: 95 },
  { location: "Abuja", users: 890, properties: 342, intensity: 78 },
  { location: "Port Harcourt", users: 670, properties: 234, intensity: 65 },
  { location: "Kano", users: 520, properties: 189, intensity: 52 },
  { location: "Ibadan", users: 480, properties: 167, intensity: 48 },
  { location: "Benin City", users: 380, properties: 123, intensity: 38 },
  { location: "Kaduna", users: 320, properties: 98, intensity: 32 },
  { location: "Jos", users: 280, properties: 87, intensity: 28 }
];

const timeHeatmapData = [
  { hour: "00", mon: 12, tue: 8, wed: 15, thu: 10, fri: 18, sat: 25, sun: 20 },
  { hour: "04", mon: 5, tue: 3, wed: 7, thu: 4, fri: 8, sat: 12, sun: 9 },
  { hour: "08", mon: 45, tue: 42, wed: 48, thu: 44, fri: 52, sat: 35, sun: 28 },
  { hour: "12", mon: 78, tue: 75, wed: 82, thu: 79, fri: 85, sat: 65, sun: 55 },
  { hour: "16", mon: 92, tue: 89, wed: 95, thu: 91, fri: 98, sat: 72, sun: 68 },
  { hour: "20", mon: 65, tue: 62, wed: 68, thu: 66, fri: 75, sat: 85, sun: 78 }
];

const deviceHeatmapData = [
  { device: "Mobile", percentage: 68, sessions: 2240 },
  { device: "Desktop", percentage: 28, sessions: 920 },
  { device: "Tablet", percentage: 4, sessions: 132 }
];

const interactionHeatmapData = [
  { element: "Property Cards", clicks: 3420, views: 8900, engagement: 38.4 },
  { element: "Search Filters", clicks: 2890, views: 7200, engagement: 40.1 },
  { element: "Property Details", clicks: 2150, views: 4800, engagement: 44.8 },
  { element: "Contact Agent", clicks: 1890, views: 3200, engagement: 59.1 },
  { element: "Save Property", clicks: 1650, views: 5400, engagement: 30.6 },
  { element: "Map View", clicks: 1420, views: 3800, engagement: 37.4 },
  { element: "Price Filter", clicks: 1230, views: 2900, engagement: 42.4 },
  { element: "Location Filter", clicks: 1120, views: 2600, engagement: 43.1 }
];

export default function AdminAnalyticsHeatmaps() {
  const getIntensityColor = (intensity: number) => {
    if (intensity >= 80) return "bg-red-500";
    if (intensity >= 60) return "bg-orange-500";
    if (intensity >= 40) return "bg-yellow-500";
    if (intensity >= 20) return "bg-blue-500";
    return "bg-gray-300";
  };

  const getTimeIntensityColor = (value: number) => {
    const maxValue = 100;
    const intensity = (value / maxValue) * 100;
    if (intensity >= 80) return "bg-red-500";
    if (intensity >= 60) return "bg-orange-500";
    if (intensity >= 40) return "bg-yellow-500";
    if (intensity >= 20) return "bg-blue-500";
    return "bg-gray-200";
  };

  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Heatmap Analytics</h1>
        <p className="text-muted-foreground">Visualize user behavior, geographic patterns, and interaction hotspots</p>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Regions</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+2</span> new this month
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Peak Activity Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4:00 PM</div>
            <p className="text-xs text-muted-foreground">
              Weekdays: <span className="text-blue-600">16:00-17:00</span>
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Interaction</CardTitle>
            <Mouse className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Property Cards</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">3,420</span> clicks this week
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Mobile Traffic</CardTitle>
            <Smartphone className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">68%</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+5%</span> vs last month
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="geographic" className="space-y-4">
        <TabsList>
          <TabsTrigger value="geographic">Geographic</TabsTrigger>
          <TabsTrigger value="time-based">Time-based</TabsTrigger>
          <TabsTrigger value="interactions">Interactions</TabsTrigger>
          <TabsTrigger value="devices">Devices</TabsTrigger>
        </TabsList>

        <TabsContent value="geographic" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Geographic Activity Heatmap</CardTitle>
                <CardDescription>User activity intensity by location across Nigeria</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {geographicHeatmapData.map((location, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="flex items-center gap-3">
                      <div 
                        className={`w-4 h-4 rounded-full ${getIntensityColor(location.intensity)}`}
                        title={`Intensity: ${location.intensity}%`}
                      />
                      <div>
                        <p className="font-medium">{location.location}</p>
                        <p className="text-sm text-muted-foreground">
                          {location.users} users • {location.properties} properties
                        </p>
                      </div>
                    </div>
                    <Badge variant="secondary">{location.intensity}%</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Regional Distribution</CardTitle>
                <CardDescription>User concentration and property density by region</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-primary">Lagos</div>
                    <p className="text-sm text-muted-foreground">Highest Activity Region</p>
                    <div className="mt-2">
                      <div className="text-lg font-semibold">1,240 Users</div>
                      <div className="text-sm text-muted-foreground">456 Active Properties</div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Population Coverage</span>
                      <span className="font-semibold">34.2%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Market Penetration</span>
                      <span className="font-semibold">12.8%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Growth Rate</span>
                      <span className="font-semibold text-green-600">+18.5%</span>
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t">
                    <h4 className="font-semibold mb-3">Legend</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-500" />
                        <span className="text-sm">Very High (80%+)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-orange-500" />
                        <span className="text-sm">High (60-79%)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-yellow-500" />
                        <span className="text-sm">Medium (40-59%)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-blue-500" />
                        <span className="text-sm">Low (20-39%)</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="time-based" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Time-based Activity Heatmap</CardTitle>
              <CardDescription>User activity patterns by hour and day of the week</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr>
                      <th className="text-left p-2 font-medium">Time</th>
                      <th className="text-center p-2 font-medium">Mon</th>
                      <th className="text-center p-2 font-medium">Tue</th>
                      <th className="text-center p-2 font-medium">Wed</th>
                      <th className="text-center p-2 font-medium">Thu</th>
                      <th className="text-center p-2 font-medium">Fri</th>
                      <th className="text-center p-2 font-medium">Sat</th>
                      <th className="text-center p-2 font-medium">Sun</th>
                    </tr>
                  </thead>
                  <tbody>
                    {timeHeatmapData.map((row, index) => (
                      <tr key={index}>
                        <td className="p-2 font-medium">{row.hour}:00</td>
                        <td className="p-1">
                          <div className={`w-8 h-8 rounded flex items-center justify-center text-xs font-medium text-white ${getTimeIntensityColor(row.mon)}`}>
                            {row.mon}
                          </div>
                        </td>
                        <td className="p-1">
                          <div className={`w-8 h-8 rounded flex items-center justify-center text-xs font-medium text-white ${getTimeIntensityColor(row.tue)}`}>
                            {row.tue}
                          </div>
                        </td>
                        <td className="p-1">
                          <div className={`w-8 h-8 rounded flex items-center justify-center text-xs font-medium text-white ${getTimeIntensityColor(row.wed)}`}>
                            {row.wed}
                          </div>
                        </td>
                        <td className="p-1">
                          <div className={`w-8 h-8 rounded flex items-center justify-center text-xs font-medium text-white ${getTimeIntensityColor(row.thu)}`}>
                            {row.thu}
                          </div>
                        </td>
                        <td className="p-1">
                          <div className={`w-8 h-8 rounded flex items-center justify-center text-xs font-medium text-white ${getTimeIntensityColor(row.fri)}`}>
                            {row.fri}
                          </div>
                        </td>
                        <td className="p-1">
                          <div className={`w-8 h-8 rounded flex items-center justify-center text-xs font-medium text-white ${getTimeIntensityColor(row.sat)}`}>
                            {row.sat}
                          </div>
                        </td>
                        <td className="p-1">
                          <div className={`w-8 h-8 rounded flex items-center justify-center text-xs font-medium text-white ${getTimeIntensityColor(row.sun)}`}>
                            {row.sun}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              <div className="mt-4 p-4 bg-muted rounded-lg">
                <h4 className="font-semibold mb-2">Key Insights</h4>
                <ul className="text-sm space-y-1">
                  <li>• Peak activity: Weekdays 4:00-5:00 PM</li>
                  <li>• Weekend patterns: Higher activity on Saturday evenings</li>
                  <li>• Low activity: Early morning hours (12:00-8:00 AM)</li>
                  <li>• Friday shows highest overall engagement</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="interactions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>User Interaction Heatmap</CardTitle>
              <CardDescription>Click-through rates and engagement for different page elements</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {interactionHeatmapData.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <Eye className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{item.element}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <div className="text-sm font-semibold">{item.clicks.toLocaleString()}</div>
                        <div className="text-xs text-muted-foreground">Clicks</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-semibold">{item.views.toLocaleString()}</div>
                        <div className="text-xs text-muted-foreground">Views</div>
                      </div>
                      <div className="text-right min-w-[60px]">
                        <div className="text-sm font-semibold">{item.engagement}%</div>
                        <div className="text-xs text-muted-foreground">CTR</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="devices" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Device Usage Heatmap</CardTitle>
                <CardDescription>Traffic distribution across different device types</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {deviceHeatmapData.map((device, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {device.device === "Mobile" && <Smartphone className="h-5 w-5 text-blue-600" />}
                        {device.device === "Desktop" && <Monitor className="h-5 w-5 text-green-600" />}
                        {device.device === "Tablet" && <Activity className="h-5 w-5 text-orange-600" />}
                        <span className="font-medium">{device.device}</span>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold">{device.percentage}%</div>
                        <div className="text-xs text-muted-foreground">{device.sessions} sessions</div>
                      </div>
                    </div>
                    <div className="w-full bg-secondary rounded-full h-3">
                      <div 
                        className={`h-3 rounded-full ${
                          device.device === "Mobile" ? "bg-blue-600" :
                          device.device === "Desktop" ? "bg-green-600" : "bg-orange-600"
                        }`}
                        style={{ width: `${device.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Device Performance</CardTitle>
                <CardDescription>Performance metrics by device type</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Smartphone className="h-5 w-5 text-blue-600" />
                    <span className="font-semibold">Mobile</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="font-medium">Avg. Session</div>
                      <div className="text-muted-foreground">3m 24s</div>
                    </div>
                    <div>
                      <div className="font-medium">Bounce Rate</div>
                      <div className="text-muted-foreground">32.1%</div>
                    </div>
                  </div>
                </div>
                
                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Monitor className="h-5 w-5 text-green-600" />
                    <span className="font-semibold">Desktop</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="font-medium">Avg. Session</div>
                      <div className="text-muted-foreground">5m 18s</div>
                    </div>
                    <div>
                      <div className="font-medium">Bounce Rate</div>
                      <div className="text-muted-foreground">24.6%</div>
                    </div>
                  </div>
                </div>
                
                <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Activity className="h-5 w-5 text-orange-600" />
                    <span className="font-semibold">Tablet</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="font-medium">Avg. Session</div>
                      <div className="text-muted-foreground">4m 12s</div>
                    </div>
                    <div>
                      <div className="font-medium">Bounce Rate</div>
                      <div className="text-muted-foreground">28.9%</div>
                    </div>
                  </div>
                </div>
                
                <div className="pt-4 border-t">
                  <div className="flex gap-2">
                    <Select defaultValue="7d">
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="7d">Last 7 days</SelectItem>
                        <SelectItem value="30d">Last 30 days</SelectItem>
                        <SelectItem value="90d">Last 90 days</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button variant="outline" size="sm">
                      Export Data
                    </Button>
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