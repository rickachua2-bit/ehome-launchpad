-- Add 'pending_otp' and 'completed' to withdrawal_requests status check constraint
ALTER TABLE withdrawal_requests 
DROP CONSTRAINT IF EXISTS withdrawal_requests_status_check;

ALTER TABLE withdrawal_requests 
ADD CONSTRAINT withdrawal_requests_status_check 
CHECK (status = ANY (ARRAY['pending'::text, 'pending_otp'::text, 'approved'::text, 'rejected'::text, 'processed'::text, 'completed'::text]));