// Cache bust: force refresh after auth provider migration
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { InspectionDashboard } from '@/components/InspectionDashboard';
import { InspectionFeeManager } from '@/components/InspectionFeeManager';
import { AgentAvailabilityManager } from '@/components/AgentAvailabilityManager';
import { InspectionCalendarView } from '@/components/InspectionCalendarView';
import { GoogleCalendarIntegration } from '@/components/GoogleCalendarIntegration';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { useInspections } from '@/hooks/useInspections';
import { toast } from '@/hooks/use-toast';

export default function Inspections() {
  const { user } = useCustomAuth();
  const { verifyPayment } = useInspections();
  const [searchParams] = useSearchParams();

  const isAgent = user?.role === 'agent' || user?.role === 'admin';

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
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="bookings">Bookings</TabsTrigger>
            <TabsTrigger value="calendar">Calendar</TabsTrigger>
            <TabsTrigger value="availability">Availability</TabsTrigger>
            <TabsTrigger value="google-calendar">Google Calendar</TabsTrigger>
            <TabsTrigger value="fees">Fees</TabsTrigger>
          </TabsList>

          <TabsContent value="bookings">
            <InspectionDashboard />
          </TabsContent>

          <TabsContent value="calendar">
            <InspectionCalendarView agentView={true} />
          </TabsContent>

          <TabsContent value="availability">
            <AgentAvailabilityManager />
          </TabsContent>

          <TabsContent value="google-calendar">
            <GoogleCalendarIntegration />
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
      <Tabs defaultValue="bookings" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="bookings">My Bookings</TabsTrigger>
          <TabsTrigger value="calendar">Calendar View</TabsTrigger>
        </TabsList>

        <TabsContent value="bookings">
          <InspectionDashboard />
        </TabsContent>

        <TabsContent value="calendar">
          <InspectionCalendarView agentView={false} />
        </TabsContent>
      </Tabs>
    </div>
  );
}