import { Card } from "@/components/ui/card";
import { AdminVendorManagement } from "@/components/AdminVendorManagement";
import { AdminUserManagement } from "@/components/AdminUserManagement";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function AdminProviders() {
  return (
    <div className="space-y-6">
      <header className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Service Providers</h1>
        <p className="text-muted-foreground">Manage service providers, approvals and performance</p>
      </header>
      
      <Tabs defaultValue="users" className="space-y-6">
        <TabsList>
          <TabsTrigger value="users">User Management</TabsTrigger>
          <TabsTrigger value="vendors">Vendor Management</TabsTrigger>
        </TabsList>
        
        <TabsContent value="users">
          <AdminUserManagement 
            allowedRoles={['vendor']}
            title="Service Providers Management"
            description="Manage service provider accounts, verify and handle suspensions"
          />
        </TabsContent>
        
        <TabsContent value="vendors">
          <AdminVendorManagement />
        </TabsContent>
      </Tabs>
    </div>
  );
}
