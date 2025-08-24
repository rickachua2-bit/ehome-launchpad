import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  Users, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown,
  Star,
  MessageSquare,
  Target,
  Timer,
  Award,
  Activity
} from "lucide-react";

interface SupportAgent {
  id: string;
  name: string;
  email: string;
  role: 'support_agent' | 'senior_support' | 'support_manager';
  status: 'active' | 'away' | 'offline';
  joinDate: string;
  metrics: {
    ticketsResolved: number;
    avgResponseTime: number; // in minutes
    avgResolutionTime: number; // in hours
    customerRating: number;
    totalTicketsHandled: number;
    escalations: number;
    activeTickets: number;
  };
  performance: {
    thisWeek: {
      ticketsResolved: number;
      avgResponseTime: number;
      customerSatisfaction: number;
    };
    lastWeek: {
      ticketsResolved: number;
      avgResponseTime: number;
      customerSatisfaction: number;
    };
  };
}

interface SupportMetrics {
  totalTickets: number;
  openTickets: number;
  resolvedToday: number;
  avgResolutionTime: number;
  customerSatisfaction: number;
  escalationRate: number;
  firstResponseTime: number;
  agentUtilization: number;
}

const mockSupportAgents: SupportAgent[] = [
  {
    id: "agent_001",
    name: "Sarah Johnson",
    email: "sarah.johnson@company.com",
    role: "support_manager",
    status: "active",
    joinDate: "2023-08-15",
    metrics: {
      ticketsResolved: 342,
      avgResponseTime: 8,
      avgResolutionTime: 4.2,
      customerRating: 4.8,
      totalTicketsHandled: 389,
      escalations: 12,
      activeTickets: 15
    },
    performance: {
      thisWeek: {
        ticketsResolved: 28,
        avgResponseTime: 6,
        customerSatisfaction: 4.9
      },
      lastWeek: {
        ticketsResolved: 32,
        avgResponseTime: 7,
        customerSatisfaction: 4.7
      }
    }
  },
  {
    id: "agent_002",
    name: "Mike Wilson",
    email: "mike.wilson@company.com",
    role: "senior_support",
    status: "active",
    joinDate: "2023-10-01",
    metrics: {
      ticketsResolved: 287,
      avgResponseTime: 12,
      avgResolutionTime: 6.1,
      customerRating: 4.6,
      totalTicketsHandled: 324,
      escalations: 18,
      activeTickets: 8
    },
    performance: {
      thisWeek: {
        ticketsResolved: 22,
        avgResponseTime: 10,
        customerSatisfaction: 4.7
      },
      lastWeek: {
        ticketsResolved: 25,
        avgResponseTime: 14,
        customerSatisfaction: 4.5
      }
    }
  },
  {
    id: "agent_003",
    name: "Lisa Davis",
    email: "lisa.davis@company.com",
    role: "support_agent",
    status: "active",
    joinDate: "2024-01-10",
    metrics: {
      ticketsResolved: 156,
      avgResponseTime: 15,
      avgResolutionTime: 8.3,
      customerRating: 4.4,
      totalTicketsHandled: 189,
      escalations: 25,
      activeTickets: 12
    },
    performance: {
      thisWeek: {
        ticketsResolved: 18,
        avgResponseTime: 12,
        customerSatisfaction: 4.5
      },
      lastWeek: {
        ticketsResolved: 20,
        avgResponseTime: 18,
        customerSatisfaction: 4.3
      }
    }
  },
  {
    id: "agent_004",
    name: "James Okafor",
    email: "james.okafor@company.com",
    role: "support_agent",
    status: "away",
    joinDate: "2023-12-05",
    metrics: {
      ticketsResolved: 198,
      avgResponseTime: 18,
      avgResolutionTime: 7.5,
      customerRating: 4.3,
      totalTicketsHandled: 235,
      escalations: 22,
      activeTickets: 6
    },
    performance: {
      thisWeek: {
        ticketsResolved: 15,
        avgResponseTime: 16,
        customerSatisfaction: 4.4
      },
      lastWeek: {
        ticketsResolved: 23,
        avgResponseTime: 20,
        customerSatisfaction: 4.2
      }
    }
  }
];

const mockSupportMetrics: SupportMetrics = {
  totalTickets: 1248,
  openTickets: 67,
  resolvedToday: 24,
  avgResolutionTime: 6.2,
  customerSatisfaction: 4.5,
  escalationRate: 8.2,
  firstResponseTime: 12,
  agentUtilization: 78
};

