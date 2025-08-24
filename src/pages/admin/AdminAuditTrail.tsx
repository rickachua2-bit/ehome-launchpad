import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  FileText, 
  Search, 
  Filter, 
  Download, 
  Calendar as CalendarIcon, 
  Eye, 
  Shield, 
  User, 
  Settings, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  Database,
  Lock,
  Trash2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import type { DateRange } from "react-day-picker";

const auditLogs = [
  {
    id: 1,
    timestamp: "2024-01-20 14:30:22",
    user: "John Admin",
    userId: "admin_001",
    action: "User Updated",
    module: "User Management",
    target: "user_12345",
    targetType: "user",
    details: "Updated user profile for jane.doe@example.com",
    ipAddress: "192.168.1.50",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
    severity: "medium",
    status: "success"
  },
  {
    id: 2,
    timestamp: "2024-01-20 13:45:10",
    user: "Super Admin",
    userId: "super_admin",
    action: "Property Deleted",
    module: "Property Management",
    target: "prop_67890",
    targetType: "property",
    details: "Permanently deleted flagged property listing",
    ipAddress: "192.168.1.25",
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
    severity: "high",
    status: "success"
  },
  {
    id: 3,
    timestamp: "2024-01-20 12:15:33",
    user: "Finance Admin",
    userId: "finance_001",
    action: "Commission Updated",
    module: "Finance",
    target: "comm_settings",
    targetType: "settings",
    details: "Modified commission rates for property sales",
    ipAddress: "192.168.1.75",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
    severity: "medium",
    status: "success"
  },
  {
    id: 4,
    timestamp: "2024-01-20 11:30:15",
    user: "Unknown User",
    userId: "anonymous",
    action: "Failed Login Attempt",
    module: "Authentication",
    target: "auth_system",
    targetType: "system",
    details: "Multiple failed login attempts from suspicious IP",
    ipAddress: "45.123.45.67",
    userAgent: "Mozilla/5.0 (Linux; Android 10)",
    severity: "critical",
    status: "failed"
  },
  {
    id: 5,
    timestamp: "2024-01-20 10:45:00",
    user: "Support Admin",
    userId: "support_001",
    action: "Dispute Resolved",
    module: "Support",
    target: "dispute_456",
    targetType: "dispute",
    details: "Marked dispute as resolved and released escrow funds",
    ipAddress: "192.168.1.100",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
    severity: "low",
    status: "success"
  }
];

const systemEvents = [
  {
    id: 1,
    timestamp: "2024-01-20 15:00:00",
    event: "Database Backup",
    module: "System",
    description: "Automated daily database backup completed",
    severity: "low",
    status: "success"
  },
  {
    id: 2,
    timestamp: "2024-01-20 14:45:30",
    event: "Payment Gateway Error",
    module: "Payments",
    description: "Temporary connection issue with Paystack API",
    severity: "high",
    status: "resolved"
  },
  {
    id: 3,
    timestamp: "2024-01-20 13:20:15",
    event: "Email Service Alert",
    module: "Notifications",
    description: "High bounce rate detected for recent email campaigns",
    severity: "medium",
    status: "investigating"
  }
];

