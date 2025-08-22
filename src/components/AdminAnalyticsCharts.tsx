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

const transactionData = [
  { month: "Jan", revenue: 45000, users: 120, properties: 85 },
  { month: "Feb", revenue: 52000, users: 145, properties: 92 },
  { month: "Mar", revenue: 48000, users: 134, properties: 78 },
  { month: "Apr", revenue: 61000, users: 167, properties: 105 },
  { month: "May", revenue: 55000, users: 152, properties: 98 },
  { month: "Jun", revenue: 67000, users: 189, properties: 123 }
];

const moduleData = [
  { name: "Property Rentals", value: 35, color: "hsl(var(--primary))" },
  { name: "Marketplace", value: 25, color: "hsl(var(--accent))" },
  { name: "Services", value: 20, color: "hsl(var(--success))" },
  { name: "Insurance", value: 12, color: "hsl(var(--destructive))" },
  { name: "Utilities", value: 8, color: "hsl(var(--muted-foreground))" }
];

const topPerformers = [
  { name: "Lagos Agents", earnings: 125000, category: "Agents" },
  { name: "Abuja Properties", earnings: 98000, category: "Properties" },
  { name: "Home Services Co.", earnings: 87000, category: "Services" },
  { name: "SecureHome Insurance", earnings: 76000, category: "Insurance" },
  { name: "Swift Movers", earnings: 65000, category: "Logistics" }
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
                tickFormatter={(value) => `₦${value/1000}k`}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px"
                }}
                formatter={(value: number) => [`₦${value.toLocaleString()}`, "Revenue"]}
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
                formatter={(value: number) => [`${value}%`, "Share"]}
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
                tickFormatter={(value) => `₦${value/1000}k`}
              />
              <YAxis 
                type="category"
                dataKey="name" 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                width={100}
              />
              <Tooltip 
                formatter={(value: number) => [`₦${value.toLocaleString()}`, "Earnings"]}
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