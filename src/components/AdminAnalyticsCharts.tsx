import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

// Nigerian market data in Naira (₦)
const transactionData = [
  { month: "Aug", revenue: 1850000000, users: 18420, properties: 4850, commissions: 185000000 },
  { month: "Sep", revenue: 2120000000, users: 19845, properties: 5290, commissions: 212000000 },
  { month: "Oct", revenue: 1980000000, users: 21340, properties: 5780, commissions: 198000000 },
  { month: "Nov", revenue: 2410000000, users: 22670, properties: 6105, commissions: 241000000 },
  { month: "Dec", revenue: 2250000000, users: 23520, properties: 6480, commissions: 225000000 },
  { month: "Jan", revenue: 2847560000, users: 24753, properties: 6841, commissions: 284756000 }
];

const moduleData = [
  { name: "Property Rentals", value: 42, amount: 1195973200, color: "hsl(var(--primary))" },
  { name: "Home Services", value: 23, amount: 654936800, color: "hsl(var(--accent))" },
  { name: "Logistics & Movers", value: 18, amount: 512556800, color: "hsl(var(--success))" },
  { name: "Insurance & Security", value: 10, amount: 284756000, color: "hsl(145 63% 35%)" },
  { name: "Utilities & Bills", value: 7, amount: 199329200, color: "hsl(var(--muted-foreground))" }
];

const topPerformers = [
  { name: "Victoria Island Agents", earnings: 45750000, category: "Agents", location: "Lagos" },
  { name: "Lekki Properties Ltd", earnings: 38250000, category: "Properties", location: "Lagos" },
  { name: "Abuja Home Services", earnings: 32100000, category: "Services", location: "Abuja" },
  { name: "Kwik Delivery Lagos", earnings: 28900000, category: "Logistics", location: "Lagos" },
  { name: "Port Harcourt Realty", earnings: 25650000, category: "Properties", location: "Port Harcourt" },
  { name: "SecureNaija Insurance", earnings: 22800000, category: "Insurance", location: "Lagos" }
];

export function AdminAnalyticsCharts() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Revenue Trend */}
      <Card className="card-elevated lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Monthly Revenue Trend
          </CardTitle>
          <CardDescription>
            Platform revenue and growth metrics over the last 6 months
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={transactionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="month" 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
               <YAxis 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tickFormatter={(value) => `₦${(value/1000000000).toFixed(1)}B`}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px"
                }}
                formatter={(value: number) => [`₦${(value/100).toLocaleString()}`, "Revenue"]}
              />
              <Area 
                type="monotone" 
                dataKey="revenue" 
                stroke="hsl(var(--primary))" 
                fill="hsl(var(--primary) / 0.2)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Module Performance */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle>Module Performance</CardTitle>
          <CardDescription>
            Revenue distribution by platform modules
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={moduleData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {moduleData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
               <Tooltip 
                formatter={(value: number, name: string, props: any) => [
                  `${value}% (₦${(props.payload.amount/100).toLocaleString()})`,
                  name
                ]}
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px"
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Top Performers */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle>Top Performers</CardTitle>
          <CardDescription>
            Highest earning agents and vendors this month
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topPerformers} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
               <XAxis 
                type="number"
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tickFormatter={(value) => `₦${(value/1000000).toFixed(0)}M`}
              />
              <YAxis 
                type="category"
                dataKey="name" 
                stroke="hsl(var(--muted-foreground))"
                fontSize={10}
                width={120}
              />
              <Tooltip 
                formatter={(value: number) => [`₦${(value/100).toLocaleString()}`, "Earnings"]}
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px"
                }}
              />
              <Bar 
                dataKey="earnings" 
                fill="hsl(var(--accent))"
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}