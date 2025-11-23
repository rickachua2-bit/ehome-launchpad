-- Create table for withdrawal OTP codes
CREATE TABLE IF NOT EXISTS withdrawal_otp_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  otp_code TEXT NOT NULL,
  withdrawal_amount NUMERIC NOT NULL,
  bank_details JSONB NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '10 minutes'),
  verified BOOLEAN NOT NULL DEFAULT false,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  attempts INT NOT NULL DEFAULT 0,
  max_attempts INT NOT NULL DEFAULT 3
);

-- Enable RLS
ALTER TABLE withdrawal_otp_codes ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own OTP codes"
  ON withdrawal_otp_codes FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own OTP codes"
  ON withdrawal_otp_codes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own OTP codes"
  ON withdrawal_otp_codes FOR UPDATE
  USING (auth.uid() = user_id);

-- Add index for performance
CREATE INDEX idx_withdrawal_otp_user_id ON withdrawal_otp_codes(user_id);
CREATE INDEX idx_withdrawal_otp_expires_at ON withdrawal_otp_codes(expires_at);