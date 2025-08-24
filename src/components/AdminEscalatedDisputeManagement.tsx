import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  MoreHorizontal, 
  Search, 
  AlertTriangle, 
  Clock, 
  Shield, 
  User,
  Calendar,
  DollarSign,
  MessageSquare,
  CheckCircle,
  XCircle
} from "lucide-react";
import { toast } from "sonner";

interface EscalatedDispute {
  id: string;
  ticketId: string;
  disputeNumber: string;
  user: {
    name: string;
    email: string;
    phone?: string;
    userType: 'buyer' | 'seller' | 'agent' | 'developer';
  };
  subject: string;
  category: 'payment' | 'property' | 'contract' | 'service' | 'fraud' | 'legal';
  priority: 'critical' | 'urgent' | 'high';
  status: 'escalated' | 'under_review' | 'investigating' | 'resolved' | 'closed';
  escalationType: 'management' | 'legal' | 'finance' | 'technical';
  amount?: number;
  description: string;
  escalationReason: string;
  assignedTo?: string;
  escalatedBy: string;
  escalatedDate: string;
  createdDate: string;
  lastUpdate: string;
  resolution?: string;
  evidenceFiles?: string[];
  timeline: Array<{
    action: string;
    actor: string;
    timestamp: string;
    note?: string;
  }>;
}

const mockEscalatedDisputes: EscalatedDispute[] = [
  {
    id: "esc_001",
    ticketId: "TKT-2024-089",
    disputeNumber: "ESC-2024-001",
    user: {
      name: "John Akpan",
      email: "john.akpan@email.com",
      phone: "+234 803 456 7890",
      userType: "buyer"
    },
    subject: "Fraudulent Property Sale - ₦50M Lost",
    category: "fraud",
    priority: "critical",
    status: "escalated",
    escalationType: "legal",
    amount: 50000000,
    description: "Customer paid ₦50M for a property that doesn't exist. Agent provided fake documents and disappeared. This is a clear case of fraud requiring legal intervention.",
    escalationReason: "High-value fraud case with potential criminal implications. Requires legal team involvement and possible law enforcement contact.",
    assignedTo: "Legal Team",
    escalatedBy: "Sarah Johnson (Support Manager)",
    escalatedDate: "2024-02-15T10:00:00Z",
    createdDate: "2024-02-10T14:20:00Z",
    lastUpdate: "2024-02-15T15:30:00Z",
    evidenceFiles: ["fake_documents.pdf", "payment_proof.pdf", "chat_screenshots.png"],
    timeline: [
      {
        action: "Dispute Created",
        actor: "John Akpan",
        timestamp: "2024-02-10T14:20:00Z"
      },
      {
        action: "Initial Investigation",
        actor: "Support Team",
        timestamp: "2024-02-11T09:00:00Z",
        note: "Verified that property documents are fake"
      },
      {
        action: "Escalated to Legal",
        actor: "Sarah Johnson",
        timestamp: "2024-02-15T10:00:00Z",
        note: "High-value fraud case requiring legal intervention"
      }
    ]
  },
  {
    id: "esc_002",
    ticketId: "TKT-2024-078",
    disputeNumber: "ESC-2024-002",
    user: {
      name: "Aisha Mohammed",
      email: "aisha.mohammed@email.com",
      phone: "+234 807 123 4567",
      userType: "seller"
    },
    subject: "Escrow Payment Not Released - Contract Fulfilled",
    category: "payment",
    priority: "urgent",
    status: "under_review",
    escalationType: "finance",
    amount: 15000000,
    description: "Seller has fulfilled all contract obligations including property handover and documentation, but escrow payment of ₦15M has not been released for 2 weeks.",
    escalationReason: "Escrow system malfunction affecting high-value transaction. Finance team review required to manually release funds.",
    assignedTo: "Finance Manager",
    escalatedBy: "Mike Wilson (Escrow Support)",
    escalatedDate: "2024-02-14T11:30:00Z",
    createdDate: "2024-02-01T16:45:00Z",
    lastUpdate: "2024-02-15T09:20:00Z",
    evidenceFiles: ["handover_certificate.pdf", "signed_contract.pdf", "property_documents.zip"],
    timeline: [
      {
        action: "Dispute Created",
        actor: "Aisha Mohammed",
        timestamp: "2024-02-01T16:45:00Z"
      },
      {
        action: "Contract Verification",
        actor: "Escrow Team",
        timestamp: "2024-02-05T10:15:00Z",
        note: "All contract terms verified as completed"
      },
      {
        action: "Escalated to Finance",
        actor: "Mike Wilson",
        timestamp: "2024-02-14T11:30:00Z",
        note: "Technical issue preventing automatic release"
      },
      {
        action: "Under Finance Review",
        actor: "Finance Manager",
        timestamp: "2024-02-15T09:20:00Z",
        note: "Reviewing for manual release authorization"
      }
    ]
  },
  {
    id: "esc_003",
    ticketId: "TKT-2024-112",
    disputeNumber: "ESC-2024-003",
    user: {
      name: "Emeka Okafor",
      email: "emeka.okafor@realestate.com",
      userType: "agent"
    },
    subject: "Commission Dispute - Multiple Property Sales",
    category: "contract",
    priority: "high",
    status: "investigating",
    escalationType: "management",
    amount: 3500000,
    description: "Agent claims ₦3.5M in unpaid commissions from 7 property sales. Developer disputes the commission structure and claims breach of contract.",
    escalationReason: "Complex commission dispute involving multiple high-value transactions. Requires management review of contract terms and commission structure.",
    assignedTo: "Operations Manager",
    escalatedBy: "Lisa Davis (Disputes Team)",
    escalatedDate: "2024-02-13T14:00:00Z",
    createdDate: "2024-01-28T09:30:00Z",
    lastUpdate: "2024-02-15T11:45:00Z",
    evidenceFiles: ["agent_contract.pdf", "sales_records.xlsx", "commission_calculations.pdf"],
    timeline: [
      {
        action: "Dispute Filed",
        actor: "Emeka Okafor",
        timestamp: "2024-01-28T09:30:00Z"
      },
      {
        action: "Initial Review",
        actor: "Disputes Team",
        timestamp: "2024-02-02T14:20:00Z",
        note: "Contract ambiguity identified in commission structure"
      },
      {
        action: "Escalated to Management",
        actor: "Lisa Davis",
        timestamp: "2024-02-13T14:00:00Z",
        note: "Requires policy clarification and precedent setting"
      }
    ]
  }
];

