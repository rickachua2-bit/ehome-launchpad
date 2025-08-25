-- Add property-specific availability columns to properties table
ALTER TABLE public.properties 
ADD COLUMN has_custom_availability BOOLEAN DEFAULT false,
ADD COLUMN inspection_duration_minutes INTEGER DEFAULT 60,
ADD COLUMN custom_availability_days TEXT[] DEFAULT '{}',
ADD COLUMN custom_availability_start_time TIME DEFAULT '09:00',
ADD COLUMN custom_availability_end_time TIME DEFAULT '17:00',
ADD COLUMN allow_weekend_inspections BOOLEAN DEFAULT false;

-- Add index for better query performance
CREATE INDEX idx_properties_has_custom_availability ON public.properties(has_custom_availability);