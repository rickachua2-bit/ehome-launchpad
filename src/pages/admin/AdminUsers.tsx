import { AdminUserManagement } from "@/components/AdminUserManagement";

export default function AdminUsers() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Users (Renters & Buyers)</h1>
        <p className="text-muted-foreground">Manage renters, buyers and end users in the eHomes platform</p>
      </div>
      <AdminUserManagement 
        allowedRoles={['end_user', 'user']}
        title="Renters & Buyers Management"
        description="Manage end users, verify accounts, and handle suspensions"
      />
    </div>
  );
}