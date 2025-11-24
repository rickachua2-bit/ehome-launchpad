import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { PaymentFrequencySelector } from "./PaymentFrequencySelector";
import { PaymentMethodSelector } from "./PaymentMethodSelector";
import { AutoRenewalSettings } from "./AutoRenewalSettings";
import { formatCurrency } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { Shield, CheckCircle } from "lucide-react";

interface InsurancePlan {
  id: string;
  name: string;
  base_premium: number;
  coverage_amount: number;
}

interface InsurancePurchaseModalProps {
  open: boolean;
  onClose: () => void;
  plan: InsurancePlan | null;
  walletBalance?: number;
  onPurchase: (data: any) => Promise<void>;
}

export const InsurancePurchaseModal = ({
  open,
  onClose,
  plan,
  walletBalance = 0,
  onPurchase,
}: InsurancePurchaseModalProps) => {
  const [paymentFrequency, setPaymentFrequency] = useState("monthly");
  const [paymentMethod, setPaymentMethod] = useState("wallet");
  const [autoRenewal, setAutoRenewal] = useState(true);
  const [processing, setProcessing] = useState(false);
  const { toast } = useToast();

  if (!plan) return null;

  const handlePurchase = async () => {
    setProcessing(true);
    try {
      await onPurchase({
        plan_id: plan.id,
        payment_frequency: paymentFrequency,
        payment_method: paymentMethod,
        auto_renewal: autoRenewal,
      });

      toast({
        title: "Success!",
        description: "Insurance policy purchased successfully",
      });
      onClose();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to purchase policy",
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Purchase Insurance Policy
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Plan Summary */}
          <div className="rounded-lg bg-primary/5 p-4 border border-primary/20">
            <h3 className="font-semibold text-lg mb-2">{plan.name}</h3>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Coverage Amount</span>
              <span className="font-semibold">{formatCurrency(plan.coverage_amount)}</span>
            </div>
            <div className="flex items-center justify-between mt-1">
              <span className="text-sm text-muted-foreground">Base Monthly Premium</span>
              <span className="font-semibold">{formatCurrency(plan.base_premium)}</span>
            </div>
          </div>

          <Separator />

          {/* Payment Frequency */}
          <PaymentFrequencySelector
            monthlyPremium={plan.base_premium}
            selectedFrequency={paymentFrequency}
            onSelectFrequency={setPaymentFrequency}
          />

          <Separator />

          {/* Payment Method */}
          <PaymentMethodSelector
            selectedMethod={paymentMethod}
            onSelectMethod={setPaymentMethod}
            walletBalance={walletBalance}
          />

          <Separator />

          {/* Auto-Renewal */}
          <AutoRenewalSettings
            enabled={autoRenewal}
            onToggle={setAutoRenewal}
            premiumAmount={plan.base_premium}
            paymentFrequency={paymentFrequency}
          />

          {/* Purchase Button */}
          <div className="flex gap-3 pt-4">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button 
              onClick={handlePurchase} 
              disabled={processing || (paymentMethod === "wallet" && walletBalance < plan.base_premium)}
              className="flex-1 gap-2"
            >
              {processing ? (
                "Processing..."
              ) : (
                <>
                  <CheckCircle className="h-4 w-4" />
                  Purchase Policy
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};