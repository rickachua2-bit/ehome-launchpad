-- Create SMTP configuration table
CREATE TABLE public.smtp_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  smtp_host TEXT NOT NULL,
  smtp_port INTEGER NOT NULL DEFAULT 587,
  encryption_type TEXT NOT NULL DEFAULT 'TLS' CHECK (encryption_type IN ('SSL', 'TLS', 'NONE')),
  smtp_username TEXT NOT NULL,
  smtp_password_encrypted TEXT NOT NULL, -- Will store encrypted password
  from_email TEXT NOT NULL DEFAULT 'noreply@ehomes.com',
  from_name TEXT NOT NULL DEFAULT 'eHomes',
  is_enabled BOOLEAN NOT NULL DEFAULT false,
  use_default_supabase BOOLEAN NOT NULL DEFAULT true,
  test_email_sent_at TIMESTAMP WITH TIME ZONE,
  test_email_status TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id)
);

-- Enable RLS
ALTER TABLE public.smtp_settings ENABLE ROW LEVEL SECURITY;

-- Create policies for SMTP settings
CREATE POLICY "Super admins can manage SMTP settings" 
ON public.smtp_settings 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles ur 
    WHERE ur.user_id = auth.uid() 
    AND ur.role = 'super_admin' 
    AND ur.is_active = true
  )
);

-- Create email delivery logs table
CREATE TABLE public.email_delivery_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  recipient_email TEXT NOT NULL,
  sender_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  template_type TEXT NOT NULL,
  delivery_status TEXT NOT NULL DEFAULT 'pending' CHECK (delivery_status IN ('pending', 'sent', 'failed', 'retry')),
  error_message TEXT,
  retry_count INTEGER NOT NULL DEFAULT 0,
  max_retries INTEGER NOT NULL DEFAULT 3,
  smtp_response TEXT,
  sent_via TEXT NOT NULL DEFAULT 'smtp' CHECK (sent_via IN ('smtp', 'supabase')),
  metadata JSONB NOT NULL DEFAULT '{}',
  scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  sent_at TIMESTAMP WITH TIME ZONE,
  failed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  user_id UUID REFERENCES auth.users(id)
);

-- Enable RLS
ALTER TABLE public.email_delivery_logs ENABLE ROW LEVEL SECURITY;

-- Create policies for email logs
CREATE POLICY "Super admins can view all email logs" 
ON public.email_delivery_logs 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles ur 
    WHERE ur.user_id = auth.uid() 
    AND ur.role = 'super_admin' 
    AND ur.is_active = true
  )
);

CREATE POLICY "System can create email logs" 
ON public.email_delivery_logs 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "System can update email logs" 
ON public.email_delivery_logs 
FOR UPDATE 
USING (true);

-- Create email templates table
CREATE TABLE public.email_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  template_name TEXT NOT NULL UNIQUE,
  template_type TEXT NOT NULL CHECK (template_type IN ('signup_verification', 'otp', 'password_reset', 'transaction_confirmation', 'general_notification')),
  subject_template TEXT NOT NULL,
  html_template TEXT NOT NULL,
  text_template TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  variables JSONB NOT NULL DEFAULT '[]', -- Array of variable names used in template
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id)
);

-- Enable RLS
ALTER TABLE public.email_templates ENABLE ROW LEVEL SECURITY;

-- Create policies for email templates
CREATE POLICY "Super admins can manage email templates" 
ON public.email_templates 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles ur 
    WHERE ur.user_id = auth.uid() 
    AND ur.role = 'super_admin' 
    AND ur.is_active = true
  )
);

CREATE POLICY "System can read active templates" 
ON public.email_templates 
FOR SELECT 
USING (is_active = true);

