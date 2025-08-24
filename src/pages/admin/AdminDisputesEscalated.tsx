import { AdminEscalatedDisputeManagement } from "@/components/AdminEscalatedDisputeManagement";

export default function AdminDisputesEscalated() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Escalated Disputes</h1>
        <p className="text-muted-foreground">Manage high-priority and escalated disputes requiring immediate attention</p>
      </div>
      <AdminEscalatedDisputeManagement />
    </div>
  );
}