export default function AdminAuditTrail() {
  const { toast } = useToast();
  const [dateRange, setDateRange] = useState<DateRange | undefined>();

  const handleExportLogs = () => {
    toast({
      title: "Export Started",
      description: "Audit logs are being exported. You'll receive a download link shortly.",
    });
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical": return "bg-red-500";
      case "high": return "bg-orange-500";
      case "medium": return "bg-yellow-500";
      case "low": return "bg-blue-500";
      default: return "bg-gray-500";
    }
  };

  const getSeverityVariant = (severity: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (severity) {
      case "critical":
      case "high": return "destructive";
      case "medium": return "default";
      case "low": return "secondary";
      default: return "outline";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success": return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "failed": return <AlertTriangle className="h-4 w-4 text-red-600" />;
      default: return <Clock className="h-4 w-4 text-yellow-600" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Audit Trail</h1>
        <p className="text-muted-foreground">Monitor administrative actions, system events, and security logs</p>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters & Search
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label>Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search logs..."
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>Module</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="All modules" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Modules</SelectItem>
                  <SelectItem value="users">User Management</SelectItem>
                  <SelectItem value="properties">Property Management</SelectItem>
                  <SelectItem value="finance">Finance</SelectItem>
                  <SelectItem value="auth">Authentication</SelectItem>
                  <SelectItem value="support">Support</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>Severity</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="All severities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Severities</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>Date Range</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !dateRange?.from && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateRange?.from ? (
                      dateRange.to ? (
                        `${format(dateRange.from, "LLL dd")} - ${format(dateRange.to, "LLL dd")}`
                      ) : (
                        format(dateRange.from, "LLL dd, y")
                      )
                    ) : (
                      "Pick a date range"
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    initialFocus
                    mode="range"
                    defaultMonth={dateRange?.from}
                    selected={dateRange}
                    onSelect={setDateRange}
                    numberOfMonths={2}
                    className="p-3 pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleExportLogs}>
              <Download className="h-4 w-4 mr-2" />
              Export Logs
            </Button>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              Advanced Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="admin-actions" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="admin-actions">Admin Actions</TabsTrigger>
          <TabsTrigger value="system-events">System Events</TabsTrigger>
          <TabsTrigger value="security-logs">Security Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="admin-actions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Administrative Actions
              </CardTitle>
              <CardDescription>
                Track all administrative actions performed by admin users
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Timestamp</TableHead>
                      <TableHead>User</TableHead>
                      <TableHead>Action</TableHead>
                      <TableHead>Module</TableHead>
                      <TableHead>Target</TableHead>
                      <TableHead>Severity</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-[100px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {auditLogs.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell className="font-mono text-sm">{log.timestamp}</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{log.user}</div>
                            <div className="text-xs text-muted-foreground">{log.userId}</div>
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{log.action}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{log.module}</Badge>
                        </TableCell>
                        <TableCell className="max-w-[200px] truncate" title={log.details}>
                          {log.details}
                        </TableCell>
                        <TableCell>
                          <Badge variant={getSeverityVariant(log.severity)}>
                            {log.severity}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            {getStatusIcon(log.status)}
                            <span className="text-sm">{log.status}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="system-events" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                System Events
              </CardTitle>
              <CardDescription>
                Monitor automated system processes and events
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {systemEvents.map((event) => (
                  <div key={event.id} className="flex items-start justify-between p-4 rounded-lg border">
                    <div className="flex items-start gap-4">
                      <div 
                        className={`w-3 h-3 rounded-full mt-2 ${getSeverityColor(event.severity)}`}
                        title={`Severity: ${event.severity}`}
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold">{event.event}</h4>
                          <Badge variant="outline">{event.module}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{event.description}</p>
                        <p className="text-xs font-mono text-muted-foreground">{event.timestamp}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={getSeverityVariant(event.severity)}>
                        {event.status}
                      </Badge>
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security-logs" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Security & Authentication Logs
              </CardTitle>
              <CardDescription>
                Monitor security events, login attempts, and authentication activities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {auditLogs
                  .filter(log => log.module === 'Authentication' || log.severity === 'critical')
                  .map((log) => (
                  <div key={log.id} className="flex items-start justify-between p-4 rounded-lg border">
                    <div className="flex items-start gap-4">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-red-100">
                        <Lock className="h-4 w-4 text-red-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold">{log.action}</h4>
                          <Badge variant="destructive">{log.severity}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{log.details}</p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span>IP: {log.ipAddress}</span>
                          <span>User: {log.user}</span>
                          <span>{log.timestamp}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(log.status)}
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Summary Statistics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="h-5 w-5 text-blue-600" />
              <span className="text-sm font-medium">Total Events</span>
            </div>
            <div className="text-2xl font-bold">1,247</div>
            <p className="text-xs text-muted-foreground">Last 30 days</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              <span className="text-sm font-medium">Critical Events</span>
            </div>
            <div className="text-2xl font-bold">23</div>
            <p className="text-xs text-muted-foreground">Requires attention</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <User className="h-5 w-5 text-green-600" />
              <span className="text-sm font-medium">Active Admins</span>
            </div>
            <div className="text-2xl font-bold">8</div>
            <p className="text-xs text-muted-foreground">Last 24 hours</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="h-5 w-5 text-purple-600" />
              <span className="text-sm font-medium">Security Alerts</span>
            </div>
            <div className="text-2xl font-bold">5</div>
            <p className="text-xs text-muted-foreground">Unresolved</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}