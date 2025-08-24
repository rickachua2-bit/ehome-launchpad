import { AdminActiveSubscriptionManagement } from "@/components/AdminActiveSubscriptionManagement";

export default function AdminSubscriptionsActive() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Active Subscriptions</h1>
        <p className="text-muted-foreground">Monitor and manage all currently active subscriptions across the platform</p>
      </div>
      <AdminActiveSubscriptionManagement />
    </div>
  );
}