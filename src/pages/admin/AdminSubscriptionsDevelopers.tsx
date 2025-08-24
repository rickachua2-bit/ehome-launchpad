import { AdminDeveloperSubscriptionManagement } from "@/components/AdminDeveloperSubscriptionManagement";

export default function AdminSubscriptionsDevelopers() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Developer Subscriptions</h1>
        <p className="text-muted-foreground">Manage developer subscription plans, trust scores, and property management features</p>
      </div>
      <AdminDeveloperSubscriptionManagement />
    </div>
  );
}