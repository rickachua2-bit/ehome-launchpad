import { AdminTrustManagement } from "@/components/AdminTrustManagement";

export default function AdminAgents() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Agents & Developers</h1>
        <p className="text-muted-foreground">Manage agents, developers and their trust ratings</p>
      </div>
      <AdminTrustManagement />
    </div>
  );
}