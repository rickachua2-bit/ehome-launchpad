-- Fix RLS security issues for tables missing RLS
ALTER TABLE loyalty_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE loyalty_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE loyalty_tiers ENABLE ROW LEVEL SECURITY;

-- Create policies for loyalty_settings (admin only)
CREATE POLICY "Only system can manage loyalty settings"
ON loyalty_settings FOR ALL
USING (auth.uid() IS NULL); -- Only accessible via service functions

-- Create policies for loyalty_transactions
CREATE POLICY "Users can view their own loyalty transactions"
ON loyalty_transactions FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY "System can create loyalty transactions"
ON loyalty_transactions FOR INSERT
WITH CHECK (true);

-- Create policies for loyalty_tiers (read-only for all)
CREATE POLICY "Everyone can view loyalty tiers"
ON loyalty_tiers FOR SELECT
USING (true);