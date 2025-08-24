import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  FileText, 
  Search,
  Calendar as CalendarIcon,
  Download,
  Filter,
  Eye,
  AlertCircle,
  TrendingUp,
  TrendingDown
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

// Mock compliance data
const complianceChecks = [
  {
    id: 1,
    category: "Data Protection",
    check: "GDPR Cookie Consent",
    status: "compliant",
    lastCheck: "2024-01-15T10:30:00Z",
    nextCheck: "2024-02-15T10:30:00Z",
    severity: "high",
    description: "Cookie consent mechanism is properly implemented"
  },
  {
    id: 2,
    category: "Security",
    check: "SSL Certificate Validation",
    status: "compliant",
    lastCheck: "2024-01-15T08:15:00Z",
    nextCheck: "2024-01-16T08:15:00Z",
    severity: "critical",
    description: "SSL certificate is valid and properly configured"
  },
  {
    id: 3,
    category: "Financial",
    check: "PCI DSS Compliance",
    status: "non-compliant",
    lastCheck: "2024-01-10T14:20:00Z",
    nextCheck: "2024-01-17T14:20:00Z",
    severity: "critical",
    description: "Payment processing does not meet PCI DSS requirements"
  },
  {
    id: 4,
    category: "Data Protection",
    check: "Data Retention Policy",
    status: "warning",
    lastCheck: "2024-01-12T16:45:00Z",
    nextCheck: "2024-02-12T16:45:00Z",
    severity: "medium",
    description: "Some data retention policies need updating"
  },
  {
    id: 5,
    category: "Security",
    check: "Access Control Audit",
    status: "pending",
    lastCheck: null,
    nextCheck: "2024-01-16T12:00:00Z",
    severity: "high",
    description: "Scheduled access control review"
  }
];

const complianceReports = [
  {
    id: 1,
    title: "Monthly Security Compliance Report",
    type: "Security",
    generatedDate: "2024-01-01T00:00:00Z",
    status: "completed",
    fileSize: "2.4 MB",
    compliance: 94
  },
  {
    id: 2,
    title: "GDPR Compliance Assessment",
    type: "Data Protection",
    generatedDate: "2023-12-28T00:00:00Z",
    status: "completed",
    fileSize: "1.8 MB",
    compliance: 88
  },
  {
    id: 3,
    title: "Financial Compliance Audit",
    type: "Financial",
    generatedDate: "2024-01-15T00:00:00Z",
    status: "pending",
    fileSize: null,
    compliance: null
  }
];

