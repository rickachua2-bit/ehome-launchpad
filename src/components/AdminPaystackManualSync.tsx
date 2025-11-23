import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { RefreshCw, Plus } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export const AdminPaystackManualSync = () => {
  const [syncing, setSyncing] = useState(false);
  const [reference, setReference] = useState('');
  const [userId, setUserId] = useState('');
  const { toast } = useToast();

  const syncByReference = async () => {
    if (!reference || !userId) {
      toast({
        title: "Missing Information",
        description: "Please provide both payment reference and user ID",
        variant: "destructive",
      });
      return;
    }

    setSyncing(true);

    try {
      // Verify payment with Paystack and manually assign to user
      const { data, error } = await supabase.functions.invoke('paystack-verify-payment', {
        body: { 
          reference,
          manual_user_id: userId 
        }
      });

      if (error) throw error;

      if (data?.success) {
        toast({
          title: "Payment Synced",
          description: `Successfully synced ₦${data.amount} to user wallet`,
        });
        setReference('');
        setUserId('');
      } else {
        toast({
          title: "Sync Failed",
          description: data?.error || 'Failed to sync payment',
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error('Manual sync error:', error);
      toast({
        title: "Sync Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setSyncing(false);
    }
  };

  return (
    <Card className="p-6">
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Manual Payment Sync</h3>
          <p className="text-sm text-muted-foreground">
            Manually sync a Paystack payment to a specific user's wallet
          </p>
        </div>

        <Alert>
          <AlertDescription>
            Use this when you know a payment was successful but it's not reflected in the user's wallet.
            You'll need the Paystack payment reference and the user's ID.
          </AlertDescription>
        </Alert>

        <div className="space-y-3">
          <div>
            <Label htmlFor="reference">Payment Reference</Label>
            <Input
              id="reference"
              placeholder="e.g., T277095466455637"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="userId">User ID</Label>
            <Input
              id="userId"
              placeholder="User UUID"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
            />
          </div>

          <Button 
            onClick={syncByReference}
            disabled={syncing || !reference || !userId}
            className="gap-2"
          >
            <Plus className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Syncing...' : 'Sync Payment'}
          </Button>
        </div>
      </div>
    </Card>
  );
};
