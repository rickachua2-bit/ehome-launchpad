import { AdminDisputeCenter } from "@/components/AdminDisputeCenter";

export default function AdminDisputes() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Disputes & Support</h1>
        <p className="text-muted-foreground">Manage user disputes and support tickets</p>
      </div>
      <AdminDisputeCenter />
    </div>
  );
}