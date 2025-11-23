import { AdminAddonManagement } from "@/components/admin/AdminAddonManagement";

export default function AdminAddons() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Addon Management</h1>
        <p className="text-muted-foreground">Monitor addon subscriptions, revenue, and performance</p>
      </div>
      <AdminAddonManagement />
    </div>
  );
}
