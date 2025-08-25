import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Clock, Shield, AlertTriangle, XCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
interface CommissionEscrow {
  id: string;
  lead_id: string;
  referrer_id: string;
  assignee_id: string;
  deal_amount: number;
  commission_type: 'percentage' | 'fixed';
  commission_value: number;
  commission_amount: number;
  escrow_status: 'pending' | 'held' | 'released' | 'disputed' | 'cancelled';
  deal_confirmed_by_referrer: boolean;
  deal_confirmed_by_assignee: boolean;
  release_date?: string;
  created_at: string;
}

interface CommissionEscrowCardProps {
  escrow: CommissionEscrow;
  currentUserId: string;
  onConfirmDeal?: (escrowId: string) => void;
  onReleaseEscrow?: (escrowId: string) => void;
  isAdmin?: boolean;
}

export function CommissionEscrowCard({ 
  escrow, 
  currentUserId, 
  onConfirmDeal, 
  onReleaseEscrow, 
  isAdmin = false 
}: CommissionEscrowCardProps) {
  const isReferrer = escrow.referrer_id === currentUserId;
  const isAssignee = escrow.assignee_id === currentUserId;
  const canConfirm = (isReferrer && !escrow.deal_confirmed_by_referrer) || 
                     (isAssignee && !escrow.deal_confirmed_by_assignee);

  const getStatusIcon = () => {
    switch (escrow.escrow_status) {
      case 'pending':
        return <Clock className="h-4 w-4" />;
      case 'held':
        return <Shield className="h-4 w-4" />;
      case 'released':
        return <CheckCircle className="h-4 w-4" />;
      case 'disputed':
        return <AlertTriangle className="h-4 w-4" />;
      case 'cancelled':
        return <XCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getStatusColor = () => {
    switch (escrow.escrow_status) {
      case 'pending':
        return 'secondary';
      case 'held':
        return 'default';
      case 'released':
        return 'default';
      case 'disputed':
        return 'destructive';
      case 'cancelled':
        return 'secondary';
      default:
        return 'secondary';
    }
  };

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Commission Escrow</CardTitle>
          <Badge variant={getStatusColor() as any} className="flex items-center gap-1">
            {getStatusIcon()}
            {escrow.escrow_status.charAt(0).toUpperCase() + escrow.escrow_status.slice(1)}
          </Badge>
        </div>
        <CardDescription>
          Deal Amount: ₦{escrow.deal_amount.toLocaleString()} • 
          Commission: ₦{escrow.commission_amount.toLocaleString()}
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-muted-foreground">Commission Type:</span>
            <p className="font-medium">
              {escrow.commission_type === 'percentage' 
                ? `${escrow.commission_value}%` 
                : `₦${escrow.commission_value.toLocaleString()}`}
            </p>
          </div>
          <div>
            <span className="text-muted-foreground">Your Role:</span>
            <p className="font-medium">
              {isReferrer ? 'Referrer' : isAssignee ? 'Assignee' : 'Observer'}
            </p>
          </div>
        </div>

        {escrow.escrow_status === 'pending' && (
          <div className="space-y-2">
            <p className="text-sm font-medium">Confirmation Status:</p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-2">
                {escrow.deal_confirmed_by_referrer ? (
                  <CheckCircle className="h-3 w-3 text-primary" />
                ) : (
                  <Clock className="h-3 w-3 text-muted-foreground" />
                )}
                <span>Referrer</span>
              </div>
              <div className="flex items-center gap-2">
                {escrow.deal_confirmed_by_assignee ? (
                  <CheckCircle className="h-3 w-3 text-primary" />
                ) : (
                  <Clock className="h-3 w-3 text-muted-foreground" />
                )}
                <span>Assignee</span>
              </div>
            </div>
          </div>
        )}

        {escrow.escrow_status === 'held' && escrow.release_date && (
          <div className="text-xs text-muted-foreground">
            <div>Auto-release scheduled: {new Date(escrow.release_date).toLocaleString()}</div>
            <EscrowCountdown targetDate={escrow.release_date} />
          </div>
        )}
      </CardContent>

      <CardContent className="space-y-4">
        <div className="flex gap-2">
          {canConfirm && escrow.escrow_status === 'pending' && (
            <Button 
              size="sm" 
              onClick={() => onConfirmDeal?.(escrow.id)}
            >
              Confirm Deal
            </Button>
          )}
          
          {isAdmin && escrow.escrow_status === 'held' && (
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => onReleaseEscrow?.(escrow.id)}
            >
              Release Commission
            </Button>
          )}
        </div>

        <div className="text-xs text-muted-foreground border-t pt-2">
          Created: {new Date(escrow.created_at).toLocaleDateString()}
        </div>
      </CardContent>
    </Card>
  );
}

function EscrowCountdown({ targetDate }: { targetDate: string }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000 * 60);
    return () => clearInterval(t);
  }, []);

  const text = useMemo(() => {
    const diff = new Date(targetDate).getTime() - now;
    if (diff <= 0) return 'Escrow will release shortly';
    const totalMinutes = Math.floor(diff / 60000);
    const days = Math.floor(totalMinutes / (60 * 24));
    const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
    const minutes = totalMinutes % 60;
    const parts = [] as string[];
    if (days) parts.push(`${days}d`);
    if (hours) parts.push(`${hours}h`);
    parts.push(`${minutes}m`);
    return `Escrow auto-releases in ${parts.join(' ')}`;
  }, [now, targetDate]);

  return <div className="mt-1">{text}</div>;
}