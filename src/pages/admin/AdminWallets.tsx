import { AdminWalletManagement } from "@/components/AdminWalletManagement";
import { AdminPaystackSync } from "@/components/AdminPaystackSync";
import { AdminPaystackManualSync } from "@/components/AdminPaystackManualSync";

export default function AdminWallets() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Wallets & Transactions</h1>
        <p className="text-muted-foreground">Manage user wallets and withdrawal requests</p>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <AdminPaystackSync />
        <AdminPaystackManualSync />
      </div>
      <AdminWalletManagement />
    </div>
  );
}