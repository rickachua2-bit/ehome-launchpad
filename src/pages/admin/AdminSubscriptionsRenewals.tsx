import { AdminRenewalManagement } from "@/components/AdminRenewalManagement";

export default function AdminSubscriptionsRenewals() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Auto-Renewal Management</h1>
        <p className="text-muted-foreground">Monitor and manage automated subscription and featured listing renewals</p>
      </div>
      <AdminRenewalManagement />
    </div>
  );
}