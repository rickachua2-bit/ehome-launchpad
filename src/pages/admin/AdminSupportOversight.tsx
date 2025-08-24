import { AdminSupportOversightManagement } from "@/components/AdminSupportOversightManagement";

export default function AdminSupportOversight() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Support Admin Oversight</h1>
        <p className="text-muted-foreground">Monitor support team performance, track resolution metrics, and manage support operations</p>
      </div>
      <AdminSupportOversightManagement />
    </div>
  );
}