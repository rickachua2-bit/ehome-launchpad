-- Insert default email templates for eHomes branding
INSERT INTO public.email_templates (
  template_name,
  template_type,
  subject_template,
  html_template,
  text_template,
  variables,
  is_active
) VALUES 
(
  'OTP Verification Email',
  'otp_verification',
  'Your {{company_name}} verification code: {{verification_code}}',
  '<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>OTP Verification - {{company_name}}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 0; background-color: #f8fafc; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
        .header { background: linear-gradient(135deg, #10b981, #059669); padding: 40px 20px; text-align: center; }
        .logo { color: white; font-size: 32px; font-weight: bold; margin: 0; }
        .content { padding: 40px 30px; }
        .otp-container { background-color: #f0fdf4; border: 2px solid #10b981; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0; }
        .otp-code { font-size: 32px; font-weight: bold; color: #10b981; letter-spacing: 4px; margin: 10px 0; }
        .footer { background-color: #f8fafc; padding: 20px; text-align: center; font-size: 12px; color: #6b7280; }
        .disclaimer { margin-top: 20px; padding: 15px; background-color: #fef3c7; border-left: 4px solid #f59e0b; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1 class="logo">{{company_name}}</h1>
            <p style="color: white; margin: 10px 0 0 0;">Your trusted real estate platform</p>
        </div>
        
        <div class="content">
            <h2 style="color: #1f2937; margin: 0 0 20px 0;">Verify Your Account</h2>
            <p style="color: #4b5563; line-height: 1.6;">Hello {{user_name}},</p>
            <p style="color: #4b5563; line-height: 1.6;">Please use the verification code below to complete your action on {{company_name}}:</p>
            
            <div class="otp-container">
                <p style="margin: 0; color: #10b981; font-weight: 600;">Your Verification Code</p>
                <div class="otp-code">{{verification_code}}</div>
                <p style="margin: 10px 0 0 0; font-size: 14px; color: #6b7280;">This code expires in 10 minutes</p>
            </div>
            
            <p style="color: #4b5563; line-height: 1.6;">If you didn''t request this verification code, please ignore this email or contact our support team.</p>
            
            <div class="disclaimer">
                <p style="margin: 0; font-size: 14px; color: #92400e;">
                    <strong>Security Notice:</strong> Never share your verification code with anyone. {{company_name}} will never ask for your verification code via phone or email.
                </p>
            </div>
        </div>
        
        <div class="footer">
            <p>© 2024 {{company_name}}. All rights reserved.</p>
            <p>Contact us: {{support_email}} | Visit: www.ehomes.com</p>
            <p>This is an automated message, please do not reply to this email.</p>
        </div>
    </div>
</body>
</html>',
  'Your {{company_name}} verification code: {{verification_code}}

Hello {{user_name}},

Please use this verification code to complete your action: {{verification_code}}

This code expires in 10 minutes.

If you didn''t request this code, please ignore this email.

---
{{company_name}}
{{support_email}}',
  '["user_name", "verification_code", "company_name", "support_email"]'::jsonb,
  true
),
(
  'Welcome & Signup Verification',
  'signup_verification',
  'Welcome to {{company_name}} - Verify your email address',
  '<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Welcome to {{company_name}}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 0; background-color: #f8fafc; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
        .header { background: linear-gradient(135deg, #10b981, #059669); padding: 40px 20px; text-align: center; }
        .logo { color: white; font-size: 32px; font-weight: bold; margin: 0; }
        .content { padding: 40px 30px; }
        .btn-primary { display: inline-block; background-color: #10b981; color: white; padding: 15px 30px; text-decoration: none; border-radius: 6px; font-weight: 600; margin: 20px 0; }
        .feature-list { background-color: #f0fdf4; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .footer { background-color: #f8fafc; padding: 20px; text-align: center; font-size: 12px; color: #6b7280; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1 class="logo">{{company_name}}</h1>
            <p style="color: white; margin: 10px 0 0 0;">Welcome to Nigeria''s Premier Real Estate Platform</p>
        </div>
        
        <div class="content">
            <h2 style="color: #1f2937; margin: 0 0 20px 0;">Welcome, {{user_name}}!</h2>
            <p style="color: #4b5563; line-height: 1.6;">Thank you for joining {{company_name}}. We''re excited to help you find your dream property or connect with potential buyers.</p>
            
            <p style="color: #4b5563; line-height: 1.6;">To get started, please verify your email address by clicking the button below:</p>
            
            <div style="text-align: center;">
                <a href="{{verification_link}}" class="btn-primary">Verify Email Address</a>
            </div>
            
            <div class="feature-list">
                <h3 style="color: #10b981; margin: 0 0 15px 0;">What you can do with {{company_name}}:</h3>
                <ul style="margin: 0; padding-left: 20px; color: #4b5563;">
                    <li>Browse thousands of verified properties</li>
                    <li>Connect with trusted real estate agents</li>
                    <li>Secure escrow transactions</li>
                    <li>Virtual property inspections</li>
                    <li>Flexible payment plans (Rent-to-Own, Pay-to-Own)</li>
                    <li>Professional legal and logistics services</li>
                </ul>
            </div>
            
            <p style="color: #4b5563; line-height: 1.6;">If you have any questions, our support team is here to help at {{support_email}}.</p>
        </div>
        
        <div class="footer">
            <p>© 2024 {{company_name}}. All rights reserved.</p>
            <p>Contact us: {{support_email}} | Visit: www.ehomes.com</p>
            <p>If you didn''t create this account, please contact us immediately.</p>
        </div>
    </div>
</body>
</html>',
  'Welcome to {{company_name}}, {{user_name}}!

Please verify your email address by visiting: {{verification_link}}

Thank you for joining Nigeria''s premier real estate platform.

---
{{company_name}}
{{support_email}}',
  '["user_name", "verification_link", "company_name", "support_email"]'::jsonb,
  true
),
(
  'Password Reset Instructions',
  'password_reset',
  'Reset your {{company_name}} password',
  '<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Password Reset - {{company_name}}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 0; background-color: #f8fafc; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
        .header { background: linear-gradient(135deg, #10b981, #059669); padding: 40px 20px; text-align: center; }
        .logo { color: white; font-size: 32px; font-weight: bold; margin: 0; }
        .content { padding: 40px 30px; }
        .btn-primary { display: inline-block; background-color: #10b981; color: white; padding: 15px 30px; text-decoration: none; border-radius: 6px; font-weight: 600; margin: 20px 0; }
        .security-notice { background-color: #fef2f2; border-left: 4px solid #ef4444; padding: 15px; margin: 20px 0; }
        .footer { background-color: #f8fafc; padding: 20px; text-align: center; font-size: 12px; color: #6b7280; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1 class="logo">{{company_name}}</h1>
            <p style="color: white; margin: 10px 0 0 0;">Password Reset Request</p>
        </div>
        
        <div class="content">
            <h2 style="color: #1f2937; margin: 0 0 20px 0;">Reset Your Password</h2>
            <p style="color: #4b5563; line-height: 1.6;">Hello {{user_name}},</p>
            <p style="color: #4b5563; line-height: 1.6;">We received a request to reset your password for your {{company_name}} account. Click the button below to create a new password:</p>
            
            <div style="text-align: center;">
                <a href="{{reset_link}}" class="btn-primary">Reset Password</a>
            </div>
            
            <p style="color: #4b5563; line-height: 1.6;">This link will expire in 1 hour for security reasons. If you need to reset your password after that, please request a new reset link.</p>
            
            <div class="security-notice">
                <p style="margin: 0; font-size: 14px; color: #dc2626;">
                    <strong>Security Notice:</strong> If you didn''t request this password reset, someone may be trying to access your account. Please contact our support team immediately at {{support_email}}.
                </p>
            </div>
            
            <p style="color: #4b5563; line-height: 1.6;">For your security, we recommend using a strong password that includes a mix of letters, numbers, and special characters.</p>
        </div>
        
        <div class="footer">
            <p>© 2024 {{company_name}}. All rights reserved.</p>
            <p>Contact us: {{support_email}} | Visit: www.ehomes.com</p>
            <p>This is an automated message, please do not reply to this email.</p>
        </div>
    </div>
</body>
</html>',
  'Password Reset - {{company_name}}

Hello {{user_name}},

Reset your password by visiting: {{reset_link}}

This link expires in 1 hour.

If you didn''t request this reset, contact us at {{support_email}}.

---
{{company_name}}
{{support_email}}',
  '["user_name", "reset_link", "company_name", "support_email"]'::jsonb,
  true
),
(
  'Transaction Confirmation Receipt',
  'transaction_receipt',
  'Transaction Receipt - ₦{{amount}} | {{company_name}}',
  '<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Transaction Receipt - {{company_name}}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 0; background-color: #f8fafc; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
        .header { background: linear-gradient(135deg, #10b981, #059669); padding: 40px 20px; text-align: center; }
        .logo { color: white; font-size: 32px; font-weight: bold; margin: 0; }
        .content { padding: 40px 30px; }
        .receipt-box { background-color: #f0fdf4; border: 1px solid #10b981; border-radius: 8px; padding: 20px; margin: 20px 0; }
        .receipt-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #d1fae5; }
        .receipt-total { background-color: #10b981; color: white; padding: 15px; border-radius: 6px; margin: 15px 0; }
        .footer { background-color: #f8fafc; padding: 20px; text-align: center; font-size: 12px; color: #6b7280; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1 class="logo">{{company_name}}</h1>
            <p style="color: white; margin: 10px 0 0 0;">Payment Successful ✓</p>
        </div>
        
        <div class="content">
            <h2 style="color: #1f2937; margin: 0 0 20px 0;">Transaction Receipt</h2>
            <p style="color: #4b5563; line-height: 1.6;">Dear {{user_name}},</p>
            <p style="color: #4b5563; line-height: 1.6;">Your payment has been processed successfully. Here are the transaction details:</p>
            
            <div class="receipt-box">
                <div class="receipt-row">
                    <span><strong>Transaction ID:</strong></span>
                    <span>{{transaction_id}}</span>
                </div>
                <div class="receipt-row">
                    <span><strong>Property:</strong></span>
                    <span>{{property_title}}</span>
                </div>
                <div class="receipt-row">
                    <span><strong>Payment Type:</strong></span>
                    <span>{{payment_type}}</span>
                </div>
                <div class="receipt-row">
                    <span><strong>Date & Time:</strong></span>
                    <span>{{transaction_date}}</span>
                </div>
                <div class="receipt-row">
                    <span><strong>Payment Method:</strong></span>
                    <span>{{payment_method}}</span>
                </div>
                
                <div class="receipt-total">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span style="font-size: 18px;"><strong>Total Amount:</strong></span>
                        <span style="font-size: 24px; font-weight: bold;">₦{{amount}}</span>
                    </div>
                </div>
            </div>
            
            <p style="color: #4b5563; line-height: 1.6;">This payment will be held in secure escrow until the transaction is completed. You can track your transaction status in your {{company_name}} dashboard.</p>
            
            <p style="color: #4b5563; line-height: 1.6;">If you have any questions about this transaction, please contact our support team at {{support_email}}.</p>
        </div>
        
        <div class="footer">
            <p>© 2024 {{company_name}}. All rights reserved.</p>
            <p>Contact us: {{support_email}} | Visit: www.ehomes.com</p>
            <p>Keep this receipt for your records.</p>
        </div>
    </div>
</body>
</html>',
  'Transaction Receipt - {{company_name}}

Dear {{user_name}},

Your payment of ₦{{amount}} has been processed successfully.

Transaction ID: {{transaction_id}}
Property: {{property_title}}
Payment Type: {{payment_type}}
Date: {{transaction_date}}
Method: {{payment_method}}

This payment is held in secure escrow.

---
{{company_name}}
{{support_email}}',
  '["user_name", "amount", "transaction_id", "property_title", "payment_type", "transaction_date", "payment_method", "company_name", "support_email"]'::jsonb,
  true
),
(
  'General System Notification',
  'system_notification',
  '{{notification_title}} - {{company_name}}',
  '<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{notification_title}} - {{company_name}}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 0; background-color: #f8fafc; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
        .header { background: linear-gradient(135deg, #10b981, #059669); padding: 40px 20px; text-align: center; }
        .logo { color: white; font-size: 32px; font-weight: bold; margin: 0; }
        .content { padding: 40px 30px; }
        .notification-box { border-left: 4px solid #10b981; background-color: #f0fdf4; padding: 20px; margin: 20px 0; }
        .btn-primary { display: inline-block; background-color: #10b981; color: white; padding: 15px 30px; text-decoration: none; border-radius: 6px; font-weight: 600; margin: 20px 0; }
        .footer { background-color: #f8fafc; padding: 20px; text-align: center; font-size: 12px; color: #6b7280; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1 class="logo">{{company_name}}</h1>
            <p style="color: white; margin: 10px 0 0 0;">System Notification</p>
        </div>
        
        <div class="content">
            <h2 style="color: #1f2937; margin: 0 0 20px 0;">{{notification_title}}</h2>
            <p style="color: #4b5563; line-height: 1.6;">Hello {{user_name}},</p>
            
            <div class="notification-box">
                <p style="margin: 0; color: #065f46;">{{notification_message}}</p>
            </div>
            
            {{#if action_required}}
            <p style="color: #4b5563; line-height: 1.6;">{{action_message}}</p>
            
            <div style="text-align: center;">
                <a href="{{action_link}}" class="btn-primary">{{action_button_text}}</a>
            </div>
            {{/if}}
            
            <p style="color: #4b5563; line-height: 1.6;">If you have any questions, please don''t hesitate to contact our support team at {{support_email}}.</p>
        </div>
        
        <div class="footer">
            <p>© 2024 {{company_name}}. All rights reserved.</p>
            <p>Contact us: {{support_email}} | Visit: www.ehomes.com</p>
            <p>This is an automated notification from {{company_name}}.</p>
        </div>
    </div>
</body>
</html>',
  '{{notification_title}} - {{company_name}}

Hello {{user_name}},

{{notification_message}}

{{#if action_required}}
{{action_message}}

Action Link: {{action_link}}
{{/if}}

---
{{company_name}}
{{support_email}}',
  '["user_name", "notification_title", "notification_message", "action_required", "action_message", "action_link", "action_button_text", "company_name", "support_email"]'::jsonb,
  true
);