import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useLeads, Lead } from '@/hooks/useLeads';
import { LeadDetails } from './LeadDetails';
import { 
  User, 
  Phone, 
  Mail, 
  MessageCircle, 
  DollarSign,
  Calendar,
  Star
} from 'lucide-react';
import { cn } from '@/lib/utils';

export const PipelineView = () => {
  const { leads, stages, updateLead } = useLeads();
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [showLeadDetails, setShowLeadDetails] = useState(false);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-l-red-500 bg-red-50/50';
      case 'medium': return 'border-l-yellow-500 bg-yellow-50/50';
      case 'low': return 'border-l-green-500 bg-green-50/50';
      default: return 'border-l-gray-500 bg-gray-50/50';
    }
  };

  const handleStageChange = async (leadId: string, newStageId: string) => {
    await updateLead(leadId, { current_stage_id: newStageId });
  };

  const handleCall = (phone?: string) => {
    if (phone) window.open(`tel:${phone}`);
  };

  const handleEmail = (email?: string) => {
    if (email) window.open(`mailto:${email}`);
  };

  const handleWhatsApp = (phone?: string) => {
    if (phone) {
      const formattedPhone = phone.replace(/\D/g, '');
      window.open(`https://wa.me/${formattedPhone}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Sales Pipeline</h2>
          <p className="text-muted-foreground">Drag and drop leads between stages</p>
        </div>
      </div>

      {/* Pipeline Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4 min-h-[600px]">
        {stages.map((stage) => {
          const stageLeads = leads.filter(lead => lead.current_stage_id === stage.id);
          const stageValue = stageLeads.reduce((total, lead) => total + lead.estimated_value, 0);

          return (
            <div key={stage.id} className="flex flex-col">
              <Card className="mb-4">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium flex items-center">
                      <div 
                        className="w-3 h-3 rounded-full mr-2" 
                        style={{ backgroundColor: stage.color }}
                      />
                      {stage.name}
                    </CardTitle>
                    <Badge variant="secondary" className="text-xs">
                      {stageLeads.length}
                    </Badge>
                  </div>
                  {stageValue > 0 && (
                    <div className="text-xs text-muted-foreground">
                      ₦{stageValue.toLocaleString()}
                    </div>
                  )}
                </CardHeader>
              </Card>

              {/* Lead Cards */}
              <div className="space-y-3 flex-1">
                {stageLeads.map((lead) => (
                  <Card 
                    key={lead.id} 
                    className={cn(
                      "cursor-pointer hover:shadow-md transition-all duration-200 border-l-4",
                      getPriorityColor(lead.priority)
                    )}
                    onClick={() => {
                      setSelectedLead(lead);
                      setShowLeadDetails(true);
                    }}
                  >
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        {/* Lead Header */}
                        <div className="flex items-start justify-between">
                          <div className="flex items-center space-x-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center">
                              <User className="w-4 h-4 text-white" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-sm">{lead.name}</h3>
                              <div className="flex items-center space-x-1">
                                <Badge 
                                  className={cn("text-xs px-1.5 py-0.5", 
                                    lead.priority === 'high' ? 'bg-red-100 text-red-800' :
                                    lead.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                    'bg-green-100 text-green-800'
                                  )}
                                >
                                  {lead.priority}
                                </Badge>
                                {lead.conversion_probability >= 75 && (
                                  <Star className="w-3 h-3 text-yellow-500 fill-current" />
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Lead Info */}
                        <div className="space-y-1 text-xs text-muted-foreground">
                          {lead.email && (
                            <div className="flex items-center space-x-1">
                              <Mail className="w-3 h-3" />
                              <span className="truncate">{lead.email}</span>
                            </div>
                          )}
                          {lead.phone && (
                            <div className="flex items-center space-x-1">
                              <Phone className="w-3 h-3" />
                              <span>{lead.phone}</span>
                            </div>
                          )}
                          {lead.property_of_interest && (
                            <div className="text-xs text-foreground font-medium truncate">
                              {lead.property_of_interest}
                            </div>
                          )}
                        </div>

                        {/* Lead Value & Probability */}
                        <div className="flex items-center justify-between">
                          {lead.estimated_value > 0 && (
                            <div className="flex items-center space-x-1 text-xs">
                              <DollarSign className="w-3 h-3 text-green-600" />
                              <span className="font-medium">₦{lead.estimated_value.toLocaleString()}</span>
                            </div>
                          )}
                          <div className="text-xs text-muted-foreground">
                            {lead.conversion_probability}%
                          </div>
                        </div>

                        {/* Follow-up indicator */}
                        {lead.next_follow_up_date && (
                          <div className="flex items-center space-x-1 text-xs">
                            <Calendar className="w-3 h-3" />
                            <span className={cn(
                              new Date(lead.next_follow_up_date) <= new Date() 
                                ? 'text-red-600 font-medium' 
                                : 'text-muted-foreground'
                            )}>
                              Follow-up: {new Date(lead.next_follow_up_date).toLocaleDateString()}
                            </span>
                          </div>
                        )}

                        {/* Quick Actions */}
                        <div className="flex items-center space-x-1 pt-2 border-t">
                          {lead.phone && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-6 w-6 p-0"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCall(lead.phone);
                              }}
                            >
                              <Phone className="w-3 h-3" />
                            </Button>
                          )}
                          {lead.email && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-6 w-6 p-0"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEmail(lead.email);
                              }}
                            >
                              <Mail className="w-3 h-3" />
                            </Button>
                          )}
                          {lead.phone && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-6 w-6 p-0"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleWhatsApp(lead.phone);
                              }}
                            >
                              <MessageCircle className="w-3 h-3" />
                            </Button>
                          )}
                        </div>

                        {/* Stage Navigation */}
                        <div className="flex items-center justify-between pt-2 border-t">
                          {stage.display_order > 1 && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-6 text-xs px-2"
                              onClick={(e) => {
                                e.stopPropagation();
                                const prevStage = stages.find(s => s.display_order === stage.display_order - 1);
                                if (prevStage) handleStageChange(lead.id, prevStage.id);
                              }}
                            >
                              ← Prev
                            </Button>
                          )}
                          {stage.display_order < Math.max(...stages.map(s => s.display_order)) && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-6 text-xs px-2 ml-auto"
                              onClick={(e) => {
                                e.stopPropagation();
                                const nextStage = stages.find(s => s.display_order === stage.display_order + 1);
                                if (nextStage) handleStageChange(lead.id, nextStage.id);
                              }}
                            >
                              Next →
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {stageLeads.length === 0 && (
                  <div className="text-center text-muted-foreground text-sm py-8">
                    No leads in this stage
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Lead Details Modal */}
      {showLeadDetails && selectedLead && (
        <LeadDetails
          lead={selectedLead}
          onClose={() => {
            setShowLeadDetails(false);
            setSelectedLead(null);
          }}
          onEdit={() => {}}
        />
      )}
    </div>
  );
};