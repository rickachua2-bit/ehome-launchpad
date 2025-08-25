-- Fix infinite recursion in co_broking_requests policies
-- First, drop any existing problematic policies
DROP POLICY IF EXISTS "Users can view their co-broking requests" ON co_broking_requests;
DROP POLICY IF EXISTS "Users can create their own co-broking requests" ON co_broking_requests;
DROP POLICY IF EXISTS "Users can update their own co-broking requests" ON co_broking_requests;
DROP POLICY IF EXISTS "Users can delete their own co-broking requests" ON co_broking_requests;

-- Create simple, non-recursive policies for co_broking_requests
CREATE POLICY "Users can view co-broking requests" 
ON co_broking_requests 
FOR SELECT 
USING (
  -- Users can see their own requests or open requests
  auth.uid() = created_by OR status = 'open'
);

CREATE POLICY "Users can create co-broking requests" 
ON co_broking_requests 
FOR INSERT 
WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update their own co-broking requests" 
ON co_broking_requests 
FOR UPDATE 
USING (auth.uid() = created_by)
WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can delete their own co-broking requests" 
ON co_broking_requests 
FOR DELETE 
USING (auth.uid() = created_by);

-- Ensure the table has RLS enabled
ALTER TABLE co_broking_requests ENABLE ROW LEVEL SECURITY;