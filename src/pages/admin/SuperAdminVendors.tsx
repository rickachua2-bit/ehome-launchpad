import { SuperAdminVendorPanel } from "@/components/SuperAdminVendorPanel";

export default function SuperAdminVendors() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Super Admin Vendor Control</h1>
        <p className="text-muted-foreground">Comprehensive vendor management, tier control, and verification oversight</p>
      </div>
      <SuperAdminVendorPanel />
    </div>
  );
}