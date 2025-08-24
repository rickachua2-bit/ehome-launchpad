import { AdminVendorManagement } from "@/components/AdminVendorManagement";

export default function AdminServicesHome() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Home Services Management</h1>
        <p className="text-muted-foreground">Manage home service providers, approvals, and performance monitoring</p>
      </div>
      <AdminVendorManagement />
    </div>
  );
}