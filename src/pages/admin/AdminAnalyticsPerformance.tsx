import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar } from "recharts";
import { Activity, Server, Zap, Clock, TrendingUp, AlertTriangle, CheckCircle, XCircle } from "lucide-react";

const responseTimeData = [
  { time: "00:00", api: 145, database: 89, server: 34 },
  { time: "04:00", api: 123, database: 76, server: 29 },
  { time: "08:00", api: 189, database: 112, server: 45 },
  { time: "12:00", api: 234, database: 134, server: 56 },
  { time: "16:00", api: 198, database: 98, server: 41 },
  { time: "20:00", api: 167, database: 87, server: 38 }
];

const throughputData = [
  { hour: "00:00", requests: 1200, errors: 12 },
  { hour: "04:00", requests: 800, errors: 8 },
  { hour: "08:00", requests: 2400, errors: 18 },
  { hour: "12:00", requests: 3200, errors: 25 },
  { hour: "16:00", requests: 2800, errors: 21 },
  { hour: "20:00", requests: 1800, errors: 14 }
];

const systemMetrics = [
  { metric: "CPU Usage", current: 68, threshold: 80, status: "good" },
  { metric: "Memory Usage", current: 72, threshold: 85, status: "good" },
  { metric: "Disk I/O", current: 45, threshold: 70, status: "good" },
  { metric: "Network", current: 89, threshold: 90, status: "warning" },
  { metric: "Database", current: 56, threshold: 75, status: "good" }
];

const performanceScores = [
  { day: "Mon", score: 94, uptime: 99.8 },
  { day: "Tue", score: 91, uptime: 99.5 },
  { day: "Wed", score: 96, uptime: 99.9 },
  { day: "Thu", score: 88, uptime: 99.2 },
  { day: "Fri", score: 93, uptime: 99.7 },
  { day: "Sat", score: 97, uptime: 99.9 },
  { day: "Sun", score: 95, uptime: 99.8 }
];

export default function AdminAnalyticsPerformance() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Performance Analytics</h1>
        <p className="text-muted-foreground">Monitor system performance, response times, and server health metrics</p>
      </div>

      {/* Key Performance Indicators */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">167ms</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">-12ms</span> from yesterday
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Uptime</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">99.7%</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+0.2%</span> from last week
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Requests/Hour</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2,145</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+18%</span> from last hour
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Error Rate</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0.8%</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">-0.3%</span> from yesterday
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="response-times" className="space-y-4">
        <TabsList>
          <TabsTrigger value="response-times">Response Times</TabsTrigger>
          <TabsTrigger value="throughput">Throughput</TabsTrigger>
          <TabsTrigger value="system-health">System Health</TabsTrigger>
          <TabsTrigger value="performance-scores">Scores</TabsTrigger>
        </TabsList>

        <TabsContent value="response-times" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Response Time Trends</CardTitle>
              <CardDescription>API, Database, and Server response times over the last 24 hours</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={responseTimeData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis label={{ value: 'Response Time (ms)', angle: -90, position: 'insideLeft' }} />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="api" 
                      stroke="#3b82f6" 
                      strokeWidth={2}
                      name="API Response"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="database" 
                      stroke="#10b981" 
                      strokeWidth={2}
                      name="Database Query"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="server" 
                      stroke="#f59e0b" 
                      strokeWidth={2}
                      name="Server Processing"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="throughput" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Request Throughput & Errors</CardTitle>
              <CardDescription>Requests handled and error rates throughout the day</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={throughputData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="hour" />
                    <YAxis />
                    <Tooltip />
                    <Area 
                      type="monotone" 
                      dataKey="requests" 
                      stackId="1"
                      stroke="#3b82f6" 
                      fill="#3b82f6" 
                      fillOpacity={0.8}
                      name="Requests"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="errors" 
                      stackId="2"
                      stroke="#ef4444" 
                      fill="#ef4444" 
                      fillOpacity={0.8}
                      name="Errors"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="system-health" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>System Resource Usage</CardTitle>
                <CardDescription>Current system resource utilization levels</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {systemMetrics.map((metric, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{metric.metric}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm">{metric.current}%</span>
                        {metric.status === "good" ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : metric.status === "warning" ? (
                          <AlertTriangle className="h-4 w-4 text-yellow-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-600" />
                        )}
                      </div>
                    </div>
                    <div className="w-full bg-secondary rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          metric.status === "good" 
                            ? "bg-green-600" 
                            : metric.status === "warning" 
                            ? "bg-yellow-600" 
                            : "bg-red-600"
                        }`}
                        style={{ width: `${metric.current}%` }}
                      />
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Threshold: {metric.threshold}%
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Server Status</CardTitle>
                <CardDescription>Current status of all system components</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 border border-green-200">
                  <div className="flex items-center gap-3">
                    <Server className="h-5 w-5 text-green-600" />
                    <span className="font-medium">Web Server</span>
                  </div>
                  <Badge variant="secondary" className="bg-green-100 text-green-700">Healthy</Badge>
                </div>
                
                <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 border border-green-200">
                  <div className="flex items-center gap-3">
                    <Activity className="h-5 w-5 text-green-600" />
                    <span className="font-medium">Database</span>
                  </div>
                  <Badge variant="secondary" className="bg-green-100 text-green-700">Healthy</Badge>
                </div>
                
                <div className="flex items-center justify-between p-3 rounded-lg bg-yellow-50 border border-yellow-200">
                  <div className="flex items-center gap-3">
                    <Zap className="h-5 w-5 text-yellow-600" />
                    <span className="font-medium">Cache Server</span>
                  </div>
                  <Badge variant="secondary" className="bg-yellow-100 text-yellow-700">Warning</Badge>
                </div>
                
                <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 border border-green-200">
                  <div className="flex items-center gap-3">
                    <TrendingUp className="h-5 w-5 text-green-600" />
                    <span className="font-medium">Load Balancer</span>
                  </div>
                  <Badge variant="secondary" className="bg-green-100 text-green-700">Healthy</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="performance-scores" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Weekly Performance Scores</CardTitle>
                <CardDescription>Overall system performance ratings (0-100)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={performanceScores}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" />
                      <YAxis domain={[0, 100]} />
                      <Tooltip />
                      <Bar dataKey="score" fill="#3b82f6" name="Performance Score" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Performance Summary</CardTitle>
                <CardDescription>Key performance indicators and trends</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-center">
                  <div className="text-4xl font-bold text-primary">94</div>
                  <p className="text-sm text-muted-foreground">Overall Performance Score</p>
                </div>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Average Uptime</span>
                    <span className="text-lg font-semibold">99.7%</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Peak Performance</span>
                    <span className="text-lg font-semibold">97/100</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Lowest Performance</span>
                    <span className="text-lg font-semibold">88/100</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Avg Response Time</span>
                    <span className="text-lg font-semibold">167ms</span>
                  </div>
                </div>
                
                <div className="pt-4 border-t">
                  <div className="flex gap-2">
                    <Select defaultValue="24h">
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="24h">Last 24h</SelectItem>
                        <SelectItem value="7d">Last 7 days</SelectItem>
                        <SelectItem value="30d">Last 30 days</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button variant="outline" size="sm">
                      Export Report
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