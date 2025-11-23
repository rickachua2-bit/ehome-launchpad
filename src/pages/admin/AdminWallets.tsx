import { AdminWalletManagement } from "@/components/AdminWalletManagement";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info } from "lucide-react";

export default function AdminWallets() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Wallets & Transactions</h1>
        <p className="text-muted-foreground">Manage user wallets and withdrawal requests</p>
      </div>
      
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          <strong>Automatic Payment Sync Enabled:</strong> All Paystack payments are automatically captured and updated via webhook. 
          User wallet balances update in real-time when payments are successful.
        </AlertDescription>
      </Alert>

      <AdminWalletManagement />
    </div>
  );
}