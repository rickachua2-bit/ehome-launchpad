import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { RefreshCw, CheckCircle, AlertCircle, Info } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export const AdminPaystackSync = () => {
  const [syncing, setSyncing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const { toast } = useToast();

  const syncTransactions = async (page = 1) => {
    setSyncing(true);
    setResult(null);

    try {
      const { data, error } = await supabase.functions.invoke(
        'sync-paystack-transactions',
        {
          body: { perPage: 100, page },
        }
      );

      if (error) throw error;

      setResult(data);

      if (data.success) {
        toast({
          title: "Sync Completed",
          description: `Inserted: ${data.summary.inserted}, Skipped: ${data.summary.skipped}, Errors: ${data.summary.errors}`,
        });
      } else {
        toast({
          title: "Sync Failed",
          description: data.error,
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error('Sync error:', error);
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
          <h3 className="text-lg font-semibold text-foreground">Sync Paystack Transactions</h3>
          <p className="text-sm text-muted-foreground">
            Fetch historical transactions from Paystack API and sync to database
          </p>
        </div>

        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            This will fetch transactions from Paystack and add them to the wallet_transactions table.
            Existing transactions will be skipped automatically.
          </AlertDescription>
        </Alert>

        <div className="flex gap-2">
          <Button 
            onClick={() => syncTransactions(1)}
            disabled={syncing}
            className="gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Syncing...' : 'Sync Transactions'}
          </Button>

          {result?.has_more && (
            <Button 
              onClick={() => syncTransactions(result.next_page)}
              disabled={syncing}
              variant="outline"
            >
              Load More (Page {result.next_page})
            </Button>
          )}
        </div>

        {result && (
          <div className="space-y-2 p-4 bg-muted rounded-lg">
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span className="text-foreground">
                <strong>Inserted:</strong> {result.summary.inserted}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Info className="h-4 w-4 text-blue-500" />
              <span className="text-foreground">
                <strong>Skipped:</strong> {result.summary.skipped}
              </span>
            </div>
            {result.summary.errors > 0 && (
              <div className="flex items-center gap-2 text-sm">
                <AlertCircle className="h-4 w-4 text-destructive" />
                <span className="text-foreground">
                  <strong>Errors:</strong> {result.summary.errors}
                </span>
              </div>
            )}
            <div className="text-sm text-muted-foreground">
              <strong>Total Fetched:</strong> {result.summary.total_fetched}
            </div>
            {result.has_more && (
              <div className="text-sm text-muted-foreground">
                More transactions available. Click "Load More" to continue.
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
};
