import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AdminUtilitiesManagement } from "@/components/AdminUtilitiesManagement";
import { AdminInsuranceManagement } from "@/components/AdminInsuranceManagement";
import { AdminVendorManagement } from "@/components/AdminVendorManagement";
import { AdminLogisticsManagement } from "@/components/AdminLogisticsManagement";

export default function AdminServices() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Services & Integrations</h1>
        <p className="text-muted-foreground">Manage all service providers and integrations</p>
      </div>
      
      <Tabs defaultValue="utilities" className="space-y-6">
        <TabsList>
          <TabsTrigger value="utilities">Utilities</TabsTrigger>
          <TabsTrigger value="insurance">Insurance</TabsTrigger>
          <TabsTrigger value="vendors">Home Services</TabsTrigger>
          <TabsTrigger value="logistics">Logistics</TabsTrigger>
        </TabsList>
        
        <TabsContent value="utilities">
          <AdminUtilitiesManagement />
        </TabsContent>
        
        <TabsContent value="insurance">
          <AdminInsuranceManagement />
        </TabsContent>
        
        <TabsContent value="vendors">
          <AdminVendorManagement />
        </TabsContent>
        
        <TabsContent value="logistics">
          <AdminLogisticsManagement />
        </TabsContent>
      </Tabs>
    </div>
  );
}