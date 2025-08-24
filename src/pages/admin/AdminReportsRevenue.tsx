import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  PieChart,
  Download,
  Calendar,
  Filter,
  RefreshCw,
  Eye,
  ArrowUpRight,
  ArrowDownRight,
  Users,
  Home,
  CreditCard,
  Banknote
} from "lucide-react";

export default function AdminReportsRevenue() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Revenue Reports</h1>
            <p className="text-muted-foreground">Comprehensive financial analytics and revenue tracking</p>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export Report
            </Button>
            <Button>
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh Data
            </Button>
          </div>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦847,230,450</div>
            <div className="flex items-center text-xs text-green-600">
              <ArrowUpRight className="w-3 h-3 mr-1" />
              +18.2% from last month
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Recurring Revenue</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦45,847,230</div>
            <div className="flex items-center text-xs text-green-600">
              <ArrowUpRight className="w-3 h-3 mr-1" />
              +12.5% from last month
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Transaction</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦2,347,890</div>
            <div className="flex items-center text-xs text-red-600">
              <ArrowDownRight className="w-3 h-3 mr-1" />
              -3.2% from last month
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Commission Revenue</CardTitle>
            <PieChart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦127,234,567</div>
            <div className="flex items-center text-xs text-green-600">
              <ArrowUpRight className="w-3 h-3 mr-1" />
              +22.8% from last month
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Filter className="w-5 h-5 mr-2" />
            Report Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="date-range">Date Range</Label>
              <Select defaultValue="this-month">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="yesterday">Yesterday</SelectItem>
                  <SelectItem value="this-week">This Week</SelectItem>
                  <SelectItem value="last-week">Last Week</SelectItem>
                  <SelectItem value="this-month">This Month</SelectItem>
                  <SelectItem value="last-month">Last Month</SelectItem>
                  <SelectItem value="this-quarter">This Quarter</SelectItem>
                  <SelectItem value="last-quarter">Last Quarter</SelectItem>
                  <SelectItem value="this-year">This Year</SelectItem>
                  <SelectItem value="custom">Custom Range</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="revenue-source">Revenue Source</Label>
              <Select defaultValue="all">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sources</SelectItem>
                  <SelectItem value="property-sales">Property Sales</SelectItem>
                  <SelectItem value="rent-payments">Rent Payments</SelectItem>
                  <SelectItem value="service-fees">Service Fees</SelectItem>
                  <SelectItem value="subscriptions">Subscriptions</SelectItem>
                  <SelectItem value="commissions">Commissions</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="user-segment">User Segment</Label>
              <Select defaultValue="all">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Users</SelectItem>
                  <SelectItem value="agents">Agents</SelectItem>
                  <SelectItem value="developers">Developers</SelectItem>
                  <SelectItem value="end-users">End Users</SelectItem>
                  <SelectItem value="vendors">Vendors</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Select defaultValue="all">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Locations</SelectItem>
                  <SelectItem value="lagos">Lagos</SelectItem>
                  <SelectItem value="abuja">Abuja</SelectItem>
                  <SelectItem value="port-harcourt">Port Harcourt</SelectItem>
                  <SelectItem value="kano">Kano</SelectItem>
                  <SelectItem value="other">Other Cities</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Revenue Overview</TabsTrigger>
          <TabsTrigger value="breakdown">Revenue Breakdown</TabsTrigger>
          <TabsTrigger value="trends">Trends & Analysis</TabsTrigger>
          <TabsTrigger value="forecasting">Forecasting</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Revenue by Source */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <PieChart className="w-5 h-5 mr-2" />
                  Revenue by Source
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                      <span className="text-sm">Property Sales</span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">₦450,234,567</p>
                      <p className="text-xs text-muted-foreground">53.2%</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <span className="text-sm">Rent Payments</span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">₦234,567,890</p>
                      <p className="text-xs text-muted-foreground">27.7%</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                      <span className="text-sm">Service Fees</span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">₦89,234,567</p>
                      <p className="text-xs text-muted-foreground">10.5%</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                      <span className="text-sm">Subscriptions</span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">₦45,678,901</p>
                      <p className="text-xs text-muted-foreground">5.4%</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      <span className="text-sm">Other</span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">₦27,514,525</p>
                      <p className="text-xs text-muted-foreground">3.2%</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Top Revenue Generators */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2" />
                  Top Revenue Generators
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Home className="w-4 h-4 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Luxury Properties</p>
                        <p className="text-xs text-muted-foreground">High-end residential sales</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">₦234M</p>
                      <Badge className="bg-green-100 text-green-800 text-xs">+24%</Badge>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                        <Users className="w-4 h-4 text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Agent Commissions</p>
                        <p className="text-xs text-muted-foreground">Sales commission revenue</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">₦127M</p>
                      <Badge className="bg-green-100 text-green-800 text-xs">+18%</Badge>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
                        <CreditCard className="w-4 h-4 text-yellow-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Premium Services</p>
                        <p className="text-xs text-muted-foreground">Enhanced service packages</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">₦89M</p>
                      <Badge className="bg-green-100 text-green-800 text-xs">+12%</Badge>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                        <Banknote className="w-4 h-4 text-purple-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Rent-to-Own</p>
                        <p className="text-xs text-muted-foreground">Monthly payment plans</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">₦67M</p>
                      <Badge className="bg-green-100 text-green-800 text-xs">+8%</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Monthly Revenue Trend */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="w-5 h-5 mr-2" />
                Monthly Revenue Trend (Last 12 Months)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-muted/20 rounded-lg flex items-center justify-center">
                <p className="text-muted-foreground">Revenue trend chart would be displayed here</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="breakdown" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Detailed Revenue Breakdown</CardTitle>
              <CardDescription>Comprehensive breakdown of all revenue streams</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Revenue Stream</TableHead>
                    <TableHead>This Month</TableHead>
                    <TableHead>Last Month</TableHead>
                    <TableHead>Change</TableHead>
                    <TableHead>% of Total</TableHead>
                    <TableHead>YTD Total</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Home className="w-4 h-4 text-blue-600" />
                        <span className="font-medium">Property Sales Commission</span>
                      </div>
                    </TableCell>
                    <TableCell>₦450,234,567</TableCell>
                    <TableCell>₦398,567,890</TableCell>
                    <TableCell>
                      <Badge className="bg-green-100 text-green-800">
                        <ArrowUpRight className="w-3 h-3 mr-1" />
                        +13.0%
                      </Badge>
                    </TableCell>
                    <TableCell>53.2%</TableCell>
                    <TableCell>₦4,502,345,670</TableCell>
                    <TableCell>
                      <Button size="sm" variant="ghost">
                        <Eye className="w-3 h-3" />
                      </Button>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Banknote className="w-4 h-4 text-green-600" />
                        <span className="font-medium">Rent Payment Processing</span>
                      </div>
                    </TableCell>
                    <TableCell>₦234,567,890</TableCell>
                    <TableCell>₦245,678,901</TableCell>
                    <TableCell>
                      <Badge className="bg-red-100 text-red-800">
                        <ArrowDownRight className="w-3 h-3 mr-1" />
                        -4.5%
                      </Badge>
                    </TableCell>
                    <TableCell>27.7%</TableCell>
                    <TableCell>₦2,812,234,680</TableCell>
                    <TableCell>
                      <Button size="sm" variant="ghost">
                        <Eye className="w-3 h-3" />
                      </Button>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Users className="w-4 h-4 text-yellow-600" />
                        <span className="font-medium">Service & Inspection Fees</span>
                      </div>
                    </TableCell>
                    <TableCell>₦89,234,567</TableCell>
                    <TableCell>₦76,543,210</TableCell>
                    <TableCell>
                      <Badge className="bg-green-100 text-green-800">
                        <ArrowUpRight className="w-3 h-3 mr-1" />
                        +16.6%
                      </Badge>
                    </TableCell>
                    <TableCell>10.5%</TableCell>
                    <TableCell>₦890,234,567</TableCell>
                    <TableCell>
                      <Button size="sm" variant="ghost">
                        <Eye className="w-3 h-3" />
                      </Button>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <CreditCard className="w-4 h-4 text-purple-600" />
                        <span className="font-medium">Subscription Revenue</span>
                      </div>
                    </TableCell>
                    <TableCell>₦45,678,901</TableCell>
                    <TableCell>₦41,234,567</TableCell>
                    <TableCell>
                      <Badge className="bg-green-100 text-green-800">
                        <ArrowUpRight className="w-3 h-3 mr-1" />
                        +10.8%
                      </Badge>
                    </TableCell>
                    <TableCell>5.4%</TableCell>
                    <TableCell>₦456,789,012</TableCell>
                    <TableCell>
                      <Button size="sm" variant="ghost">
                        <Eye className="w-3 h-3" />
                      </Button>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <DollarSign className="w-4 h-4 text-red-600" />
                        <span className="font-medium">Other Revenue</span>
                      </div>
                    </TableCell>
                    <TableCell>₦27,514,525</TableCell>
                    <TableCell>₦23,456,789</TableCell>
                    <TableCell>
                      <Badge className="bg-green-100 text-green-800">
                        <ArrowUpRight className="w-3 h-3 mr-1" />
                        +17.3%
                      </Badge>
                    </TableCell>
                    <TableCell>3.2%</TableCell>
                    <TableCell>₦275,145,250</TableCell>
                    <TableCell>
                      <Button size="sm" variant="ghost">
                        <Eye className="w-3 h-3" />
                      </Button>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Revenue Growth Rate</CardTitle>
                <CardDescription>Month-over-month and year-over-year growth</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Month-over-Month Growth</span>
                    <Badge className="bg-green-100 text-green-800">+18.2%</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Quarter-over-Quarter Growth</span>
                    <Badge className="bg-green-100 text-green-800">+34.7%</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Year-over-Year Growth</span>
                    <Badge className="bg-green-100 text-green-800">+67.3%</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Average Monthly Growth</span>
                    <Badge className="bg-blue-100 text-blue-800">+12.8%</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Revenue Per User Metrics</CardTitle>
                <CardDescription>User value and revenue efficiency</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Average Revenue Per User (ARPU)</span>
                    <span className="font-semibold">₦234,567</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Customer Lifetime Value (CLV)</span>
                    <span className="font-semibold">₦2,847,390</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Monthly Revenue Per User</span>
                    <span className="font-semibold">₦89,234</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Revenue Growth Per User</span>
                    <Badge className="bg-green-100 text-green-800">+15.6%</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Seasonal Revenue Patterns</CardTitle>
              <CardDescription>Historical revenue patterns and seasonal trends</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-muted/20 rounded-lg flex items-center justify-center">
                <p className="text-muted-foreground">Seasonal trend analysis chart would be displayed here</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="forecasting" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Revenue Forecast</CardTitle>
              <CardDescription>Projected revenue based on current trends and historical data</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="text-center p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground">Next Month Forecast</p>
                  <p className="text-2xl font-bold">₦892,345,670</p>
                  <Badge className="bg-green-100 text-green-800">+5.3% confidence</Badge>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground">Next Quarter Forecast</p>
                  <p className="text-2xl font-bold">₦2,677,037,010</p>
                  <Badge className="bg-yellow-100 text-yellow-800">+12.8% growth</Badge>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground">Next Year Forecast</p>
                  <p className="text-2xl font-bold">₦12,876,544,320</p>
                  <Badge className="bg-blue-100 text-blue-800">52% growth</Badge>
                </div>
              </div>
              
              <div className="h-64 bg-muted/20 rounded-lg flex items-center justify-center">
                <p className="text-muted-foreground">Revenue forecast chart with confidence intervals would be displayed here</p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Forecast Assumptions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Market Growth Rate</span>
                      <span>8.5% annually</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>User Acquisition Rate</span>
                      <span>15% monthly</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Churn Rate</span>
                      <span>2.3% monthly</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Price Inflation</span>
                      <span>4.2% annually</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Risk Factors</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Economic Downturn</span>
                      <Badge variant="outline" className="text-xs">Low Risk</Badge>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Competition Impact</span>
                      <Badge variant="outline" className="text-xs">Medium Risk</Badge>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Regulatory Changes</span>
                      <Badge variant="outline" className="text-xs">Low Risk</Badge>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Technology Disruption</span>
                      <Badge variant="outline" className="text-xs">Medium Risk</Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}