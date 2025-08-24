import { AdminLogisticsManagement } from "@/components/AdminLogisticsManagement";

export default function AdminServicesLogistics() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Logistics Management</h1>
        <p className="text-muted-foreground">Manage logistics providers, bookings, and delivery operations</p>
      </div>
      <AdminLogisticsManagement />
    </div>
  );
}