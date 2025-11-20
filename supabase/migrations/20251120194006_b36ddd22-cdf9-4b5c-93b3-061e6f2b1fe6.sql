-- Fix RLS policies for agents table to allow agents to manage their own data
-- Drop existing policy that's too permissive
DROP POLICY IF EXISTS "Agents are viewable by everyone" ON public.agents;

-- Create proper policies for agents table
CREATE POLICY "agents_select_all" 
ON public.agents FOR SELECT 
USING (true);

CREATE POLICY "agents_insert_own" 
ON public.agents FOR INSERT 
WITH CHECK (user_id = auth.uid());

CREATE POLICY "agents_update_own" 
ON public.agents FOR UPDATE 
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

CREATE POLICY "agents_delete_own" 
ON public.agents FOR DELETE 
USING (user_id = auth.uid());

-- Ensure properties table allows agents to update their own properties
DROP POLICY IF EXISTS "Authenticated users can create properties" ON public.properties;

CREATE POLICY "properties_insert_auth" 
ON public.properties FOR INSERT 
TO authenticated
WITH CHECK (true);

CREATE POLICY "properties_update_own" 
ON public.properties FOR UPDATE 
TO authenticated
USING (agent_id = auth.uid())
WITH CHECK (agent_id = auth.uid());

CREATE POLICY "properties_delete_own" 
ON public.properties FOR DELETE 
TO authenticated
USING (agent_id = auth.uid());

-- Fix profiles table to allow users to create profile if not exists
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;

CREATE POLICY "profiles_insert_own" 
ON public.profiles FOR INSERT 
WITH CHECK (user_id = auth.uid());

-- Add policy for developers table if it exists
DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'developers') THEN
    -- Drop existing policies
    DROP POLICY IF EXISTS "Developers are viewable by everyone" ON public.developers;
    
    -- Create proper policies for developers
    CREATE POLICY "developers_select_all" 
    ON public.developers FOR SELECT 
    USING (true);

    CREATE POLICY "developers_insert_own" 
    ON public.developers FOR INSERT 
    WITH CHECK (user_id = auth.uid());

    CREATE POLICY "developers_update_own" 
    ON public.developers FOR UPDATE 
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

    CREATE POLICY "developers_delete_own" 
    ON public.developers FOR DELETE 
    USING (user_id = auth.uid());
  END IF;
END $$;