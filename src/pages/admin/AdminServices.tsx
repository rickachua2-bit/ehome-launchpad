import { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AdminUtilitiesManagement } from "@/components/AdminUtilitiesManagement";
import { AdminInsuranceManagement } from "@/components/AdminInsuranceManagement";
import { AdminVendorManagement } from "@/components/AdminVendorManagement";
import { AdminLogisticsManagement } from "@/components/AdminLogisticsManagement";
import { useLocation } from "react-router-dom";

export default function AdminServices() {
  const location = useLocation();
  const getTabForPath = (path: string) => {
    if (path.includes('/providers')) return 'vendors';
    if (path.includes('/logistics')) return 'logistics';
    if (path.includes('/insurance')) return 'insurance';
    if (path.includes('/utilities')) return 'utilities';
    return 'utilities';
  };
  const [activeTab, setActiveTab] = useState<string>(getTabForPath(location.pathname));
  useEffect(() => {
    setActiveTab(getTabForPath(location.pathname));
  }, [location.pathname]);

  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Services & Integrations</h1>
        <p className="text-muted-foreground">Manage all service providers and integrations</p>
      </div>
      
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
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