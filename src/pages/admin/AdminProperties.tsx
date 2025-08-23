import { AdminPropertyManagement } from "@/components/AdminPropertyManagement";

export default function AdminProperties() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Property Management</h1>
        <p className="text-muted-foreground">Manage all property listings and approvals</p>
      </div>
      <AdminPropertyManagement />
    </div>
  );
}