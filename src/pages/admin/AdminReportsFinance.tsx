import { AdminRevenueManagement } from "@/components/AdminRevenueManagement";

export default function AdminReportsFinance() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Finance Reports</h1>
        <p className="text-muted-foreground">Revenue tracking, commission management, and financial analytics</p>
      </div>
      <AdminRevenueManagement />
    </div>
  );
}