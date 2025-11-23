import { AdminPaymentManagement } from "@/components/AdminPaymentManagement";
import { AdminPaystackSync } from "@/components/AdminPaystackSync";
import { AdminPaystackManualSync } from "@/components/AdminPaystackManualSync";

export default function AdminPayments() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Payments & Finance</h1>
        <p className="text-muted-foreground">Manage payments, escrow, and financial transactions</p>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <AdminPaystackSync />
        <AdminPaystackManualSync />
      </div>
      <AdminPaymentManagement />
    </div>
  );
}