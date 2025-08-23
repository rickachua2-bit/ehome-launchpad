import { Card } from "@/components/ui/card";
import { AdminVendorManagement } from "@/components/AdminVendorManagement";

export default function AdminProviders() {
  return (
    <div className="space-y-6">
      <header className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Vendor Providers</h1>
        <p className="text-muted-foreground">Manage vendor approvals and performance</p>
      </header>
      <section>
        <AdminVendorManagement />
      </section>
    </div>
  );
}