const AdminAuditCompliance = () => {
  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: undefined,
    to: undefined
  });
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'compliant':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'non-compliant':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'warning':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'pending':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'text-red-600 bg-red-50';
      case 'high':
        return 'text-orange-600 bg-orange-50';
      case 'medium':
        return 'text-yellow-600 bg-yellow-50';
      case 'low':
        return 'text-green-600 bg-green-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'compliant':
        return <CheckCircle className="w-4 h-4" />;
      case 'non-compliant':
        return <AlertCircle className="w-4 h-4" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4" />;
      case 'pending':
        return <Clock className="w-4 h-4" />;
      default:
        return <Shield className="w-4 h-4" />;
    }
  };

  const filteredChecks = complianceChecks.filter(check => {
    const matchesSearch = searchQuery === "" || 
      check.check.toLowerCase().includes(searchQuery.toLowerCase()) ||
      check.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || check.category === selectedCategory;
    const matchesStatus = selectedStatus === "all" || check.status === selectedStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const complianceStats = {
    overall: 88,
    compliant: complianceChecks.filter(c => c.status === 'compliant').length,
    nonCompliant: complianceChecks.filter(c => c.status === 'non-compliant').length,
    warnings: complianceChecks.filter(c => c.status === 'warning').length,
    pending: complianceChecks.filter(c => c.status === 'pending').length,
    total: complianceChecks.length
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Compliance Management</h1>
          <p className="text-muted-foreground mt-2">
            Monitor regulatory compliance and security standards
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
          <Button variant="outline" size="sm">
            <FileText className="w-4 h-4 mr-2" />
            Generate Report
          </Button>
        </div>
      </div>

      {/* Compliance Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Overall Compliance</p>
                <p className="text-3xl font-bold text-foreground">{complianceStats.overall}%</p>
                <div className="flex items-center text-sm text-green-600 mt-1">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  <span>+2% from last month</span>
                </div>
              </div>
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
                <Shield className="w-8 h-8 text-green-600" />
              </div>
            </div>
            <Progress value={complianceStats.overall} className="mt-4" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Compliant</p>
                <p className="text-3xl font-bold text-green-600">{complianceStats.compliant}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  of {complianceStats.total} checks
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Non-Compliant</p>
                <p className="text-3xl font-bold text-red-600">{complianceStats.nonCompliant}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Require attention
                </p>
              </div>
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Warnings</p>
                <p className="text-3xl font-bold text-yellow-600">{complianceStats.warnings}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Need review
                </p>
              </div>
              <AlertTriangle className="w-8 h-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Critical Alerts */}
      {complianceStats.nonCompliant > 0 && (
        <Alert className="border-red-200 bg-red-50">
          <AlertCircle className="h-4 w-4 text-red-600" />
          <AlertTitle className="text-red-800">Critical Compliance Issues</AlertTitle>
          <AlertDescription className="text-red-700">
            You have {complianceStats.nonCompliant} non-compliant check(s) that require immediate attention.
            Please review and resolve these issues to maintain compliance standards.
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="checks" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="checks">Compliance Checks</TabsTrigger>
          <TabsTrigger value="reports">Reports & Documentation</TabsTrigger>
          <TabsTrigger value="schedule">Audit Schedule</TabsTrigger>
        </TabsList>

        <TabsContent value="checks" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      placeholder="Search compliance checks..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </div>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="Security">Security</SelectItem>
                    <SelectItem value="Data Protection">Data Protection</SelectItem>
                    <SelectItem value="Financial">Financial</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="compliant">Compliant</SelectItem>
                    <SelectItem value="non-compliant">Non-Compliant</SelectItem>
                    <SelectItem value="warning">Warning</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Compliance Checks List */}
          <div className="grid gap-4">
            {filteredChecks.map((check) => (
              <Card key={check.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className={cn("flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium", getStatusColor(check.status))}>
                          {getStatusIcon(check.status)}
                          <span className="capitalize">{check.status.replace('-', ' ')}</span>
                        </div>
                        <Badge variant="outline" className={getSeverityColor(check.severity)}>
                          {check.severity.charAt(0).toUpperCase() + check.severity.slice(1)}
                        </Badge>
                        <Badge variant="secondary">{check.category}</Badge>
                      </div>
                      <h3 className="font-semibold text-foreground mb-2">{check.check}</h3>
                      <p className="text-sm text-muted-foreground mb-3">{check.description}</p>
                      <div className="flex items-center gap-6 text-xs text-muted-foreground">
                        <span>Last Check: {check.lastCheck ? format(new Date(check.lastCheck), 'PPp') : 'Never'}</span>
                        <span>Next Check: {format(new Date(check.nextCheck), 'PPp')}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm">
                        <Eye className="w-4 h-4 mr-2" />
                        Details
                      </Button>
                      {check.status === 'non-compliant' && (
                        <Button variant="outline" size="sm">
                          <AlertTriangle className="w-4 h-4 mr-2" />
                          Resolve
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <div className="grid gap-4">
            {complianceReports.map((report) => (
              <Card key={report.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-foreground">{report.title}</h3>
                        <Badge variant="outline">{report.type}</Badge>
                        <Badge variant={report.status === 'completed' ? 'default' : 'secondary'}>
                          {report.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-6 text-sm text-muted-foreground">
                        <span>Generated: {format(new Date(report.generatedDate), 'PPp')}</span>
                        {report.fileSize && <span>Size: {report.fileSize}</span>}
                        {report.compliance && (
                          <span className="text-green-600">Compliance: {report.compliance}%</span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {report.status === 'completed' && (
                        <Button variant="outline" size="sm">
                          <Download className="w-4 h-4 mr-2" />
                          Download
                        </Button>
                      )}
                      <Button variant="ghost" size="sm">
                        <Eye className="w-4 h-4 mr-2" />
                        View
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="schedule" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Compliance Audits</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {complianceChecks
                  .filter(check => check.nextCheck)
                  .sort((a, b) => new Date(a.nextCheck!).getTime() - new Date(b.nextCheck!).getTime())
                  .map((check) => (
                    <div key={check.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h4 className="font-medium text-foreground">{check.check}</h4>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                          <Badge variant="outline">{check.category}</Badge>
                          <span>•</span>
                          <span>{format(new Date(check.nextCheck!), 'PPp')}</span>
                        </div>
                      </div>
                      <Badge variant={check.severity === 'critical' ? 'destructive' : 'secondary'}>
                        {check.severity}
                      </Badge>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminAuditCompliance;