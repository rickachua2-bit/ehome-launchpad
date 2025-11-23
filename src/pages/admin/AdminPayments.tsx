import { AdminPaymentManagement } from "@/components/AdminPaymentManagement";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info } from "lucide-react";

export default function AdminPayments() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Payments & Finance</h1>
        <p className="text-muted-foreground">Manage payments, escrow, and financial transactions</p>
      </div>
      
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          <strong>Automatic Payment Sync Enabled:</strong> All Paystack payments are automatically captured and updated via webhook. 
          Ensure your Paystack webhook URL is set to: <code className="bg-muted px-2 py-1 rounded text-sm">https://nkqqwzehyakeegrockyt.supabase.co/functions/v1/paystack-webhook</code>
        </AlertDescription>
      </Alert>

      <AdminPaymentManagement />
    </div>
  );
}