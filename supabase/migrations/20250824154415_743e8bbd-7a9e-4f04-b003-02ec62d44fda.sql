-- Create OTP verification table
CREATE TABLE public.otp_verifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  email TEXT NOT NULL,
  otp_code TEXT NOT NULL,
  purpose TEXT NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  max_attempts INTEGER NOT NULL DEFAULT 5,
  is_used BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.otp_verifications ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "System can manage OTP verifications"
ON public.otp_verifications
FOR ALL
USING (true)
WITH CHECK (true);

-- Create indexes for performance
CREATE INDEX idx_otp_verifications_user_id ON public.otp_verifications(user_id);
CREATE INDEX idx_otp_verifications_email ON public.otp_verifications(email);
CREATE INDEX idx_otp_verifications_expires_at ON public.otp_verifications(expires_at);
CREATE INDEX idx_otp_verifications_purpose ON public.otp_verifications(purpose);

-- Create OTP settings table
CREATE TABLE public.otp_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  signup_enabled BOOLEAN NOT NULL DEFAULT true,
  login_enabled BOOLEAN NOT NULL DEFAULT true,
  password_reset_enabled BOOLEAN NOT NULL DEFAULT true,
  wallet_funding_enabled BOOLEAN NOT NULL DEFAULT true,
  fund_transfer_enabled BOOLEAN NOT NULL DEFAULT true,
  withdrawals_enabled BOOLEAN NOT NULL DEFAULT true,
  property_transactions_enabled BOOLEAN NOT NULL DEFAULT true,
  otp_expiry_minutes INTEGER NOT NULL DEFAULT 10,
  max_attempts INTEGER NOT NULL DEFAULT 5,
  resend_cooldown_seconds INTEGER NOT NULL DEFAULT 60,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on OTP settings
ALTER TABLE public.otp_settings ENABLE ROW LEVEL SECURITY;

-- Create policies for OTP settings
CREATE POLICY "Super admins can manage OTP settings"
ON public.otp_settings
FOR ALL
USING (is_super_admin())
WITH CHECK (is_super_admin());

CREATE POLICY "Everyone can read OTP settings"
ON public.otp_settings
FOR SELECT
USING (true);

-- Insert default OTP settings
INSERT INTO public.otp_settings (signup_enabled, login_enabled, password_reset_enabled) 
VALUES (true, true, true);

-- Add OTP email template (using correct template_type 'otp')
INSERT INTO public.email_templates (
  template_type,
  template_name,
  subject_template,
  html_template,
  text_template,
  variables,
  is_active
) VALUES (
  'otp',
  'OTP Verification',
  'Your eHomes OTP Code - {{otp_code}}',
  '<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your eHomes OTP Code</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f7f7f7; font-family: Arial, sans-serif;">
  <table cellpadding="0" cellspacing="0" width="100%" style="background-color: #f7f7f7; padding: 40px 0;">
    <tr>
      <td align="center">
        <table cellpadding="0" cellspacing="0" width="600" style="background-color: #ffffff; border-radius: 8px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          <tr>
            <td style="padding: 40px;">
              <!-- Header -->
              <table cellpadding="0" cellspacing="0" width="100%">
                <tr>
                  <td align="center" style="padding-bottom: 30px;">
                    <div style="background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 12px 24px; border-radius: 8px; display: inline-block; font-size: 24px; font-weight: bold;">
                      eHomes
                    </div>
                  </td>
                </tr>
              </table>
              
              <!-- Main Content -->
              <table cellpadding="0" cellspacing="0" width="100%">
                <tr>
                  <td style="padding-bottom: 20px;">
                    <h1 style="color: #1f2937; font-size: 28px; font-weight: bold; margin: 0; text-align: center;">
                      Your Verification Code
                    </h1>
                  </td>
                </tr>
                <tr>
                  <td style="padding-bottom: 30px;">
                    <p style="color: #4b5563; font-size: 16px; line-height: 1.5; margin: 0; text-align: center;">
                      Use the following 6-digit code to complete your {{purpose}}:
                    </p>
                  </td>
                </tr>
                <tr>
                  <td align="center" style="padding-bottom: 30px;">
                    <div style="background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 20px 40px; border-radius: 12px; font-size: 32px; font-weight: bold; letter-spacing: 8px; display: inline-block; box-shadow: 0 4px 6px rgba(16, 185, 129, 0.3);">
                      {{otp_code}}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td style="padding-bottom: 20px;">
                    <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; border-radius: 4px;">
                      <p style="color: #92400e; font-size: 14px; margin: 0; font-weight: 500;">
                        ⚠️ <strong>Important:</strong> This code expires in {{expiry_minutes}} minutes and can only be used once.
                      </p>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td style="padding-bottom: 30px;">
                    <div style="background-color: #fef2f2; border-left: 4px solid #ef4444; padding: 15px; border-radius: 4px;">
                      <p style="color: #991b1b; font-size: 14px; margin: 0;">
                        🔒 <strong>Security Notice:</strong> Never share this code with anyone. eHomes will never ask for your OTP via phone or email.
                      </p>
                    </div>
                  </td>
                </tr>
              </table>
              
              <!-- Footer -->
              <table cellpadding="0" cellspacing="0" width="100%" style="border-top: 1px solid #e5e7eb; padding-top: 30px;">
                <tr>
                  <td align="center">
                    <p style="color: #6b7280; font-size: 14px; margin: 0;">
                      If you did not request this code, please ignore this email or contact our support team.
                    </p>
                    <p style="color: #6b7280; font-size: 12px; margin: 10px 0 0 0;">
                      © 2024 eHomes. All rights reserved.<br>
                      This is an automated message, please do not reply.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>',
  'Your eHomes OTP Code: {{otp_code}}

Use this 6-digit code to complete your {{purpose}}.

This code expires in {{expiry_minutes}} minutes and can only be used once.

SECURITY NOTICE: Never share this code with anyone. eHomes will never ask for your OTP via phone or email.

If you did not request this code, please contact our support team.

© 2024 eHomes. All rights reserved.',
  '["otp_code", "purpose", "expiry_minutes"]'::jsonb,
  true
);

-- Create updated_at trigger for OTP tables
CREATE TRIGGER update_otp_verifications_updated_at
  BEFORE UPDATE ON public.otp_verifications
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER update_otp_settings_updated_at
  BEFORE UPDATE ON public.otp_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();