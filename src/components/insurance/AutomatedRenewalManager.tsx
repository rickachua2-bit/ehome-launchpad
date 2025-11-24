import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import {
  RefreshCw,
  Calendar,
  Clock,
  DollarSign,
  CheckCircle,
  AlertTriangle,
  Settings,
  Bell,
  CreditCard,
  Shield
} from "lucide-react";
import { useInsurance } from "@/hooks/useInsurance";
import { format, differenceInDays, addMonths } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface RenewalSettings {
  policy_id: string;
  auto_renew_enabled: boolean;
  renewal_reminder_days: number;
  payment_method: string;
  price_comparison_enabled: boolean;
}

export const AutomatedRenewalManager = () => {
  const { userPolicies, loading } = useInsurance();
  const [renewalSettings, setRenewalSettings] = useState<Record<string, RenewalSettings>>({});
  const [savingSettings, setSavingSettings] = useState(false);

  // Load renewal settings
  useEffect(() => {
    const loadSettings = async () => {
      const settings: Record<string, RenewalSettings> = {};
      userPolicies.forEach(policy => {
        settings[policy.id] = {
          policy_id: policy.id,
          auto_renew_enabled: policy.auto_renewal,
          renewal_reminder_days: 30,
          payment_method: 'wallet',
          price_comparison_enabled: true
        };
      });
      setRenewalSettings(settings);
    };

    if (userPolicies.length > 0) {
      loadSettings();
    }
  }, [userPolicies]);

  const activePolicies = userPolicies.filter(p => p.status === 'active');
  
  // Calculate renewal timeline
  const upcomingRenewals = activePolicies
    .map(policy => {
      const daysUntilExpiry = differenceInDays(new Date(policy.policy_end_date), new Date());
      return { policy, daysUntilExpiry };
    })
    .filter(({ daysUntilExpiry }) => daysUntilExpiry >= 0 && daysUntilExpiry <= 90)
    .sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry);

  const handleToggleAutoRenewal = async (policyId: string, enabled: boolean) => {
    try {
      setSavingSettings(true);
      
      const { error } = await supabase
        .from('user_insurance_policies')
        .update({ auto_renewal: enabled })
        .eq('id', policyId);

      if (error) throw error;

      setRenewalSettings(prev => ({
        ...prev,
        [policyId]: { ...prev[policyId], auto_renew_enabled: enabled }
      }));

      toast({
        title: enabled ? "Auto-Renewal Enabled" : "Auto-Renewal Disabled",
        description: enabled 
          ? "Your policy will automatically renew before expiration"
          : "You'll need to manually renew this policy",
      });
    } catch (error) {
      console.error('Error updating renewal settings:', error);
      toast({
        title: "Error",
        description: "Failed to update renewal settings",
        variant: "destructive",
      });
    } finally {
      setSavingSettings(false);
    }
  };

  const getRenewalUrgency = (daysUntil: number) => {
    if (daysUntil <= 7) return { color: 'destructive', label: 'Urgent', icon: AlertTriangle };
    if (daysUntil <= 30) return { color: 'warning', label: 'Soon', icon: Clock };
    return { color: 'default', label: 'Upcoming', icon: Calendar };
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const estimatedAnnualSavings = activePolicies.reduce((sum, policy) => {
    if (policy.auto_renewal && policy.payment_frequency === 'annual') {
      return sum + (policy.premium_amount * 12 * 0.1); // 10% discount estimate
    }
    return sum;
  }, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold">Automated Renewals</h2>
          <p className="text-muted-foreground">
            Manage automatic policy renewals and never miss coverage
          </p>
        </div>
        <Badge variant="outline" className="gap-2">
          <RefreshCw className="w-4 h-4" />
          {activePolicies.filter(p => p.auto_renewal).length} Auto-Renewing
        </Badge>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Calendar className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Upcoming Renewals</p>
                <p className="text-2xl font-bold">{upcomingRenewals.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Auto-Renewal Active</p>
                <p className="text-2xl font-bold">
                  {activePolicies.filter(p => p.auto_renewal).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <DollarSign className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Est. Annual Savings</p>
                <p className="text-xl font-bold">{formatCurrency(estimatedAnnualSavings)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Renewal Alert */}
      {upcomingRenewals.some(({ daysUntilExpiry }) => daysUntilExpiry <= 7) && (
        <Alert className="border-destructive/50 bg-destructive/10">
          <AlertTriangle className="h-4 w-4 text-destructive" />
          <AlertDescription className="text-foreground">
            <strong>Action Required:</strong> You have{' '}
            {upcomingRenewals.filter(({ daysUntilExpiry }) => daysUntilExpiry <= 7).length}{' '}
            policy/policies expiring within 7 days. Enable auto-renewal to avoid coverage gaps.
          </AlertDescription>
        </Alert>
      )}

      {/* Upcoming Renewals Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>Renewal Timeline</CardTitle>
          <CardDescription>
            Policies requiring renewal in the next 90 days
          </CardDescription>
        </CardHeader>
        <CardContent>
          {upcomingRenewals.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-3" />
              <h3 className="font-semibold text-lg mb-2">All Set!</h3>
              <p className="text-muted-foreground">
                No renewals needed in the next 90 days
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {upcomingRenewals.map(({ policy, daysUntilExpiry }) => {
                const urgency = getRenewalUrgency(daysUntilExpiry);
                const UrgencyIcon = urgency.icon;
                const settings = renewalSettings[policy.id];

                return (
                  <Card key={policy.id} className="border-l-4" style={{
                    borderLeftColor: urgency.color === 'destructive' ? 'hsl(var(--destructive))' :
                                    urgency.color === 'warning' ? 'hsl(var(--warning))' : 'hsl(var(--primary))'
                  }}>
                    <CardContent className="p-4">
                      <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h4 className="font-semibold">{policy.plan.name}</h4>
                              <p className="text-sm text-muted-foreground">
                                Policy #{policy.policy_number}
                              </p>
                            </div>
                            <Badge variant={urgency.color as any} className="gap-1">
                              <UrgencyIcon className="w-3 h-3" />
                              {urgency.label}
                            </Badge>
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm mb-3">
                            <div>
                              <p className="text-muted-foreground">Expires In</p>
                              <p className="font-medium">{daysUntilExpiry} days</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Expiry Date</p>
                              <p className="font-medium">
                                {format(new Date(policy.policy_end_date), 'PP')}
                              </p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Premium</p>
                              <p className="font-medium">
                                {formatCurrency(policy.premium_amount)}
                              </p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Coverage</p>
                              <p className="font-medium">
                                {formatCurrency(policy.coverage_amount)}
                              </p>
                            </div>
                          </div>

                          {/* Progress bar showing time until renewal */}
                          <div className="mb-3">
                            <Progress 
                              value={Math.max(0, 100 - (daysUntilExpiry / 90 * 100))} 
                              className="h-2"
                            />
                          </div>

                          {/* Auto-renewal toggle */}
                          <div className="flex items-center justify-between bg-muted/50 rounded-lg p-3">
                            <div className="flex items-center gap-3">
                              <RefreshCw className="w-4 h-4 text-muted-foreground" />
                              <div>
                                <Label htmlFor={`auto-renew-${policy.id}`} className="font-medium">
                                  Auto-Renewal
                                </Label>
                                <p className="text-xs text-muted-foreground">
                                  {settings?.auto_renew_enabled 
                                    ? 'Will renew automatically before expiration'
                                    : 'Manual renewal required'}
                                </p>
                              </div>
                            </div>
                            <Switch
                              id={`auto-renew-${policy.id}`}
                              checked={settings?.auto_renew_enabled || false}
                              onCheckedChange={(checked) => 
                                handleToggleAutoRenewal(policy.id, checked)
                              }
                              disabled={savingSettings}
                            />
                          </div>
                        </div>

                        <div className="flex lg:flex-col gap-2">
                          <Button variant="outline" size="sm">
                            <Settings className="w-4 h-4 mr-2" />
                            Configure
                          </Button>
                          <Button size="sm">
                            Renew Now
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Benefits of Auto-Renewal */}
      <Card className="bg-primary/5 border-primary/20">
        <CardHeader>
          <CardTitle className="text-lg">Why Enable Auto-Renewal?</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Shield className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h4 className="font-semibold mb-1">No Coverage Gaps</h4>
                <p className="text-sm text-muted-foreground">
                  Continuous protection without interruption
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <DollarSign className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h4 className="font-semibold mb-1">Best Rates</h4>
                <p className="text-sm text-muted-foreground">
                  Save up to 10% with annual auto-renewal
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Bell className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h4 className="font-semibold mb-1">Smart Reminders</h4>
                <p className="text-sm text-muted-foreground">
                  Get notified before each renewal
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
