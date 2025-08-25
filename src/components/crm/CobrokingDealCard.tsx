import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Users, DollarSign, Calendar, MoreVertical, CheckCircle, XCircle } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { CobrokingDeal } from '@/hooks/useCobroking';

interface CobrokingDealCardProps {
  deal: CobrokingDeal;
  onStatusUpdate?: (dealId: string, status: any) => void;
  onAccept?: (dealId: string) => void;
  onDecline?: (dealId: string) => void;
}

export function CobrokingDealCard({ deal, onStatusUpdate, onAccept, onDecline }: CobrokingDealCardProps) {
  const statusColors = {
    draft: 'secondary',
    active: 'default', 
    closed: 'default',
    disputed: 'destructive'
  } as const;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <h3 className="font-semibold text-lg">{deal.deal_title}</h3>
              <Badge variant={statusColors[deal.deal_status as keyof typeof statusColors] || 'secondary'}>
                {deal.deal_status.replace('_', ' ')}
              </Badge>
              {deal.deal_status === 'disputed' && (
                <Badge variant="destructive">Disputed</Badge>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Commission:</span>
                <span className="font-medium">₦{deal.total_commission_amount.toLocaleString()}</span>
              </div>
              
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Participants:</span>
                <span className="font-medium">{deal.participants?.length || 0}</span>
              </div>

              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Created:</span>
                <span className="font-medium">{new Date(deal.created_at).toLocaleDateString()}</span>
              </div>
            </div>

            {deal.participants && deal.participants.length > 0 && (
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm text-muted-foreground">Collaborators:</span>
                <div className="flex -space-x-2">
                  {deal.participants.slice(0, 3).map((participant, index) => (
                    <Avatar key={index} className="h-6 w-6 border-2 border-background">
                      <AvatarFallback className="text-xs">
                        {participant.agent_name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                  ))}
                  {deal.participants.length > 3 && (
                    <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center text-xs border-2 border-background">
                      +{deal.participants.length - 3}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {deal.deal_status === 'draft' && (
              <>
                <Button size="sm" variant="outline" onClick={() => onAccept?.(deal.id)}>
                  <CheckCircle className="h-4 w-4 mr-1" />
                  Accept
                </Button>
                <Button size="sm" variant="outline" onClick={() => onDecline?.(deal.id)}>
                  <XCircle className="h-4 w-4 mr-1" />
                  Decline
                </Button>
              </>
            )}
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant="ghost">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem>View Details</DropdownMenuItem>
                <DropdownMenuItem>Activity Log</DropdownMenuItem>
                {deal.deal_status === 'active' && (
                  <DropdownMenuItem onClick={() => onStatusUpdate?.(deal.id, 'closed')}>
                    Mark as Closed
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}