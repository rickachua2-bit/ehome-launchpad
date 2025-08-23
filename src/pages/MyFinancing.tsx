import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RentToOwnDashboard } from '@/components/RentToOwnDashboard';
import { PayToOwnDashboard } from '@/components/PayToOwnDashboard';
import { CreditCard, Home } from 'lucide-react';

export const MyFinancing = () => {
  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Financing</h1>
          <p className="text-muted-foreground">
            Manage your property financing contracts and payments
          </p>
        </div>
      </div>

      <Tabs defaultValue="rent-to-own" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="rent-to-own" className="flex items-center gap-2">
            <Home className="h-4 w-4" />
            Rent-to-Own
          </TabsTrigger>
          <TabsTrigger value="pay-to-own" className="flex items-center gap-2">
            <CreditCard className="h-4 w-4" />
            Pay-to-Own
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="rent-to-own" className="space-y-4">
          <RentToOwnDashboard />
        </TabsContent>
        
        <TabsContent value="pay-to-own" className="space-y-4">
          <PayToOwnDashboard />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MyFinancing;