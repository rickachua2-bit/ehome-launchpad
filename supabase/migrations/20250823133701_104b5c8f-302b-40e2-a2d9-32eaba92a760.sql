-- Create agent availability tables
CREATE TABLE IF NOT EXISTS public.agent_availability (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  agent_id UUID NOT NULL,
  day_of_week INTEGER NOT NULL, -- 0=Sunday, 1=Monday, etc.
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create agent blocked dates/times
CREATE TABLE IF NOT EXISTS public.agent_blocked_slots (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  agent_id UUID NOT NULL,
  blocked_date DATE NOT NULL,
  start_time TIME,
  end_time TIME,
  reason TEXT,
  is_full_day BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create custom availability slots (one-off additions)
CREATE TABLE IF NOT EXISTS public.agent_custom_slots (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  agent_id UUID NOT NULL,
  available_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Update inspection_bookings to include slot information
ALTER TABLE public.inspection_bookings 
ADD COLUMN IF NOT EXISTS slot_start_time TIME,
ADD COLUMN IF NOT EXISTS slot_end_time TIME,
ADD COLUMN IF NOT EXISTS rescheduled_from UUID, -- References original booking
ADD COLUMN IF NOT EXISTS reschedule_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS cancellation_reason TEXT;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_agent_availability_agent_day ON public.agent_availability(agent_id, day_of_week);
CREATE INDEX IF NOT EXISTS idx_agent_blocked_slots_agent_date ON public.agent_blocked_slots(agent_id, blocked_date);
CREATE INDEX IF NOT EXISTS idx_agent_custom_slots_agent_date ON public.agent_custom_slots(agent_id, available_date);
CREATE INDEX IF NOT EXISTS idx_inspection_bookings_agent_date ON public.inspection_bookings(agent_id, scheduled_date);

-- Enable RLS on new tables
ALTER TABLE public.agent_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_blocked_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_custom_slots ENABLE ROW LEVEL SECURITY;

-- RLS Policies for agent_availability
CREATE POLICY "Agents can manage their own availability"
ON public.agent_availability
FOR ALL
USING (agent_id::text = auth.uid()::text);

CREATE POLICY "Users can view agent availability"
ON public.agent_availability
FOR SELECT
USING (is_active = true);

-- RLS Policies for agent_blocked_slots
CREATE POLICY "Agents can manage their blocked slots"
ON public.agent_blocked_slots
FOR ALL
USING (agent_id::text = auth.uid()::text);

CREATE POLICY "Users can view agent blocked slots"
ON public.agent_blocked_slots
FOR SELECT
USING (true);

-- RLS Policies for agent_custom_slots
CREATE POLICY "Agents can manage their custom slots"
ON public.agent_custom_slots
FOR ALL
USING (agent_id::text = auth.uid()::text);

CREATE POLICY "Users can view agent custom slots"
ON public.agent_custom_slots
FOR SELECT
USING (is_active = true);

-- Function to get agent available slots for a specific date
CREATE OR REPLACE FUNCTION public.get_agent_available_slots(
  target_agent_id UUID,
  target_date DATE,
  slot_duration_minutes INTEGER DEFAULT 60
)
RETURNS TABLE(
  slot_start TIME,
  slot_end TIME,
  is_available BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  day_num INTEGER;
  availability_record RECORD;
  current_time TIME;
  end_time TIME;
  slot_exists BOOLEAN;
BEGIN
  -- Get day of week (0=Sunday, 1=Monday, etc.)
  day_num := EXTRACT(DOW FROM target_date);
  
  -- Get agent's regular availability for this day
  FOR availability_record IN
    SELECT start_time, end_time
    FROM public.agent_availability
    WHERE agent_id = target_agent_id 
    AND day_of_week = day_num 
    AND is_active = true
  LOOP
    current_time := availability_record.start_time;
    
    -- Generate slots within this availability window
    WHILE current_time < availability_record.end_time LOOP
      end_time := current_time + (slot_duration_minutes || ' minutes')::INTERVAL;
      
      -- Don't create slots that extend beyond availability window
      IF end_time > availability_record.end_time THEN
        EXIT;
      END IF;
      
      -- Check if this slot is blocked
      SELECT EXISTS(
        SELECT 1 FROM public.agent_blocked_slots
        WHERE agent_id = target_agent_id
        AND blocked_date = target_date
        AND (
          is_full_day = true OR
          (start_time <= current_time AND end_time >= end_time)
        )
      ) INTO slot_exists;
      
      -- Check if this slot is already booked
      IF NOT slot_exists THEN
        SELECT EXISTS(
          SELECT 1 FROM public.inspection_bookings
          WHERE agent_id = target_agent_id
          AND scheduled_date = target_date
          AND scheduled_time = current_time
          AND booking_status NOT IN ('cancelled', 'completed')
        ) INTO slot_exists;
      END IF;
      
      -- Return the slot
      slot_start := current_time;
      slot_end := end_time::TIME;
      is_available := NOT slot_exists;
      
      RETURN NEXT;
      
      current_time := end_time::TIME;
    END LOOP;
  END LOOP;
  
  -- Also check custom slots for this date
  FOR availability_record IN
    SELECT start_time, end_time
    FROM public.agent_custom_slots
    WHERE agent_id = target_agent_id 
    AND available_date = target_date 
    AND is_active = true
  LOOP
    current_time := availability_record.start_time;
    
    WHILE current_time < availability_record.end_time LOOP
      end_time := current_time + (slot_duration_minutes || ' minutes')::INTERVAL;
      
      IF end_time > availability_record.end_time THEN
        EXIT;
      END IF;
      
      -- Check if this slot is blocked or booked (same logic as above)
      SELECT EXISTS(
        SELECT 1 FROM public.agent_blocked_slots
        WHERE agent_id = target_agent_id
        AND blocked_date = target_date
        AND (
          is_full_day = true OR
          (start_time <= current_time AND end_time >= end_time)
        )
      ) INTO slot_exists;
      
      IF NOT slot_exists THEN
        SELECT EXISTS(
          SELECT 1 FROM public.inspection_bookings
          WHERE agent_id = target_agent_id
          AND scheduled_date = target_date
          AND scheduled_time = current_time
          AND booking_status NOT IN ('cancelled', 'completed')
        ) INTO slot_exists;
      END IF;
      
      slot_start := current_time;
      slot_end := end_time::TIME;
      is_available := NOT slot_exists;
      
      RETURN NEXT;
      
      current_time := end_time::TIME;
    END LOOP;
  END LOOP;
  
  RETURN;
END;
$$;

-- Add triggers for updated_at
CREATE TRIGGER update_agent_availability_updated_at
BEFORE UPDATE ON public.agent_availability
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_agent_blocked_slots_updated_at
BEFORE UPDATE ON public.agent_blocked_slots
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_agent_custom_slots_updated_at
BEFORE UPDATE ON public.agent_custom_slots
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();