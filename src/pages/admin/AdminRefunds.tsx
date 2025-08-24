import { AdminRefundManagement } from "@/components/AdminRefundManagement";

export default function AdminRefunds() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Refund Management</h1>
        <p className="text-muted-foreground">Process refunds, manage disputes, and handle payment reversals</p>
      </div>
      <AdminRefundManagement />
    </div>
  );
}