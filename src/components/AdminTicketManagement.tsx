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
  MessageSquare, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  User,
  Filter,
  Plus
} from "lucide-react";
import { toast } from "sonner";

interface SupportTicket {
  id: string;
  ticketNumber: string;
  user: {
    name: string;
    email: string;
    phone?: string;
  };
  subject: string;
  category: 'technical' | 'billing' | 'property' | 'account' | 'general';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
  description: string;
  response?: string;
  attachments?: string[];
}

const mockTickets: SupportTicket[] = [
  {
    id: "ticket_001",
    ticketNumber: "TKT-2024-001",
    user: {
      name: "John Doe",
      email: "john.doe@email.com",
      phone: "+234 801 234 5678"
    },
    subject: "Payment not reflecting in wallet",
    category: "billing",
    priority: "high",
    status: "open",
    assignedTo: "Sarah Johnson",
    createdAt: "2024-02-15T09:30:00Z",
    updatedAt: "2024-02-15T10:15:00Z",
    description: "I made a payment of ₦50,000 to my wallet 3 hours ago but it's not showing up in my account balance.",
    attachments: ["payment_receipt.pdf"]
  },
  {
    id: "ticket_002",
    ticketNumber: "TKT-2024-002",
    user: {
      name: "Mary Smith",
      email: "mary.smith@email.com",
      phone: "+234 803 456 7890"
    },
    subject: "Unable to upload property images",
    category: "technical",
    priority: "medium",
    status: "in_progress",
    assignedTo: "Mike Wilson",
    createdAt: "2024-02-15T08:45:00Z",
    updatedAt: "2024-02-15T11:20:00Z",
    description: "I'm trying to upload images for my property listing but keep getting an error message. The images are under 5MB.",
    response: "We're investigating the image upload issue. Our technical team is working on a fix."
  },
  {
    id: "ticket_003",
    ticketNumber: "TKT-2024-003",
    user: {
      name: "David Brown",
      email: "david.brown@email.com"
    },
    subject: "Account verification pending for 2 weeks",
    category: "account",
    priority: "medium",
    status: "resolved",
    assignedTo: "Lisa Davis",
    createdAt: "2024-02-01T14:20:00Z",
    updatedAt: "2024-02-14T16:30:00Z",
    description: "My account verification has been pending for 2 weeks. I've submitted all required documents.",
    response: "Account verification has been completed. You can now access all features."
  },
  {
    id: "ticket_004",
    ticketNumber: "TKT-2024-004",
    user: {
      name: "Grace Johnson",
      email: "grace.johnson@email.com",
      phone: "+234 807 890 1234"
    },
    subject: "Property not showing in search results",
    category: "property",
    priority: "low",
    status: "closed",
    createdAt: "2024-02-10T11:15:00Z",
    updatedAt: "2024-02-12T09:45:00Z",
    description: "My property listing is not appearing in search results even though it's active.",
    response: "Issue resolved. Property visibility settings have been updated."
  },
  {
    id: "ticket_005",
    ticketNumber: "TKT-2024-005",
    user: {
      name: "Ahmed Ibrahim",
      email: "ahmed.ibrahim@email.com"
    },
    subject: "Escrow payment stuck in pending",
    category: "billing",
    priority: "urgent",
    status: "open",
    createdAt: "2024-02-15T13:00:00Z",
    updatedAt: "2024-02-15T13:00:00Z",
    description: "My escrow payment of ₦2,000,000 has been pending for 24 hours. The seller is waiting for confirmation."
  }
];

