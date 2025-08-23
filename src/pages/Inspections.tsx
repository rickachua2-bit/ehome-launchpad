import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { InspectionDashboard } from '@/components/InspectionDashboard';
import { InspectionFeeManager } from '@/components/InspectionFeeManager';
import { useAuth } from '@/hooks/useAuth';
import { useInspections } from '@/hooks/useInspections';
import { toast } from '@/hooks/use-toast';

export default function Inspections() {
  const { profile } = useAuth();
  const { verifyPayment } = useInspections();
  const [searchParams] = useSearchParams();

  const isAgent = profile?.role === 'agent' || profile?.role === 'admin';

  useEffect(() => {
    // Handle payment success callback
    const sessionId = searchParams.get('session_id');
    const bookingRef = searchParams.get('booking_ref');
    const cancelled = searchParams.get('cancelled');

    if (cancelled) {
      toast({
        title: "Payment Cancelled",
        description: "Your inspection booking was cancelled.",
        variant: "destructive",
      });
    } else if (sessionId && bookingRef) {
      verifyPayment(sessionId, bookingRef).catch(console.error);
    }
  }, [searchParams, verifyPayment]);

  if (isAgent) {
    return (
      <div className="container mx-auto py-6">
        <Tabs defaultValue="bookings" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="bookings">Inspection Bookings</TabsTrigger>
            <TabsTrigger value="fees">Manage Fees</TabsTrigger>
          </TabsList>

          <TabsContent value="bookings">
            <InspectionDashboard />
          </TabsContent>

          <TabsContent value="fees">
            <InspectionFeeManager />
          </TabsContent>
        </Tabs>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6">
      <InspectionDashboard />
    </div>
  );
}