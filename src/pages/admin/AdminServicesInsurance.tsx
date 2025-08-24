import { AdminInsuranceManagement } from "@/components/AdminInsuranceManagement";

export default function AdminServicesInsurance() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Insurance Management</h1>
        <p className="text-muted-foreground">Manage insurance products, providers, and claims processing for the platform</p>
      </div>
      <AdminInsuranceManagement />
    </div>
  );
}