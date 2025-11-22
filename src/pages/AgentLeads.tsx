import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Phone, 
  Mail, 
  MessageSquare, 
  Calendar, 
  Eye, 
  Filter,
  Search,
  Star,
  Clock,
  DollarSign,
  MapPin,
  User
} from 'lucide-react';

const AgentLeads = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const navigate = useNavigate();
  const { toast } = useToast();

  // Mock data for leads
  const leads = [
    {
      id: 1,
      name: 'Sarah Johnson',
      email: 'sarah.johnson@email.com',
      phone: '+234 801 234 5678',
      status: 'hot',
      source: 'Website',
      property: '4BR Duplex in Victoria Island',
      budget: '₦15,000,000 - ₦20,000,000',
      lastContact: '2 hours ago',
      priority: 'High',
      notes: 'Very interested, wants viewing this weekend'
    },
    {
      id: 2,
      name: 'Michael Chen',
      email: 'michael.chen@email.com',
      phone: '+234 802 345 6789',
      status: 'warm',
      source: 'Referral',
      property: '3BR Apartment in Lekki',
      budget: '₦8,000,000 - ₦12,000,000',
      lastContact: '1 day ago',
      priority: 'Medium',
      notes: 'Comparing options, needs more information'
    },
    {
      id: 3,
      name: 'Emily Davis',
      email: 'emily.davis@email.com',
      phone: '+234 803 456 7890',
      status: 'cold',
      source: 'Social Media',
      property: '2BR Flat in Ikeja',
      budget: '₦5,000,000 - ₦7,000,000',
      lastContact: '1 week ago',
      priority: 'Low',
      notes: 'Initial inquiry, not actively looking yet'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'hot': return 'bg-red-100 text-red-800';
      case 'warm': return 'bg-yellow-100 text-yellow-800';
      case 'cold': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'High': return <Star className="h-4 w-4 text-red-500" />;
      case 'Medium': return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'Low': return <Clock className="h-4 w-4 text-gray-400" />;
      default: return null;
    }
  };

  const handleCall = (phone: string) => {
    window.open(`tel:${phone}`, '_self');
  };

  const handleEmail = (email: string, name: string, property: string) => {
    const subject = encodeURIComponent(`Inquiry about ${property}`);
    const body = encodeURIComponent(`Dear ${name},\n\nThank you for your interest in ${property}. I would like to discuss this opportunity with you.\n\nBest regards,\nYour Real Estate Agent`);
    window.open(`mailto:${email}?subject=${subject}&body=${body}`, '_self');
  };

  const handleMessage = (phone: string, name: string, property: string) => {
    // Navigate to messages page
    navigate('/dashboard/agent/messages');
    
    // Show toast explaining the functionality
    toast({
      title: "Message Lead",
      description: `To message ${name} about ${property}, they need to register on the platform. You can invite them via email or send a registration link.`,
      duration: 5000,
    });
  };

  const handleViewLead = (leadId: number) => {
    // For now, we'll show an alert. In a real app, this would navigate to a lead detail page
    alert(`Viewing details for lead #${leadId}`);
  };

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         lead.property.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = [
    { title: 'Total Leads', value: '23', icon: User, color: 'text-blue-600' },
    { title: 'Hot Leads', value: '8', icon: Star, color: 'text-red-600' },
    { title: 'Converted This Month', value: '5', icon: DollarSign, color: 'text-green-600' },
    { title: 'Avg Response Time', value: '2h', icon: Clock, color: 'text-purple-600' }
  ];

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Leads & Inquiries</h1>
        <p className="text-muted-foreground">
          Manage your property inquiries and potential buyers
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search leads by name, email, or property..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant={statusFilter === 'all' ? 'default' : 'outline'}
            onClick={() => setStatusFilter('all')}
            size="sm"
          >
            All
          </Button>
          <Button
            variant={statusFilter === 'hot' ? 'default' : 'outline'}
            onClick={() => setStatusFilter('hot')}
            size="sm"
          >
            Hot
          </Button>
          <Button
            variant={statusFilter === 'warm' ? 'default' : 'outline'}
            onClick={() => setStatusFilter('warm')}
            size="sm"
          >
            Warm
          </Button>
          <Button
            variant={statusFilter === 'cold' ? 'default' : 'outline'}
            onClick={() => setStatusFilter('cold')}
            size="sm"
          >
            Cold
          </Button>
        </div>
      </div>

      <Tabs defaultValue="list" className="space-y-4">
        <TabsList>
          <TabsTrigger value="list">Lead List</TabsTrigger>
          <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="space-y-4">
          <div className="space-y-4">
            {filteredLeads.map((lead) => (
              <Card key={lead.id}>
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <h3 className="text-lg font-semibold">{lead.name}</h3>
                        <Badge className={getStatusColor(lead.status)}>
                          {lead.status.toUpperCase()}
                        </Badge>
                        <div className="flex items-center gap-1">
                          {getPriorityIcon(lead.priority)}
                          <span className="text-sm text-muted-foreground">{lead.priority}</span>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4" />
                          {lead.email}
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4" />
                          {lead.phone}
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          Last contact: {lead.lastContact}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm">
                          <MapPin className="h-4 w-4" />
                          <span className="font-medium">Interest:</span>
                          {lead.property}
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <DollarSign className="h-4 w-4" />
                          <span className="font-medium">Budget:</span>
                          {lead.budget}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          <span className="font-medium">Source:</span> {lead.source}
                        </div>
                        {lead.notes && (
                          <div className="text-sm">
                            <span className="font-medium">Notes:</span> {lead.notes}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-row lg:flex-col gap-2">
                      <Button 
                        size="sm" 
                        className="flex-1 lg:flex-none"
                        onClick={() => handleCall(lead.phone)}
                      >
                        <Phone className="h-4 w-4 mr-2" />
                        Call
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="flex-1 lg:flex-none"
                        onClick={() => handleEmail(lead.email, lead.name, lead.property)}
                      >
                        <Mail className="h-4 w-4 mr-2" />
                        Email
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="flex-1 lg:flex-none"
                        onClick={() => handleMessage(lead.phone, lead.name, lead.property)}
                      >
                        <MessageSquare className="h-4 w-4 mr-2" />
                        Message
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="flex-1 lg:flex-none"
                        onClick={() => handleViewLead(lead.id)}
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="pipeline" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-3">
            {['hot', 'warm', 'cold'].map((status) => (
              <Card key={status}>
                <CardHeader>
                  <CardTitle className="capitalize flex items-center gap-2">
                    {status} Leads
                    <Badge variant="secondary">
                      {leads.filter(lead => lead.status === status).length}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {leads
                    .filter(lead => lead.status === status)
                    .map((lead) => (
                      <Card key={lead.id} className="p-3">
                        <div className="space-y-2">
                          <h4 className="font-medium text-sm">{lead.name}</h4>
                          <p className="text-xs text-muted-foreground">{lead.property}</p>
                          <p className="text-xs text-muted-foreground">{lead.budget}</p>
                          <div className="flex justify-between items-center">
                            <span className="text-xs text-muted-foreground">{lead.lastContact}</span>
                            <Badge variant="outline" className="text-xs">
                              {lead.source}
                            </Badge>
                          </div>
                        </div>
                      </Card>
                    ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AgentLeads;