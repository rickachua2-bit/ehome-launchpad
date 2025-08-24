import { AdminAgentSubscriptionManagement } from "@/components/AdminAgentSubscriptionManagement";

export default function AdminSubscriptionsAgents() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Agent Subscriptions</h1>
        <p className="text-muted-foreground">Manage agent subscription plans, upgrades, and billing</p>
      </div>
      <AdminAgentSubscriptionManagement />
    </div>
  );
}