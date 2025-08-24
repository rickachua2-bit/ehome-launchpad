import { AdminTicketManagement } from "@/components/AdminTicketManagement";

export default function AdminSupportTickets() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Support Tickets</h1>
        <p className="text-muted-foreground">Manage customer support requests, complaints, and technical issues</p>
      </div>
      <AdminTicketManagement />
    </div>
  );
}