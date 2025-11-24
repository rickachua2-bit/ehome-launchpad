import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { useCustomAuth } from "@/hooks/useCustomAuth";
import { formatCurrency } from "@/lib/utils";
import { Clock, CheckCircle, AlertTriangle, FileText, Eye } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";

interface ClaimsTrackingDashboardProps {
  refreshTrigger?: number;
}

export const ClaimsTrackingDashboard = ({ refreshTrigger }: ClaimsTrackingDashboardProps) => {
  const [claims, setClaims] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useCustomAuth();

  useEffect(() => {
    fetchClaims();
  }, [user, refreshTrigger]);

  const fetchClaims = async () => {
    if (!user) return;
    
    setLoading(true);
    const { data, error } = await supabase
      .from('insurance_claims')
      .select(`
        *,
        user_insurance_policies (
          policy_number,
          insurance_plans (name)
        )
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setClaims(data);
    }
    setLoading(false);
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: "bg-yellow-500",
      under_review: "bg-blue-500",
      approved: "bg-green-500",
      rejected: "bg-red-500",
      paid: "bg-emerald-500"
    };
    return colors[status] || "bg-gray-500";
  };

  const getStatusIcon = (status: string) => {
    const icons: Record<string, any> = {
      pending: Clock,
      under_review: Eye,
      approved: CheckCircle,
      rejected: AlertTriangle,
      paid: CheckCircle
    };
    const Icon = icons[status] || FileText;
    return <Icon className="h-4 w-4" />;
  };

  const getProgressValue = (status: string) => {
    const progress: Record<string, number> = {
      pending: 25,
      under_review: 50,
      approved: 75,
      paid: 100,
      rejected: 100
    };
    return progress[status] || 0;
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          Loading claims...
        </CardContent>
      </Card>
    );
  }

  if (claims.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Claims Yet</h3>
          <p className="text-muted-foreground">
            You haven't submitted any claims. Submit your first claim to get started.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {claims.map((claim) => (
        <Card key={claim.id} className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-lg">
                  Claim #{claim.claim_number}
                </CardTitle>
                <CardDescription>
                  {claim.user_insurance_policies?.insurance_plans?.name} - 
                  Policy #{claim.user_insurance_policies?.policy_number}
                </CardDescription>
              </div>
              <Badge variant="outline" className={`${getStatusColor(claim.status)} text-white gap-1`}>
                {getStatusIcon(claim.status)}
                {claim.status.replace('_', ' ').toUpperCase()}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Incident Type</p>
                <p className="font-medium capitalize">{claim.incident_type.replace('_', ' ')}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Claim Amount</p>
                <p className="font-medium">{formatCurrency(claim.claim_amount)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Incident Date</p>
                <p className="font-medium">{format(new Date(claim.incident_date), 'MMM dd, yyyy')}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Submitted On</p>
                <p className="font-medium">{format(new Date(claim.created_at), 'MMM dd, yyyy')}</p>
              </div>
            </div>

            {claim.fraud_score !== null && claim.fraud_score > 50 && (
              <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
                <p className="text-sm text-amber-800 dark:text-amber-200">
                  <AlertTriangle className="inline h-4 w-4 mr-2" />
                  Additional verification may be required for this claim.
                </p>
              </div>
            )}

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Processing Progress</span>
                <span className="font-medium">{getProgressValue(claim.status)}%</span>
              </div>
              <Progress value={getProgressValue(claim.status)} className="h-2" />
            </div>

            {claim.status_history && claim.status_history.length > 0 && (
              <div className="border-t pt-4">
                <p className="text-sm font-medium mb-2">Status History</p>
                <div className="space-y-2">
                  {claim.status_history.slice(0, 3).map((history: any, idx: number) => (
                    <div key={idx} className="flex items-start gap-2 text-sm">
                      <div className={`w-2 h-2 rounded-full mt-1.5 ${getStatusColor(history.status)}`} />
                      <div className="flex-1">
                        <p className="font-medium capitalize">{history.status.replace('_', ' ')}</p>
                        <p className="text-muted-foreground text-xs">
                          {format(new Date(history.timestamp), 'MMM dd, yyyy HH:mm')}
                        </p>
                        {history.notes && (
                          <p className="text-muted-foreground text-xs mt-1">{history.notes}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {claim.adjuster_notes && (
              <div className="bg-muted rounded-lg p-3">
                <p className="text-sm font-medium mb-1">Adjuster Notes</p>
                <p className="text-sm text-muted-foreground">{claim.adjuster_notes}</p>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