export function AdminTicketManagement() {
  const [tickets, setTickets] = useState<SupportTicket[]>(mockTickets);
  const [filteredTickets, setFilteredTickets] = useState<SupportTicket[]>(mockTickets);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [responseText, setResponseText] = useState("");
  const [isResponseDialogOpen, setIsResponseDialogOpen] = useState(false);

  useEffect(() => {
    let filtered = tickets.filter(ticket => {
      const matchesSearch = 
        ticket.ticketNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.subject.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === "all" || ticket.status === statusFilter;
      const matchesCategory = categoryFilter === "all" || ticket.category === categoryFilter;
      const matchesPriority = priorityFilter === "all" || ticket.priority === priorityFilter;
      
      return matchesSearch && matchesStatus && matchesCategory && matchesPriority;
    });

    // Sort by priority and creation date
    filtered.sort((a, b) => {
      const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
      const aPriority = priorityOrder[a.priority];
      const bPriority = priorityOrder[b.priority];
      
      if (aPriority !== bPriority) return aPriority - bPriority;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    setFilteredTickets(filtered);
  }, [tickets, searchTerm, statusFilter, categoryFilter, priorityFilter]);

  const handleTicketAction = (action: string, ticketId: string) => {
    setTickets(prev => prev.map(ticket => {
      if (ticket.id === ticketId) {
        switch (action) {
          case "assign":
            return { ...ticket, assignedTo: "Current User", status: "in_progress" as const };
          case "resolve":
            return { ...ticket, status: "resolved" as const, updatedAt: new Date().toISOString() };
          case "close":
            return { ...ticket, status: "closed" as const, updatedAt: new Date().toISOString() };
          case "reopen":
            return { ...ticket, status: "open" as const, updatedAt: new Date().toISOString() };
          default:
            return ticket;
        }
      }
      return ticket;
    }));
    
    toast.success(`Ticket ${action}d successfully`);
  };

  const handleResponse = (ticket: SupportTicket) => {
    setSelectedTicket(ticket);
    setResponseText(ticket.response || "");
    setIsResponseDialogOpen(true);
  };

  const submitResponse = () => {
    if (!selectedTicket || !responseText.trim()) return;

    setTickets(prev => prev.map(ticket => {
      if (ticket.id === selectedTicket.id) {
        return {
          ...ticket,
          response: responseText,
          status: "in_progress" as const,
          updatedAt: new Date().toISOString()
        };
      }
      return ticket;
    }));

    toast.success("Response sent successfully");
    setIsResponseDialogOpen(false);
    setResponseText("");
    setSelectedTicket(null);
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive"> = {
      open: "destructive",
      in_progress: "default",
      resolved: "secondary",
      closed: "secondary"
    };
    const colors: Record<string, string> = {
      open: "bg-red-500/10 text-red-700 hover:bg-red-500/20",
      in_progress: "bg-blue-500/10 text-blue-700 hover:bg-blue-500/20",
      resolved: "bg-green-500/10 text-green-700 hover:bg-green-500/20",
      closed: "bg-gray-500/10 text-gray-700 hover:bg-gray-500/20"
    };
    
    return (
      <Badge variant="outline" className={colors[status] || ""}>
        {status.replace('_', ' ').toUpperCase()}
      </Badge>
    );
  };

  const getPriorityBadge = (priority: string) => {
    const colors: Record<string, string> = {
      low: "bg-green-500/10 text-green-700",
      medium: "bg-yellow-500/10 text-yellow-700",
      high: "bg-orange-500/10 text-orange-700",
      urgent: "bg-red-500/10 text-red-700"
    };
    
    return (
      <Badge variant="outline" className={colors[priority] || ""}>
        {priority.toUpperCase()}
      </Badge>
    );
  };

  const getCategoryBadge = (category: string) => {
    const colors: Record<string, string> = {
      technical: "bg-purple-500/10 text-purple-700",
      billing: "bg-blue-500/10 text-blue-700",
      property: "bg-green-500/10 text-green-700",
      account: "bg-orange-500/10 text-orange-700",
      general: "bg-gray-500/10 text-gray-700"
    };
    
    return (
      <Badge variant="outline" className={colors[category] || ""}>
        {category.charAt(0).toUpperCase() + category.slice(1)}
      </Badge>
    );
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'open': return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'in_progress': return <Clock className="h-4 w-4 text-blue-500" />;
      case 'resolved': return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'closed': return <CheckCircle2 className="h-4 w-4 text-gray-500" />;
      default: return <MessageSquare className="h-4 w-4" />;
    }
  };

  const ticketStats = {
    total: filteredTickets.length,
    open: filteredTickets.filter(t => t.status === 'open').length,
    inProgress: filteredTickets.filter(t => t.status === 'in_progress').length,
    resolved: filteredTickets.filter(t => t.status === 'resolved').length,
    urgent: filteredTickets.filter(t => t.priority === 'urgent').length
  };

  return (
    <div className="space-y-6">
      {/* Summary Statistics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tickets</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{ticketStats.total}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Open</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{ticketStats.open}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{ticketStats.inProgress}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Resolved</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{ticketStats.resolved}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Urgent</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{ticketStats.urgent}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="tickets" className="space-y-4">
        <TabsList>
          <TabsTrigger value="tickets">All Tickets</TabsTrigger>
          <TabsTrigger value="open">Open Tickets</TabsTrigger>
          <TabsTrigger value="urgent">Urgent Tickets</TabsTrigger>
        </TabsList>

        <TabsContent value="tickets" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle>Support Ticket Management</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-4 md:flex-row md:items-center">
                <div className="relative flex-1">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search tickets by number, user, or subject..."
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
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-full md:w-[150px]">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="technical">Technical</SelectItem>
                    <SelectItem value="billing">Billing</SelectItem>
                    <SelectItem value="property">Property</SelectItem>
                    <SelectItem value="account">Account</SelectItem>
                    <SelectItem value="general">General</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                  <SelectTrigger className="w-full md:w-[150px]">
                    <SelectValue placeholder="Priority" />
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
            </CardContent>
          </Card>

          {/* Tickets Table */}
          <Card>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ticket</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Assigned To</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTickets.map((ticket) => (
                    <TableRow key={ticket.id}>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(ticket.status)}
                          <div>
                            <div className="font-medium">{ticket.ticketNumber}</div>
                            <div className="text-sm text-muted-foreground">
                              ID: {ticket.id.slice(-8)}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{ticket.user.name}</div>
                          <div className="text-sm text-muted-foreground">{ticket.user.email}</div>
                          {ticket.user.phone && (
                            <div className="text-xs text-muted-foreground">{ticket.user.phone}</div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-[200px]">
                          <div className="font-medium truncate">{ticket.subject}</div>
                          <div className="text-sm text-muted-foreground truncate">
                            {ticket.description.substring(0, 60)}...
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{getCategoryBadge(ticket.category)}</TableCell>
                      <TableCell>{getPriorityBadge(ticket.priority)}</TableCell>
                      <TableCell>{getStatusBadge(ticket.status)}</TableCell>
                      <TableCell>
                        {ticket.assignedTo ? (
                          <div className="flex items-center space-x-1">
                            <User className="h-3 w-3" />
                            <span className="text-sm">{ticket.assignedTo}</span>
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">Unassigned</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {new Date(ticket.createdAt).toLocaleDateString()}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(ticket.createdAt).toLocaleTimeString()}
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
                            <DropdownMenuItem onClick={() => handleResponse(ticket)}>
                              Respond
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleTicketAction("assign", ticket.id)}>
                              Assign to Me
                            </DropdownMenuItem>
                            {ticket.status === 'open' || ticket.status === 'in_progress' ? (
                              <DropdownMenuItem onClick={() => handleTicketAction("resolve", ticket.id)}>
                                Mark Resolved
                              </DropdownMenuItem>
                            ) : null}
                            {ticket.status === 'resolved' && (
                              <DropdownMenuItem onClick={() => handleTicketAction("close", ticket.id)}>
                                Close Ticket
                              </DropdownMenuItem>
                            )}
                            {ticket.status === 'closed' && (
                              <DropdownMenuItem onClick={() => handleTicketAction("reopen", ticket.id)}>
                                Reopen Ticket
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

        <TabsContent value="open" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Open Tickets Requiring Attention</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ticket</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Age</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTickets
                    .filter(ticket => ticket.status === 'open')
                    .map((ticket) => (
                    <TableRow key={ticket.id}>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <AlertCircle className="h-4 w-4 text-red-500" />
                          <div className="font-medium">{ticket.ticketNumber}</div>
                        </div>
                      </TableCell>
                      <TableCell>{ticket.user.name}</TableCell>
                      <TableCell>{ticket.subject}</TableCell>
                      <TableCell>{getPriorityBadge(ticket.priority)}</TableCell>
                      <TableCell>
                        {Math.floor((new Date().getTime() - new Date(ticket.createdAt).getTime()) / (1000 * 60 * 60 * 24))} days
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button size="sm" onClick={() => handleResponse(ticket)}>
                            Respond
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleTicketAction("assign", ticket.id)}>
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

        <TabsContent value="urgent" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Urgent Tickets</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ticket</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Assigned To</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTickets
                    .filter(ticket => ticket.priority === 'urgent')
                    .map((ticket) => (
                    <TableRow key={ticket.id}>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <AlertCircle className="h-4 w-4 text-red-500" />
                          <div className="font-medium">{ticket.ticketNumber}</div>
                        </div>
                      </TableCell>
                      <TableCell>{ticket.user.name}</TableCell>
                      <TableCell>{ticket.subject}</TableCell>
                      <TableCell>{getStatusBadge(ticket.status)}</TableCell>
                      <TableCell>{ticket.assignedTo || "Unassigned"}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button size="sm" variant="destructive" onClick={() => handleResponse(ticket)}>
                            Urgent Response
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
      </Tabs>

      {/* Response Dialog */}
      <Dialog open={isResponseDialogOpen} onOpenChange={setIsResponseDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Respond to Ticket: {selectedTicket?.ticketNumber}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Customer Issue:</Label>
              <div className="mt-2 p-3 bg-muted rounded-lg">
                <p className="text-sm">{selectedTicket?.description}</p>
              </div>
            </div>
            <div>
              <Label htmlFor="response">Your Response:</Label>
              <Textarea
                id="response"
                placeholder="Type your response to the customer..."
                value={responseText}
                onChange={(e) => setResponseText(e.target.value)}
                rows={5}
                className="mt-2"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsResponseDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={submitResponse} disabled={!responseText.trim()}>
                Send Response
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}