export function AdminEscalatedDisputeManagement() {
  const [disputes, setDisputes] = useState<EscalatedDispute[]>(mockEscalatedDisputes);
  const [filteredDisputes, setFilteredDisputes] = useState<EscalatedDispute[]>(mockEscalatedDisputes);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [escalationTypeFilter, setEscalationTypeFilter] = useState<string>("all");
  const [selectedDispute, setSelectedDispute] = useState<EscalatedDispute | null>(null);
  const [resolutionText, setResolutionText] = useState("");
  const [isResolutionDialogOpen, setIsResolutionDialogOpen] = useState(false);

  useEffect(() => {
    let filtered = disputes.filter(dispute => {
      const matchesSearch = 
        dispute.disputeNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        dispute.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        dispute.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
        dispute.ticketId.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === "all" || dispute.status === statusFilter;
      const matchesCategory = categoryFilter === "all" || dispute.category === categoryFilter;
      const matchesEscalationType = escalationTypeFilter === "all" || dispute.escalationType === escalationTypeFilter;
      
      return matchesSearch && matchesStatus && matchesCategory && matchesEscalationType;
    });

    // Sort by priority and escalation date
    filtered.sort((a, b) => {
      const priorityOrder = { critical: 0, urgent: 1, high: 2 };
      const aPriority = priorityOrder[a.priority];
      const bPriority = priorityOrder[b.priority];
      
      if (aPriority !== bPriority) return aPriority - bPriority;
      return new Date(b.escalatedDate).getTime() - new Date(a.escalatedDate).getTime();
    });

    setFilteredDisputes(filtered);
  }, [disputes, searchTerm, statusFilter, categoryFilter, escalationTypeFilter]);

  const handleDisputeAction = (action: string, disputeId: string) => {
    setDisputes(prev => prev.map(dispute => {
      if (dispute.id === disputeId) {
        const updatedDispute = { ...dispute };
        const timestamp = new Date().toISOString();
        
        switch (action) {
          case "assign":
            updatedDispute.assignedTo = "Current User";
            updatedDispute.status = "under_review";
            break;
          case "investigate":
            updatedDispute.status = "investigating";
            break;
          case "resolve":
            updatedDispute.status = "resolved";
            break;
          case "close":
            updatedDispute.status = "closed";
            break;
        }
        
        updatedDispute.lastUpdate = timestamp;
        updatedDispute.timeline.push({
          action: action.charAt(0).toUpperCase() + action.slice(1),
          actor: "Current User",
          timestamp
        });
        
        return updatedDispute;
      }
      return dispute;
    }));
    
    toast.success(`Dispute ${action}d successfully`);
  };

  const handleResolution = (dispute: EscalatedDispute) => {
    setSelectedDispute(dispute);
    setResolutionText(dispute.resolution || "");
    setIsResolutionDialogOpen(true);
  };

  const submitResolution = () => {
    if (!selectedDispute || !resolutionText.trim()) return;

    setDisputes(prev => prev.map(dispute => {
      if (dispute.id === selectedDispute.id) {
        const timestamp = new Date().toISOString();
        return {
          ...dispute,
          resolution: resolutionText,
          status: "resolved",
          lastUpdate: timestamp,
          timeline: [
            ...dispute.timeline,
            {
              action: "Resolution Added",
              actor: "Current User",
              timestamp,
              note: resolutionText.substring(0, 100) + "..."
            }
          ]
        };
      }
      return dispute;
    }));

    toast.success("Resolution submitted successfully");
    setIsResolutionDialogOpen(false);
    setResolutionText("");
    setSelectedDispute(null);
  };

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      escalated: "bg-red-500/10 text-red-700 border-red-500/20",
      under_review: "bg-yellow-500/10 text-yellow-700 border-yellow-500/20",
      investigating: "bg-blue-500/10 text-blue-700 border-blue-500/20",
      resolved: "bg-green-500/10 text-green-700 border-green-500/20",
      closed: "bg-gray-500/10 text-gray-700 border-gray-500/20"
    };
    
    return (
      <Badge variant="outline" className={colors[status] || ""}>
        {status.replace('_', ' ').toUpperCase()}
      </Badge>
    );
  };

  const getPriorityBadge = (priority: string) => {
    const colors: Record<string, string> = {
      critical: "bg-red-600 text-white",
      urgent: "bg-orange-500 text-white",
      high: "bg-yellow-500 text-white"
    };
    
    return (
      <Badge className={colors[priority] || ""}>
        {priority.toUpperCase()}
      </Badge>
    );
  };

  const getCategoryBadge = (category: string) => {
    const colors: Record<string, string> = {
      fraud: "bg-red-500/10 text-red-700",
      payment: "bg-blue-500/10 text-blue-700",
      property: "bg-green-500/10 text-green-700",
      contract: "bg-purple-500/10 text-purple-700",
      service: "bg-orange-500/10 text-orange-700",
      legal: "bg-gray-500/10 text-gray-700"
    };
    
    return (
      <Badge variant="outline" className={colors[category] || ""}>
        {category.charAt(0).toUpperCase() + category.slice(1)}
      </Badge>
    );
  };

  const getEscalationTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      management: "bg-purple-500/10 text-purple-700",
      legal: "bg-red-500/10 text-red-700",
      finance: "bg-blue-500/10 text-blue-700",
      technical: "bg-green-500/10 text-green-700"
    };
    
    return (
      <Badge variant="outline" className={colors[type] || ""}>
        {type.charAt(0).toUpperCase() + type.slice(1)}
      </Badge>
    );
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'escalated': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'under_review': return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'investigating': return <Shield className="h-4 w-4 text-blue-500" />;
      case 'resolved': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'closed': return <XCircle className="h-4 w-4 text-gray-500" />;
      default: return <MessageSquare className="h-4 w-4" />;
    }
  };

  const disputeStats = {
    total: filteredDisputes.length,
    escalated: filteredDisputes.filter(d => d.status === 'escalated').length,
    investigating: filteredDisputes.filter(d => d.status === 'investigating').length,
    critical: filteredDisputes.filter(d => d.priority === 'critical').length,
    totalAmount: filteredDisputes.reduce((sum, d) => sum + (d.amount || 0), 0)
  };

  return (
    <div className="space-y-6">
      {/* Critical Alert Banner */}
      {disputeStats.critical > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              <div>
                <p className="font-semibold text-red-800">
                  {disputeStats.critical} Critical Dispute{disputeStats.critical > 1 ? 's' : ''} Requiring Immediate Attention
                </p>
                <p className="text-sm text-red-600">
                  High-value or fraud cases that need urgent review
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Summary Statistics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Escalated</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{disputeStats.total}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{disputeStats.critical}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Action</CardTitle>
            <Clock className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{disputeStats.escalated}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Under Investigation</CardTitle>
            <Shield className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{disputeStats.investigating}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Value</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦{(disputeStats.totalAmount / 1000000).toFixed(1)}M</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="critical" className="space-y-4">
        <TabsList>
          <TabsTrigger value="critical">Critical Disputes</TabsTrigger>
          <TabsTrigger value="all">All Escalated</TabsTrigger>
          <TabsTrigger value="timeline">Timeline View</TabsTrigger>
        </TabsList>

        <TabsContent value="critical" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Critical Disputes Requiring Immediate Action</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Dispute</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Escalation Type</TableHead>
                    <TableHead>Days Open</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDisputes
                    .filter(dispute => dispute.priority === 'critical')
                    .map((dispute) => (
                    <TableRow key={dispute.id} className="border-l-4 border-red-500">
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <AlertTriangle className="h-4 w-4 text-red-500" />
                          <div>
                            <div className="font-medium">{dispute.disputeNumber}</div>
                            <div className="text-sm text-muted-foreground">{dispute.ticketId}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{dispute.user.name}</div>
                          <div className="text-sm text-muted-foreground">{dispute.user.userType}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-[200px] truncate font-medium">{dispute.subject}</div>
                      </TableCell>
                      <TableCell>
                        {dispute.amount ? (
                          <span className="font-mono">₦{(dispute.amount / 1000000).toFixed(1)}M</span>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>{getEscalationTypeBadge(dispute.escalationType)}</TableCell>
                      <TableCell>
                        <span className="font-medium">
                          {Math.floor((new Date().getTime() - new Date(dispute.escalatedDate).getTime()) / (1000 * 60 * 60 * 24))} days
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button size="sm" variant="destructive" onClick={() => handleResolution(dispute)}>
                            Urgent Review
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleDisputeAction("assign", dispute.id)}>
                            Assign
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="all" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle>Escalated Disputes Management</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-4 md:flex-row md:items-center">
                <div className="relative flex-1">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by dispute number, user, or subject..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8"
                  />
                </div>
                
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full md:w-[150px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="escalated">Escalated</SelectItem>
                    <SelectItem value="under_review">Under Review</SelectItem>
                    <SelectItem value="investigating">Investigating</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-full md:w-[150px]">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="fraud">Fraud</SelectItem>
                    <SelectItem value="payment">Payment</SelectItem>
                    <SelectItem value="property">Property</SelectItem>
                    <SelectItem value="contract">Contract</SelectItem>
                    <SelectItem value="legal">Legal</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select value={escalationTypeFilter} onValueChange={setEscalationTypeFilter}>
                  <SelectTrigger className="w-full md:w-[150px]">
                    <SelectValue placeholder="Escalation Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="legal">Legal</SelectItem>
                    <SelectItem value="finance">Finance</SelectItem>
                    <SelectItem value="management">Management</SelectItem>
                    <SelectItem value="technical">Technical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Disputes Table */}
          <Card>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Dispute</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Escalation Type</TableHead>
                    <TableHead>Assigned To</TableHead>
                    <TableHead>Escalated Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDisputes.map((dispute) => (
                    <TableRow key={dispute.id}>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(dispute.status)}
                          <div>
                            <div className="font-medium">{dispute.disputeNumber}</div>
                            <div className="text-sm text-muted-foreground">{dispute.ticketId}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{dispute.user.name}</div>
                          <div className="text-sm text-muted-foreground">{dispute.user.email}</div>
                          <div className="text-xs text-muted-foreground capitalize">{dispute.user.userType}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-[200px]">
                          <div className="font-medium truncate">{dispute.subject}</div>
                          {dispute.amount && (
                            <div className="text-sm text-muted-foreground">
                              ₦{dispute.amount.toLocaleString()}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{getCategoryBadge(dispute.category)}</TableCell>
                      <TableCell>{getPriorityBadge(dispute.priority)}</TableCell>
                      <TableCell>{getStatusBadge(dispute.status)}</TableCell>
                      <TableCell>{getEscalationTypeBadge(dispute.escalationType)}</TableCell>
                      <TableCell>
                        {dispute.assignedTo ? (
                          <div className="flex items-center space-x-1">
                            <User className="h-3 w-3" />
                            <span className="text-sm">{dispute.assignedTo}</span>
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">Unassigned</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {new Date(dispute.escalatedDate).toLocaleDateString()}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          by {dispute.escalatedBy}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleResolution(dispute)}>
                              Add Resolution
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDisputeAction("assign", dispute.id)}>
                              Assign to Me
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDisputeAction("investigate", dispute.id)}>
                              Start Investigation
                            </DropdownMenuItem>
                            {dispute.status !== 'resolved' && (
                              <DropdownMenuItem onClick={() => handleDisputeAction("resolve", dispute.id)}>
                                Mark Resolved
                              </DropdownMenuItem>
                            )}
                            {dispute.status === 'resolved' && (
                              <DropdownMenuItem onClick={() => handleDisputeAction("close", dispute.id)}>
                                Close Dispute
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="timeline" className="space-y-4">
          <div className="grid gap-4">
            {filteredDisputes.slice(0, 5).map((dispute) => (
              <Card key={dispute.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{dispute.disputeNumber}</CardTitle>
                      <p className="text-sm text-muted-foreground">{dispute.subject}</p>
                    </div>
                    <div className="flex gap-2">
                      {getPriorityBadge(dispute.priority)}
                      {getStatusBadge(dispute.status)}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {dispute.timeline.map((event, index) => (
                      <div key={index} className="flex items-start space-x-3">
                        <div className="w-2 h-2 rounded-full bg-primary mt-2"></div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-medium">{event.action}</span>
                            <span className="text-sm text-muted-foreground">
                              {new Date(event.timestamp).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground">by {event.actor}</p>
                          {event.note && (
                            <p className="text-sm mt-1">{event.note}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Resolution Dialog */}
      <Dialog open={isResolutionDialogOpen} onOpenChange={setIsResolutionDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Add Resolution: {selectedDispute?.disputeNumber}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label>Dispute Details:</Label>
                <div className="mt-2 p-3 bg-muted rounded-lg">
                  <p className="text-sm font-medium">{selectedDispute?.subject}</p>
                  <p className="text-sm text-muted-foreground mt-1">{selectedDispute?.description}</p>
                  {selectedDispute?.amount && (
                    <p className="text-sm mt-2 font-medium">
                      Amount: ₦{selectedDispute.amount.toLocaleString()}
                    </p>
                  )}
                </div>
              </div>
              <div>
                <Label>Escalation Details:</Label>
                <div className="mt-2 p-3 bg-muted rounded-lg">
                  <p className="text-sm">{selectedDispute?.escalationReason}</p>
                  <p className="text-xs text-muted-foreground mt-2">
                    Escalated by: {selectedDispute?.escalatedBy}
                  </p>
                </div>
              </div>
            </div>
            <div>
              <Label htmlFor="resolution">Resolution & Action Plan:</Label>
              <Textarea
                id="resolution"
                placeholder="Provide detailed resolution, actions taken, and next steps..."
                value={resolutionText}
                onChange={(e) => setResolutionText(e.target.value)}
                rows={6}
                className="mt-2"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsResolutionDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={submitResolution} disabled={!resolutionText.trim()}>
                Submit Resolution
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}