import { AdminAnalyticsCharts } from "@/components/AdminAnalyticsCharts";
import { CommissionReportsView } from "@/components/CommissionReportsView";

export default function AdminAnalytics() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Reports & Analytics</h1>
        <p className="text-muted-foreground">View platform analytics, reports and performance metrics</p>
      </div>
      <AdminAnalyticsCharts />
      <CommissionReportsView />
    </div>
  );
}