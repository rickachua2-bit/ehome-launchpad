-- Function to clean up old/expired OTPs for a user
CREATE OR REPLACE FUNCTION cleanup_user_otps(p_email TEXT, p_purpose TEXT)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM otp_verifications 
  WHERE email = p_email 
  AND purpose = p_purpose 
  AND (is_used = true OR expires_at < NOW());
END;
$$;

-- Clean up the current stuck OTP
DELETE FROM otp_verifications 
WHERE email = 'support@ehomesng.com' 
AND purpose = 'login' 
AND is_used = false;