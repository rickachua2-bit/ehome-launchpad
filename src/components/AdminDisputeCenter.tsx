import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { 
  AlertTriangle, 
  Search, 
  MessageSquare, 
  Clock, 
  CheckCircle,
  XCircle,
  Eye,
  MoreHorizontal,
  User,
  Calendar
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Dispute {
  id: string;
  ticketId: string;
  user: string;
  category: string;
  subject: string;
  description: string;
  status: "open" | "in-progress" | "resolved" | "closed";
  priority: "low" | "medium" | "high" | "urgent";
  assignedTo: string | null;
  createdDate: string;
  lastUpdate: string;
  amount?: number;
}

const mockDisputes: Dispute[] = [
  {
    id: "1",
    ticketId: "DIS-2024-001",
    user: "John Doe",
    category: "Payment Issue",
    subject: "Rent payment not reflected",
    description: "I made a rent payment of ₦250,000 but it's not showing in my account after 24 hours.",
    status: "open",
    priority: "high",
    assignedTo: null,
    createdDate: "2024-03-21",
    lastUpdate: "2024-03-21",
    amount: 250000
  },
  {
    id: "2",
    ticketId: "DIS-2024-002",
    user: "Jane Smith",
    category: "Service Quality",
    subject: "Poor cleaning service quality",
    description: "The cleaning service I booked did not meet expectations. Several areas were left uncleaned.",
    status: "in-progress",
    priority: "medium",
    assignedTo: "Admin Support",
    createdDate: "2024-03-20",
    lastUpdate: "2024-03-21",
    amount: 15000
  },
  {
    id: "3",
    ticketId: "DIS-2024-003",
    user: "Mike Johnson",
    category: "Property Listing",
    subject: "Fraudulent property listing",
    description: "The property shown in images doesn't match the actual property. This seems fraudulent.",
    status: "resolved",
    priority: "urgent",
    assignedTo: "Property Team",
    createdDate: "2024-03-19",
    lastUpdate: "2024-03-20"
  },
  {
    id: "4",
    ticketId: "DIS-2024-004",
    user: "Sarah Wilson",
    category: "Logistics",
    subject: "Items damaged during move",
    description: "My furniture was damaged during the moving service. Need compensation.",
    status: "open",
    priority: "high",
    assignedTo: null,
    createdDate: "2024-03-21",
    lastUpdate: "2024-03-21",
    amount: 85000
  }
];

export function AdminDisputeCenter() {
  const [disputes, setDisputes] = useState<Dispute[]>(mockDisputes);
  const [filteredDisputes, setFilteredDisputes] = useState<Dispute[]>(mockDisputes);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [selectedDispute, setSelectedDispute] = useState<Dispute | null>(null);
  const [response, setResponse] = useState("");

  useEffect(() => {
    let filtered = disputes;

    if (searchTerm) {
      filtered = filtered.filter(dispute => 
        dispute.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
        dispute.ticketId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        dispute.subject.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter(dispute => dispute.status === statusFilter);
    }

    if (priorityFilter !== "all") {
      filtered = filtered.filter(dispute => dispute.priority === priorityFilter);
    }

    setFilteredDisputes(filtered);
  }, [searchTerm, statusFilter, priorityFilter, disputes]);

  const handleDisputeAction = (disputeId: string, action: string, assignTo?: string) => {
    setDisputes(prevDisputes => 
      prevDisputes.map(dispute => {
        if (dispute.id === disputeId) {
          const now = new Date().toISOString().split('T')[0];
          switch (action) {
            case "assign":
              return { 
                ...dispute, 
                status: "in-progress" as const, 
                assignedTo: assignTo || "Admin Support",
                lastUpdate: now
              };
            case "resolve":
              return { 
                ...dispute, 
                status: "resolved" as const,
                lastUpdate: now
              };
            case "close":
              return { 
                ...dispute, 
                status: "closed" as const,
                lastUpdate: now
              };
            case "reopen":
              return { 
                ...dispute, 
                status: "open" as const,
                lastUpdate: now
              };
            default:
              return dispute;
          }
        }
        return dispute;
      })
    );
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "open":
        return <Badge className="bg-destructive/10 text-destructive border-destructive/20">Open</Badge>;
      case "in-progress":
        return <Badge className="bg-accent/10 text-accent border-accent/20">In Progress</Badge>;
      case "resolved":
        return <Badge className="bg-success/10 text-success border-success/20">Resolved</Badge>;
      case "closed":
        return <Badge variant="secondary">Closed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getPriorityBadge = (priority: string) => {
    const colors = {
      "low": "bg-muted text-muted-foreground border-muted-foreground/20",
      "medium": "bg-accent/10 text-accent border-accent/20",
      "high": "bg-destructive/10 text-destructive border-destructive/20",
      "urgent": "bg-destructive text-destructive-foreground"
    };
    
    return (
      <Badge variant={priority === "urgent" ? "destructive" : "outline"} 
             className={priority !== "urgent" ? colors[priority as keyof typeof colors] : ""}>
        {priority.charAt(0).toUpperCase() + priority.slice(1)}
      </Badge>
    );
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      "Payment Issue": "bg-primary/10 text-primary border-primary/20",
      "Service Quality": "bg-accent/10 text-accent border-accent/20",
      "Property Listing": "bg-success/10 text-success border-success/20",
      "Logistics": "bg-muted text-muted-foreground border-muted-foreground/20",
      "Technical": "bg-destructive/10 text-destructive border-destructive/20"
    };
    
    return colors[category as keyof typeof colors] || "";
  };

  const openDisputes = disputes.filter(d => d.status === "open").length;
  const inProgressDisputes = disputes.filter(d => d.status === "in-progress").length;
  const urgentDisputes = disputes.filter(d => d.priority === "urgent").length;

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Open Disputes</p>
                <p className="text-2xl font-bold">{openDisputes}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold">{inProgressDisputes}</p>
              </div>
              <Clock className="h-8 w-8 text-accent" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Urgent</p>
                <p className="text-2xl font-bold">{urgentDisputes}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Response</p>
                <p className="text-2xl font-bold">4.2h</p>
              </div>
              <MessageSquare className="h-8 w-8 text-success" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Dispute Management Table */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Dispute Center
          </CardTitle>
          <CardDescription>
            Manage user complaints, disputes, and support tickets
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by ticket ID, user, or subject..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Filter by priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priority</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Disputes Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ticket ID</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Assigned To</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDisputes.map((dispute) => (
                  <TableRow key={dispute.id}>
                    <TableCell className="font-mono text-sm font-medium">
                      {dispute.ticketId}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        {dispute.user}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={getCategoryColor(dispute.category)}>
                        {dispute.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-xs truncate">
                      {dispute.subject}
                    </TableCell>
                    <TableCell>{getPriorityBadge(dispute.priority)}</TableCell>
                    <TableCell>{getStatusBadge(dispute.status)}</TableCell>
                    <TableCell className="text-sm">
                      {dispute.assignedTo || (
                        <span className="text-muted-foreground">Unassigned</span>
                      )}
                    </TableCell>
                    <TableCell className="text-sm">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-muted-foreground" />
                        {new Date(dispute.createdDate).toLocaleDateString()}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => setSelectedDispute(dispute)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>Dispute Details - {dispute.ticketId}</DialogTitle>
                              <DialogDescription>
                                Review and respond to this dispute
                              </DialogDescription>
                            </DialogHeader>
                            {selectedDispute && (
                              <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <label className="text-sm font-medium">User</label>
                                    <p className="text-sm text-muted-foreground">{selectedDispute.user}</p>
                                  </div>
                                  <div>
                                    <label className="text-sm font-medium">Category</label>
                                    <p className="text-sm text-muted-foreground">{selectedDispute.category}</p>
                                  </div>
                                  <div>
                                    <label className="text-sm font-medium">Priority</label>
                                    <div className="mt-1">{getPriorityBadge(selectedDispute.priority)}</div>
                                  </div>
                                  <div>
                                    <label className="text-sm font-medium">Status</label>
                                    <div className="mt-1">{getStatusBadge(selectedDispute.status)}</div>
                                  </div>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Subject</label>
                                  <p className="text-sm text-muted-foreground mt-1">{selectedDispute.subject}</p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Description</label>
                                  <p className="text-sm text-muted-foreground mt-1">{selectedDispute.description}</p>
                                </div>
                                {selectedDispute.amount && (
                                  <div>
                                    <label className="text-sm font-medium">Amount Involved</label>
                                    <p className="text-sm text-muted-foreground mt-1">
                                      ₦{selectedDispute.amount.toLocaleString()}
                                    </p>
                                  </div>
                                )}
                                <div>
                                  <label className="text-sm font-medium">Response</label>
                                  <Textarea
                                    value={response}
                                    onChange={(e) => setResponse(e.target.value)}
                                    placeholder="Enter your response to the user..."
                                    className="mt-1"
                                  />
                                </div>
                              </div>
                            )}
                            <DialogFooter>
                              <div className="flex gap-2">
                                <Button 
                                  variant="outline"
                                  onClick={() => selectedDispute && handleDisputeAction(selectedDispute.id, "assign")}
                                >
                                  Assign to Me
                                </Button>
                                <Button 
                                  variant="outline"
                                  onClick={() => selectedDispute && handleDisputeAction(selectedDispute.id, "resolve")}
                                >
                                  <CheckCircle className="h-4 w-4 mr-2" />
                                  Resolve
                                </Button>
                                <Button>
                                  Send Response
                                </Button>
                              </div>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>

                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Quick Actions</DropdownMenuLabel>
                            {!dispute.assignedTo && (
                              <DropdownMenuItem 
                                onClick={() => handleDisputeAction(dispute.id, "assign")}
                              >
                                Assign to Me
                              </DropdownMenuItem>
                            )}
                            {dispute.status === "open" || dispute.status === "in-progress" ? (
                              <DropdownMenuItem 
                                onClick={() => handleDisputeAction(dispute.id, "resolve")}
                                className="text-success"
                              >
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Mark Resolved
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem 
                                onClick={() => handleDisputeAction(dispute.id, "reopen")}
                              >
                                Reopen Dispute
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              onClick={() => handleDisputeAction(dispute.id, "close")}
                              className="text-destructive"
                            >
                              <XCircle className="h-4 w-4 mr-2" />
                              Close Ticket
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}