-- Create default email templates
INSERT INTO public.email_templates (template_name, template_type, subject_template, html_template, text_template, variables) VALUES
('signup_verification', 'signup_verification', 'Welcome to eHomes - Verify Your Email', 
'<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Welcome to eHomes</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
    <div style="background: linear-gradient(135deg, #10b981, #059669); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 28px;">Welcome to eHomes!</h1>
    </div>
    <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px;">
        <h2 style="color: #10b981; margin-top: 0;">Verify Your Email Address</h2>
        <p>Hello {{user_name}},</p>
        <p>Thank you for signing up for eHomes! To complete your registration, please verify your email address by clicking the button below:</p>
        <div style="text-align: center; margin: 30px 0;">
            <a href="{{verification_link}}" style="background: #10b981; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">Verify Email Address</a>
        </div>
        <p>Or copy and paste this link in your browser:</p>
        <p style="background: #e5e7eb; padding: 10px; border-radius: 5px; word-break: break-all;">{{verification_link}}</p>
        <p style="margin-top: 30px; font-size: 14px; color: #666;">
            If you didn''t create an account with eHomes, you can safely ignore this email.
        </p>
    </div>
    <div style="text-align: center; padding: 20px; font-size: 12px; color: #888;">
        <p>© 2024 eHomes. All rights reserved.</p>
        <p>Contact us: support@ehomes.com | +234-XXX-XXX-XXXX</p>
    </div>
</body>
</html>',
'Welcome to eHomes!\n\nThank you for signing up! Please verify your email address by visiting: {{verification_link}}\n\nIf you didn''t create an account, you can ignore this email.\n\n© 2024 eHomes. All rights reserved.',
'["user_name", "verification_link"]'),

('password_reset', 'password_reset', 'eHomes - Reset Your Password',
'<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reset Your Password</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
    <div style="background: linear-gradient(135deg, #10b981, #059669); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 28px;">Reset Your Password</h1>
    </div>
    <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px;">
        <h2 style="color: #10b981; margin-top: 0;">Password Reset Request</h2>
        <p>Hello {{user_name}},</p>
        <p>We received a request to reset your password for your eHomes account. If you made this request, click the button below to reset your password:</p>
        <div style="text-align: center; margin: 30px 0;">
            <a href="{{reset_link}}" style="background: #10b981; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">Reset Password</a>
        </div>
        <p>This link will expire in 24 hours for security reasons.</p>
        <p style="margin-top: 30px; font-size: 14px; color: #666;">
            If you didn''t request a password reset, please ignore this email or contact our support team if you have concerns.
        </p>
    </div>
    <div style="text-align: center; padding: 20px; font-size: 12px; color: #888;">
        <p>© 2024 eHomes. All rights reserved.</p>
        <p>Contact us: support@ehomes.com | +234-XXX-XXX-XXXX</p>
    </div>
</body>
</html>',
'Reset Your Password\n\nWe received a request to reset your password. If you made this request, visit: {{reset_link}}\n\nThis link expires in 24 hours.\n\n© 2024 eHomes. All rights reserved.',
'["user_name", "reset_link"]'),

('transaction_confirmation', 'transaction_confirmation', 'eHomes - Transaction Confirmation',
'<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Transaction Confirmation</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
    <div style="background: linear-gradient(135deg, #10b981, #059669); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 28px;">Transaction Confirmed</h1>
    </div>
    <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px;">
        <h2 style="color: #10b981; margin-top: 0;">Payment Successful</h2>
        <p>Hello {{user_name}},</p>
        <p>Your transaction has been successfully processed. Here are the details:</p>
        <div style="background: white; padding: 20px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #10b981;">
            <p><strong>Transaction ID:</strong> {{transaction_id}}</p>
            <p><strong>Amount:</strong> ₦{{amount}}</p>
            <p><strong>Date:</strong> {{transaction_date}}</p>
            <p><strong>Description:</strong> {{description}}</p>
        </div>
        <p>Thank you for choosing eHomes!</p>
    </div>
    <div style="text-align: center; padding: 20px; font-size: 12px; color: #888;">
        <p>© 2024 eHomes. All rights reserved.</p>
        <p>Contact us: support@ehomes.com | +234-XXX-XXX-XXXX</p>
    </div>
</body>
</html>',
'Transaction Confirmed\n\nYour payment was successful:\nTransaction ID: {{transaction_id}}\nAmount: ₦{{amount}}\nDate: {{transaction_date}}\nDescription: {{description}}\n\n© 2024 eHomes. All rights reserved.',
'["user_name", "transaction_id", "amount", "transaction_date", "description"]');

-- Create trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_smtp_settings_updated_at
  BEFORE UPDATE ON public.smtp_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_email_delivery_logs_updated_at
  BEFORE UPDATE ON public.email_delivery_logs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_email_templates_updated_at
  BEFORE UPDATE ON public.email_templates
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create indexes for performance
CREATE INDEX idx_email_delivery_logs_status ON public.email_delivery_logs(delivery_status);
CREATE INDEX idx_email_delivery_logs_created_at ON public.email_delivery_logs(created_at);
CREATE INDEX idx_email_delivery_logs_recipient ON public.email_delivery_logs(recipient_email);
CREATE INDEX idx_email_templates_type ON public.email_templates(template_type);
CREATE INDEX idx_email_templates_active ON public.email_templates(is_active);