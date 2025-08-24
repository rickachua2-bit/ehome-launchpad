import { AdminUtilitiesManagement } from "@/components/AdminUtilitiesManagement";

export default function AdminServicesUtilities() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Utilities Management</h1>
        <p className="text-muted-foreground">Manage utility services, providers, and payment processing for the platform</p>
      </div>
      <AdminUtilitiesManagement />
    </div>
  );
}