-- Enable RLS on addon tables if not already enabled
ALTER TABLE addon_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_addon_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_360_tours ENABLE ROW LEVEL SECURITY;
ALTER TABLE addon_usage_tracking ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Admins can view all addons" ON addon_catalog;
DROP POLICY IF EXISTS "Admins can manage addons" ON addon_catalog;
DROP POLICY IF EXISTS "Users can view active addons" ON addon_catalog;
DROP POLICY IF EXISTS "Admins can view all addon subscriptions" ON user_addon_subscriptions;
DROP POLICY IF EXISTS "Users can view own subscriptions" ON user_addon_subscriptions;
DROP POLICY IF EXISTS "Users can create own subscriptions" ON user_addon_subscriptions;
DROP POLICY IF EXISTS "Admins can view all 360 tours" ON ai_360_tours;
DROP POLICY IF EXISTS "Users can view own tours" ON ai_360_tours;
DROP POLICY IF EXISTS "Users can create own tours" ON ai_360_tours;
DROP POLICY IF EXISTS "Admins can view addon usage" ON addon_usage_tracking;

-- addon_catalog policies
CREATE POLICY "Admins can view all addons"
ON addon_catalog
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_roles.user_id = auth.uid()
    AND user_roles.role IN ('super_admin', 'sub_admin', 'finance_admin')
  )
);

CREATE POLICY "Admins can manage addons"
ON addon_catalog
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_roles.user_id = auth.uid()
    AND user_roles.role IN ('super_admin', 'sub_admin')
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_roles.user_id = auth.uid()
    AND user_roles.role IN ('super_admin', 'sub_admin')
  )
);

CREATE POLICY "Users can view active addons"
ON addon_catalog
FOR SELECT
TO authenticated
USING (is_active = true);

-- user_addon_subscriptions policies
CREATE POLICY "Admins can view all addon subscriptions"
ON user_addon_subscriptions
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_roles.user_id = auth.uid()
    AND user_roles.role IN ('super_admin', 'sub_admin', 'finance_admin')
  )
);

CREATE POLICY "Users can view own subscriptions"
ON user_addon_subscriptions
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Users can create own subscriptions"
ON user_addon_subscriptions
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

-- ai_360_tours policies
CREATE POLICY "Admins can view all 360 tours"
ON ai_360_tours
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_roles.user_id = auth.uid()
    AND user_roles.role IN ('super_admin', 'sub_admin', 'property_admin')
  )
);

CREATE POLICY "Users can view own tours"
ON ai_360_tours
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Users can create own tours"
ON ai_360_tours
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

-- addon_usage_tracking policies
CREATE POLICY "Admins can view addon usage"
ON addon_usage_tracking
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_roles.user_id = auth.uid()
    AND user_roles.role IN ('super_admin', 'sub_admin', 'finance_admin')
  )
);

-- Enable realtime for these tables
ALTER TABLE addon_catalog REPLICA IDENTITY FULL;
ALTER TABLE user_addon_subscriptions REPLICA IDENTITY FULL;
ALTER TABLE ai_360_tours REPLICA IDENTITY FULL;
ALTER TABLE addon_usage_tracking REPLICA IDENTITY FULL;

-- Add tables to realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE addon_catalog;
ALTER PUBLICATION supabase_realtime ADD TABLE user_addon_subscriptions;
ALTER PUBLICATION supabase_realtime ADD TABLE ai_360_tours;
ALTER PUBLICATION supabase_realtime ADD TABLE addon_usage_tracking;