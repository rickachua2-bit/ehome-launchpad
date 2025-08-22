import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { 
  Shield, 
  Clock, 
  CheckCircle, 
  AlertTriangle, 
  User, 
  Calendar, 
  DollarSign,
  FileText,
  Users
} from "lucide-react";
import { useEscrow } from "@/hooks/useEscrow";

interface EscrowTransactionDetailProps {
  transaction: any;
  userRole: 'payer' | 'payee';
}

export function EscrowTransactionDetail({ transaction, userRole }: EscrowTransactionDetailProps) {
  const { getTransactionEvents } = useEscrow();
  const events = getTransactionEvents(transaction.id);

  const getStatusColor = (status: string) => {
    const colors = {
      pending: "text-accent",
      funded: "text-primary", 
      released: "text-success",
      disputed: "text-destructive",
      refunded: "text-muted-foreground"
    };
    return colors[status as keyof typeof colors] || "text-muted-foreground";
  };

  const getEventIcon = (eventType: string) => {
    const icons = {
      created: Clock,
      funded: Shield,
      payer_confirmed: CheckCircle,
      payee_confirmed: CheckCircle,
      released: CheckCircle,
      disputed: AlertTriangle,
      refunded: AlertTriangle
    };
    return icons[eventType as keyof typeof icons] || Clock;
  };

  const formatEventType = (eventType: string) => {
    return eventType
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-lg font-semibold">{transaction.transaction_reference}</h3>
          <p className="text-sm text-muted-foreground">
            {transaction.escrow_type.replace('_', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}
          </p>
        </div>
        <Badge className={getStatusColor(transaction.status)}>
          {transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
        </Badge>
      </div>

      {/* Amount and Parties */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Transaction Amount</p>
              <p className="text-xl font-bold">₦{transaction.amount.toLocaleString()}</p>
            </div>
          </div>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center">
              <Calendar className="h-5 w-5 text-accent" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Created</p>
              <p className="font-medium">{new Date(transaction.created_at).toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      <Separator />

      {/* Parties Involved */}
      <div>
        <h4 className="font-medium mb-4 flex items-center gap-2">
          <Users className="h-4 w-4" />
          Parties Involved
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 border rounded-lg">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                <User className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Payer</p>
                <p className="font-medium">{transaction.payer?.email || 'Unknown'}</p>
                {userRole === 'payer' && (
                  <Badge variant="secondary" className="text-xs mt-1">You</Badge>
                )}
              </div>
            </div>
          </div>
          
          <div className="p-4 border rounded-lg">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-accent/10 rounded-full flex items-center justify-center">
                <User className="h-4 w-4 text-accent" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Payee</p>
                <p className="font-medium">{transaction.payee?.email || 'Unknown'}</p>
                {userRole === 'payee' && (
                  <Badge variant="secondary" className="text-xs mt-1">You</Badge>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <Separator />

      {/* Terms & Conditions */}
      {transaction.terms_conditions && (
        <>
          <div>
            <h4 className="font-medium mb-3 flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Terms & Conditions
            </h4>
            <div className="p-4 bg-muted/20 rounded-lg">
              <p className="text-sm">{transaction.terms_conditions}</p>
            </div>
          </div>
          <Separator />
        </>
      )}

      {/* Auto-Release Information */}
      {transaction.auto_release_date && (
        <>
          <div className="p-4 bg-accent/10 border border-accent/20 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="h-4 w-4 text-accent" />
              <span className="font-medium text-accent">Auto-Release Scheduled</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Funds will be automatically released on {new Date(transaction.auto_release_date).toLocaleString()} 
              if no action is taken by either party.
            </p>
          </div>
          <Separator />
        </>
      )}

      {/* Transaction Timeline */}
      <div>
        <h4 className="font-medium mb-4 flex items-center gap-2">
          <Clock className="h-4 w-4" />
          Transaction Timeline
        </h4>
        <div className="space-y-4">
          {events.map((event, index) => {
            const EventIcon = getEventIcon(event.event_type);
            const isLast = index === events.length - 1;
            
            return (
              <div key={event.id} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                    <EventIcon className="h-4 w-4 text-primary" />
                  </div>
                  {!isLast && <div className="w-px h-8 bg-border mt-2" />}
                </div>
                <div className="flex-1 pb-8">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium">{formatEventType(event.event_type)}</p>
                    <span className="text-xs text-muted-foreground">
                      {new Date(event.created_at).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{event.event_description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Payment Information */}
      {transaction.payment_method && (
        <>
          <Separator />
          <div>
            <h4 className="font-medium mb-3">Payment Information</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Payment Method</p>
                <p className="font-medium capitalize">{transaction.payment_method.replace('_', ' ')}</p>
              </div>
              {transaction.payment_reference && (
                <div>
                  <p className="text-muted-foreground">Payment Reference</p>
                  <p className="font-medium font-mono">{transaction.payment_reference}</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Dispute Information */}
      {transaction.dispute_reason && (
        <>
          <Separator />
          <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              <span className="font-medium text-destructive">Dispute Raised</span>
            </div>
            <p className="text-sm text-muted-foreground mb-2">
              Raised on: {transaction.dispute_raised_at ? new Date(transaction.dispute_raised_at).toLocaleString() : 'Unknown'}
            </p>
            <p className="text-sm">{transaction.dispute_reason}</p>
            {transaction.admin_notes && (
              <>
                <p className="text-sm font-medium mt-3 mb-1">Admin Notes:</p>
                <p className="text-sm text-muted-foreground">{transaction.admin_notes}</p>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}