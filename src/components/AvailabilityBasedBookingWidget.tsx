import { useState, useEffect } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { CalendarIcon, Clock, User, MapPin } from 'lucide-react';
import { format, addDays } from 'date-fns';
import { cn } from '@/lib/utils';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { useInspections } from '@/hooks/useInspections';
import { useAgentAvailability, type AvailableSlot } from '@/hooks/useAgentAvailability';
import { toast } from '@/hooks/use-toast';
import { EnhancedBookingWidget } from '@/components/EnhancedBookingWidget';
import { InspectionNotificationSystem } from '@/components/InspectionNotificationSystem';

interface AvailabilityBasedBookingWidgetProps {
  propertyId: string;
  agentId: string;
  agentName?: string;
  propertyTitle?: string;
  propertyAddress?: string;
  inspectionFee?: number;
  onClose?: () => void;
}

export const AvailabilityBasedBookingWidget = ({
  propertyId,
  agentId,
  agentName = "Agent",
  propertyTitle = "Property",
  propertyAddress,
  inspectionFee = 0,
  onClose
}: AvailabilityBasedBookingWidgetProps) => {
  // This component now uses the enhanced booking widget with integrated notifications
  return (
    <>
      <InspectionNotificationSystem />
      <EnhancedBookingWidget 
        propertyId={propertyId}
        agentId={agentId}
        agentName={agentName}
        propertyTitle={propertyTitle}
        propertyAddress={propertyAddress}
        inspectionFee={inspectionFee}
        onClose={onClose}
        propertyAvailability={{
          has_custom_availability: false,
          inspection_duration_minutes: 60,
          custom_availability_days: [],
          custom_availability_start_time: '09:00',
          custom_availability_end_time: '17:00',
          allow_weekend_inspections: false
        }}
      />
    </>
  );
};