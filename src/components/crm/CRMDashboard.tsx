import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLeads, Lead } from '@/hooks/useLeads';
import { LeadForm } from './LeadForm';
import { PipelineView } from './PipelineView';
import { LeadDetails } from './LeadDetails';
import { ModernStatsCard } from '@/components/ModernStatsCard';
import { 
  Plus, 
  Search, 
  Filter, 
  Phone, 
  Mail, 
  MessageCircle, 
  Eye,
  Users,
  TrendingUp,
  DollarSign,
  Calendar,
  User
} from 'lucide-react';
import { cn } from '@/lib/utils';

export const CRMDashboard = () => {
  const { leads, stages, loading, getLeadsStats } = useLeads();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [showLeadDetails, setShowLeadDetails] = useState(false);

  const stats = getLeadsStats;

  // Filter leads based on search and filters
  const filteredLeads = leads.filter(lead => {
    const matchesSearch = lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         lead.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         lead.phone?.includes(searchTerm);
    
    const matchesStatus = statusFilter === 'all' || lead.current_stage_id === statusFilter;
    const matchesPriority = priorityFilter === 'all' || lead.priority === priorityFilter;
    
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'low': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const handleCall = (phone?: string) => {
    if (phone) {
      window.open(`tel:${phone}`);
    }
  };

  const handleEmail = (email?: string) => {
    if (email) {
      window.open(`mailto:${email}`);
    }
  };

  const handleWhatsApp = (phone?: string) => {
    if (phone) {
      const formattedPhone = phone.replace(/\D/g, '');
      window.open(`https://wa.me/${formattedPhone}`);
    }
  };

  const handleViewLead = (lead: Lead) => {
    setSelectedLead(lead);
    setShowLeadDetails(true);
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            CRM Dashboard
          </h1>
          <p className="text-muted-foreground">Manage your leads and track your sales pipeline</p>
        </div>
        <Button onClick={() => setShowLeadForm(true)} className="bg-gradient-to-r from-primary to-accent">
          <Plus className="w-4 h-4 mr-2" />
          Add Lead
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <ModernStatsCard
          title="Total Leads"
          value={stats.totalLeads.toString()}
          change="0"
          changeType="neutral"
          icon={Users}
          gradient="from-blue-500 to-cyan-500"
        />
        <ModernStatsCard
          title="Conversion Rate"
          value={`${stats.conversionRate}%`}
          change="0"
          changeType="neutral"
          icon={TrendingUp}
          gradient="from-green-500 to-emerald-500"
        />
        <ModernStatsCard
          title="Pipeline Value"
          value={`₦${stats.pipelineValue?.toLocaleString() || '0'}`}
          change="0"
          changeType="neutral"
          icon={DollarSign}
          gradient="from-purple-500 to-pink-500"
        />
        <ModernStatsCard
          title="Follow-ups Due"
          value={stats.followUpsDue?.toString() || '0'}
          change="0"
          changeType="neutral"
          icon={Calendar}
          gradient="from-orange-500 to-red-500"
        />
      </div>

      {/* Main Content */}
      <Tabs defaultValue="list" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="list">Lead List</TabsTrigger>
          <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search leads by name, email, or phone..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    {stages.map((stage) => (
                      <SelectItem key={stage.id} value={stage.id}>
                        {stage.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="Filter by priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priorities</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Leads Table */}
          <Card>
            <CardHeader>
              <CardTitle>Leads ({filteredLeads.length})</CardTitle>
              <CardDescription>
                Manage and track your sales leads
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="p-4 border rounded-lg hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center">
                          <User className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold">{lead.name}</h3>
                          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                            {lead.email && <span>{lead.email}</span>}
                            {lead.phone && <span>{lead.phone}</span>}
                          </div>
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge 
                              className={cn("text-xs", getPriorityColor(lead.priority))}
                            >
                              {lead.priority}
                            </Badge>
                            <Badge variant="outline" style={{ color: lead.stage?.color }}>
                              {lead.stage?.name}
                            </Badge>
                            {lead.estimated_value > 0 && (
                              <Badge variant="secondary">
                                ₦{lead.estimated_value.toLocaleString()}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {lead.phone && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleCall(lead.phone)}
                          >
                            <Phone className="w-4 h-4" />
                          </Button>
                        )}
                        {lead.email && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEmail(lead.email)}
                          >
                            <Mail className="w-4 h-4" />
                          </Button>
                        )}
                        {lead.phone && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleWhatsApp(lead.phone)}
                          >
                            <MessageCircle className="w-4 h-4" />
                          </Button>
                        )}
                        <Button
                          size="sm"
                          onClick={() => handleViewLead(lead)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
                {filteredLeads.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    No leads found. <Button variant="link" onClick={() => setShowLeadForm(true)}>Add your first lead</Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pipeline">
          <PipelineView />
        </TabsContent>

        <TabsContent value="reports">
          <Card>
            <CardHeader>
              <CardTitle>CRM Reports</CardTitle>
              <CardDescription>Analytics and insights about your leads</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-4">Leads by Stage</h3>
                  <div className="space-y-2">
                    {stats.leadsPerStage?.map((stage) => (
                      <div key={stage.stage} className="flex items-center justify-between p-2 rounded">
                        <div className="flex items-center space-x-2">
                          <div 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: stage.color }}
                          />
                          <span>{stage.stage}</span>
                        </div>
                        <Badge variant="secondary">{stage.count}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-4">Performance Metrics</h3>
                  <div className="space-y-4">
                    <div className="p-4 bg-muted/50 rounded-lg">
                      <div className="text-2xl font-bold">{stats.conversionRate}%</div>
                      <div className="text-sm text-muted-foreground">Conversion Rate</div>
                    </div>
                    <div className="p-4 bg-muted/50 rounded-lg">
                      <div className="text-2xl font-bold">₦{stats.pipelineValue?.toLocaleString() || '0'}</div>
                      <div className="text-sm text-muted-foreground">Total Pipeline Value</div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Lead Form Modal */}
      {showLeadForm && (
        <LeadForm
          lead={selectedLead}
          onClose={() => {
            setShowLeadForm(false);
            setSelectedLead(null);
          }}
        />
      )}

      {/* Lead Details Modal */}
      {showLeadDetails && selectedLead && (
        <LeadDetails
          lead={selectedLead}
          onClose={() => {
            setShowLeadDetails(false);
            setSelectedLead(null);
          }}
          onEdit={(lead) => {
            setSelectedLead(lead);
            setShowLeadDetails(false);
            setShowLeadForm(true);
          }}
        />
      )}
    </div>
  );
};