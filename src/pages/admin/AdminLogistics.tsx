import { Card } from "@/components/ui/card";
import { AdminLogisticsManagement } from "@/components/AdminLogisticsManagement";
import { AdminUserManagement } from "@/components/AdminUserManagement";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function AdminLogistics() {
  return (
    <div className="space-y-6">
      <header className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Logistics Management</h1>
        <p className="text-muted-foreground">Manage logistics providers and bookings</p>
      </header>
      
      <Tabs defaultValue="users" className="space-y-6">
        <TabsList>
          <TabsTrigger value="users">User Management</TabsTrigger>
          <TabsTrigger value="operations">Operations</TabsTrigger>
        </TabsList>
        
        <TabsContent value="users">
          <AdminUserManagement 
            allowedRoles={['logistics_provider', 'logistics']}
            title="Logistics Providers Management"
            description="Manage logistics provider accounts, verify and handle suspensions"
          />
        </TabsContent>
        
        <TabsContent value="operations">
          <AdminLogisticsManagement />
        </TabsContent>
      </Tabs>
    </div>
  );
}