export function AdminSupportOversightManagement() {
  const [agents, setAgents] = useState<SupportAgent[]>(mockSupportAgents);
  const [filteredAgents, setFilteredAgents] = useState<SupportAgent[]>(mockSupportAgents);
  const [metrics] = useState<SupportMetrics>(mockSupportMetrics);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [roleFilter, setRoleFilter] = useState<string>("all");

  useEffect(() => {
    let filtered = agents.filter(agent => {
      const matchesSearch = 
        agent.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        agent.email.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === "all" || agent.status === statusFilter;
      const matchesRole = roleFilter === "all" || agent.role === roleFilter;
      
      return matchesSearch && matchesStatus && matchesRole;
    });

    // Sort by performance (customer rating)
    filtered.sort((a, b) => b.metrics.customerRating - a.metrics.customerRating);

    setFilteredAgents(filtered);
  }, [agents, searchTerm, statusFilter, roleFilter]);

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      active: "bg-green-500/10 text-green-700 border-green-500/20",
      away: "bg-yellow-500/10 text-yellow-700 border-yellow-500/20",
      offline: "bg-gray-500/10 text-gray-700 border-gray-500/20"
    };
    
    return (
      <Badge variant="outline" className={colors[status] || ""}>
        {status.toUpperCase()}
      </Badge>
    );
  };

  const getRoleBadge = (role: string) => {
    const colors: Record<string, string> = {
      support_manager: "bg-purple-500/10 text-purple-700",
      senior_support: "bg-blue-500/10 text-blue-700",
      support_agent: "bg-green-500/10 text-green-700"
    };
    
    return (
      <Badge variant="outline" className={colors[role] || ""}>
        {role.replace('_', ' ').toUpperCase()}
      </Badge>
    );
  };

  const getPerformanceTrend = (current: number, previous: number) => {
    const change = ((current - previous) / previous) * 100;
    if (change > 5) {
      return <TrendingUp className="h-4 w-4 text-green-500" />;
    } else if (change < -5) {
      return <TrendingDown className="h-4 w-4 text-red-500" />;
    }
    return <Activity className="h-4 w-4 text-gray-500" />;
  };

  const getPerformanceColor = (rating: number) => {
    if (rating >= 4.5) return "text-green-600";
    if (rating >= 4.0) return "text-yellow-600";
    return "text-red-600";
  };

  const activeAgents = agents.filter(a => a.status === 'active').length;
  const totalActiveTickets = agents.reduce((sum, a) => sum + a.metrics.activeTickets, 0);
  const avgCustomerRating = agents.reduce((sum, a) => sum + a.metrics.customerRating, 0) / agents.length;
  const totalEscalations = agents.reduce((sum, a) => sum + a.metrics.escalations, 0);

  return (
    <div className="space-y-6">
      {/* Summary Statistics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Agents</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeAgents}</div>
            <p className="text-xs text-muted-foreground">
              of {agents.length} total agents
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Open Tickets</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.openTickets}</div>
            <p className="text-xs text-muted-foreground">
              {totalActiveTickets} actively handled
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Customer Rating</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgCustomerRating.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground">
              out of 5.0 stars
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Escalations</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalEscalations}</div>
            <p className="text-xs text-muted-foreground">
              {((totalEscalations / metrics.totalTickets) * 100).toFixed(1)}% rate
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Performance Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
            <Timer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.firstResponseTime}min</div>
            <Progress value={75} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-1">
              Target: 10min
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Resolution Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.avgResolutionTime}h</div>
            <Progress value={68} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-1">
              Target: 4h
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Agent Utilization</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.agentUtilization}%</div>
            <Progress value={metrics.agentUtilization} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-1">
              Optimal: 70-80%
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Customer Satisfaction</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.customerSatisfaction}</div>
            <Progress value={metrics.customerSatisfaction * 20} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-1">
              Target: 4.5+
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="agents" className="space-y-4">
        <TabsList>
          <TabsTrigger value="agents">Agent Performance</TabsTrigger>
          <TabsTrigger value="metrics">Team Metrics</TabsTrigger>
          <TabsTrigger value="workload">Workload Distribution</TabsTrigger>
        </TabsList>

        <TabsContent value="agents" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle>Support Agent Performance Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-4 md:flex-row md:items-center">
                <div className="relative flex-1">
                  <Input
                    placeholder="Search by name or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full md:w-[150px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="away">Away</SelectItem>
                    <SelectItem value="offline">Offline</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select value={roleFilter} onValueChange={setRoleFilter}>
                  <SelectTrigger className="w-full md:w-[150px]">
                    <SelectValue placeholder="Role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Roles</SelectItem>
                    <SelectItem value="support_manager">Manager</SelectItem>
                    <SelectItem value="senior_support">Senior</SelectItem>
                    <SelectItem value="support_agent">Agent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Agents Table */}
          <Card>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Agent</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Active Tickets</TableHead>
                    <TableHead>Avg Response Time</TableHead>
                    <TableHead>Customer Rating</TableHead>
                    <TableHead>Weekly Performance</TableHead>
                    <TableHead>Escalations</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAgents.map((agent) => (
                    <TableRow key={agent.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{agent.name}</div>
                          <div className="text-sm text-muted-foreground">{agent.email}</div>
                        </div>
                      </TableCell>
                      <TableCell>{getRoleBadge(agent.role)}</TableCell>
                      <TableCell>{getStatusBadge(agent.status)}</TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">{agent.metrics.activeTickets}</span>
                          <MessageSquare className="h-3 w-3 text-muted-foreground" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <span>{agent.metrics.avgResponseTime}min</span>
                          {getPerformanceTrend(
                            agent.performance.thisWeek.avgResponseTime,
                            agent.performance.lastWeek.avgResponseTime
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Star className="h-4 w-4 text-yellow-500" />
                          <span className={getPerformanceColor(agent.metrics.customerRating)}>
                            {agent.metrics.customerRating.toFixed(1)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="text-sm font-medium">
                            {agent.performance.thisWeek.ticketsResolved} resolved
                          </div>
                          <div className="text-xs text-muted-foreground flex items-center">
                            {agent.performance.thisWeek.customerSatisfaction.toFixed(1)} satisfaction
                            {getPerformanceTrend(
                              agent.performance.thisWeek.customerSatisfaction,
                              agent.performance.lastWeek.customerSatisfaction
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {agent.metrics.escalations > 20 ? (
                          <Badge variant="destructive">{agent.metrics.escalations}</Badge>
                        ) : agent.metrics.escalations > 10 ? (
                          <Badge variant="secondary">{agent.metrics.escalations}</Badge>
                        ) : (
                          <Badge variant="outline">{agent.metrics.escalations}</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" variant="outline">
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="metrics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Response Time Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>&lt; 5 minutes</span>
                    <span>32%</span>
                  </div>
                  <Progress value={32} />
                  
                  <div className="flex justify-between">
                    <span>5-15 minutes</span>
                    <span>45%</span>
                  </div>
                  <Progress value={45} />
                  
                  <div className="flex justify-between">
                    <span>15-30 minutes</span>
                    <span>18%</span>
                  </div>
                  <Progress value={18} />
                  
                  <div className="flex justify-between">
                    <span>&gt; 30 minutes</span>
                    <span>5%</span>
                  </div>
                  <Progress value={5} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Resolution Categories</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Technical Issues</span>
                    <span>35%</span>
                  </div>
                  <Progress value={35} />
                  
                  <div className="flex justify-between">
                    <span>Account Issues</span>
                    <span>28%</span>
                  </div>
                  <Progress value={28} />
                  
                  <div className="flex justify-between">
                    <span>Payment Issues</span>
                    <span>22%</span>
                  </div>
                  <Progress value={22} />
                  
                  <div className="flex justify-between">
                    <span>General Inquiries</span>
                    <span>15%</span>
                  </div>
                  <Progress value={15} />
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Performance Benchmarks</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">92%</div>
                  <p className="text-sm text-muted-foreground">SLA Compliance</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">4.5</div>
                  <p className="text-sm text-muted-foreground">Avg Customer Rating</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">24</div>
                  <p className="text-sm text-muted-foreground">Tickets Resolved Today</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="workload" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Current Workload Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Agent</TableHead>
                    <TableHead>Active Tickets</TableHead>
                    <TableHead>Capacity</TableHead>
                    <TableHead>Utilization</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAgents.map((agent) => {
                    const capacity = agent.role === 'support_manager' ? 20 : agent.role === 'senior_support' ? 15 : 12;
                    const utilization = (agent.metrics.activeTickets / capacity) * 100;
                    
                    return (
                      <TableRow key={agent.id}>
                        <TableCell>{agent.name}</TableCell>
                        <TableCell>{agent.metrics.activeTickets}</TableCell>
                        <TableCell>{capacity}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Progress value={utilization} className="w-16" />
                            <span className="text-sm">{Math.round(utilization)}%</span>
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(agent.status)}</TableCell>
                        <TableCell className="text-right">
                          {utilization > 90 ? (
                            <Button size="sm" variant="outline">
                              Redistribute
                            </Button>
                          ) : utilization < 50 ? (
                            <Button size="sm" variant="outline">
                              Assign More
                            </Button>
                          ) : (
                            <Button size="sm" variant="ghost" disabled>
                              Optimal
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}