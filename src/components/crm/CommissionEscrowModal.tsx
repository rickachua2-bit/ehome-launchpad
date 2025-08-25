import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { AlertCircle, DollarSign, Percent } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Lead } from "@/hooks/useLeads";

interface CommissionEscrowModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateEscrow: (dealAmount: number, commissionType: 'percentage' | 'fixed', commissionValue: number) => Promise<void>;
  lead: Lead | null;
  minPercentage?: number;
  maxPercentage?: number;
  defaultPercentage?: number;
}

export function CommissionEscrowModal({
  isOpen,
  onClose,
  onCreateEscrow,
  lead,
  minPercentage = 5,
  maxPercentage = 20,
  defaultPercentage = 10
}: CommissionEscrowModalProps) {
  const [dealAmount, setDealAmount] = useState("");
  const [commissionType, setCommissionType] = useState<'percentage' | 'fixed'>('percentage');
  const [commissionValue, setCommissionValue] = useState(defaultPercentage.toString());
  const [loading, setLoading] = useState(false);

  const calculatedCommissionAmount = commissionType === 'percentage' 
    ? (parseFloat(dealAmount) || 0) * (parseFloat(commissionValue) || 0) / 100
    : parseFloat(commissionValue) || 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!dealAmount || !commissionValue) return;

    const dealAmountNum = parseFloat(dealAmount);
    const commissionValueNum = parseFloat(commissionValue);

    if (commissionType === 'percentage' && (commissionValueNum < minPercentage || commissionValueNum > maxPercentage)) {
      return;
    }

    try {
      setLoading(true);
      await onCreateEscrow(dealAmountNum, commissionType, commissionValueNum);
      onClose();
      // Reset form
      setDealAmount("");
      setCommissionValue(defaultPercentage.toString());
      setCommissionType('percentage');
    } catch (error) {
      console.error('Error creating commission escrow:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-primary" />
            Setup Commission Escrow
          </DialogTitle>
          <DialogDescription>
            Set up escrow-backed commission for this closed deal. Both parties must confirm before funds are held in escrow.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="dealAmount">Deal Amount (₦)</Label>
            <Input
              id="dealAmount"
              type="number"
              placeholder="1,000,000"
              value={dealAmount}
              onChange={(e) => setDealAmount(e.target.value)}
              required
              min="0"
              step="0.01"
            />
          </div>

          <div className="space-y-3">
            <Label>Commission Type</Label>
            <RadioGroup value={commissionType} onValueChange={(value: 'percentage' | 'fixed') => setCommissionType(value)}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="percentage" id="percentage" />
                <Label htmlFor="percentage" className="flex items-center gap-1">
                  <Percent className="h-4 w-4" />
                  Percentage
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="fixed" id="fixed" />
                <Label htmlFor="fixed" className="flex items-center gap-1">
                  <DollarSign className="h-4 w-4" />
                  Fixed Amount
                </Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <Label htmlFor="commissionValue">
              {commissionType === 'percentage' ? `Commission Percentage (${minPercentage}% - ${maxPercentage}%)` : 'Commission Amount (₦)'}
            </Label>
            <Input
              id="commissionValue"
              type="number"
              placeholder={commissionType === 'percentage' ? defaultPercentage.toString() : '50,000'}
              value={commissionValue}
              onChange={(e) => setCommissionValue(e.target.value)}
              required
              min={commissionType === 'percentage' ? minPercentage : 0}
              max={commissionType === 'percentage' ? maxPercentage : undefined}
              step={commissionType === 'percentage' ? '0.1' : '0.01'}
            />
          </div>

          {calculatedCommissionAmount > 0 && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Commission Amount: <strong>₦{calculatedCommissionAmount.toLocaleString()}</strong>
                <br />
                This amount will be held in escrow until both parties confirm the deal.
              </AlertDescription>
            </Alert>
          )}

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !dealAmount || !commissionValue}>
              {loading ? 'Creating...' : 'Create Escrow'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}