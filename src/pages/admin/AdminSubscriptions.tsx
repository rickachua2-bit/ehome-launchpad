import { AdminSubscriptionManagement } from "@/components/AdminSubscriptionManagement";

export default function AdminSubscriptions() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Subscriptions & Plans</h1>
        <p className="text-muted-foreground">Manage agent and developer subscription plans</p>
      </div>
      <AdminSubscriptionManagement />
    </div>
  );
}