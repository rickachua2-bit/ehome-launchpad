import { useMemo } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Calendar,
  DollarSign,
  Clock,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Target
} from 'lucide-react';
import { CRMLead, LeadStage, useCRM } from '@/hooks/useCRM';

interface CRMKanbanBoardProps {
  leads: CRMLead[];
  onLeadClick: (lead: CRMLead) => void;
  onStageChange: (leadId: string, newStage: LeadStage) => Promise<CRMLead>;
}

const stageConfig = {
  new: {
    title: 'New Leads',
    icon: AlertCircle,
    color: 'bg-blue-500',
    badgeVariant: 'secondary' as const,
  },
  contacted: {
    title: 'Contacted',
    icon: Phone,
    color: 'bg-yellow-500',
    badgeVariant: 'secondary' as const,
  },
  inspection_scheduled: {
    title: 'Inspection Scheduled',
    icon: Calendar,
    color: 'bg-purple-500',
    badgeVariant: 'secondary' as const,
  },
  negotiation: {
    title: 'Negotiation',
    icon: Target,
    color: 'bg-orange-500',
    badgeVariant: 'secondary' as const,
  },
  closed: {
    title: 'Closed Won',
    icon: CheckCircle2,
    color: 'bg-green-500',
    badgeVariant: 'default' as const,
  },
  lost: {
    title: 'Closed Lost',
    icon: XCircle,
    color: 'bg-red-500',
    badgeVariant: 'destructive' as const,
  },
};

const priorityColors = {
  low: 'border-l-blue-400',
  medium: 'border-l-yellow-400',
  high: 'border-l-orange-400',
  urgent: 'border-l-red-400',
};

export function CRMKanbanBoard({ leads, onLeadClick, onStageChange }: CRMKanbanBoardProps) {

  const leadsByStage = useMemo(() => {
    const stages: LeadStage[] = ['new', 'contacted', 'inspection_scheduled', 'negotiation', 'closed', 'lost'];
    
    return stages.reduce((acc, stage) => {
      acc[stage] = leads.filter(lead => lead.stage === stage);
      return acc;
    }, {} as Record<LeadStage, CRMLead[]>);
  }, [leads]);

  const formatBudget = (min?: number, max?: number) => {
    if (!min && !max) return 'Budget not set';
    if (min && max) return `₦${min.toLocaleString()} - ₦${max.toLocaleString()}`;
    if (min) return `₦${min.toLocaleString()}+`;
    return `Up to ₦${max?.toLocaleString()}`;
  };

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    return date.toLocaleDateString();
  };

  const handleDragStart = (e: React.DragEvent, lead: CRMLead) => {
    e.dataTransfer.setData('text/plain', JSON.stringify({ leadId: lead.id, currentStage: lead.stage }));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (e: React.DragEvent, targetStage: LeadStage) => {
    e.preventDefault();
    try {
      const data = JSON.parse(e.dataTransfer.getData('text/plain'));
      const { leadId, currentStage } = data;
      
      if (currentStage !== targetStage) {
        await onStageChange(leadId, targetStage);
      }
    } catch (error) {
      console.error('Error handling drop:', error);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-6 gap-4 min-h-[600px]">
      {Object.entries(stageConfig).map(([stage, config]) => {
        const stageLeads = leadsByStage[stage as LeadStage] || [];
        const StageIcon = config.icon;

        return (
          <div
            key={stage}
            className="space-y-3"
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, stage as LeadStage)}
          >
            {/* Stage Header */}
            <div className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 pb-2">
              <div className="flex items-center justify-between p-3 bg-card rounded-lg border shadow-sm">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${config.color}`} />
                  <h3 className="font-semibold text-sm">{config.title}</h3>
                </div>
                <Badge variant="outline" className="text-xs">
                  {stageLeads.length}
                </Badge>
              </div>
            </div>

            {/* Lead Cards */}
            <div className="space-y-3 pb-4">
              {stageLeads.map((lead) => (
                <Card
                  key={lead.id}
                  className={`cursor-pointer hover:shadow-md transition-all duration-200 border-l-4 ${priorityColors[lead.priority]} bg-card/50 backdrop-blur`}
                  draggable
                  onDragStart={(e) => handleDragStart(e, lead)}
                  onClick={() => onLeadClick(lead)}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs bg-primary/10 text-primary font-medium">
                            {lead.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h4 className="font-medium text-sm leading-tight">{lead.name}</h4>
                          <p className="text-xs text-muted-foreground">
                            {lead.property_type || 'Property type not set'}
                          </p>
                        </div>
                      </div>
                      <Badge 
                        variant={config.badgeVariant}
                        className="text-xs"
                      >
                        {lead.priority}
                      </Badge>
                    </div>
                  </CardHeader>

                  <CardContent className="pt-0 space-y-3">
                    {/* Contact Info */}
                    <div className="space-y-1">
                      {lead.email && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Mail className="h-3 w-3" />
                          <span className="truncate">{lead.email}</span>
                        </div>
                      )}
                      {lead.phone && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Phone className="h-3 w-3" />
                          <span>{lead.phone}</span>
                        </div>
                      )}
                      {lead.location_preference && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <MapPin className="h-3 w-3" />
                          <span className="truncate">{lead.location_preference}</span>
                        </div>
                      )}
                    </div>

                    {/* Budget */}
                    <div className="flex items-center gap-2 text-xs">
                      <DollarSign className="h-3 w-3 text-green-600" />
                      <span className="text-muted-foreground">
                        {formatBudget(lead.budget_min, lead.budget_max)}
                      </span>
                    </div>

                    {/* Tags */}
                    {lead.tags && lead.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {lead.tags.slice(0, 2).map((tag, index) => (
                          <Badge key={index} variant="outline" className="text-xs px-1.5 py-0.5">
                            {tag}
                          </Badge>
                        ))}
                        {lead.tags.length > 2 && (
                          <Badge variant="outline" className="text-xs px-1.5 py-0.5">
                            +{lead.tags.length - 2}
                          </Badge>
                        )}
                      </div>
                    )}

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-2 border-t border-border/50">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span>{getTimeAgo(lead.stage_changed_at)}</span>
                      </div>
                      {lead.source && (
                        <Badge variant="outline" className="text-xs">
                          {lead.source}
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}

              {/* Empty State */}
              {stageLeads.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <StageIcon className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No leads in this stage</p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}