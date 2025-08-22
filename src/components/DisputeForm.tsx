import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AlertTriangle, FileText } from "lucide-react";

interface DisputeFormProps {
  transaction: any;
  onSubmit: (reason: string) => void;
  onCancel: () => void;
}

const disputeReasons = [
  "Service not completed as agreed",
  "Property not as described", 
  "Payment not received",
  "Quality issues",
  "Delivery problems",
  "Fraudulent activity",
  "Contract violation",
  "Other"
];

export function DisputeForm({ transaction, onSubmit, onCancel }: DisputeFormProps) {
  const [selectedReason, setSelectedReason] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!selectedReason || !description.trim()) return;

    setLoading(true);
    try {
      const fullReason = selectedReason === "Other" 
        ? description 
        : `${selectedReason}: ${description}`;
      
      await onSubmit(fullReason);
    } finally {
      setLoading(false);
    }
  };

  const canSubmit = selectedReason && description.trim().length > 10;

  return (
    <div className="space-y-6">
      {/* Warning Notice */}
      <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-destructive mt-0.5" />
          <div>
            <h4 className="font-medium text-destructive">Important Notice</h4>
            <p className="text-sm text-destructive/80 mt-1">
              Raising a dispute will pause the transaction and require admin review. 
              Please ensure you have attempted to resolve the issue directly with the other party first.
            </p>
          </div>
        </div>
      </div>

      {/* Transaction Info */}
      <div className="p-4 bg-muted/20 rounded-lg">
        <h4 className="font-medium mb-3 flex items-center gap-2">
          <FileText className="h-4 w-4" />
          Transaction Details
        </h4>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Reference</p>
            <p className="font-mono">{transaction.transaction_reference}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Amount</p>
            <p className="font-medium">₦{transaction.amount.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Type</p>
            <p className="capitalize">{transaction.escrow_type.replace('_', ' ')}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Status</p>
            <p className="capitalize">{transaction.status}</p>
          </div>
        </div>
      </div>

      {/* Dispute Form */}
      <div className="space-y-4">
        <div>
          <Label htmlFor="dispute-reason">Dispute Reason</Label>
          <Select value={selectedReason} onValueChange={setSelectedReason}>
            <SelectTrigger>
              <SelectValue placeholder="Select the main reason for your dispute" />
            </SelectTrigger>
            <SelectContent>
              {disputeReasons.map(reason => (
                <SelectItem key={reason} value={reason}>
                  {reason}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="dispute-description">
            Detailed Description
            <span className="text-sm text-muted-foreground ml-2">
              (Minimum 10 characters)
            </span>
          </Label>
          <Textarea
            id="dispute-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Please provide a detailed explanation of the issue, including any relevant dates, communications, or evidence..."
            rows={6}
            className="mt-1"
          />
          <p className="text-xs text-muted-foreground mt-1">
            {description.length} characters
          </p>
        </div>
      </div>

      {/* Additional Info */}
      <div className="p-4 bg-muted/20 rounded-lg">
        <h4 className="font-medium mb-2">What happens next?</h4>
        <ul className="text-sm text-muted-foreground space-y-1">
          <li>• The transaction will be marked as disputed</li>
          <li>• An admin will review your case within 24-48 hours</li>
          <li>• Both parties will be contacted for additional information</li>
          <li>• A resolution will be provided based on the evidence</li>
        </ul>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-4 border-t">
        <Button variant="outline" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
        <Button 
          onClick={handleSubmit} 
          disabled={!canSubmit || loading}
          variant="destructive"
          className="flex-1"
        >
          {loading ? (
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              Submitting...
            </div>
          ) : (
            <>
              <AlertTriangle className="h-4 w-4 mr-2" />
              Raise Dispute
            </>
          )}
        </Button>
      </div>
    </div>
  );
}