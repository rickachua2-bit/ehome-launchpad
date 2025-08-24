import { AdminCommissionSettings } from "@/components/AdminCommissionSettings";

export default function AdminCommissions() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Commissions & Fees</h1>
        <p className="text-muted-foreground">Manage platform commissions and fee structures</p>
      </div>
      <AdminCommissionSettings />
    </div>
  );
}