import { Card } from "@/components/ui/card";
import { AdminLogisticsManagement } from "@/components/AdminLogisticsManagement";

export default function AdminLogistics() {
  return (
    <div className="space-y-6">
      <header className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Logistics Management</h1>
        <p className="text-muted-foreground">Manage logistics providers and bookings</p>
      </header>
      <section>
        <AdminLogisticsManagement />
      </section>
    </div>
  );
}