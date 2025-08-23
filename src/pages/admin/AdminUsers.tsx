import { AdminUserManagement } from "@/components/AdminUserManagement";

export default function AdminUsers() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">User Management</h1>
        <p className="text-muted-foreground">Manage all users in the eHomes platform</p>
      </div>
      <AdminUserManagement />
    </div>
  );
}