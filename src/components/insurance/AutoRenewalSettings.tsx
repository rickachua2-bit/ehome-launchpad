import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { RefreshCw, Shield, Bell, Calendar } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface AutoRenewalSettingsProps {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
  nextPaymentDate?: string;
  premiumAmount?: number;
  paymentFrequency?: string;
}

export const AutoRenewalSettings = ({
  enabled,
  onToggle,
  nextPaymentDate,
  premiumAmount = 0,
  paymentFrequency = "monthly",
}: AutoRenewalSettingsProps) => {
  const formatFrequency = (freq: string) => {
    switch (freq) {
      case "daily":
        return "day";
      case "weekly":
        return "week";
      case "biweekly":
        return "2 weeks";
      case "monthly":
        return "month";
      case "annual":
        return "year";
      default:
        return freq;
    }
  };

  return (
    <Card className="border-primary/20">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <RefreshCw className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">Auto-Renewal</CardTitle>
          </div>
          <Switch checked={enabled} onCheckedChange={onToggle} />
        </div>
        <CardDescription>
          Automatically renew your policy to ensure continuous coverage
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {enabled ? (
          <>
            {/* Active Auto-Renewal Info */}
            <div className="rounded-lg bg-success/10 border border-success/20 p-4">
              <div className="flex items-start gap-3">
                <Shield className="h-5 w-5 text-success flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-semibold text-success mb-1">Auto-Renewal Active</h4>
                  <p className="text-sm text-muted-foreground">
                    Your policy will automatically renew every {formatFrequency(paymentFrequency)}
                  </p>
                </div>
              </div>
            </div>

            {/* Payment Details */}
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Next Payment</span>
                </div>
                <span className="font-semibold">
                  {nextPaymentDate
                    ? new Date(nextPaymentDate).toLocaleDateString("en-NG", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })
                    : "Not set"}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-2 text-sm">
                  <RefreshCw className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Amount</span>
                </div>
                <span className="font-semibold">{formatCurrency(premiumAmount)}</span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-2 text-sm">
                  <Bell className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Reminder</span>
                </div>
                <Badge variant="outline" className="bg-background">
                  3 days before
                </Badge>
              </div>
            </div>

            {/* Benefits */}
            <div className="space-y-2 pt-2">
              <p className="text-sm font-medium">Benefits of Auto-Renewal:</p>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-success">✓</span>
                  <span>Never worry about missing a payment</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-success">✓</span>
                  <span>Continuous protection without gaps</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-success">✓</span>
                  <span>Get reminders before each payment</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-success">✓</span>
                  <span>Grace period of 7 days for failed payments</span>
                </li>
              </ul>
            </div>
          </>
        ) : (
          <>
            {/* Disabled Auto-Renewal Info */}
            <div className="rounded-lg bg-muted/50 p-4">
              <p className="text-sm text-muted-foreground">
                Enable auto-renewal to ensure your insurance coverage continues without interruption. 
                You'll receive notifications before each payment and can cancel anytime.
              </p>
            </div>

            {/* What You Get */}
            <div className="space-y-2">
              <p className="text-sm font-medium">What you get with auto-renewal:</p>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <Shield className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                  <span>Uninterrupted coverage</span>
                </li>
                <li className="flex items-start gap-2">
                  <Bell className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                  <span>Payment reminders via SMS & email</span>
                </li>
                <li className="flex items-start gap-2">
                  <RefreshCw className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                  <span>Automatic payment from your wallet</span>
                </li>
              </ul>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};