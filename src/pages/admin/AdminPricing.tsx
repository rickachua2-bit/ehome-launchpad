import { AdminPricingManagement } from "@/components/AdminPricingManagement";

export default function AdminPricing() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Pricing Management</h1>
        <p className="text-muted-foreground">Manage platform pricing, service fees, and dynamic pricing rules</p>
      </div>
      <AdminPricingManagement />
    </div>
  );
}