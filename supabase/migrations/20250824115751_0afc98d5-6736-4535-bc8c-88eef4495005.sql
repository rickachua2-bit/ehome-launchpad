-- Add tracking fields to logistics_bookings table
ALTER TABLE logistics_bookings ADD COLUMN IF NOT EXISTS current_lat DECIMAL(10, 8);
ALTER TABLE logistics_bookings ADD COLUMN IF NOT EXISTS current_lng DECIMAL(11, 8);
ALTER TABLE logistics_bookings ADD COLUMN IF NOT EXISTS driver_name TEXT;
ALTER TABLE logistics_bookings ADD COLUMN IF NOT EXISTS driver_phone TEXT;
ALTER TABLE logistics_bookings ADD COLUMN IF NOT EXISTS tracking_url TEXT;
ALTER TABLE logistics_bookings ADD COLUMN IF NOT EXISTS estimated_arrival TIMESTAMP WITH TIME ZONE;
ALTER TABLE logistics_bookings ADD COLUMN IF NOT EXISTS last_location_update TIMESTAMP WITH TIME ZONE;

-- Add GPS tracking for providers table
ALTER TABLE logistics_providers ADD COLUMN IF NOT EXISTS current_lat DECIMAL(10, 8);
ALTER TABLE logistics_providers ADD COLUMN IF NOT EXISTS current_lng DECIMAL(11, 8);
ALTER TABLE logistics_providers ADD COLUMN IF NOT EXISTS is_online BOOLEAN DEFAULT false;
ALTER TABLE logistics_providers ADD COLUMN IF NOT EXISTS last_seen TIMESTAMP WITH TIME ZONE;

-- Create location history table for tracking
CREATE TABLE IF NOT EXISTS provider_location_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id UUID REFERENCES logistics_providers(id) ON DELETE CASCADE,
  booking_id UUID REFERENCES logistics_bookings(id) ON DELETE CASCADE,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  speed DECIMAL(5, 2),
  heading DECIMAL(5, 2),
  accuracy DECIMAL(8, 2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create tracking events table (already exists, but ensure proper structure)
-- This table tracks status changes and events during delivery

-- Add RLS policies for provider_location_history
ALTER TABLE provider_location_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Providers can manage their own location history" ON provider_location_history
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM logistics_providers lp 
      WHERE lp.id = provider_location_history.provider_id 
      AND lp.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM logistics_providers lp 
      WHERE lp.id = provider_location_history.provider_id 
      AND lp.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can view location history for their bookings" ON provider_location_history
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM logistics_bookings lb 
      WHERE lb.id = provider_location_history.booking_id 
      AND lb.customer_id = auth.uid()
    )
  );

-- Enable realtime for tracking tables
ALTER PUBLICATION supabase_realtime ADD TABLE provider_location_history;
ALTER PUBLICATION supabase_realtime ADD TABLE logistics_bookings;

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_provider_location_history_provider_id ON provider_location_history(provider_id);
CREATE INDEX IF NOT EXISTS idx_provider_location_history_booking_id ON provider_location_history(booking_id);
CREATE INDEX IF NOT EXISTS idx_provider_location_history_created_at ON provider_location_history(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_logistics_bookings_status ON logistics_bookings(status);
CREATE INDEX IF NOT EXISTS idx_logistics_bookings_customer_id ON logistics_bookings(customer_id);

-- Update booking tracking events table structure if needed
-- Ensure it has proper location fields
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'booking_tracking_events' AND column_name = 'location_lat') THEN
    ALTER TABLE booking_tracking_events ADD COLUMN location_lat DECIMAL(10, 8);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'booking_tracking_events' AND column_name = 'location_lng') THEN
    ALTER TABLE booking_tracking_events ADD COLUMN location_lng DECIMAL(11, 8);
  END IF;
END $$;