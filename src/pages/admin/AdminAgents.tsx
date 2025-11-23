import { AdminUserManagement } from "@/components/AdminUserManagement";
import { AdminTrustManagement } from "@/components/AdminTrustManagement";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function AdminAgents() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Agents & Developers</h1>
        <p className="text-muted-foreground">Manage agents, developers and their trust ratings</p>
      </div>
      
      <Tabs defaultValue="users" className="space-y-6">
        <TabsList>
          <TabsTrigger value="users">User Management</TabsTrigger>
          <TabsTrigger value="trust">Trust Ratings</TabsTrigger>
        </TabsList>
        
        <TabsContent value="users">
          <AdminUserManagement 
            allowedRoles={['agent', 'developer']}
            title="Agents & Developers Management"
            description="Manage agents and developers, verify accounts, and handle suspensions"
          />
        </TabsContent>
        
        <TabsContent value="trust">
          <AdminTrustManagement />
        </TabsContent>
      </Tabs>
    </div>
  );
}