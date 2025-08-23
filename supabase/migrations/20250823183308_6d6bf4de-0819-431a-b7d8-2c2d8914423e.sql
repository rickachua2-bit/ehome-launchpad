-- First migration: Add new admin roles and enums
ALTER TYPE app_role ADD VALUE IF NOT EXISTS 'finance_admin';
ALTER TYPE app_role ADD VALUE IF NOT EXISTS 'property_admin'; 
ALTER TYPE app_role ADD VALUE IF NOT EXISTS 'support_admin';
ALTER TYPE app_role ADD VALUE IF NOT EXISTS 'content_admin';

-- Create permissions enum
CREATE TYPE permission_type AS ENUM ('create', 'read', 'update', 'delete');

-- Create modules enum  
CREATE TYPE module_type AS ENUM (
  'users', 'agents', 'developers', 'properties', 'inspections', 
  'escrow', 'payments', 'wallets', 'commissions', 'disputes', 
  'contracts', 'subscriptions', 'settings', 'content', 'analytics',
  'notifications', 'logistics', 'insurance', 'marketplace'
);