import { useState } from 'react';
import { useCRM } from '@/hooks/useCRM';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Plus, 
  Search, 
  Users, 
  TrendingUp, 
  Calendar,
  Star,
  Filter,
  MoreHorizontal,
  Phone,
  Mail,
  Eye
} from 'lucide-react';
import { toast } from 'sonner';
import { CRMKanbanBoard } from '@/components/crm/CRMKanbanBoard';
import { AddLeadModal } from '@/components/crm/AddLeadModal';
import { LeadDetailsModal } from '@/components/crm/LeadDetailsModal';
import { CRMAnalytics } from '@/components/crm/CRMAnalytics';
import type { CRMLead } from '@/hooks/useCRM';

export default function AgentCRM() {
  const { 
    leads, 
    analytics, 
    loading, 
    createLead, 
    updateLeadStage,
    getLeadsByStage 
  } = useCRM();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [stageFilter, setStageFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedLead, setSelectedLead] = useState<CRMLead | null>(null);
  const [showLeadDetails, setShowLeadDetails] = useState(false);

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         lead.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         lead.phone?.includes(searchTerm);
    const matchesStage = stageFilter === 'all' || lead.stage === stageFilter;
    const matchesPriority = priorityFilter === 'all' || lead.priority === priorityFilter;
    
    return matchesSearch && matchesStage && matchesPriority;
  });

  const handleAddLead = async (leadData: any) => {
    try {
      await createLead(leadData);
      setShowAddModal(false);
      toast.success('Lead added successfully!');
    } catch (error) {
      toast.error('Failed to add lead');
    }
  };

  const handleLeadClick = (lead: CRMLead) => {
    setSelectedLead(lead);
    setShowLeadDetails(true);
  };

  const handleCall = (phone: string) => {
    window.open(`tel:${phone}`);
  };

  const handleEmail = (email: string) => {
    window.open(`mailto:${email}`);
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      low: 'bg-green-50 text-green-700 border-green-200',
      medium: 'bg-blue-50 text-blue-700 border-blue-200',
      high: 'bg-orange-50 text-orange-700 border-orange-200',
      urgent: 'bg-red-50 text-red-700 border-red-200'
    };
    return colors[priority as keyof typeof colors] || colors.medium;
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          <div className="h-8 bg-muted animate-pulse rounded"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-32 bg-muted animate-pulse rounded-lg"></div>
            ))}
          </div>
          <div className="h-96 bg-muted animate-pulse rounded-lg"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold mb-2">CRM & Leads</h1>
          <p className="text-muted-foreground">
            Manage your leads and track your sales pipeline
          </p>
        </div>
        
        <Button 
          onClick={() => setShowAddModal(true)}
          className="bg-primary hover:bg-primary/90"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add New Lead
        </Button>
      </div>

      {/* Analytics Cards */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Leads</p>
                  <p className="text-2xl font-bold">{analytics.totalLeads}</p>
                </div>
                <Users className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">New This Month</p>
                  <p className="text-2xl font-bold text-green-600">{analytics.newLeadsThisMonth}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Conversion Rate</p>
                  <p className="text-2xl font-bold text-blue-600">{analytics.conversionRate.toFixed(1)}%</p>
                </div>
                <Star className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Upcoming Inspections</p>
                  <p className="text-2xl font-bold text-purple-600">{analytics.upcomingInspections}</p>
                </div>
                <Calendar className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Content */}
      <Tabs defaultValue="pipeline" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="pipeline">Lead Pipeline</TabsTrigger>
          <TabsTrigger value="list">Lead List</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="pipeline" className="space-y-4">
          <CRMKanbanBoard 
            leads={filteredLeads}
            onLeadClick={handleLeadClick}
            onStageChange={updateLeadStage}
          />
        </TabsContent>

        <TabsContent value="list" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                <div className="flex flex-col sm:flex-row gap-4 flex-1">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search leads..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Lead List */}
          {filteredLeads.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Leads Yet</h3>
                <p className="text-muted-foreground mb-4">
                  Start building your pipeline by adding your first lead!
                </p>
                <Button onClick={() => setShowAddModal(true)} className="bg-primary hover:bg-primary/90">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Your First Lead
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {filteredLeads.map((lead) => (
                <Card key={lead.id} className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                          <Users className="w-6 h-6 text-primary" />
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold">{lead.name}</h3>
                            <Badge 
                              variant="outline" 
                              className={getPriorityColor(lead.priority)}
                            >
                              {lead.priority}
                            </Badge>
                            <Badge variant="secondary">
                              {lead.stage.replace('_', ' ').charAt(0).toUpperCase() + lead.stage.replace('_', ' ').slice(1)}
                            </Badge>
                          </div>
                          
                          <div className="text-sm text-muted-foreground">
                            {lead.email && <span>{lead.email}</span>}
                            {lead.phone && <span className="ml-2">{lead.phone}</span>}
                          </div>
                          
                          {lead.budget_min && lead.budget_max && (
                            <div className="text-sm text-muted-foreground mt-1">
                              Budget: ₦{lead.budget_min.toLocaleString()} - ₦{lead.budget_max.toLocaleString()}
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {lead.phone && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCall(lead.phone!);
                            }}
                          >
                            <Phone className="w-4 h-4" />
                          </Button>
                        )}
                        {lead.email && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEmail(lead.email!);
                            }}
                          >
                            <Mail className="w-4 h-4" />
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleLeadClick(lead)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="analytics">
          <CRMAnalytics analytics={analytics} />
        </TabsContent>
      </Tabs>

      {/* Modals */}
      <AddLeadModal
        open={showAddModal}
        onOpenChange={setShowAddModal}
        onAddLead={handleAddLead}
      />

      {selectedLead && (
        <LeadDetailsModal
          open={showLeadDetails}
          onOpenChange={setShowLeadDetails}
          lead={selectedLead}
        />
      )}
    </div>
  );
}